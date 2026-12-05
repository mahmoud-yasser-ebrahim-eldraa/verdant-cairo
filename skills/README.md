# Agent Skills

Curated open-source agent skills used by this project (a static healthy-food website). Each skill is installed under its own folder here, keeping its files together, so agents working on this project can load the relevant `SKILL.md` and any bundled reference material.

## Project-owned skill

`skills/verdant-brand/` is written for this project, not copied from the curated list below. It holds the Verdant brand/copy brief (`SKILL.md`), the complete Arabic copy deck (`COPY-AR.md`), the UI/pattern/attribute reference (`COPY-UI-AR.md`), the machine-readable inventory (`arabic-copy.csv`), the Arabic review that drove the v4 copy pass (`VERDANT-ARABIC-COPY-REVIEW.md`), and the deterministic extractor (`scripts/extract-copy.mjs`). It is **not** part of the 35-skill count.

`skills/verdant-showcase/` is the project's case-study and visual portfolio: `SKILL.md` (idea, audience, stack, what was built, problems/solutions, results), `CASE-STUDY-AR.md` (full Arabic narrative), `SCREENSHOTS.md` (index and capture spec), and `screenshots/` (2× desktop/phone/tablet captures, no “Demo” wording). It is documentation only, not part of the deployed site. It is also outside the 35-skill count.

## Session skills (not curated)

Two responsive-design skills are installed for this workspace under `.agents/skills/`, outside the curated `skills/` set and outside the 35 count:

| Skill | Purpose |
| --- | --- |
| `.agents/skills/responsive-design/` | Container queries, fluid typography, CSS Grid and mobile-first breakpoint strategy for adaptive interfaces. |
| `.agents/skills/responsiveness-check/` | Viewport sweep with browser automation: resize, screenshot each breakpoint and detect layout transitions/overflow. |

They informed the v4 menu/recipes responsive work; `docs/responsiveness-check-2026-12-05.md` records the measured result.

## Installed skills

| Skill | Source repository | Install path | Purpose |
| --- | --- | --- | --- |
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) (`skills/find-skills`) | `skills/find-skills/` | Helps users discover and install agent skills when they ask for functionality that might exist as an installable skill (e.g. "find a skill for X"). From **Vercel Labs**; lets agents discover more skills via [skills.sh](https://skills.sh). |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (`.agents/skills/impeccable`) | `skills/impeccable/` | Design, redesign, critique, audit, polish, and improvement of frontend interfaces — UX review, hierarchy, layout, typography, color, motion, accessibility, and responsive behavior. Includes the complete `reference/` folder and `scripts/`; the `agents/*.toml` files were intentionally not copied. |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) (`skills/frontend-design`) | `skills/frontend-design/` | Guidance for distinctive, intentional visual design when building or reshaping UI — aesthetic direction, typography, and avoiding templated defaults. |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) (`skills/web-design-guidelines`) | `skills/web-design-guidelines/` | Review UI code for Web Interface Guidelines compliance — accessibility, UX, and best-practice audits, using the bundled `references/command.md`. |
| `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) (`skills/emil-design-eng/SKILL.md`) | `skills/emil-design-eng/` | Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the small interaction details that make software feel right. |
| `design-taste-frontend` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) (`skills/taste-skill`) | `skills/design-taste-frontend/` | "Tasteskill" anti-slop frontend skill (skill name `design-taste-frontend` v2.5.1): builds professional company websites with plain copy, one system, real photography/product UI, and a checker/finish gate. Installed with `SKILL.md`, `references/`, `library/`, and `scripts/`; the source `assets/` folder (33 MB, 1,594 files of demo components/scenes) was excluded as huge — see Sources notes. |

## Complete toolkit

35 skills in total: the original 6 above plus 26 added on 2026-12-05 and 3 performance skills added on 2026-12-05 (see [`SOURCES.md`](SOURCES.md) for commit hashes). Each skill lives in its own folder under `skills/` with its complete upstream contents (plus the source repository `LICENSE` where noted).

| Skill | Category | Source | What it is for |
| --- | --- | --- | --- |
| `find-skills` | Discovery | [vercel-labs/skills](https://github.com/vercel-labs/skills) | Discover and install agent skills via skills.sh on demand. |
| `impeccable` | Design | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Design, critique, audit, and polish of frontend interfaces (UX, hierarchy, typography, motion, accessibility). |
| `frontend-design` | Design | [anthropics/skills](https://github.com/anthropics/skills) | Distinctive, intentional visual direction; avoids templated defaults. |
| `web-design-guidelines` | Design | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Review UI code against Web Interface Guidelines (accessibility, UX, best practices). |
| `emil-design-eng` | Design | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski's design-engineering philosophy: UI polish, component craft, animation decisions, interaction details. |
| `design-taste-frontend` | Design | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | Anti-slop frontend taste: plain copy, one system, real photography/product UI, checker/finish gate. |
| `clean-code` | Clean code / engineering | [wondelai/skills](https://github.com/wondelai/skills) | Readable, maintainable code: naming, small functions, single responsibility, comment discipline, clean error handling, test quality. |
| `code-simplification` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Simplify working code for clarity without changing behaviour; reduce nesting and unnecessary complexity. |
| `code-review` | Clean code / engineering | [mattpocock/skills](https://github.com/mattpocock/skills) | Review changes since a fixed point on two axes — documented standards and the originating spec/issue — in parallel sub-agents. |
| `code-review-and-quality` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Multi-axis code review before merging any change (quality across several dimensions). |
| `codebase-design` | Clean code / engineering | [mattpocock/skills](https://github.com/mattpocock/skills) | Design deep modules: shared vocabulary for interfaces, seams, deepening opportunities, testability and AI-navigability. |
| `frontend-ui-engineering` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Production-quality, accessible, responsive UIs: components, layouts, WCAG, state — not AI-generated looking. |
| `git-workflow-and-versioning` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Git workflow: atomic commits, branching, conflict resolution, PRs, semantic versioning, tags, changelogs. |
| `documentation-and-adrs` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Record architecture decisions (ADRs), keep docs in sync with code, detect documentation drift. |
| `security-and-hardening` | Clean code / engineering | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Harden against vulnerabilities: OWASP Top Ten, untrusted input, auth/sessions, dependencies, privacy/GDPR-CCPA. |
| `verification-before-completion` | Agent workflow / reliability | [obra/superpowers](https://github.com/obra/superpowers) | Evidence before assertions: run verification commands and confirm output before claiming work is complete or passing. |
| `systematic-debugging` | Agent workflow / reliability | [obra/superpowers](https://github.com/obra/superpowers) | Systematic debugging of bugs, test failures, and unexpected behaviour before proposing fixes. |
| `subagent-driven-development` | Agent workflow / reliability | [obra/superpowers](https://github.com/obra/superpowers) | Execute implementation plans with independent tasks via subagents, with review loops. |
| `dispatching-parallel-agents` | Agent workflow / reliability | [obra/superpowers](https://github.com/obra/superpowers) | Dispatch parallel agents for 2+ independent tasks with no shared state or sequential dependencies. |
| `accessibility` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Audit and improve web accessibility to WCAG 2.2 (screen readers, keyboard navigation). |
| `best-practices` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Modern web best practices for security, compatibility, and code quality. |
| `core-web-vitals` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Optimise LCP, INP, and CLS using field and lab evidence; fix layout shifts. |
| `performance` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Web performance optimisation: faster loading, reduced load time, performance audits. |
| `seo` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Search visibility: meta tags, structured data, sitemap optimisation. |
| `web-quality-audit` | Web quality | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Evidence-led audit across performance, accessibility, SEO, best practices, and agentic browsing. |
| `performance-optimization` | Performance | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Measure-first optimisation across frontend, backend, queries, and databases: profiling, bottlenecks, Core Web Vitals/load times, N+1 queries; includes `references/optimization-patterns.md` and `references/shared/performance-checklist.md`. |
| `performance-and-web-vitals` | Performance | [dembrandt/dembrandt-skills](https://github.com/dembrandt/dembrandt-skills) | Lighthouse audits and Core Web Vitals (LCP, CLS, INP): optimising page load, layout shift, input delay, images, fonts, and render-blocking resources. |
| `web-performance-optimization` | Performance | [secondsky/claude-skills](https://github.com/secondsky/claude-skills) | Code splitting, lazy loading, caching strategies, service workers, bundle-size reduction, compression, and Core Web Vitals monitoring; includes `references/compression-monitoring.md` and `references/typescript-advanced.md`. |
| `review-animations` | Animation | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Review animation/motion code against a high craft bar (flagging by default); includes `STANDARDS.md`. |
| `improve-animations` | Animation | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Survey codebase motion as a senior advisor and produce a prioritised audit + implementation plans (read-only planning); includes `AUDIT.md` and `PLAN-TEMPLATE.md`. |
| `animation-performance` | Animation | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Keep animations in the frame budget: composite-only properties, off-main-thread motion, fix jank/stutter. |
| `animation-vocabulary` | Animation | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Reverse-lookup glossary: turn a vague description of a motion effect into its exact term. |
| `copywriting` | Content & testing | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | Write/rewrite page copy (homepage, landing, pricing, feature); supportable claims, no AI tells. |
| `brand-guidelines` | Content & testing | [anthropics/skills](https://github.com/anthropics/skills) | Apply Anthropic's official brand colours and typography where that look-and-feel applies. |
| `webapp-testing` | Content & testing | [anthropics/skills](https://github.com/anthropics/skills) | Test local web apps with Playwright: verify frontend functionality, screenshots, browser logs (includes `scripts/` and `examples/`). |

## When to use what

- **Design** → `impeccable` / `frontend-design` / `design-taste-frontend` (also `web-design-guidelines` for guideline audits, `emil-design-eng` for interaction polish).
- **Code quality** → `clean-code` / `code-simplification` / `code-review` (also `code-review-and-quality` for multi-axis pre-merge review, `codebase-design` for module design, `security-and-hardening` for vulnerabilities, `documentation-and-adrs` for ADRs).
- **Motion** → `improve-animations` / `review-animations` / `animation-performance` (also `animation-vocabulary` to name an effect).
- **Web quality** → `accessibility` / `performance` / `seo` / `best-practices` / `core-web-vitals` / `web-quality-audit`.
- **Performance** → `performance-optimization` / `performance-and-web-vitals` / `web-performance-optimization` (also `performance` / `core-web-vitals` for general web-quality performance audits).
- **Testing / QA** → `webapp-testing` / `verification-before-completion` (also `systematic-debugging` when something fails).
- **Content** → `copywriting` / `brand-guidelines`.
- **Orchestration** → `subagent-driven-development` / `dispatching-parallel-agents`.

## Source URLs and licenses

Exact source URLs, per-skill source paths, and license notes (license files are kept with each skill where available — see `SOURCES.md` for cloned commit hashes):

1. **find-skills** — https://github.com/vercel-labs/skills/tree/main/skills/find-skills
   Repository: https://github.com/vercel-labs/skills
   License: MIT (repository `LICENSE`, copied to `skills/find-skills/LICENSE`).
   Note: this is the Vercel Labs "find-skills" skill; it lets agents discover more skills via https://skills.sh (for example with `npx skills find [query]` / `npx skills add <owner/repo@skill>`).

2. **impeccable** — https://github.com/pbakaus/impeccable/tree/main/.agents/skills/impeccable
   Repository: https://github.com/pbakaus/impeccable
   License: Apache-2.0 (repository `LICENSE`, copied to `skills/impeccable/LICENSE`).
   The `agents/*.toml` files were not copied, per install instructions.

3. **frontend-design** — https://github.com/anthropics/skills/tree/main/skills/frontend-design
   Repository: https://github.com/anthropics/skills
   License: Apache-2.0 (`LICENSE.txt` included in the skill folder; the `SKILL.md` frontmatter refers to it).

4. **web-design-guidelines** — https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
   Repository: https://github.com/vercel-labs/agent-skills
   License: no `LICENSE` file was found anywhere in this repository at the cloned commit (root `package.json` is `"private": true` with no license field), and the skill's `SKILL.md` has no license field — so no license file is included for this skill. Bundled file `references/command.md` is included.

5. **emil-design-eng** — https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md
   Repository: https://github.com/emilkowalski/skills
   License: MIT (repository `LICENSE`, copied to `skills/emil-design-eng/LICENSE`). The skill itself is the single source file `skills/emil-design-eng/SKILL.md`.

6. **design-taste-frontend** — https://github.com/leonxlnx/taste-skill/tree/main/skills/taste-skill
   Repository: https://github.com/leonxlnx/taste-skill
   License: MIT (repository `LICENSE`, copied to `skills/design-taste-frontend/LICENSE`).
   Source structure note: in this repository the skill lives in `skills/taste-skill/` and its `SKILL.md` frontmatter `name` is `design-taste-frontend`, which is why it is installed as `skills/design-taste-frontend/`. Its `references/` (22 files) and `library/` (2 files) are copied, along with `scripts/` (12 files, referenced by the skill's gate/checker hooks). Its `assets/` folder (1,594 files, ~33 MB of demo components, scenes, photos, and effects) was **not** copied because it is huge; add it from the source repository if a task needs those demo assets.

## Notes

- `find-skills` is from Vercel Labs and lets agents discover more skills via skills.sh, so new capabilities can be found and installed on demand rather than vendored pre-emptively.
- Commit hashes for the exact cloned revisions, and the install date, are recorded in [`SOURCES.md`](SOURCES.md).
- Each installed skill contains a readable `SKILL.md` with YAML frontmatter (`---` block).
