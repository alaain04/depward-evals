# depward-evals

Regression eval cases for depward (phase 4 spec V). Each case is a branch holding only the
fixture's `repo/` from `labs/05-remediation-rounds/data/fixtures/<case>` of misi-agentic-v2:

| branch | what it exercises |
| --- | --- |
| `h5-two-migrations` | Express 4 to 5 and Jest 29 to 30, independent migrations |
| `h6-cross-migrations` | TypeScript app whose upgrades constrain each other; one target unreachable |
| `h7-introduced` | an upgrade that introduces a risk (stale override) |
| `h8-replace` | a package replacement (request to axios) |

The hidden tests and labels stay in the lab; the runner is `mise run evals:regression`
(config `apps/agentic/evals/regression.yaml`). The case branches are copies of the lab
fixtures: change the fixture in the lab, then publish it again.
