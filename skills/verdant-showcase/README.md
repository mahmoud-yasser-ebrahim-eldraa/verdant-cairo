# Verdant — Showcase

This folder is the **project case study and visual portfolio** for Verdant. It is not part of
the running site; it documents what the project is, the technology behind it, what was built,
the problems that came up, and how they were solved.

## Read this first

| File | What it covers |
| --- | --- |
| [`CASE-STUDY-AR.md`](CASE-STUDY-AR.md) | Full Arabic case study: idea, audience, technology, features, problems/solutions, results |
| [`SKILL.md`](SKILL.md) | Agent-facing skill: the same project knowledge in a compact, reusable form |
| [`SCREENSHOTS.md`](SCREENSHOTS.md) | Index of the high-quality screenshots with captions and capture specs |

## Quick facts

- **Brand:** Verdant — a fictional Cairo healthy-food company.
- **Site:** 14 static pages, bilingual EN/AR with full RTL, no backend, no build step.
- **Stack:** HTML, CSS, classic JavaScript, `localStorage`, self-hosted WOFF2, local WebP, PWA.
- **Repo:** <https://github.com/mahmoud-yasser-ebrahim-eldraa/verdant-cairo>
- **Run:** `python tools/serve.py 5173` then <http://127.0.0.1:5173>
- **Final Lighthouse:** mobile **92 / 91 / 91 → median 91**, desktop **99**, CLS **0**.

## Screenshot policy

All screenshots in [`screenshots/`](screenshots/) are clean presentation captures:

- **2× device scale** (desktop 2880×1800, phone 780×1688, tablet 1668×2224).
- Reduced-motion mode, so no splash/transition/reveal artifacts.
- **No “Demo” wording is visible** in any capture. Login, dashboard, checkout, contact and
  legal pages are intentionally not included because they display demo notices.
- Arabic screenshots use the reviewed Egyptian copy; English home is included to show the
  bilingual system.
