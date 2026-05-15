import { Platform } from "@social-auto/core";
import { createStubAdapter } from "./base.js";

export function createTikTokAdapter() {
  return createStubAdapter({
    platform: Platform.TikTok,
    publishStatus: "manual_required",
    commentStatus: "review_required"
  });
}

