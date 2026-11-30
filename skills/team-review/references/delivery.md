# Finish a team review

## Select the outcome

If the request did not already choose, use one native `ask` with `plan` (preselected, local only) and `draft` (prepare a GitHub/GitLab pending review). Show the bound target and counts of confirmed, refuted, and unresolved findings. Timeout takes the safe plan route; cancellation leaves only the existing local record. Selecting a route never applies fixes or submits comments. Persist the route so resume does not repeat the question.

## Produce the repair plan

For each confirmed fixable cause, ask a relevant role for the narrowest change. An independent role checks the proposed plan against affected callers, the intended and existing contracts, and the minimum regression check. Fold overlapping files, contracts, lock ownership, and transactions into one group with one execution owner. Set explicit dependencies for groups that cannot land independently. Distinguish accepted nits from required changes; unresolved questions are not fix instructions.

Write `plan.md` with the bound snapshot, explicit preserved behavior and ordered groups. Each group gives finding IDs, cause, files and symbols, change steps, affected consumers, observable before/after criteria, the focused test and its verification owner. Write the precise blocker or approval requirement if behavior must change beyond the defect. If no fix qualifies, record that fact and keep any unresolved questions visible. No source change in this route.

## Apply the plan

Only on explicit implementation authorization. Resolve the artifact and its owning tracked task. Check the current target against the recorded snapshot, reusing receipts on unchanged paths. If drift touches a finding, affected caller, rule or contract, revalidate that group on the new snapshot before edits; never apply stale anchors as a blind patch. Dispatch independent groups through native OMP `task`, with exact files, acceptance criteria and the [bounded task handoff](../../toolchain/templates/task-handoff.md). Use one integration owner; combine inseparable groups and sequence real dependencies. Follow the project's scoped patch and delivery policy.

After the last edit, the assigned verification owner runs the named focused checks once and asks an independent reviewer to inspect the repair delta and affected callers, not rerun the five-role hunt. If the repair expands the relevant scope, review those new paths before closing. Record per-finding `fixed`, `still_open` or `not_applied`, exact check evidence, and the resulting snapshot in the private record. Reconcile Backlog. No implicit push or remote comment submission.

## Prepare a forge draft

1. Keep the local debate pane and record untouched. Render a clean `draft.md` and machine-input array: one final comment per confirmed cause on the current diff, plus explicit, source-grounded unresolved questions only when the author can answer them. If no comments qualify, record that and do not create an empty remote draft. No debate IDs, private paths, task IDs, role transcripts or secrets in any destination payload. Use one author (the reviewer's actual account), not fabricated forge identities. Review-level notes may summarize verified scope and limits.
2. Resolve the current GitHub PR/GitLab MR identity, exact head/base and review account using permitted `gh`/`glab` reads. Check the native pending/draft set on the forge; do not mutate or reuse an unrelated pending review. Fail closed on a changed diff, unavailable read, existing unrelated pending state, invalid inline position or ambiguous target. Keep the exact preview locally in those cases. Do not convert inline failures to public fallback comments.
3. Open a separate **native forge** pane using `tuicr pr <verified-url>` or `tuicr mr <verified-url>`. Verify the active slug from `tuicr review list` belongs to that pane and forge, not the local debate pane. Require supported Draft mode and external live reload. Stage only the reviewed public payload by running `node <skill-dir>/sync-comments.mjs draft <exact-forge-slug> < <draft-comments.json>` at the authorized checkout. Inspect `tuicr review comments` and the pane's `:summary`: the complete draft set must match the preview. Do not clear or submit another person's comments, or existing local drafts outside this set. The helper never submits or deletes.
4. Give the owner the exact pane and `:submit draft` action. Recheck the snapshot and final draft set before handoff; if the forge head or comments change before submit the owner must stop and refresh. GitHub stores a pending review; GitLab stores unpublished draft notes. Confirm the remote state with permitted readback before marking a forge draft saved. To recover a partial/uncertain result, inspect native remote and local state before any retry; do not blindly replay. Never run `:submit comment`, `approve`, `request-changes` or publish the drafts from this skill.

[tuicr commands and draft action](https://github.com/agavra/tuicr/blob/v0.29.0/docs/KEYBINDINGS.md) and [GitLab draft behavior](https://github.com/agavra/tuicr/blob/v0.29.0/docs/GITLAB.md) are versioned upstream contracts; verify the installed release and target host support them.

## Artifacts and Backlog

Use `<owning-workspace>/.local/review/<verified-task-id>/<review-id>/`; without an assigned task use `<checkout>/.local/review/untracked/<review-id>/`. Resolve canonical roots before mutation; use safe path components, no links escaping the root and private permissions. Ensure the path is excluded locally from Git using the repository's effective local excludes (or a private owner-approved directory outside Git if local exclusions aren't allowed); never edit tracked ignore policy for a specific review. Do not copy auth material, secrets or unrelated source into the retained record. Backlog is the lifecycle index; link to this private evidence from the tracker, never the other way into public delivery.

- `review.json`: version, repo/checkout, scope and patch digest, base/head, target identity, local tuicr session, model/role runs and coverage, role reports, discussion events and tuicr receipts, reviewer roles, claims/verdicts, delivery choice and check evidence. Commit each batch/event to this private record atomically (temporary file and rename); only the coordinator writes. Persist the intent first, then the actual tuicr receipt. Resume by reading the record and native comments before dispatch or replay. A changed diff gets a new review ID. A completed role or emitted event must not run twice on resume.
- `report.md`: coverage, confirmed issues, refutations, questions, blockers and next owner; include the review snapshot. On completion, also save the actual local tuicr comment JSON export, excluding unrelated user conversations from the team's exported discussion.
- `plan.md` for the local route; `draft.md` and `draft-comments.json` for forge preview. Run the existing `no-ai-slop` substantive-writing pass once where applicable; preserve proof and IDs in private material.

Read the latest owning task and [native lifecycle guidance](../../backlog/references/execution.md). If missing, unassigned, or a review of someone else's PR/MR without assigned tracker work, continue the private review without creating/moving their task. Only the coordinator updates assigned work via native Backlog CLI/MCP at the owning root. Do not create project statuses. Map the following facts to the configured policy:

| Fact | Tracker update |
|---|---|
| Review started | Record bound artifact and actual assignment; change state only if configured entry gates are met. |
| Fixes needed | Link plan and evidence; return an assigned task to the configured rework/active state if policy permits. Record blockers otherwise. |
| Fixes checked | Record delta evidence and next review owner; enter the configured review state only once its real conditions are met. |
| Draft prepared / confirmed pending on forge | Record the distinct observed state and next owner. Neither is publication, approval or `Done`. |
| Accepted | Follow actual AC/DoD and delivery gates; only then allow `Done`. |

When no state maps, log the factual outcome in notes and retain the last truthful configured state. Read back the native update; on error record last verified state and next action, not a fictitious transition. Do not put review reports, private paths or task IDs in shared comments.
