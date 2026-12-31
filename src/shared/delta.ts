import { pendingPlans, leadInbox, postLine, type Run } from "./collab";

// Read-only snapshot. The cursor belongs to the caller, never the mailbox.
export function deltaStatus(run: Run, after?: number, runId?: string): string {
  const reset = (runId !== undefined && runId !== run.id) ||
    (after !== undefined && (after > run.eventSeq || after + 1 < (run.events[0]?.seq ?? run.eventSeq + 1)));
  const events = reset || after === undefined ? [] : run.events.filter(e => e.seq > after);
  const page = events.slice(0, 12);
  const cursor = page.at(-1)?.seq ?? run.eventSeq;
  const counts: Record<string, number> = {};
  for (const task of run.tasks) counts[task.state] = (counts[task.state] ?? 0) + 1;
  return JSON.stringify({
    runId: run.id, mode: run.mode, status: run.status, round: run.round, counts,
    working: run.members.filter(m => m.state === "working").map(m => m.role),
    waiting: run.members.filter(m => m.state === "attention").map(m => m.role),
    failed: run.members.filter(m => !m.retired && m.state === "failed").map(m => m.role),
    approvals: pendingPlans(run).map(t => t.id), locks: run.claims.length,
    unread: leadInbox(run).length, lastPost: run.posts.at(-1)?.seq ?? 0,
    cursor, more: cursor < run.eventSeq, reset,
    events: page.map(e => [e.seq, e.component, e.action, e.subject.slice(0, 100)]),
  });
}

export function postPage(run: Run, seq: number, offset = 0, limit = 4000): string | undefined {
  const post = run.posts.find(p => p.seq === seq);
  if (!post || offset > post.text.length) return;
  // Don't split a surrogate pair at a page boundary.
  let end = Math.min(offset + limit, post.text.length);
  if (end < post.text.length && /[\uD800-\uDBFF]/.test(post.text[end - 1])) end++;
  const text = postLine({ ...post, text: post.text.slice(offset, end) }, run.language);
  return text + (end < post.text.length ? `\n→ {"post":${seq},"offset":${end}}` : "\n[END]");
}
