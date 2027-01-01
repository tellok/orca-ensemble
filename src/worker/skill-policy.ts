import { inLanguage, type PromptLanguage } from "../shared/modes";

export function skillCheck(lang: PromptLanguage): string {
  return inLanguage(lang,
    "Carry applicable constraints, their sources, scope and required evidence through planning, approval, assignment, handoff and acceptance.",
    "方案、审批、派单、交接和验收时，传递适用约束、来源、范围和证据要求。",
    "方案、審批、派單、交接和驗收時，傳遞適用約束、來源、範圍和證據要求。",
  );
}

export function skillPolicy(lang: PromptLanguage, lead: boolean): string {
  const common = inLanguage(lang,
    "At each phase change and before execution, review or acceptance, check the user's words, project rules, applicable skills and actual permissions. Keep binding limits. Never broaden them without grounds, apply them to other targets or carry temporary planning limits into execution by default. Implementation approval grants no extra permissions. Verify outcomes against evidence. Cite conflicting sources and pause only affected actions until resolved. Continue independent authorized work.",
    "阶段切换及执行、评审、验收前，按用户原话、项目规则、适用技能和实际权限重新核实。保留有效限制，不得无依据扩大、跨对象套用或将规划期临时限制自动沿用至实施。批准实施不授予额外权限。按实证验收。冲突时说明各方来源，解决前只暂停相关操作，继续其他已授权工作。",
    "階段切換及執行、評審、驗收前，按使用者原話、專案規則、適用技能和實際權限重新核實。保留有效限制，不得無依據擴大、跨對象套用或將規劃期臨時限制自動沿用至實施。批准實施不授予額外權限。按實證驗收。衝突時說明各方來源，解決前只暫停相關操作，繼續其他已授權工作。",
  );
  return lead ? skillCheck(lang) + "\n" + common : common;
}
