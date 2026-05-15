import { Platform, RiskEvent } from "@social-auto/core";

export interface SearchContentRequest {
  query: string;
  limit?: number;
}

export interface FetchTrendsRequest {
  region?: string;
  limit?: number;
}

export interface FetchCompetitorPostsRequest {
  handles: string[];
  limit?: number;
}

export interface FindCommentOpportunitiesRequest {
  accountId: string;
  personaId: string;
  query: string;
  limit?: number;
}

export interface PublishPostRequest {
  accountId: string;
  personaId: string;
  body: string;
}

export interface CommentRequest {
  accountId: string;
  personaId: string;
  targetUrl: string;
  body: string;
}

export interface CollectMetricsRequest {
  accountId: string;
  targetIds: string[];
}

export interface PlatformContentResult {
  platform: Platform;
  items: PlatformContentItem[];
}

export interface PlatformContentItem {
  id: string;
  url: string;
  title: string;
  summary: string;
  authorHandle: string | null;
}

export interface PlatformExecutionResult {
  platform: Platform;
  status: "succeeded" | "review_required" | "manual_required" | "failed";
  targetUrl: string | null;
  message: string;
}

export interface PlatformMetricsResult {
  platform: Platform;
  metrics: Array<{
    targetId: string;
    likes: number | null;
    replies: number | null;
    reposts: number | null;
    impressions: number | null;
  }>;
}

export interface PlatformAdapter {
  platform: Platform;
  searchContent(request: SearchContentRequest): Promise<PlatformContentResult>;
  fetchTrends(request: FetchTrendsRequest): Promise<PlatformContentResult>;
  fetchCompetitorPosts(request: FetchCompetitorPostsRequest): Promise<PlatformContentResult>;
  findCommentOpportunities(
    request: FindCommentOpportunitiesRequest
  ): Promise<PlatformContentResult>;
  publishPost(request: PublishPostRequest): Promise<PlatformExecutionResult>;
  comment(request: CommentRequest): Promise<PlatformExecutionResult>;
  collectMetrics(request: CollectMetricsRequest): Promise<PlatformMetricsResult>;
  detectRiskEvents(accountId: string): Promise<RiskEvent[]>;
}

