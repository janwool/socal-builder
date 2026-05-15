import { Platform } from "@social-auto/core";
import { createStubAdapter } from "./base.js";

export function createXAdapter() {
  return createStubAdapter({
    platform: Platform.X,
    publishStatus: "review_required",
    commentStatus: "review_required"
  });
}

