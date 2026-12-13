# Claude Code skills and agents for LunaRise

Picked from ECC (Everything Claude Code) by Affaan Mustafa, https://github.com/affaan-m/ECC,
commit 4adeee6 (2026-11-19). MIT License: see `ECC-LICENSE`. Files are copied unchanged.

## Skills (`skills/`)
| Skill | Use it for |
|---|---|
| verification-loop, production-audit | Checking a change is really done before deploy |
| browser-qa, click-path-audit, e2e-testing | Clicking through the app with Playwright, finding dead buttons |
| canary-watch | Watching the live site after a deploy |
| benchmark | Load time and speed baselines |
| error-handling | Catching errors without hiding them |
| accessibility | Screen readers, contrast, keyboard use |
| make-interfaces-feel-better | UI polish details |
| security-review, web-perimeter-owasp-2025-audit | Security checks of the code and of the live site's headers |
| cost-aware-llm-pipeline | Keeping OpenAI usage cheap |
| search-first | Looking for an existing library before writing code |
| seo, marketing-campaign | Search ranking and the Google Play launch |

## Agents (`agents/`)
code-reviewer, security-reviewer, performance-optimizer, a11y-architect,
seo-specialist, silent-failure-hunter, typescript-reviewer (also for plain JavaScript).
