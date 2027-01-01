import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { isChinese, type PromptLanguage } from "../shared/modes";

// Snapshot at lead creation. A plugin reload must not change an existing team's contract.
export const hasBenchmarkSkill = () => existsSync(join(homedir(), ".agents/skills/performance-testing-benchmark/SKILL.md"));

export function skillCheck(lang: PromptLanguage): string {
  return isChinese(lang)
    ? "方案、审批、派单、交接和验收均须明示并核对适用技能的环境、权限和证据要求。"
    : "State and verify applicable skill requirements for environment, permissions and evidence in plans, approvals, assignments, handoffs and acceptance.";
}

export function skillPolicy(lang: PromptLanguage, lead: boolean): string {
  const common = isChinese(lang)
    ? "执行、评审和验收前重读适用技能，对照用户原话核查任务卡与实证。正式性能测试或前后对比按 performance-testing-benchmark，默认独立临时 GitHub Actions 仓库。明确平台、可见性、runner、传输授权。仅用户明确指定才改本机，离线、同机、Docker 或批准实施均不代表指定本机。保留原库提交推送限制，单独核实临时库权限。仅已核实公开的 GitHub 源且全部材料可公开并获授权才建 PUBLIC（ubuntu-latest），其余合规来源按技能用 PRIVATE，私有不代表获准外传。冲突、权限或可见性不明先停相关步骤并上报，继续独立工作。核对运行标识、实际环境、同机配对原始样本、正确性、阈值及清理证据。普通功能测试照常，试跑不作性能验收。"
    : "Before execution, review and acceptance read applicable skills and check tasks and evidence against user instructions. Formal benchmarks and performance comparisons follow performance-testing-benchmark. Default to a separate temporary GitHub Actions repo. Specify platform, visibility, runner and transfer permission. Local requires explicit user choice, never inferred from offline, same host, Docker or implementation approval. Preserve source commit/push limits. Check temporary repo permissions separately. PUBLIC (ubuntu-latest) only for verified public GitHub sources with all materials cleared and authorized for publication. Other eligible sources use PRIVATE, which grants no transfer permission. Resolve conflicts or unclear permissions/visibility before affected steps, continuing independent work. Verify run IDs, actual environment, raw paired same-host samples, correctness, thresholds and cleanup. Ordinary functional tests proceed normally. Dry runs cannot certify performance.";
  return lead ? skillCheck(lang) + "\n" + common : common;
}
