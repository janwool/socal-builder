import {
  AutomationPolicy,
  CommentDraft,
  CommentOpportunity,
  ExecutionJob,
  Persona,
  PlatformAccount,
  ReviewTask
} from "@social-auto/core";

export interface WorkerStore {
  personas: Persona[];
  accounts: PlatformAccount[];
  policies: AutomationPolicy[];
  reviewTasks: ReviewTask[];
  executionJobs: ExecutionJob[];
  commentOpportunities: CommentOpportunity[];
  commentDrafts: CommentDraft[];
  generatedDraftText: string;
}

export interface WorkerStoreSeed {
  personas?: Persona[];
  accounts?: PlatformAccount[];
  policies?: AutomationPolicy[];
  reviewTasks?: ReviewTask[];
  executionJobs?: ExecutionJob[];
  commentOpportunities?: CommentOpportunity[];
  commentDrafts?: CommentDraft[];
  generatedDraftText?: string;
}

export function createInMemoryWorkerStore(seed: WorkerStoreSeed = {}): WorkerStore {
  return {
    personas: seed.personas ?? [],
    accounts: seed.accounts ?? [],
    policies: seed.policies ?? [],
    reviewTasks: seed.reviewTasks ?? [],
    executionJobs: seed.executionJobs ?? [],
    commentOpportunities: seed.commentOpportunities ?? [],
    commentDrafts: seed.commentDrafts ?? [],
    generatedDraftText:
      seed.generatedDraftText ?? "Audit logs matter more than raw automation volume."
  };
}

