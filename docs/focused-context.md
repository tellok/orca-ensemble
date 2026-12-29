# Team member context in the tellok fork

Based on DueGin v0.5.39. Use the exact Git revision when installing. Only one Ensemble publisher may be active because both use the same agent-team shim and current.json. Preserve the old run directory, presets and settings when changing publishers. Do not run two schedulers on one store.

In Team mode, more than 12 tasks or more than 6 roster entries enables focused kickoff. The member gets the full brief, existing system constraints and role, roster names, one detailed task, dependency lines, other role task references and ready IDs. Missing work or broken dependencies fall back to the full board. The authoritative run and the scheduling logic are unchanged.

- `agent-team read '{"view":"focus"}'` returns scoped tasks, ready IDs, claims, a recent preview and earlier lead posts mentioning open role task IDs. Mail and verdict delivery remain active. Preview does not advance the board cursor. Public history outside that window can contain further instructions. Check it before acting when a constraint or decision is unclear.
- `agent-team read '{"task":"T1"}'` retrieves full task scope, feedback, results and plan.
- `agent-team read '{"view":"focus","since":0}'` pages through history with scoped task context. Follow the page cursor.
- `agent-team read` keeps the full task board for reviews and diagnosis. Existing clients keep their default behavior.

Run npm ci, npm run typecheck, npm test and npm run build. Commit dist with source. Compare matched workloads by kickoff characters, first input tokens, uncached input, subsequent read volume, handoff failures, stalled tasks and independent review outcomes. Raw characters are not billed tokens. Do not publish private prompts, logs or presets.

## Reviewed worker instructions for Team kickoffs

A new Team member can receive a shorter, manually reviewed policy while the lead
keeps the complete preset goal. Put a private JSON file at
`~/.orca-ensemble/worker-goals.json` with shape
`{"version":1,"policies":{"<key>":"<reviewed worker instructions>"}}`.
The key is the lowercase SHA-256 hex digest of the UTF-8 bytes of
`JSON.stringify([preset.id, preset.team.goal])`, including whitespace in the goal.
Keep all applicable business constraints, approvals, evidence requirements,
escalation limits, and safety rules in the reviewed text. This mapping is local
to the host. Keep it out of version control.

An absent, invalid, blank or unmatched entry keeps the original prompt. Changing
the goal requires reviewing the new revision. Deleting its entry restores the
full prompt for future launches. The confirmed brief, role restrictions and
task context still travel with the kickoff. Reused sessions retain role updates.
Members can request the current full policy with
`agent-team read '{"view":"goal"}'` without consuming the board's unread posts.

## Decisions before an idle Team waits

The bounded continuation, inline wait result and round-end notice ask the lead to
consolidate outstanding user choices in the main chat. Include affected tasks,
options, a recommendation with reasoning and impact, permission boundaries and
a reply template. Separate missing evidence and downstream dependencies from
actual choices. Continue authorized independent work. Recommendations grant
no permission. The lead interprets replies under existing project approvals.
No additional model polling or automatic approval is introduced.

For an opted-in run parked before decision prompts existed, use
`orca-ensemble progress <full-lead-id> <run-id> decisions` once. This requests
a read-only digest from an idle lead and records a tasks/notify event with
subject `decisions` on delivery. A successful command can mean queued.
Check the user-visible reply separately. No existing run is opted in by this
command. The checkpoint prevents repeated catch-ups across sweeps or reloads.
