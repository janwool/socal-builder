import { describe, expect, it } from "vitest";
import {
  ActionType,
  AutomationDecision,
  AutomationLevel,
  JobStatus,
  Platform,
  RiskLevel
} from "./domain.js";
import { decideAutomation } from "./policy.js";
import { evaluateRisk } from "./risk.js";
import { canTransitionJobStatus } from "./state.js";

describe("automation policy", () => {
  it("requires review when a new account publishes a post", () => {
    const decision = decideAutomation(
      {
        id: "policy-1",
        accountId: "acct-1",
        matrixId: "matrix-1",
        actionSettings: {
          [ActionType.PublishPost]: AutomationDecision.Auto
        },
        dailyLimits: {},
        hourlyLimits: {},
        activeWindow: null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "acct-1",
        personaId: "persona-1",
        matrixId: "matrix-1",
        platform: Platform.Reddit,
        handle: "new_account",
        automationLevel: AutomationLevel.ReviewFirst,
        riskLevel: RiskLevel.Medium,
        healthStatus: "new",
        isNew: true,
        dailyActionCount: 0,
        hourlyActionCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      ActionType.PublishPost,
      15
    );

    expect(decision).toBe(AutomationDecision.Review);
  });

  it("allows mature accounts to auto-execute low-risk comments when enabled", () => {
    const decision = decideAutomation(
      {
        id: "policy-1",
        accountId: "acct-1",
        matrixId: "matrix-1",
        actionSettings: {
          [ActionType.PublishComment]: AutomationDecision.Auto
        },
        dailyLimits: {
          [ActionType.PublishComment]: 20
        },
        hourlyLimits: {
          [ActionType.PublishComment]: 5
        },
        activeWindow: null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "acct-1",
        personaId: "persona-1",
        matrixId: "matrix-1",
        platform: Platform.X,
        handle: "mature_account",
        automationLevel: AutomationLevel.LowRiskAuto,
        riskLevel: RiskLevel.Low,
        healthStatus: "healthy",
        isNew: false,
        dailyActionCount: 3,
        hourlyActionCount: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      ActionType.PublishComment,
      10
    );

    expect(decision).toBe(AutomationDecision.Auto);
  });
});

describe("risk evaluation", () => {
  it("blocks drafts that contain forbidden persona topics", () => {
    const result = evaluateRisk({
      text: "Here is a guaranteed crypto trading signal for today.",
      forbiddenTopics: ["crypto trading signal"],
      unsupportedClaims: [],
      platformRiskLevel: RiskLevel.Medium,
      accountRiskLevel: RiskLevel.Low
    });

    expect(result.decision).toBe(AutomationDecision.Block);
    expect(result.reasons).toContain("forbidden_topic:crypto trading signal");
  });
});

describe("execution job state", () => {
  it("only allows valid execution job transitions", () => {
    expect(canTransitionJobStatus(JobStatus.Pending, JobStatus.Running)).toBe(true);
    expect(canTransitionJobStatus(JobStatus.Succeeded, JobStatus.Running)).toBe(false);
  });
});

