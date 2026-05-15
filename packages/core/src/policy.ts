import {
  ActionType,
  AutomationDecision,
  AutomationLevel,
  AutomationPolicy,
  PlatformAccount,
  RiskLevel
} from "./domain.js";

const HIGH_RISK_SCORE = 70;
const REVIEW_RISK_SCORE = 35;

export function decideAutomation(
  policy: AutomationPolicy,
  account: PlatformAccount,
  actionType: ActionType,
  riskScore: number
): AutomationDecision {
  const configured = policy.actionSettings[actionType] ?? AutomationDecision.Review;

  if (configured === AutomationDecision.Block) {
    return AutomationDecision.Block;
  }

  if (actionType === ActionType.DirectMessage) {
    return AutomationDecision.Block;
  }

  if (riskScore >= HIGH_RISK_SCORE || account.riskLevel === RiskLevel.Critical) {
    return AutomationDecision.Block;
  }

  if (account.riskLevel === RiskLevel.High || riskScore >= REVIEW_RISK_SCORE) {
    return AutomationDecision.Review;
  }

  if (exceedsLimit(policy.dailyLimits[actionType], account.dailyActionCount)) {
    return AutomationDecision.Review;
  }

  if (exceedsLimit(policy.hourlyLimits[actionType], account.hourlyActionCount)) {
    return AutomationDecision.Review;
  }

  if (account.isNew && isPublishingAction(actionType)) {
    return AutomationDecision.Review;
  }

  if (account.automationLevel <= AutomationLevel.CollectOnly) {
    return actionType === ActionType.Collect ? configured : AutomationDecision.Block;
  }

  if (account.automationLevel === AutomationLevel.DraftOnly) {
    return isDraftAction(actionType) || actionType === ActionType.Collect
      ? configured
      : AutomationDecision.Review;
  }

  if (account.automationLevel === AutomationLevel.ReviewFirst) {
    return isPublishingAction(actionType) ? AutomationDecision.Review : configured;
  }

  if (account.automationLevel === AutomationLevel.LowRiskAuto) {
    return configured === AutomationDecision.Auto ? AutomationDecision.Auto : configured;
  }

  return configured;
}

function isPublishingAction(actionType: ActionType): boolean {
  return actionType === ActionType.PublishPost || actionType === ActionType.PublishComment;
}

function isDraftAction(actionType: ActionType): boolean {
  return actionType === ActionType.DraftPost || actionType === ActionType.DraftComment;
}

function exceedsLimit(limit: number | undefined, count: number): boolean {
  return typeof limit === "number" && count >= limit;
}

