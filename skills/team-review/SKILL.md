---
name: team-review
description: Run five isolated OMP reviewers, debate in tuicr, then plan fixes or prepare a PR/MR draft.
---
# Team review

| Request | Procedure |
|---|---|
| Configure, discover or change reviewers/models | [OMP setup](references/setup.md) |
| Start or resume a review of a local diff or PR/MR | [Review protocol](references/review.md) |
| Apply an existing review plan | [Apply the plan](references/delivery.md#apply-the-plan) |

Example: `/skill:team-review Review this diff for my Backlog task. Show the debate in tuicr.`

Use native OMP `task`, not `/vibe`: the five named agents are separate sessions with different prompts. Required capabilities are named task agents, Ripwire, native LSP where applicable, tmux for the live pane, and tuicr with `review list`, `review add`, `review comments` and external update watching. Use the setup reference for missing capabilities. Check only; no implicit install, config changes, paid smoke calls, authentication, or reduced reviewer count. A supported tool and model selector do not establish coverage or authentication success.

Review reads source and writes private review artifacts, not changes to source. A plan does not authorize repairs. A draft is not a published review, approval, request for changes, merge, or release. The user submits the vetted pending review from tuicr. `ask` selects the local plan or draft preparation; a timeout/cancel cannot send anything to a forge.
