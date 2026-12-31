import { previewPost, boardPage, mayTake, postLine, taskBoardText, taskDetail, taskLine, taskReady, type Run } from "./collab";
import { inLanguage, MEMBER_TOOLS, type PromptLanguage } from "./modes";

// A view only. Claims, approvals, dispatch and the authoritative board still use the original Run.
export function focusBoard(run: Run, role: string, lang: PromptLanguage, agentId?: string): string {
  const held = run.tasks.filter(t => t.state === "doing" && (agentId ? t.owner === agentId : t.role?.toLowerCase() === role.toLowerCase()));
  const ready = run.tasks.filter(t => taskReady(run, t) && mayTake({ role }, t));
  const assigned = ready.filter(t => t.role !== null);
  const blocked = run.tasks.filter(t => t.state === "todo" && t.role !== null && mayTake({ role }, t) && !taskReady(run, t));
  const primary = held[0] ?? assigned[0] ?? ready[0] ?? blocked[0];
  if (!primary) return taskBoardText(run, lang);
  const deps = new Set(primary.deps);
  const related = run.tasks.filter(t => deps.has(t.id));
  if (related.length !== deps.size) return taskBoardText(run, lang);
  const others = [...held, ...assigned, ...blocked].filter(t => t !== primary);
  const read = MEMBER_TOOLS.read;
  return [
    inLanguage(lang, "Partial view only. Check latest instructions and locks before work. Read other tasks in full before taking them.",
      "仅展示局部。先核最新指令和文件锁，接其他任务前读取该卡全文。",
      "僅展示局部。先核最新指令和檔案鎖，接其他任務前讀取該卡全文。"),
    taskDetail(run, primary, lang),
    ...related.map(t => taskLine(run, t, lang)),
    ...others.map(t => t.id + " " + t.title),
    inLanguage(lang, "Dependencies may be abbreviated. Full task / full board for review or uncertainty",
      "依赖可能有截断。单卡全文 / 复验或有疑问时查全板", "依賴可能有截斷。單卡全文 / 複驗或有疑問時查全板") +
      ` \`${read} '{"task":"${primary.id}"}'\` / \`${read}\``,
  ].join("\n");
}

// Preview only. Never mark an unseen post read. Addressed mail and plan verdicts are
// delivered by withMail, independently of this window. Explicit since retains pagination.
export function recentBoard(run: Run, lang: PromptLanguage, role?: string): string {
  const start = run.posts.at(-6)?.seq ?? 0;
  const hint = inLanguage(lang,
    "Recent posts only. Check earlier decisions if relevant or unclear before editing",
    "仅最近帖子。涉及历史决策或有疑问时，动手前回查",
    "僅最近貼文。涉及歷史決策或有疑問時，動手前回查");
  const page = boardPage({ ...run, posts: run.posts.slice(-5).map(p => previewPost(p, lang, "read")) }, start, Infinity);
  // Also surface earlier lead decisions mentioning this role's open work, even
  // when the lead posted them as public notes rather than addressed mail.
  const ids = new Set(run.tasks.filter(t => t.role && role && mayTake({ role }, t) &&
    (t.state === "doing" || t.state === "todo")).map(t => t.id));
  const decisions = run.posts.filter(p => p.seq <= start && p.author === "lead" &&
    (p.text.match(/T[0-9]+/gi) ?? []).some(id => ids.has(id.toUpperCase())));
  return decisions.map(p => postLine(p, lang) + "\n").join("") + (start ? hint + ` (#1–${start}): ${MEMBER_TOOLS.read} '{"view":"focus","since":0}'\n` : "") + page.text;
}
