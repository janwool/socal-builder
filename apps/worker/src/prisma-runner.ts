import {
  ActionType,
  AutomationDecision,
  AutomationLevel,
  AutomationPolicy,
  ContentStatus,
  JobStatus,
  Persona,
  Platform,
  PlatformAccount,
  RiskLevel
} from "@social-auto/core";
import { prisma as defaultPrisma } from "@social-auto/db";
import { createInMemoryWorkerStore } from "./queues.js";
import { runDailyAutomation } from "./daily-run.js";

export interface DailyRunResult {
  accountsProcessed: number;
  reviewTasksCreated: number;
  executionJobsCreated: number;
  commentOpportunitiesCreated: number;
  commentDraftsCreated: number;
}

export async function runDailyAutomationWithPrisma(
  prisma = defaultPrisma
): Promise<DailyRunResult> {
  const [personas, accounts, policies] = await Promise.all([
    prisma.persona.findMany(),
    prisma.platformAccount.findMany(),
    prisma.automationPolicy.findMany()
  ]);

  const store = createInMemoryWorkerStore({
    personas: personas.map(toCorePersona),
    accounts: accounts.map(toCoreAccount),
    policies: policies.map(toCorePolicy)
  });

  await runDailyAutomation(store);

  for (const opportunity of store.commentOpportunities) {
    await prisma.commentOpportunity.create({
      data: {
        platform: opportunity.platform as never,
        accountId: opportunity.accountId,
        personaId: opportunity.personaId,
        sourceUrl: opportunity.sourceUrl,
        topic: opportunity.topic,
        contextSummary: opportunity.contextSummary,
        personaFitScore: opportunity.personaFitScore,
        conversationValueScore: opportunity.conversationValueScore,
        riskScore: opportunity.riskScore,
        freshnessScore: opportunity.freshnessScore,
        expectedVisibility: opportunity.expectedVisibility,
        recommendedAction: opportunity.recommendedAction as never
      }
    });
  }

  for (const draft of store.commentDrafts) {
    const opportunity = store.commentOpportunities.find((item) => item.id === draft.opportunityId);
    if (!opportunity) {
      continue;
    }

    const persistedOpportunity = await prisma.commentOpportunity.findFirst({
      where: {
        accountId: opportunity.accountId,
        personaId: opportunity.personaId,
        sourceUrl: opportunity.sourceUrl
      },
      orderBy: { createdAt: "desc" }
    });

    if (!persistedOpportunity) {
      continue;
    }

    await prisma.commentDraft.create({
      data: {
        opportunityId: persistedOpportunity.id,
        platform: draft.platform as never,
        personaId: draft.personaId,
        accountId: draft.accountId,
        body: draft.body,
        commentType: draft.commentType,
        usedSources: draft.usedSources,
        riskScore: draft.riskScore,
        status: draft.status as never
      }
    });
  }

  for (const reviewTask of store.reviewTasks) {
    await prisma.reviewTask.create({
      data: {
        accountId: reviewTask.accountId,
        personaId: reviewTask.personaId,
        platform: reviewTask.platform as never,
        actionType: reviewTask.actionType as never,
        payload: reviewTask.payload as never,
        riskScore: reviewTask.riskScore,
        reasons: reviewTask.reasons,
        status: reviewTask.status as never
      }
    });
  }

  for (const job of store.executionJobs) {
    await prisma.executionJob.create({
      data: {
        platform: job.platform as never,
        accountId: job.accountId,
        personaId: job.personaId,
        actionType: job.actionType as never,
        payload: job.payload as never,
        riskScore: job.riskScore,
        policyDecision: job.policyDecision as never,
        status: job.status as never,
        retryCount: job.retryCount,
        errorType: job.errorType,
        evidenceSnapshot: job.evidenceSnapshot,
        auditReason: job.auditReason
      }
    });
  }

  return {
    accountsProcessed: store.accounts.length,
    reviewTasksCreated: store.reviewTasks.length,
    executionJobsCreated: store.executionJobs.length,
    commentOpportunitiesCreated: store.commentOpportunities.length,
    commentDraftsCreated: store.commentDrafts.length
  };
}

function toCorePersona(persona: {
  id: string;
  matrixId: string | null;
  name: string;
  roleDescription: string;
  identityBoundary: string;
  voiceProfile: string;
  interests: unknown;
  avoidTopics: unknown;
  stableOpinions: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Persona {
  return {
    ...persona,
    interests: jsonArray(persona.interests),
    avoidTopics: jsonArray(persona.avoidTopics),
    stableOpinions: jsonArray(persona.stableOpinions)
  };
}

function toCoreAccount(account: {
  id: string;
  personaId: string;
  matrixId: string | null;
  platform: string;
  handle: string;
  automationLevel: string;
  riskLevel: string;
  healthStatus: string;
  isNew: boolean;
  dailyActionCount: number;
  hourlyActionCount: number;
  createdAt: Date;
  updatedAt: Date;
}): PlatformAccount {
  return {
    ...account,
    platform: platformFromDb(account.platform),
    automationLevel: automationLevelFromDb(account.automationLevel),
    riskLevel: riskLevelFromDb(account.riskLevel)
  };
}

function toCorePolicy(policy: {
  id: string;
  accountId: string | null;
  matrixId: string | null;
  actionSettings: unknown;
  dailyLimits: unknown;
  hourlyLimits: unknown;
  activeWindow: unknown;
  createdAt: Date;
  updatedAt: Date;
}): AutomationPolicy {
  return {
    ...policy,
    actionSettings: policy.actionSettings as Partial<Record<ActionType, AutomationDecision>>,
    dailyLimits: policy.dailyLimits as Partial<Record<ActionType, number>>,
    hourlyLimits: policy.hourlyLimits as Partial<Record<ActionType, number>>,
    activeWindow: policy.activeWindow as never
  };
}

function jsonArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function platformFromDb(value: string): Platform {
  return value as Platform;
}

function automationLevelFromDb(value: string): AutomationLevel {
  const map: Record<string, AutomationLevel> = {
    collect_only: AutomationLevel.CollectOnly,
    draft_only: AutomationLevel.DraftOnly,
    review_first: AutomationLevel.ReviewFirst,
    low_risk_auto: AutomationLevel.LowRiskAuto,
    full_auto: AutomationLevel.FullAuto
  };
  return map[value] ?? AutomationLevel.ReviewFirst;
}

function riskLevelFromDb(value: string): RiskLevel {
  return value as RiskLevel;
}

