import { Platform, RiskEvent, RiskLevel } from "@social-auto/core";
import {
  CollectMetricsRequest,
  CommentRequest,
  FetchCompetitorPostsRequest,
  FetchTrendsRequest,
  FindCommentOpportunitiesRequest,
  PlatformAdapter,
  PlatformContentResult,
  PlatformExecutionResult,
  PlatformMetricsResult,
  PublishPostRequest,
  SearchContentRequest
} from "./types.js";

export interface StubAdapterOptions {
  platform: Platform;
  publishStatus?: PlatformExecutionResult["status"];
  commentStatus?: PlatformExecutionResult["status"];
}

export function createStubAdapter(options: StubAdapterOptions): PlatformAdapter {
  const publishStatus = options.publishStatus ?? "review_required";
  const commentStatus = options.commentStatus ?? "review_required";

  return {
    platform: options.platform,
    searchContent: async (request: SearchContentRequest) =>
      contentResult(options.platform, "search", request.query, request.limit),
    fetchTrends: async (request: FetchTrendsRequest) =>
      contentResult(options.platform, "trend", request.region ?? "global", request.limit),
    fetchCompetitorPosts: async (request: FetchCompetitorPostsRequest) =>
      contentResult(options.platform, "competitor", request.handles.join(","), request.limit),
    findCommentOpportunities: async (request: FindCommentOpportunitiesRequest) =>
      contentResult(options.platform, "comment", request.query, request.limit),
    publishPost: async (request: PublishPostRequest) =>
      executionResult(options.platform, publishStatus, request.body),
    comment: async (request: CommentRequest) =>
      executionResult(options.platform, commentStatus, request.body),
    collectMetrics: async (request: CollectMetricsRequest): Promise<PlatformMetricsResult> => ({
      platform: options.platform,
      metrics: request.targetIds.map((targetId) => ({
        targetId,
        likes: 0,
        replies: 0,
        reposts: 0,
        impressions: null
      }))
    }),
    detectRiskEvents: async (accountId: string): Promise<RiskEvent[]> => [
      {
        id: `${options.platform}-${accountId}-stub-risk`,
        accountId,
        platform: options.platform,
        eventType: "stub_adapter",
        severity: RiskLevel.Low,
        message: "Stub adapter did not perform real platform automation.",
        createdAt: new Date(0)
      }
    ]
  };
}

function contentResult(
  platform: Platform,
  kind: string,
  topic: string,
  limit = 3
): PlatformContentResult {
  return {
    platform,
    items: Array.from({ length: Math.max(1, limit) }, (_, index) => ({
      id: `${platform}-${kind}-${index + 1}`,
      url: `https://example.com/${platform}/${kind}/${index + 1}`,
      title: `${platform} ${kind}: ${topic}`,
      summary: `Stub ${kind} result for ${topic}`,
      authorHandle: null
    }))
  };
}

function executionResult(
  platform: Platform,
  status: PlatformExecutionResult["status"],
  body: string
): PlatformExecutionResult {
  return {
    platform,
    status,
    targetUrl: null,
    message: `${platform} stub execution returned ${status} for ${body.length} chars.`
  };
}

