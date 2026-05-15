import { describe, expect, it } from "vitest";
import { Platform } from "@social-auto/core";
import {
  createFacebookAdapter,
  createRedditAdapter,
  createTikTokAdapter,
  createXAdapter
} from "./index.js";

describe("platform adapter contracts", () => {
  const adapters = [
    createRedditAdapter(),
    createXAdapter(),
    createTikTokAdapter(),
    createFacebookAdapter()
  ];

  it("exposes the same interface for every platform", () => {
    for (const adapter of adapters) {
      expect(adapter.searchContent).toBeTypeOf("function");
      expect(adapter.fetchTrends).toBeTypeOf("function");
      expect(adapter.fetchCompetitorPosts).toBeTypeOf("function");
      expect(adapter.findCommentOpportunities).toBeTypeOf("function");
      expect(adapter.publishPost).toBeTypeOf("function");
      expect(adapter.comment).toBeTypeOf("function");
      expect(adapter.collectMetrics).toBeTypeOf("function");
      expect(adapter.detectRiskEvents).toBeTypeOf("function");
    }
  });

  it("returns deterministic safe stub results", async () => {
    const reddit = createRedditAdapter();

    await expect(
      reddit.searchContent({ query: "ai marketing", limit: 2 })
    ).resolves.toMatchObject({
      platform: Platform.Reddit
    });

    await expect(
      reddit.publishPost({
        accountId: "acct-1",
        personaId: "persona-1",
        body: "draft"
      })
    ).resolves.toMatchObject({
      status: "review_required"
    });
  });
});

