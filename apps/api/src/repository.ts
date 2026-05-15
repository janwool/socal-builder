import { prisma as defaultPrisma } from "@social-auto/db";

export type JsonRecord = Record<string, unknown>;

export interface OperationsRepository {
  listMatrices(): Promise<JsonRecord[]>;
  createMatrix(input: JsonRecord): Promise<JsonRecord>;
  listPersonas(): Promise<JsonRecord[]>;
  createPersona(input: JsonRecord): Promise<JsonRecord>;
  listAccounts(): Promise<JsonRecord[]>;
  createAccount(input: JsonRecord): Promise<JsonRecord>;
  listPolicies(): Promise<JsonRecord[]>;
  upsertPolicy(id: string, input: JsonRecord): Promise<JsonRecord>;
  listReviewTasks(): Promise<JsonRecord[]>;
  updateReviewTask(id: string, input: JsonRecord): Promise<JsonRecord | null>;
  listExecutionJobs(): Promise<JsonRecord[]>;
  updateExecutionJob(id: string, input: JsonRecord): Promise<JsonRecord | null>;
  listRiskEvents(): Promise<JsonRecord[]>;
}

export function createMemoryRepository(): OperationsRepository {
  const data = {
    matrices: [] as JsonRecord[],
    personas: [] as JsonRecord[],
    accounts: [] as JsonRecord[],
    policies: [] as JsonRecord[],
    reviewTasks: [] as JsonRecord[],
    executionJobs: [] as JsonRecord[],
    riskEvents: [] as JsonRecord[]
  };

  return {
    listMatrices: async () => data.matrices,
    createMatrix: async (input) => createRecord(data.matrices, "matrix", input),
    listPersonas: async () => data.personas,
    createPersona: async (input) => createRecord(data.personas, "persona", input),
    listAccounts: async () => data.accounts,
    createAccount: async (input) =>
      createRecord(data.accounts, "account", {
        automationLevel: "review_first",
        riskLevel: "medium",
        healthStatus: "new",
        isNew: true,
        dailyActionCount: 0,
        hourlyActionCount: 0,
        ...input
      }),
    listPolicies: async () => data.policies,
    upsertPolicy: async (id, input) => upsertRecord(data.policies, id, input),
    listReviewTasks: async () => data.reviewTasks,
    updateReviewTask: async (id, input) => updateRecord(data.reviewTasks, id, input),
    listExecutionJobs: async () => data.executionJobs,
    updateExecutionJob: async (id, input) => updateRecord(data.executionJobs, id, input),
    listRiskEvents: async () => data.riskEvents
  };
}

export function createPrismaRepository(prisma = defaultPrisma): OperationsRepository {
  return {
    listMatrices: async () => prisma.matrix.findMany({ orderBy: { createdAt: "desc" } }),
    createMatrix: async (input) =>
      prisma.matrix.create({
        data: {
          name: asString(input.name),
          theme: asString(input.theme),
          language: asString(input.language, "en"),
          targetMarkets: asArray(input.targetMarkets)
        }
      }),
    listPersonas: async () => prisma.persona.findMany({ orderBy: { createdAt: "desc" } }),
    createPersona: async (input) =>
      prisma.persona.create({
        data: {
          matrixId: asNullableString(input.matrixId),
          name: asString(input.name),
          roleDescription: asString(input.roleDescription),
          identityBoundary: asString(input.identityBoundary),
          voiceProfile: asString(input.voiceProfile),
          interests: asArray(input.interests),
          avoidTopics: asArray(input.avoidTopics),
          stableOpinions: asArray(input.stableOpinions)
        }
      }),
    listAccounts: async () =>
      prisma.platformAccount.findMany({
        include: { persona: true, matrix: true },
        orderBy: { createdAt: "desc" }
      }),
    createAccount: async (input) =>
      prisma.platformAccount.create({
        data: {
          personaId: asString(input.personaId),
          matrixId: asNullableString(input.matrixId),
          platform: asString(input.platform) as never,
          handle: asString(input.handle),
          automationLevel: asString(input.automationLevel, "review_first") as never,
          riskLevel: asString(input.riskLevel, "medium") as never,
          healthStatus: asString(input.healthStatus, "new"),
          isNew: asBoolean(input.isNew, true)
        }
      }),
    listPolicies: async () => prisma.automationPolicy.findMany({ orderBy: { createdAt: "desc" } }),
    upsertPolicy: async (id, input) =>
      prisma.automationPolicy.upsert({
        where: { id },
        create: {
          id,
          accountId: asNullableString(input.accountId),
          matrixId: asNullableString(input.matrixId),
          actionSettings: input.actionSettings ?? {},
          dailyLimits: input.dailyLimits ?? {},
          hourlyLimits: input.hourlyLimits ?? {},
          activeWindow: input.activeWindow ?? undefined
        },
        update: {
          accountId: asNullableString(input.accountId),
          matrixId: asNullableString(input.matrixId),
          actionSettings: input.actionSettings ?? {},
          dailyLimits: input.dailyLimits ?? {},
          hourlyLimits: input.hourlyLimits ?? {},
          activeWindow: input.activeWindow ?? undefined
        }
      }),
    listReviewTasks: async () =>
      prisma.reviewTask.findMany({
        include: { account: true, persona: true },
        orderBy: { createdAt: "desc" }
      }),
    updateReviewTask: async (id, input) =>
      prisma.reviewTask.update({
        where: { id },
        data: {
          status: asString(input.status, "pending") as never
        }
      }),
    listExecutionJobs: async () =>
      prisma.executionJob.findMany({
        include: { account: true, persona: true },
        orderBy: { createdAt: "desc" }
      }),
    updateExecutionJob: async (id, input) =>
      prisma.executionJob.update({
        where: { id },
        data: {
          status: asString(input.status, "pending") as never,
          retryCount:
            typeof input.retryCount === "number" ? input.retryCount : undefined,
          errorType:
            typeof input.errorType === "string" ? input.errorType : undefined,
          evidenceSnapshot:
            typeof input.evidenceSnapshot === "string" ? input.evidenceSnapshot : undefined
        }
      }),
    listRiskEvents: async () => prisma.riskEvent.findMany({ orderBy: { createdAt: "desc" } })
  };
}

function createRecord(collection: JsonRecord[], prefix: string, input: JsonRecord): JsonRecord {
  const now = new Date().toISOString();
  const record = {
    id: `${prefix}-${collection.length + 1}`,
    ...input,
    createdAt: now,
    updatedAt: now
  };
  collection.push(record);
  return record;
}

function upsertRecord(collection: JsonRecord[], id: string, input: JsonRecord): JsonRecord {
  const existing = collection.findIndex((record) => record.id === id);
  const record = {
    id,
    ...input,
    updatedAt: new Date().toISOString()
  };
  if (existing >= 0) {
    collection[existing] = record;
  } else {
    collection.push(record);
  }
  return record;
}

function updateRecord(
  collection: JsonRecord[],
  id: string,
  input: JsonRecord
): JsonRecord | null {
  const existing = collection.findIndex((record) => record.id === id);
  if (existing < 0) {
    return null;
  }
  collection[existing] = {
    ...collection[existing],
    ...input,
    updatedAt: new Date().toISOString()
  };
  return collection[existing] ?? null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  if (typeof value === "string" && value.length > 0) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

