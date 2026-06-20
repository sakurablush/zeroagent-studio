> **Moved.** Canonical skills live in [`.cursor/skills/`](../../skills/).

| Skill | Purpose |
|-------|---------|
| `pre-commit-ci` | `npm ci` + `npm run ci` gate (audit, coverage 100%) |
| `ship-patch` | Branch → implement → gate → review → release |
| `review-before-merge` | CI + architecture + Bugbot + security |
| `release-versioning` | SemVer, CHANGELOG, deploy |
| `add-brain-provider` | New engine + Prometheus labels + tests |
| `add-browser-tool` | Client tool + DAG + tests |

Rules: [`.cursor/rules/`](../rules/) — especially `zeroagent-engineer`, `zeroagent-test-engineer`, `pre-commit-quality-gate`.
