import { expect, it } from "vitest";
import { addPost, addTasks, createRun, taskBoardText, type Brief } from "../src/shared/collab";
import { focusBoard, recentBoard } from "../src/shared/focus";
import * as en from "../src/shared/prompt";
import * as zh from "../src/shared/prompt-zh";
import * as hant from "../src/shared/prompt-zh-hant";

const now = new Date(0).toISOString();
const brief: Brief = { title: "release", goal: "ship", requirements: [], constraints: ["NO PUSH"], acceptance: ["CHECK"], outOfScope: [], userConfirmation: "yes" };
const role = { name: "ui", instructions: "UI only", folders: ["ui"] };
function sample() {
  const run = createRun({ id: "R1", workspaceId: "w", leadAgentId: "lead", mode: "team", planApproval: true, title: "r", now });
  const r = addTasks(run, [
    { title: "dependency", role: "api" },
    { title: "mine", role: "ui", after: ["1"], files: ["ui/page"], detail: "full requirements" },
    ...Array.from({ length: 30 }, () => ({ title: "unrelated", role: "other" })),
  ], "lead", now).run;
  r.tasks[0].state = "done";
  r.tasks[0].result = "dependency proof";
  r.tasks[1].feedback = "retry carefully";
  return r;
}
for (const mod of [en, zh, hant]) it("keeps full assigned scope, constraints, dependency and approval in large teams", () => {
  const r = sample();
  const before = JSON.stringify(r);
  const text = mod.teamKickoffPrompt(r, brief, [role, { ...role, name: "api", instructions: "not for ui" }], role, mod.roleHeader(role));
  for (const word of ["NO PUSH", "CHECK", "UI only", "ui/page", "full requirements", "retry carefully", "dependency proof", '"plan"', '"claim"', '"focus"', '"task"']) expect(text).toContain(word);
  expect(text).not.toContain("not for ui");
  expect(text).not.toContain("unrelated");
  expect(JSON.stringify(r)).toEqual(before);
});
it("falls back to full board when there is no work or a dependency is missing", () => {
  const r = sample();
  expect(focusBoard(r, "review", "en")).toBe(taskBoardText(r));
  r.tasks[1].deps.push("T999");
  expect(focusBoard(r, "ui", "en")).toBe(taskBoardText(r));
});
it("prioritizes ownership and preserves blocked work and a path to full history", () => {
  let r = sample();
  r.tasks[0].state = "todo";
  expect(focusBoard(r, "ui", "en")).toContain("T1");
  Object.assign(r.tasks[2], { state: "doing", owner: "a", detail: "held work" });
  expect(focusBoard(r, "ui", "en", "a")).toContain("held work");
  for (let i = 0; i < 8; i++) r = addPost(r, { agentId: "lead", author: "lead", kind: "note", text: i === 1 ? "T2 hold" : "note" + i, to: [], files: [] }, now).run;
  const before = JSON.stringify(r);
  const preview = recentBoard(r, "en", "ui");
  expect(preview).toContain("T2 hold");
  expect(preview).toContain("note7");
  expect(preview).not.toContain("note0");
  expect(preview).toContain('"since":0');
  expect(JSON.stringify(r)).toEqual(before);
});
