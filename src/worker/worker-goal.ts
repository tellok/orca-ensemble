import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Team } from "../shared/team";
import { inLanguage, type PromptLanguage } from "../shared/modes";

// A human-reviewed worker policy is valid for exactly one preset revision.
// Never infer which lines are optional from headings, length or natural language.
export function policyKey(team: Team): string {
  return createHash("sha256").update(JSON.stringify([team.preset?.id, team.goal])).digest("hex");
}

export async function workerTeam(team: Team, lang: PromptLanguage,
  file = join(homedir(), ".orca-ensemble", "worker-goals.json")): Promise<Team> {
  if (!team.preset?.id || !team.goal.trim()) return team;
  try {
    const config = JSON.parse(await readFile(file, "utf8"));
    const policy = config?.version === 1 && config.policies?.[policyKey(team)];
    if (typeof policy !== "string" || !policy.trim()) return team;
    const hint = inLanguage(lang, "Full team policy if needed", "有疑问时查团队规则全文", "有疑問時查團隊規則全文");
    return { ...team, goal: policy.trim() + "\n" + hint + ": agent-team read '{\"view\":\"goal\"}'" };
  } catch {
    return team;
  }
}
