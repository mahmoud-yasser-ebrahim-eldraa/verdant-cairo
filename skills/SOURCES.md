# Skill sources

Install date: **2026-12-05**

Each repository below was cloned with `git clone --depth 1` on 2026-12-05 into a scratch directory outside the project (`C:\Users\MSI\AppData\Local\Temp\opencode\skills-src`), the requested skill folder(s) were copied into `skills/`, and no scratch clones were left inside the project. Commit hashes are the exact `git rev-parse HEAD` values of those clones.

| # | Skill (install path) | Source repository | Source path in repository | Commit hash (`git rev-parse HEAD`) | License (as found) |
| --- | --- | --- | --- | --- | --- |
| 1 | `find-skills` (`skills/find-skills/`) | https://github.com/vercel-labs/skills | `skills/find-skills` | `71e158fd4abf3aa2f1c9d51d06e83d74a1cfa862` | MIT (repo `LICENSE` copied to `skills/find-skills/LICENSE`) |
| 2 | `impeccable` (`skills/impeccable/`) | https://github.com/pbakaus/impeccable | `.agents/skills/impeccable` | `fd00b34ef636a3b69b82e500b18370664dc9274e` | Apache-2.0 (repo `LICENSE` copied to `skills/impeccable/LICENSE`); `agents/*.toml` intentionally not copied |
| 3 | `frontend-design` (`skills/frontend-design/`) | https://github.com/anthropics/skills | `skills/frontend-design` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt` in skill folder) |
| 4 | `web-design-guidelines` (`skills/web-design-guidelines/`) | https://github.com/vercel-labs/agent-skills | `skills/web-design-guidelines` | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | No LICENSE file found in repo at this commit (no license file copied) |
| 5 | `emil-design-eng` (`skills/emil-design-eng/`) | https://github.com/emilkowalski/skills | `skills/emil-design-eng/SKILL.md` | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied to `skills/emil-design-eng/LICENSE`) |
| 6 | `design-taste-frontend` (`skills/design-taste-frontend/`) | https://github.com/leonxlnx/taste-skill | `skills/taste-skill` (frontmatter name: `design-taste-frontend`) | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | MIT (repo `LICENSE` copied to `skills/design-taste-frontend/LICENSE`); `assets/` (1,594 files, ~33 MB) excluded as huge |

## Notes

- Install date for all six skills: 2026-12-05.
- `impeccable`: copied `SKILL.md`, the complete `reference/` folder, and `scripts/` from `.agents/skills/impeccable/`; the `agents/` folder (five `*.toml` files and `openai.yaml`) was not copied. The repository `LICENSE` (Apache-2.0) was copied to `skills/impeccable/LICENSE`.
- `web-design-guidelines`: includes `SKILL.md` and `references/command.md`. No `LICENSE` file exists in the source repository at the cloned commit.
- `design-taste-frontend`: in the source repository the skill folder is `skills/taste-skill/` and its `SKILL.md` frontmatter name is `design-taste-frontend`; it is installed here as `skills/design-taste-frontend/` with `SKILL.md`, `references/`, `library/`, and `scripts/`. The source `assets/` folder was excluded as huge (1,594 files, ~33 MB).
- `find-skills` and `emil-design-eng`: the source skill folders contain only `SKILL.md`; each repository's `LICENSE` was additionally copied into the installed skill folder for attribution.

## Second install — 26 additional skills (2026-12-05)

Install date: **2026-12-05**. Each repository below was cloned once with `git clone --depth 1` on 2026-12-05 into a scratch directory outside the project (`C:\Users\MSI\AppData\Local\Temp\opencode\skills-src2`), the requested skill folder(s) were copied complete into `skills/`, and no scratch clones were left inside the project. No skill folder exceeded 20 MB (the largest, `clean-code`, was ~0.09 MB), so no demo asset folders were skipped in this install. Each source repository's `LICENSE` was copied into each installed skill folder as `LICENSE`, except the two `anthropics/skills` skills whose folders already contain `LICENSE.txt` (Apache-2.0; that repository has no root `LICENSE` file).

| Source repository | Commit hash (`git rev-parse HEAD`) | License (as found) | Skills installed from it |
| --- | --- | --- | --- |
| https://github.com/wondelai/skills | `436074a61568d7805e94607bdedec4a73784a6da` | MIT (repo `LICENSE` copied to each skill) | `clean-code` |
| https://github.com/addyosmani/agent-skills | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied to each skill) | `code-simplification`, `code-review-and-quality`, `frontend-ui-engineering`, `git-workflow-and-versioning`, `documentation-and-adrs`, `security-and-hardening` |
| https://github.com/mattpocock/skills | `f72828b1963140a33111a18bb3c4c64ebac305bc` | MIT (repo `LICENSE` copied to each skill) | `code-review`, `codebase-design` |
| https://github.com/obra/superpowers | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT (repo `LICENSE` copied to each skill) | `verification-before-completion`, `systematic-debugging`, `subagent-driven-development`, `dispatching-parallel-agents` |
| https://github.com/addyosmani/web-quality-skills | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied to each skill) | `accessibility`, `best-practices`, `core-web-vitals`, `performance`, `seo`, `web-quality-audit` |
| https://github.com/emilkowalski/skills | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied to each skill) | `review-animations`, `improve-animations`, `animation-performance`, `animation-vocabulary` (same HEAD as the earlier `emil-design-eng` install) |
| https://github.com/coreyhaines31/marketingskills | `7f27586ad939437a79600c5643278073cdbc089d` | MIT (repo `LICENSE` copied to each skill) | `copywriting` |
| https://github.com/anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt` in each skill folder; no root `LICENSE`) | `brand-guidelines`, `webapp-testing` (same HEAD as the earlier `frontend-design` install) |

| # | Skill (install path) | Source repository | Source path in repository | Commit hash (`git rev-parse HEAD`) | License (as found) |
| --- | --- | --- | --- | --- | --- |
| 7 | `clean-code` (`skills/clean-code/`) | https://github.com/wondelai/skills | `clean-code` | `436074a61568d7805e94607bdedec4a73784a6da` | MIT (repo `LICENSE` copied) |
| 8 | `code-simplification` (`skills/code-simplification/`) | https://github.com/addyosmani/agent-skills | `skills/code-simplification` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 9 | `code-review` (`skills/code-review/`) | https://github.com/mattpocock/skills | `skills/engineering/code-review` | `f72828b1963140a33111a18bb3c4c64ebac305bc` | MIT (repo `LICENSE` copied) |
| 10 | `code-review-and-quality` (`skills/code-review-and-quality/`) | https://github.com/addyosmani/agent-skills | `skills/code-review-and-quality` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 11 | `codebase-design` (`skills/codebase-design/`) | https://github.com/mattpocock/skills | `skills/engineering/codebase-design` | `f72828b1963140a33111a18bb3c4c64ebac305bc` | MIT (repo `LICENSE` copied) |
| 12 | `frontend-ui-engineering` (`skills/frontend-ui-engineering/`) | https://github.com/addyosmani/agent-skills | `skills/frontend-ui-engineering` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 13 | `git-workflow-and-versioning` (`skills/git-workflow-and-versioning/`) | https://github.com/addyosmani/agent-skills | `skills/git-workflow-and-versioning` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 14 | `documentation-and-adrs` (`skills/documentation-and-adrs/`) | https://github.com/addyosmani/agent-skills | `skills/documentation-and-adrs` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 15 | `security-and-hardening` (`skills/security-and-hardening/`) | https://github.com/addyosmani/agent-skills | `skills/security-and-hardening` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied) |
| 16 | `verification-before-completion` (`skills/verification-before-completion/`) | https://github.com/obra/superpowers | `skills/verification-before-completion` | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT (repo `LICENSE` copied) |
| 17 | `systematic-debugging` (`skills/systematic-debugging/`) | https://github.com/obra/superpowers | `skills/systematic-debugging` | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT (repo `LICENSE` copied) |
| 18 | `subagent-driven-development` (`skills/subagent-driven-development/`) | https://github.com/obra/superpowers | `skills/subagent-driven-development` | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT (repo `LICENSE` copied) |
| 19 | `dispatching-parallel-agents` (`skills/dispatching-parallel-agents/`) | https://github.com/obra/superpowers | `skills/dispatching-parallel-agents` | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT (repo `LICENSE` copied) |
| 20 | `accessibility` (`skills/accessibility/`) | https://github.com/addyosmani/web-quality-skills | `skills/accessibility` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 21 | `best-practices` (`skills/best-practices/`) | https://github.com/addyosmani/web-quality-skills | `skills/best-practices` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 22 | `core-web-vitals` (`skills/core-web-vitals/`) | https://github.com/addyosmani/web-quality-skills | `skills/core-web-vitals` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 23 | `performance` (`skills/performance/`) | https://github.com/addyosmani/web-quality-skills | `skills/performance` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 24 | `seo` (`skills/seo/`) | https://github.com/addyosmani/web-quality-skills | `skills/seo` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 25 | `web-quality-audit` (`skills/web-quality-audit/`) | https://github.com/addyosmani/web-quality-skills | `skills/web-quality-audit` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (repo `LICENSE` copied) |
| 26 | `review-animations` (`skills/review-animations/`) | https://github.com/emilkowalski/skills | `skills/review-animations` | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied); includes `STANDARDS.md` |
| 27 | `improve-animations` (`skills/improve-animations/`) | https://github.com/emilkowalski/skills | `skills/improve-animations` | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied); includes `AUDIT.md`, `PLAN-TEMPLATE.md` |
| 28 | `animation-performance` (`skills/animation-performance/`) | https://github.com/emilkowalski/skills | `skills/animation-performance` | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied) |
| 29 | `animation-vocabulary` (`skills/animation-vocabulary/`) | https://github.com/emilkowalski/skills | `skills/animation-vocabulary` | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | MIT (repo `LICENSE` copied) |
| 30 | `copywriting` (`skills/copywriting/`) | https://github.com/coreyhaines31/marketingskills | `skills/copywriting` | `7f27586ad939437a79600c5643278073cdbc089d` | MIT (repo `LICENSE` copied) |
| 31 | `brand-guidelines` (`skills/brand-guidelines/`) | https://github.com/anthropics/skills | `skills/brand-guidelines` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt` in skill folder) |
| 32 | `webapp-testing` (`skills/webapp-testing/`) | https://github.com/anthropics/skills | `skills/webapp-testing` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt` in skill folder); includes `scripts/` and `examples/` |

## Second-install notes

- All 26 source paths above existed exactly as specified; no missing or renamed source paths, and no duplicate folder names.
- Animation skills were copied whole: `review-animations` includes `STANDARDS.md`; `improve-animations` includes `AUDIT.md` and `PLAN-TEMPLATE.md` (no `RECIPES.md` exists in those source folders).
- The original six skill folders were not modified by this install.

## Third install — 3 performance skills (2026-12-05)

Install date: **2026-12-05**. Each repository below was cloned once with `git clone --depth 1` on 2026-12-05 into a scratch directory outside the project (`C:\Users\MSI\AppData\Local\Temp\opencode\skills-perf`), the requested skill folder(s) were copied complete into `skills/`, each source repository's `LICENSE` was copied into the installed skill folder as `LICENSE`, and no scratch clones were left inside the project.

| Source repository | Commit hash (`git rev-parse HEAD`) | License (as found) | Skills installed from it |
| --- | --- | --- | --- |
| https://github.com/addyosmani/agent-skills | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied to each skill) | `performance-optimization` |
| https://github.com/dembrandt/dembrandt-skills | `71f0230e80ce78d78f1684b21c6769bfafe213ff` | MIT (repo `LICENSE` copied to each skill) | `performance-and-web-vitals` |
| https://github.com/secondsky/claude-skills | `14966c3024f48eea0386eb970b230ea0f4bebd33` | MIT (repo `LICENSE` copied to each skill) | `web-performance-optimization` |

| # | Skill (install path) | Source repository | Source path in repository | Commit hash (`git rev-parse HEAD`) | License (as found) |
| --- | --- | --- | --- | --- | --- |
| 33 | `performance-optimization` (`skills/performance-optimization/`) | https://github.com/addyosmani/agent-skills | `skills/performance-optimization` | `57d90c8b288b6d87787e6451f24af6e095ef4488` | MIT (repo `LICENSE` copied); includes `references/optimization-patterns.md` and `references/shared/performance-checklist.md` |
| 34 | `performance-and-web-vitals` (`skills/performance-and-web-vitals/`) | https://github.com/dembrandt/dembrandt-skills | `skills/performance-and-web-vitals` | `71f0230e80ce78d78f1684b21c6769bfafe213ff` | MIT (repo `LICENSE` copied); `SKILL.md` only |
| 35 | `web-performance-optimization` (`skills/web-performance-optimization/`) | https://github.com/secondsky/claude-skills | `plugins/web-performance-optimization/skills/web-performance-optimization` | `14966c3024f48eea0386eb970b230ea0f4bebd33` | MIT (repo `LICENSE` copied); includes `references/compression-monitoring.md` and `references/typescript-advanced.md` |

## Third-install notes

- All three source paths above were verified in the cloned repositories before copying: `performance-optimization` at `skills/performance-optimization` in `addyosmani/agent-skills` (same commit as the second-install Addy Osmani skills); `performance-and-web-vitals` at `skills/performance-and-web-vitals` in `dembrandt/dembrandt-skills` (the `skills/` tree, not `dist/skills/`); and `web-performance-optimization` at the nested plugin path `plugins/web-performance-optimization/skills/web-performance-optimization` in `secondsky/claude-skills`.
- Each skill folder was copied whole, plus the source repository `LICENSE` copied into each installed skill folder. No skill folder exceeded 20 MB (largest: `performance-optimization`, ~0.04 MB), so no asset folders were skipped.
- The previously installed 32 skill folders were not modified by this install. Total skill count after this install: 35.
