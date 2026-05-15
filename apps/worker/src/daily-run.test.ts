import { describe, expect, it } from "vitest";
import {
  ActionType,
  AutomationDecision,
  AutomationLevel,
  JobStatus,
  Platform,
  RiskLevel
} from "@social-auto/core";
import { runDailyAutomation } from "./daily-run.js";
import { createInMemoryWorkerStore } from "./queues.js";
import { rescheduleRetryableJob } from "./execution-worker.js";

const now = new Date();

const persona = {
  id: "persona-1",
  matrixId: "matrix-1",
  name: "Careful Builder",
  roleDescription: "Product operator",
  identityBoundary: "Virtual persona",
  voiceProfile: "Calm and specific",
  interests: ["automation"],
  avoidTopics: ["guaranteed crypto"],
  stableOpinions: [],
  createdAt: now,
  updatedAt: now
};

const baseAccount = {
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
    [ActionType.Collect]: AutomationDecision.Auto,
    [ActionType.PublishComment]: AutomationDecision.Auto,
    [ActionType.PublishPost]: AutomationDecision.Review
  },
  dailyLimits: {},
  hourlyLimits: {},
  activeWindow: null,
  createdAt: now,
  updatedAt: now
};

describe("daily automation worker", () => {
  it("creates collection jobs for active accounts", async () => {
    const store = createInMemoryWorkerStore({
      personas: [persona],
      accounts: [baseAccount],
      policies: [policy]
    });

    await runDailyAutomation(store);

    expect(store.executionJobs.some((job) => job.actionType === ActionType.Collect)).toBe(true);
  });

  it("creates review tasks for risky generated drafts", async () => {
    const store = createInMemoryWorkerStore({
      personas: [persona],
      accounts: [baseAccount],
      policies: [policy],
      generatedDraftText: "This guaranteed crypto idea should be blocked."
    });

    await runDailyAutomation(store);

    expect(store.reviewTasks).toHaveLength(1);
    expect(store.reviewTasks[0]?.reasons).toContain("blocked_by_risk_gate");
  });

  it("creates execution jobs for allowed low-risk comments", async () => {
    const store = createInMemoryWorkerStore({
      personas: [persona],
      accounts: [baseAccount],
      policies: [policy],
      generatedDraftText: "Audit logs matter more than raw automation volume."
    });

    await runDailyAutomation(store);

    expect(
      store.executionJobs.some(
        (job) =>
          job.actionType === ActionType.PublishComment &&
          job.policyDecision === AutomationDecision.Auto
      )
    ).toBe(true);
  });

  it("reschedules failed retryable jobs", () => {
    const store = createInMemoryWorkerStore();
    store.executionJobs.push({
      id: "job-1",
      platform: Platform.X,
      accountId: "acct-1",
      personaId: "persona-1",
      actionType: ActionType.PublishComment,
      payload: { body: "retry me" },
      riskScore: 5,
      policyDecision: AutomationDecision.Auto,
      status: JobStatus.Failed,
      retryCount: 1,
      errorType: "network",
      evidenceSnapshot: null,
      auditReason: "test",
      createdAt: now,
      updatedAt: now
    });

    const rescheduled = rescheduleRetryableJob(store, "job-1");

    expect(rescheduled?.status).toBe("pending");
    expect(rescheduled?.retryCount).toBe(2);
  });
});
