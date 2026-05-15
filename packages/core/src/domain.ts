export enum Platform {
  Facebook = "facebook",
  Reddit = "reddit",
  TikTok = "tiktok",
  X = "x"
}

export enum ActionType {
  Collect = "collect",
  DraftPost = "draft_post",
  PublishPost = "publish_post",
  DraftComment = "draft_comment",
  PublishComment = "publish_comment",
  Like = "like",
  Follow = "follow",
  Repost = "repost",
  DirectMessage = "direct_message",
  CollectMetrics = "collect_metrics"
}

export enum AutomationDecision {
  Auto = "auto",
  Review = "review",
  Block = "block",
  SuggestOnly = "suggest_only"
}

export enum AutomationLevel {
  CollectOnly = 0,
  DraftOnly = 1,
  ReviewFirst = 2,
  LowRiskAuto = 3,
  FullAuto = 4
}

export enum RiskLevel {
  Low = "low",
  Medium = "medium",
  High = "high",
  Critical = "critical"
}

export enum JobStatus {
  Pending = "pending",
  Running = "running",
  Succeeded = "succeeded",
  Failed = "failed",
  Paused = "paused",
  Blocked = "blocked",
  ReviewRequired = "review_required"
}

export enum ContentStatus {
  Discovered = "discovered",
  IdeaScored = "idea_scored",
  Drafted = "drafted",
  RiskChecked = "risk_checked",
  ReviewRequired = "review_required",
  Approved = "approved",
  Scheduled = "scheduled",
  Executing = "executing",
  Published = "published",
  Failed = "failed",
  Blocked = "blocked",
  Archived = "archived"
}

export interface Matrix {
  id: string;
  name: string;
  theme: string;
  language: string;
  targetMarkets: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Persona {
  id: string;
  matrixId: string | null;
  name: string;
  roleDescription: string;
  identityBoundary: string;
  voiceProfile: string;
  interests: string[];
  avoidTopics: string[];
  stableOpinions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformAccount {
  id: string;
  personaId: string;
  matrixId: string | null;
  platform: Platform;
  handle: string;
  automationLevel: AutomationLevel;
  riskLevel: RiskLevel;
  healthStatus: string;
  isNew: boolean;
  dailyActionCount: number;
  hourlyActionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AutomationPolicy {
  id: string;
  accountId: string | null;
  matrixId: string | null;
  actionSettings: Partial<Record<ActionType, AutomationDecision>>;
  dailyLimits: Partial<Record<ActionType, number>>;
  hourlyLimits: Partial<Record<ActionType, number>>;
  activeWindow: ActiveWindow | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActiveWindow {
  timezone: string;
  startHour: number;
  endHour: number;
}

export interface ContentSource {
  id: string;
  matrixId: string | null;
  accountId: string | null;
  type: string;
  platform: Platform | null;
  value: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentIdea {
  id: string;
  sourceId: string | null;
  topic: string;
  summary: string;
  targetPlatforms: Platform[];
  matchedPersonaIds: string[];
  trendScore: number;
  relevanceScore: number;
  freshnessScore: number;
  controversyScore: number;
  riskScore: number;
  suggestedAngle: string;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostDraft {
  id: string;
  platform: Platform;
  personaId: string;
  accountId: string;
  ideaId: string | null;
  body: string;
  mediaSuggestions: string[];
  usedSources: string[];
  riskScore: number;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentOpportunity {
  id: string;
  platform: Platform;
  accountId: string;
  personaId: string;
  sourceUrl: string;
  topic: string;
  contextSummary: string;
  personaFitScore: number;
  conversationValueScore: number;
  riskScore: number;
  freshnessScore: number;
  expectedVisibility: number;
  recommendedAction: AutomationDecision;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentDraft {
  id: string;
  opportunityId: string;
  platform: Platform;
  personaId: string;
  accountId: string;
  body: string;
  commentType: string;
  usedSources: string[];
  riskScore: number;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewTask {
  id: string;
  accountId: string;
  personaId: string;
  platform: Platform;
  actionType: ActionType;
  payload: unknown;
  riskScore: number;
  reasons: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

export interface ExecutionJob {
  id: string;
  platform: Platform;
  accountId: string;
  personaId: string;
  actionType: ActionType;
  payload: unknown;
  riskScore: number;
  policyDecision: AutomationDecision;
  status: JobStatus;
  retryCount: number;
  errorType: string | null;
  evidenceSnapshot: string | null;
  auditReason: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformSession {
  id: string;
  accountId: string;
  profilePath: string;
  loginStatus: "unknown" | "logged_in" | "expired" | "manual_required";
  riskFlags: string[];
  lastHealthCheckAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RiskEvent {
  id: string;
  accountId: string | null;
  platform: Platform | null;
  eventType: string;
  severity: RiskLevel;
  message: string;
  createdAt: Date;
}

export interface MetricSnapshot {
  id: string;
  accountId: string;
  platform: Platform;
  targetId: string;
  impressions: number | null;
  likes: number | null;
  replies: number | null;
  reposts: number | null;
  saves: number | null;
  clicks: number | null;
  followersDelta: number | null;
  capturedAt: Date;
}

