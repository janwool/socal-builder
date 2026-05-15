import { PlatformAccount, PlatformSession } from "@social-auto/core";

const manualRiskFlags = new Set(["captcha", "two_factor", "login_expired", "account_restricted"]);

export function getProfilePath(accountId: string): string {
  const safeAccountId = accountId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `.browser-profiles/${safeAccountId}`;
}

export function createSession(account: PlatformAccount): PlatformSession {
  const now = new Date();

  return {
    id: `session-${account.id}`,
    accountId: account.id,
    profilePath: getProfilePath(account.id),
    loginStatus: "unknown",
    riskFlags: [],
    lastHealthCheckAt: null,
    createdAt: now,
    updatedAt: now
  };
}

export function markSessionRisk(session: PlatformSession, riskFlag: string): PlatformSession {
  const riskFlags = Array.from(new Set([...session.riskFlags, riskFlag]));

  return {
    ...session,
    riskFlags,
    loginStatus: manualRiskFlags.has(riskFlag) ? "manual_required" : session.loginStatus,
    updatedAt: new Date()
  };
}

export function canExecuteBrowserAction(session: PlatformSession): boolean {
  if (session.loginStatus === "expired" || session.loginStatus === "manual_required") {
    return false;
  }

  return !session.riskFlags.some((flag) => manualRiskFlags.has(flag));
}

