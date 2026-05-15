import { AutomationDecision, RiskLevel } from "./domain.js";

export interface RiskInput {
  text: string;
  forbiddenTopics: string[];
  unsupportedClaims: string[];
  platformRiskLevel: RiskLevel;
  accountRiskLevel: RiskLevel;
}

export interface RiskResult {
  decision: AutomationDecision;
  riskScore: number;
  reasons: string[];
}

export function evaluateRisk(input: RiskInput): RiskResult {
  const reasons: string[] = [];
  let riskScore = 0;
  const normalizedText = input.text.toLowerCase();

  for (const topic of input.forbiddenTopics) {
    if (normalizedText.includes(topic.toLowerCase())) {
      reasons.push(`forbidden_topic:${topic}`);
      riskScore += 80;
    }
  }

  if (input.unsupportedClaims.length > 0) {
    reasons.push("unsupported_claims");
    riskScore += 30;
  }

  riskScore += riskLevelScore(input.platformRiskLevel);
  riskScore += riskLevelScore(input.accountRiskLevel);
  riskScore = Math.min(riskScore, 100);

  if (riskScore >= 70) {
    return { decision: AutomationDecision.Block, riskScore, reasons };
  }

  if (riskScore >= 35) {
    return { decision: AutomationDecision.Review, riskScore, reasons };
  }

  return { decision: AutomationDecision.Auto, riskScore, reasons };
}

function riskLevelScore(level: RiskLevel): number {
  switch (level) {
    case RiskLevel.Critical:
      return 60;
    case RiskLevel.High:
      return 35;
    case RiskLevel.Medium:
      return 15;
    case RiskLevel.Low:
      return 0;
  }
}

