import { describe, expect, it } from "vitest";
import { AutomationLevel, Platform, RiskLevel } from "@social-auto/core";
import {
  canExecuteBrowserAction,
  createSession,
  getProfilePath,
  markSessionRisk
} from "./session-manager.js";

const account = {
  id: "acct-1",
  personaId: "persona-1",
  matrixId: "matrix-1",
  platform: Platform.X,
  handle: "careful_builder",
  automationLevel: AutomationLevel.LowRiskAuto,
  riskLevel: RiskLevel.Low,
  healthStatus: "healthy",
  isNew: false,
  dailyActionCount: 0,
  hourlyActionCount: 0,
  createdAt: new Date(),
  updatedAt: new Date()
};

describe("browser session manager", () => {
  it("builds a unique profile path per platform account", () => {
    expect(getProfilePath("acct-1")).not.toBe(getProfilePath("acct-2"));
    expect(getProfilePath("acct-1")).toContain("acct-1");
  });

  it("refuses to share profiles across accounts", () => {
    const sessionA = createSession(account);
    const sessionB = createSession({ ...account, id: "acct-2", handle: "other" });

    expect(sessionA.profilePath).not.toBe(sessionB.profilePath);
  });

  it("pauses browser execution when captcha risk is present", () => {
    const session = createSession(account);
    const risky = markSessionRisk(session, "captcha");

    expect(canExecuteBrowserAction(risky)).toBe(false);
    expect(risky.loginStatus).toBe("manual_required");
  });
});

