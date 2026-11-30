# Configure native OMP reviewers

Run only for an explicit setup request. Resolve the selected OMP machine, profile and effective launch root, and use [native model discovery and local configuration](../../toolchain/references/models.md) sections 1-4. Check tmux, Ripwire, the actual OMP LSP root for each relevant language, and the installed tuicr CLI and live session support. Reuse the authorized [tool installation procedure](../../toolchain/references/machine-setup.md) for a selected missing dependency; don't install as part of review. Do not enable `/vibe`, eager workers, per-call model overrides, prewalk, or new login/service flows.

| OMP agent | Local `modelRoles` key | Starting choice |
|---|---|---|
| `review-critic` | `review_critic` | strong, use current `slow` selection if eligible |
| `review-programmer` | `review_programmer` | capable, use current `task` selection if eligible |
| `review-architect` | `review_architect` | strong |
| `review-theorist` | `review_theorist` | strong |
| `review-security` | `review_security` | strong |

1. Discover enabled and available models on the actual machine where the reviewers will run. Propose the five concrete selectors side by side; use existing owner-approved selections where applicable. For a material choice use one `ask` for accepting the proposal or keeping settings unchanged. Never hardcode provider IDs in the kit; one model may serve several separate roles. Keep existing review aliases unless the user requests changing those exact assignments.
2. Use `omp config path` to resolve the selected user agent directory, or an explicitly selected project `.omp` scope. Install the five templates from [agents](../agents/) into that scope's `agents/` directory. Check effective shadowing and `task.disabledAgents`, `task.agentModelOverrides`, and agent-specific prewalk/advisor settings. Do not overwrite an existing conflicting definition or change unrelated state. Back up affected local config privately and merge only the five approved keys into the effective `modelRoles` record using native writes and the storage rules in the toolchain reference. Preserve `DEFAULT`, `PLAN`, `SLOW`, and `TASK`.
3. Read the effective role map and overrides back and verify all five named agents in the native Agent Hub in a fresh session at the actual root. Check that the reviewed scope can resolve a real source symbol in LSP; a binary found on PATH is not LSP proof. Do not make an inference call during setup. In actual review report native serving model/fallback when available; unexpected fallback stops additional dispatch until resolved. Missing metadata is unverified routing, not evidence of a model or cost.

Custom role support and storage come from [OMP native agent discovery](https://github.com/can1357/oh-my-pi/blob/v19.2.1/docs/task-agent-discovery.md). [Vibe](https://github.com/can1357/oh-my-pi/blob/v19.2.1/docs/vibe-mode.md) uses two bundled tiers and persistent worker contexts, not these five definitions. Do not substitute it for independent or follow-up quorum passes.
