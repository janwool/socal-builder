import {
  ActionType,
  AutomationDecision,
  AutomationPolicy,
  decideAutomation,
  evaluateRisk,
  Persona,
  Platform,
  PlatformAccount,
  RiskLevel
} from "@social-auto/core";

export interface RiskGateInput {
  persona: Persona;
  account: PlatformAccount;
  policy: AutomationPolicy;
  actionType: ActionType;
  draftText: string;
  sourceEvidence: string[];
  riskHints: string[];
}

export interface RiskGateResult {
  decision: AutomationDecision;
  riskScore: number;
  reasons: string[];
  requiredReviewFields: string[];
}

export class RiskGate {
  evaluate(input: RiskGateInput): RiskGateResult {
    const unsupportedClaims = input.riskHints
      .filter((hint) => hint.startsWith("unsupported_claim"))
      .map((hint) => hint.replace(/^unsupported_claim:?/, ""));

    const riskResult = evaluateRisk({
      text: input.draftText,
      forbiddenTopics: input.persona.avoidTopics,
      unsupportedClaims,
      platformRiskLevel: platformRiskLevel(input.account.platform),
      accountRiskLevel: input.account.riskLevel
    });

    const reasons = [...riskResult.reasons];
    const requiredReviewFields: string[] = [];

    if (unsupportedClaims.length > 0) {
      requiredReviewFields.push("sourceEvidence");
    }

    if (input.sourceEvidence.length === 0 && looksFactual(input.draftText)) {
      reasons.push("missing_source_evidence");
      requiredReviewFields.push("sourceEvidence");
    }

    const policyDecision = decideAutomation(
      input.policy,
      input.account,
      input.actionType,
      riskResult.riskScore
    );

    const evidenceDecision =
      requiredReviewFields.length > 0 ? AutomationDecision.Review : AutomationDecision.Auto;
    const decision = mostRestrictiveDecision(
      mostRestrictiveDecision(riskResult.decision, policyDecision),
      evidenceDecision
    );

    return {
      decision,
      riskScore: riskResult.riskScore,
      reasons,
      requiredReviewFields: Array.from(new Set(requiredReviewFields))
    };
  }
}

function platformRiskLevel(platform: Platform): RiskLevel {
  switch (platform) {
    case Platform.TikTok:
    case Platform.Facebook:
      return RiskLevel.Medium;
    case Platform.X:
      return RiskLevel.Medium;
    case Platform.Reddit:
      return RiskLevel.Low;
  }
}

function mostRestrictiveDecision(
  a: AutomationDecision,
  b: AutomationDecision
): AutomationDecision {
  const rank = {
    [AutomationDecision.Auto]: 0,
    [AutomationDecision.SuggestOnly]: 1,
    [AutomationDecision.Review]: 2,
    [AutomationDecision.Block]: 3
  };

  return rank[a] >= rank[b] ? a : b;
}

function looksFactual(text: string): boolean {
  return /\b\d+%|\b\d+x\b|\bguarantee[ds]?\b|\badoption\b/i.test(text);
}
