import { expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { policyKey, workerTeam } from "../src/worker/worker-goal";
import { checkTeam } from "../src/shared/team";
import { promptsFor } from "../src/shared/prompts";

const parsed = checkTeam({ version: 1, name: "test", preset: {id: "p-test", name: "test"}, mode: "team",
  goal: "lead routing\nNO PUSH", lead: { agent: "codex" }, roles: [{name: "reader", agent: "codex"}] });
if (!parsed.ok) throw Error(parsed.errors.join(","));
const team = parsed.team;
const config = () => join(mkdtempSync(join(tmpdir(), "worker-goal-")), "policy.json");
it("falls back to the full goal on absent, broken, blank, stale or mismatched policy", async () => {
  const path = config();
  for (const body of [null, "{", JSON.stringify({version: 1, policies: {[policyKey(team)]: " "}})]) {
    if (body) writeFileSync(path, body);
    expect(await workerTeam(team, "zh", path)).toBe(team);
  }
  writeFileSync(path, JSON.stringify({version: 1, policies: {[policyKey(team)]: "NO PUSH"}}));
  for (const changed of [{...team, goal: team.goal + " NO NETWORK"}, {...team, preset: undefined}, {...team, preset: {id:"other",name:"test"}}])
    expect(await workerTeam(changed, "zh", path)).toBe(changed);
});
it("retains the original lead goal and worker restrictions in each language", async () => {
  const path = config();
  writeFileSync(path, JSON.stringify({version: 1, policies: {[policyKey(team)]: "NO PUSH"}}));
  for (const lang of ["zh", "en", "zh-Hant"] as const) {
    const P = promptsFor(lang);
    const startup = await workerTeam(team, lang, path);
    const text = P.memberStartPrompt(startup, {name: "reader", instructions: "READ ONLY", folders: ["docs"]}, "T1 verify");
    for (const part of ["NO PUSH", "READ ONLY", "docs", "T1 verify", '"view":"goal"']) expect(text).toContain(part);
    expect(text).not.toContain("lead routing");
    expect(P.orchestratorPrompt(team, "test")).toContain(team.goal);
  }
});
