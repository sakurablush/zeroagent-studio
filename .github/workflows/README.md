# GitHub Actions workflows

| Workflow | File                         | Docs                                      |
| -------- | ---------------------------- | ----------------------------------------- |
| CI       | [`ci.yml`](ci.yml)           | [CI and automation](../../docs/CI-AND-AUTOMATION.md) |
| Deploy   | [`deploy.yml`](deploy.yml)   | [DEPLOYMENT.md](../../docs/DEPLOYMENT.md) |
| Release  | [`release.yml`](release.yml)   | [RELEASE-CHECKLIST.md](../../docs/RELEASE-CHECKLIST.md) |
| CodeQL   | [`codeql.yml`](codeql.yml)   | [CI and automation](../../docs/CI-AND-AUTOMATION.md#codeql) |
| Labeler  | [`labeler.yml`](labeler.yml) | [CI and automation](../../docs/CI-AND-AUTOMATION.md#labels) |

**Dependabot:** [`../dependabot.yml`](../dependabot.yml)

**Issue templates:** [`../ISSUE_TEMPLATE/`](../ISSUE_TEMPLATE/)

**Funding:** [`../FUNDING.yml`](../FUNDING.yml) — Bitcoin, Ethereum, Litecoin, Dogecoin (same addresses as sibling repos banal / lastcall / shieldkit).

There is **no npm publish workflow** — ZeroAgent Studio is a static browser app deployed to GitHub Pages only. Pushing a `v*` tag triggers **Release** (CI + GitHub Release notes from CHANGELOG).
