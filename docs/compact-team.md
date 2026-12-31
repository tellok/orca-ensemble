# Compact Team reads

Use full `agent-team status` on entry and on policy changes. Wait for events.
For a snapshot use `agent-team status '{"view":"delta"}'`, then supply the returned
runId and cursor on later delta requests. Outside the team use `orca-ensemble delta RUN_ID [cursor]`.
A cursor belongs to one run. A snapshot has no history. Follow more pages, and
refresh full state on reset. These reads do not consume mail or authorize work.

Team inbox and focus previews summarize long member findings and updates
by showing their beginning and end. Questions, answers, approvals, lead instructions
and original records remain intact. Before review or action, read relevant originals
with `agent-team board '{"post":11}'` (lead) or `agent-team read '{"post":11}'`
(member). Follow offset prompts to END. Report conclusions and evidence paths.
Full board and task reads remain available.

Only new Team dispatches with an explicitly reviewed local worker-goals.json
entry for the exact preset ID and goal use shorter instructions. Missing or stale
entries keep the full policy. Read the original via `agent-team read '{"view":"goal"}'`.
