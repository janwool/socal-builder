import { describe, expect, it } from "vitest";
import {
  ActionType,
  AutomationDecision,
  AutomationLevel,
  Platform,
  RiskLevel
} from "@social-auto/core";
import { RiskGate } from "./risk-gate.js";

const now = new Date();

const persona = {
  id: "persona-1",
  matrixId: "matrix-1",
  name: "Careful Builder",
  roleDescription: "A pragmatic product operator.",
  identityBoundary: "Virtual persona only.",
  voiceProfile: "Calm and specific.",
  interests: ["automation", "product"],
  avoidTopics: ["guaranteed crypto trading signal"],
  stableOpinions: ["Automation needs audit logs."],
  createdAt: now,
  updatedAt: now
};

const account = {
  id: "acct-1",
  personaId: "persona-1",
  matrixId: "matrix-1",
  platform: Platform.Reddit,
  handle: "careful_builder",
  automationLevel: AutomationLevel.LowRiskAuto,
  riskLevel: RiskLevel.Low,
  healthStatus: "healthy",
  isNew: false,
  dailyActionCount: 0,
  hourlyActionCount: 0,
  createdAt: now,
  updatedAt: now
};

const policy = {
  id: "policy-1",
  accountId: "acct-1",
  matrixId: "matrix-1",
  actionSettings: {
    [ActionType.PublishComment]: AutomationDecision.Auto,
    [ActionType.PublishPost]: AutomationDecision.Review
  },
  dailyLimits: {},
  hourlyLimits: {},
  activeWindow: null,
  createdAt: now,
  updatedAt: now
};

describe("RiskGate", () => {
  const gate = new RiskGate();

  it("blocks forbidden persona topics", () => {
    const result = gate.evaluate({
      persona,
      account,
      policy,
      actionType: ActionType.PublishComment,
      draftText: "This guaranteed crypto trading signal cannot miss.",
      sourceEvidence: [],
      riskHints: []
    });

    expect(result.decision).toBe(AutomationDecision.Block);
    expect(result.reasons).toContain("forbidden_topic:guaranteed crypto trading signal");
  });

  it("requires review for unsupported factual claims", () => {
    const result = gate.evaluate({
      persona,
      account,
      policy,
      actionType: ActionType.PublishComment,
      draftText: "This tool has 93% adoption in enterprise teams.",
      sourceEvidence: [],
      riskHints: ["unsupported_claim:93% adoption"]
    });

    expect(result.decision).toBe(AutomationDecision.Review);
    expect(result.requiredReviewFields).toContain("sourceEvidence");
  });

  it("requires review for high-risk platform actions", () => {
    const result = gate.evaluate({
      persona,
      account: {
        ...account,
        platform: Platform.Facebook,
        riskLevel: RiskLevel.High
      },
      policy,
      actionType: ActionType.PublishPost,
      draftText: "A normal post draft.",
      sourceEvidence: ["internal-doc-1"],
      riskHints: []
    });

    expect(result.decision).toBe(AutomationDecision.Review);
  });

  it("auto executes low-risk mature-account comments", () => {
    const result = gate.evaluate({
      persona,
      account,
      policy,
      actionType: ActionType.PublishComment,
      draftText: "That matches what I have seen too. The audit trail matters more than volume.",
      sourceEvidence: ["conversation-context"],
      riskHints: []
    });

    expect(result.decision).toBe(AutomationDecision.Auto);
  });
});

