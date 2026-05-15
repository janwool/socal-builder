import { Platform } from "@social-auto/core";
import { createStubAdapter } from "./base.js";

export function createFacebookAdapter() {
  return createStubAdapter({
    platform: Platform.Facebook,
    publishStatus: "review_required",
    commentStatus: "review_required"
  });
}

