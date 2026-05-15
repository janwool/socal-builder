import { Platform } from "@social-auto/core";
import { createStubAdapter } from "./base.js";

export function createRedditAdapter() {
  return createStubAdapter({
    platform: Platform.Reddit,
    publishStatus: "review_required",
    commentStatus: "review_required"
  });
}

