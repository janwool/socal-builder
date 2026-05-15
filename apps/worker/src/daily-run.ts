import { RiskGate } from "@social-auto/agents";
import {
  ActionType,
  AutomationDecision,
  ContentStatus,
  JobStatus,
  Platform
} from "@social-auto/core";
import { WorkerStore } from "./queues.js";

const riskGate = new RiskGate();

export async function runDailyAutomation(store: WorkerStore) {
  for (const account of store.accounts) {
    if (account.healthStatus === "paused" || account.healthStatus === "restricted") {
      continue;
    }

    const persona = store.personas.find((item) => item.id === account.personaId);
    const policy = store.policies.find(
      (item) => item.accountId === account.id || item.matrixId === account.matrixId
    );

    if (!persona || !policy) {
      continue;
    }

    store.executionJobs.push({
      id: `job-${store.executionJobs.length + 1}`,
      platform: account.platform,
      accountId: account.id,
      personaId: persona.id,
      actionType: ActionType.Collect,
      payload: { source: "daily_run" },
      riskScore: 0,
      policyDecision: AutomationDecision.Auto,
      status: JobStatus.Pending,
      retryCount: 0,
      errorType: null,
      evidenceSnapshot: null,
      auditReason: "daily_run_collection",
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const opportunity = {
      id: `opportunity-${store.commentOpportunities.length + 1}`,
      platform: account.platform,
      accountId: account.id,
      personaId: persona.id,
      sourceUrl: sourceUrlForPlatform(account.platform),
      topic: "automation operations",
      contextSummary: "Stub opportunity from daily run.",
      personaFitScore: 75,
      conversationValueScore: 80,
      riskScore: 0,
      freshnessScore: 70,
      expectedVisibility: 50,
      recommendedAction: AutomationDecision.Auto,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    store.commentOpportunities.push(opportunity);

    const gateResult = riskGate.evaluate({
      persona,
      account,
      policy,
      actionType: ActionType.PublishComment,
      draftText: store.generatedDraftText,
      sourceEvidence: ["daily-run-context"],
      riskHints: []
    });

    store.commentDrafts.push({
      id: `comment-${store.commentDrafts.length + 1}`,
      opportunityId: opportunity.id,
      platform: account.platform,
      personaId: persona.id,
      accountId: account.id,
      body: store.generatedDraftText,
      commentType: "supplemental_information",
      usedSources: ["daily-run-context"],
      riskScore: gateResult.riskScore,
      status: ContentStatus.Drafted,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    if (gateResult.decision === AutomationDecision.Auto) {
      store.executionJobs.push({
        id: `job-${store.executionJobs.length + 1}`,
        platform: account.platform,
        accountId: account.id,
        personaId: persona.id,
        actionType: ActionType.PublishComment,
        payload: { body: store.generatedDraftText, opportunityId: opportunity.id },
        riskScore: gateResult.riskScore,
        policyDecision: AutomationDecision.Auto,
        status: JobStatus.Pending,
        retryCount: 0,
        errorType: null,
        evidenceSnapshot: null,
        auditReason: "risk_gate_auto_execute",
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } else {
      store.reviewTasks.push({
        id: `review-${store.reviewTasks.length + 1}`,
        accountId: account.id,
        personaId: persona.id,
        platform: account.platform,
        actionType: ActionType.PublishComment,
        payload: { body: store.generatedDraftText, opportunityId: opportunity.id },
        riskScore: gateResult.riskScore,
        reasons:
          gateResult.decision === AutomationDecision.Block
            ? ["blocked_by_risk_gate", ...gateResult.reasons]
            : gateResult.reasons,
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }
}

function sourceUrlForPlatform(platform: Platform): string {
  return `https://example.com/${platform}/daily-opportunity`;
}

