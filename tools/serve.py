#!/usr/bin/env python3
"""Verdant local preview server.

``python -m http.server`` sends HTML, CSS and JavaScript uncompressed. Mobile
Lighthouse then models a much larger critical path than the deployed site has,
because Vercel and Netlify compress responses automatically, so local scores
understate production. This server closes that gap using only the Python
standard library: it serves the repository root, gzips compressible text assets
when the browser accepts it, and sends production-like cache headers.

It is a preview tool, not a production server: no TLS, no HTTP/2, no range
requests. It exists so local QA and screenshots match the deployed site.

Usage:
    python tools/serve.py [port] [--bind 127.0.0.1]

Defaults to http://127.0.0.1:5173 and serves the parent directory of tools/.
"""

from __future__ import annotations

import argparse
import functools
import gzip
import mimetypes
import os
import sys
import urllib.parse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PORT = 5173
DEFAULT_BIND = "127.0.0.1"
MIN_GZIP_BYTES = 1024
GZIP_LEVEL = 6

# Text formats that benefit from compression. Fonts, photos and video are
# already compressed, so gzipping them would waste CPU and often grow the file.
COMPRESSIBLE_SUFFIXES = frozenset(
    {
        ".html",
        ".htm",
        ".css",
        ".js",
        ".mjs",
        ".json",
        ".webmanifest",
        ".svg",
        ".txt",
        ".xml",
        ".map",
    }
)

# Explicit types so Windows' registry-driven mimetypes cannot produce
# text/plain for .js or application/octet-stream for .webmanifest.
MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".svg": "image/svg+xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
}


def _content_type(path: str) -> str:
    """Return an explicit MIME type, falling back to the standard library."""
    suffix = Path(path).suffix.lower()
    return (
        MIME_TYPES.get(suffix)
        or mimetypes.guess_type(path)[0]
        or "application/octet-stream"
    )


def _cache_control(path: str, query: str) -> str:
    """Mirror production caching: HTML fresh, versioned assets immutable."""
    name = os.path.basename(path).lower()
    suffix = os.path.splitext(name)[1]

    # Pages and the service worker must always revalidate so edits and updates
    # are picked up during a preview.
    if suffix in {".html", ".htm"} or name == "sw.js":
        return "no-cache"

    if "v" in urllib.parse.parse_qs(query, keep_blank_values=True):
        return "public, max-age=31536000, immutable"

    return "public, max-age=3600"


def _accepts_gzip(header: str | None) -> bool:
    """Parse Accept-Encoding, honouring q-values and a wildcard."""
    if not header:
        return False

    gzip_q = None
    wildcard_q = None
    for part in header.split(","):
        token, _, parameters = part.strip().partition(";")
        token = token.strip().lower()
        quality = 1.0
        for parameter in parameters.split(";"):
            key, _, value = parameter.strip().partition("=")
            if key.strip().lower() == "q":
                try:
                    quality = float(value)
                except ValueError:
                    quality = 0.0
        if token in {"gzip", "x-gzip"}:
            gzip_q = quality
        elif token == "*":
            wildcard_q = quality

    if gzip_q is not None:
        return gzip_q > 0
    return wildcard_q is not None and wildcard_q > 0


class VerdantRequestHandler(SimpleHTTPRequestHandler):
    """Serve the site with gzip, explicit MIME types and production caching."""

    server_version = "VerdantPreview/1.0"
    protocol_version = "HTTP/1.1"

    def do_GET(self) -> None:  # noqa: N802 - stdlib naming
        self._serve(send_body=True)

    def do_HEAD(self) -> None:  # noqa: N802 - stdlib naming
        self._serve(send_body=False)

    def _serve(self, send_body: bool) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        try:
            fs_path = self.translate_path(self.path)
        except (OSError, ValueError):
            self._send_not_found(send_body, document=False)
            return

        if not self._inside_root(fs_path):
            self._send_not_found(send_body, document=False)
            return

        if os.path.isdir(fs_path):
            if not parsed.path.endswith("/"):
                self._send_redirect(parsed, send_body)
                return
            index = os.path.join(fs_path, "index.html")
            if not os.path.isfile(index):
                self._send_not_found(send_body, document=True)
                return
            fs_path = index

        if not os.path.isfile(fs_path):
            document = os.path.splitext(parsed.path.rstrip("/"))[1].lower() in {"", ".html", ".htm"}
            self._send_not_found(send_body, document=document)
            return

        try:
            with open(fs_path, "rb") as handle:
                body = handle.read()
        except (OSError, ValueError):
            self._send_not_found(send_body, document=False)
            return

        self._send_file(fs_path, parsed.query, body, send_body)

    def _inside_root(self, fs_path: str) -> bool:
        """Reject any path that resolves outside the served repository."""
        root = self.directory or str(ROOT)
        try:
            root_real = os.path.normcase(os.path.realpath(root))
            target_real = os.path.normcase(os.path.realpath(fs_path))
        except (OSError, ValueError):
            return False
        return target_real == root_real or target_real.startswith(root_real + os.sep)

    def _compress(self, body: bytes, compressible: bool) -> tuple[bytes, bool]:
        if (
            compressible
            and len(body) >= MIN_GZIP_BYTES
            and _accepts_gzip(self.headers.get("Accept-Encoding"))
        ):
            return gzip.compress(body, compresslevel=GZIP_LEVEL, mtime=0), True
        return body, False

    def _send_file(self, fs_path: str, query: str, body: bytes, send_body: bool) -> None:
        suffix = os.path.splitext(fs_path)[1].lower()
        compressible = suffix in COMPRESSIBLE_SUFFIXES
        body, encoded = self._compress(body, compressible)

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", _content_type(fs_path))
        if compressible:
            self.send_header("Vary", "Accept-Encoding")
        if encoded:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", _cache_control(fs_path, query))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if send_body:
            self._write(body)

    def _send_not_found(self, send_body: bool, document: bool) -> None:
        body = b"404 Not Found\n"
        content_type = "text/plain; charset=utf-8"
        if document:
            try:
                with open(os.path.join(self.directory or str(ROOT), "404.html"), "rb") as handle:
                    body = handle.read()
                content_type = "text/html; charset=utf-8"
            except OSError:
                pass

        body, encoded = self._compress(body, document)
        self.send_response(HTTPStatus.NOT_FOUND)
        self.send_header("Content-Type", content_type)
        if document:
            self.send_header("Vary", "Accept-Encoding")
        if encoded:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if send_body:
            self._write(body)

    def _send_redirect(self, parsed: urllib.parse.SplitResult, send_body: bool) -> None:
        path = parsed.path if parsed.path.startswith("/") else "/" + parsed.path
        location = path + "/" + (("?" + parsed.query) if parsed.query else "")
        body = f"Redirecting to {location}\n".encode("utf-8")

        self.send_response(HTTPStatus.MOVED_PERMANENTLY)
        self.send_header("Location", location)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if send_body:
            self._write(body)

    def _write(self, body: bytes) -> None:
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True

    def log_message(self, format: str, *args: object) -> None:
        """One concise line per request; never a traceback for a dropped client."""
        try:
            sys.stderr.write("%s - %s\n" % (self.address_string(), format % args))
            sys.stderr.flush()
        except (OSError, UnicodeError):
            pass


class VerdantHTTPServer(ThreadingHTTPServer):
    """Threaded preview server that stays quiet when a client hangs up."""

    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request: object, client_address: object) -> None:
        error = sys.exc_info()[1]
        if isinstance(error, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


def _parse_args(argv: list[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Serve the Verdant site with gzip and production-like cache headers.",
    )
    parser.add_argument(
        "port",
        nargs="?",
        type=int,
        default=DEFAULT_PORT,
        help=f"port to listen on (default: {DEFAULT_PORT})",
    )
    parser.add_argument(
        "--bind",
        default=DEFAULT_BIND,
        metavar="ADDRESS",
        help=f"address to bind (default: {DEFAULT_BIND})",
    )
    args = parser.parse_args(argv)
    if not 0 <= args.port <= 65535:
        parser.error("port must be between 0 and 65535")
    return args


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)
    handler = functools.partial(VerdantRequestHandler, directory=str(ROOT))

    try:
        server = VerdantHTTPServer((args.bind, args.port), handler)
    except OSError as error:
        sys.stderr.write(
            f"Could not start on {args.bind}:{args.port}: {error}\n"
            "Is another preview server already using that port?\n"
        )
        return 1

    host, port = server.server_address[0], server.server_address[1]
    display_host = "127.0.0.1" if host in {"0.0.0.0", "::", ""} else host
    if ":" in display_host:
        url = f"http://[{display_host}]:{port}"
    else:
        url = f"http://{display_host}:{port}"

    try:
        print(f"Verdant preview \u2192 {url}", flush=True)
    except UnicodeEncodeError:
        print(f"Verdant preview -> {url}", flush=True)
    print(f"Serving {ROOT} (gzip on). Press Ctrl+C to stop.", flush=True)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nVerdant preview stopped.", flush=True)
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
