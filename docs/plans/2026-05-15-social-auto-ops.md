# Social Auto Ops Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the first phase of a semi-automated multi-platform social media operations system for Facebook, Reddit, TikTok, and X.

**Architecture:** Use a TypeScript monorepo with a shared domain package, API service, worker service, web console, platform adapters, and database package. The first phase prioritizes the automation execution engine while scaffolding content intelligence and operations console surfaces.

**Tech Stack:** TypeScript, Node.js, pnpm workspaces, Fastify, PostgreSQL, Prisma, Redis, BullMQ, Playwright, Next.js, React, Tailwind CSS, OpenAI structured outputs.

---

## Phase 1 Scope

This plan builds the foundation only. It should not attempt full real-platform automation on day one. Each platform adapter must expose the same interface and may begin with safe stub collectors/executors while the queue, policy, risk, and review flow are implemented.

## Task 1: Create Monorepo Workspace

**Files:**

- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `apps/api/package.json`
- Create: `apps/worker/package.json`
- Create: `apps/web/package.json`
- Create: `packages/core/package.json`
- Create: `packages/db/package.json`
- Create: `packages/platforms/package.json`
- Create: `packages/agents/package.json`
- Create: `packages/browser/package.json`
- Create: `packages/rag/package.json`

**Step 1: Write workspace manifests**

Create root scripts:

```json
{
  "scripts": {
    "build": "pnpm -r build",
    "test": "pnpm -r test",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm -r lint",
    "dev": "pnpm --filter @social-auto/api dev"
  }
}
```

**Step 2: Run install**

Run: `pnpm install`

Expected: workspace lockfile is created.

**Step 3: Run typecheck**

Run: `pnpm typecheck`

Expected: all packages either pass or report no source files until sources are added.

**Step 4: Commit**

```bash
git add .
git commit -m "chore: scaffold social auto ops monorepo"
```

## Task 2: Define Core Domain Types and State Machines

**Files:**

- Create: `packages/core/src/index.ts`
- Create: `packages/core/src/domain.ts`
- Create: `packages/core/src/policy.ts`
- Create: `packages/core/src/risk.ts`
- Create: `packages/core/src/state.ts`
- Create: `packages/core/src/domain.test.ts`

**Step 1: Write failing tests**

Test:

- automation policy returns `review` for new accounts publishing posts.
- automation policy returns `auto` for mature accounts with comment automation enabled.
- risk gate returns `blocked` for forbidden topics.
- execution job status only allows valid transitions.

**Step 2: Run test**

Run: `pnpm --filter @social-auto/core test`

Expected: fail because modules are not implemented.

**Step 3: Implement minimal domain types**

Define enums and interfaces:

- `Platform`
- `ActionType`
- `AutomationDecision`
- `AutomationLevel`
- `RiskLevel`
- `JobStatus`
- `Matrix`
- `Persona`
- `PlatformAccount`
- `AutomationPolicy`
- `ContentSource`
- `ContentIdea`
- `PostDraft`
- `CommentOpportunity`
- `CommentDraft`
- `ReviewTask`
- `ExecutionJob`
- `PlatformSession`
- `RiskEvent`
- `MetricSnapshot`

**Step 4: Implement policy and state helpers**

Implement:

- `decideAutomation(policy, account, actionType, riskScore)`
- `evaluateRisk(input)`
- `canTransitionJobStatus(from, to)`

**Step 5: Verify**

Run: `pnpm --filter @social-auto/core test`

Expected: pass.

**Step 6: Commit**

```bash
git add packages/core
git commit -m "feat: define core automation domain"
```

## Task 3: Add Database Schema

**Files:**

- Create: `packages/db/prisma/schema.prisma`
- Create: `packages/db/src/index.ts`
- Create: `packages/db/package.json`
- Create: `docker-compose.yml`
- Create: `.env.example`

**Step 1: Write Prisma schema**

Models:

- `Matrix`
- `Persona`
- `PlatformAccount`
- `AutomationPolicy`
- `ContentSource`
- `ContentIdea`
- `PostDraft`
- `CommentOpportunity`
- `CommentDraft`
- `ReviewTask`
- `ExecutionJob`
- `PlatformSession`
- `RiskEvent`
- `MetricSnapshot`

**Step 2: Start database**

Run: `docker compose up -d postgres redis`

Expected: postgres and redis containers run.

**Step 3: Generate Prisma client**

Run: `pnpm --filter @social-auto/db prisma generate`

Expected: Prisma client is generated.

**Step 4: Run migration**

Run: `pnpm --filter @social-auto/db prisma migrate dev --name init`

Expected: migration is applied.

**Step 5: Commit**

```bash
git add packages/db docker-compose.yml .env.example
git commit -m "feat: add social operations database schema"
```

## Task 4: Create Platform Adapter Interface

**Files:**

- Create: `packages/platforms/src/index.ts`
- Create: `packages/platforms/src/types.ts`
- Create: `packages/platforms/src/base.ts`
- Create: `packages/platforms/src/reddit.ts`
- Create: `packages/platforms/src/x.ts`
- Create: `packages/platforms/src/tiktok.ts`
- Create: `packages/platforms/src/facebook.ts`
- Create: `packages/platforms/src/base.test.ts`

**Step 1: Write failing adapter contract tests**

Assert each adapter exposes:

- `searchContent`
- `fetchTrends`
- `fetchCompetitorPosts`
- `findCommentOpportunities`
- `publishPost`
- `comment`
- `collectMetrics`
- `detectRiskEvents`

**Step 2: Run test**

Run: `pnpm --filter @social-auto/platforms test`

Expected: fail because adapters do not exist.

**Step 3: Implement stub adapters**

Each adapter should return deterministic safe stub results and mark unsupported real execution as `manual_required` or `review_required`.

**Step 4: Verify**

Run: `pnpm --filter @social-auto/platforms test`

Expected: pass.

**Step 5: Commit**

```bash
git add packages/platforms
git commit -m "feat: add platform adapter contracts"
```

## Task 5: Build Risk Gate Service

**Files:**

- Create: `packages/agents/src/risk-gate.ts`
- Create: `packages/agents/src/risk-gate.test.ts`
- Modify: `packages/agents/src/index.ts`

**Step 1: Write failing tests**

Test decisions:

- blocked for forbidden persona topic.
- review required for unsupported factual claims.
- review required for high-risk platform actions.
- auto execute for low-risk mature-account comment.

**Step 2: Run test**

Run: `pnpm --filter @social-auto/agents test`

Expected: fail.

**Step 3: Implement `RiskGate`**

Inputs:

- persona
- account
- policy
- action type
- draft text
- source evidence
- risk hints

Output:

- `decision`
- `riskScore`
- `reasons`
- `requiredReviewFields`

**Step 4: Verify**

Run: `pnpm --filter @social-auto/agents test`

Expected: pass.

**Step 5: Commit**

```bash
git add packages/agents
git commit -m "feat: add risk gate service"
```

## Task 6: Create API Service

**Files:**

- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/routes/matrices.ts`
- Create: `apps/api/src/routes/personas.ts`
- Create: `apps/api/src/routes/accounts.ts`
- Create: `apps/api/src/routes/policies.ts`
- Create: `apps/api/src/routes/review-tasks.ts`
- Create: `apps/api/src/routes/execution-jobs.ts`
- Create: `apps/api/src/server.test.ts`

**Step 1: Write failing API tests**

Test:

- create matrix.
- create persona.
- create platform account.
- update automation policy.
- list review tasks.
- list execution jobs.

**Step 2: Run test**

Run: `pnpm --filter @social-auto/api test`

Expected: fail.

**Step 3: Implement Fastify routes**

Use database package for persistence. Keep authentication out of phase 1 unless required before deployment.

**Step 4: Verify**

Run: `pnpm --filter @social-auto/api test`

Expected: pass.

**Step 5: Commit**

```bash
git add apps/api
git commit -m "feat: add operations API"
```

## Task 7: Create Worker Scheduler and Job Queue

**Files:**

- Create: `apps/worker/src/index.ts`
- Create: `apps/worker/src/queues.ts`
- Create: `apps/worker/src/daily-run.ts`
- Create: `apps/worker/src/execution-worker.ts`
- Create: `apps/worker/src/daily-run.test.ts`

**Step 1: Write failing tests**

Test:

- daily run creates collection jobs for active accounts.
- generated risky drafts create review tasks.
- allowed low-risk actions create execution jobs.
- failed retryable jobs are rescheduled.

**Step 2: Run test**

Run: `pnpm --filter @social-auto/worker test`

Expected: fail.

**Step 3: Implement scheduler**

Implement daily run orchestration:

```text
load active accounts
load persona and policy
collect source content
generate stub drafts
run risk gate
create review tasks or execution jobs
```

**Step 4: Implement execution worker**

Use platform adapter registry. For phase 1, real execution may return manual/review required for TikTok/Facebook.

**Step 5: Verify**

Run: `pnpm --filter @social-auto/worker test`

Expected: pass.

**Step 6: Commit**

```bash
git add apps/worker
git commit -m "feat: add daily automation worker"
```

## Task 8: Add Browser Session Manager

**Files:**

- Create: `packages/browser/src/index.ts`
- Create: `packages/browser/src/session-manager.ts`
- Create: `packages/browser/src/session-manager.test.ts`

**Step 1: Write failing tests**

Test:

- session path is unique per platform account.
- session manager refuses to share profiles across accounts.
- account with captcha risk returns paused state.

**Step 2: Run test**

Run: `pnpm --filter @social-auto/browser test`

Expected: fail.

**Step 3: Implement session manager**

Add helpers:

- `getProfilePath(accountId)`
- `createSession(account)`
- `markSessionRisk(session, event)`
- `canExecuteBrowserAction(session)`

**Step 4: Verify**

Run: `pnpm --filter @social-auto/browser test`

Expected: pass.

**Step 5: Commit**

```bash
git add packages/browser
git commit -m "feat: isolate browser sessions per account"
```

## Task 9: Create Initial Web Console

**Files:**

- Create: `apps/web/src/app/page.tsx`
- Create: `apps/web/src/app/matrices/page.tsx`
- Create: `apps/web/src/app/personas/page.tsx`
- Create: `apps/web/src/app/accounts/page.tsx`
- Create: `apps/web/src/app/review/page.tsx`
- Create: `apps/web/src/app/jobs/page.tsx`
- Create: `apps/web/src/app/risks/page.tsx`

**Step 1: Create console pages**

Pages should cover:

- dashboard
- matrices
- personas
- platform accounts
- review queue
- execution jobs
- risk events

**Step 2: Add simple API client**

Fetch from the API service. Use tables and forms only. Avoid advanced visual polish until the workflow is functional.

**Step 3: Run typecheck**

Run: `pnpm --filter @social-auto/web typecheck`

Expected: pass.

**Step 4: Commit**

```bash
git add apps/web
git commit -m "feat: add initial operations console"
```

## Task 10: End-to-End Local Smoke Test

**Files:**

- Create: `docs/local-smoke-test.md`
- Modify: `README.md`

**Step 1: Document local setup**

Include:

- install dependencies
- start postgres/redis
- run migrations
- start API
- start worker
- start web
- create matrix/persona/account/policy
- trigger daily run
- verify review task and execution job creation

**Step 2: Run full verification**

Run:

```bash
pnpm install
docker compose up -d postgres redis
pnpm --filter @social-auto/db prisma migrate dev
pnpm test
pnpm typecheck
```

Expected: all tests and type checks pass.

**Step 3: Commit**

```bash
git add README.md docs/local-smoke-test.md
git commit -m "docs: add local smoke test workflow"
```

## Open Decisions Before Real Platform Execution

- Whether to use official APIs, browser automation, or third-party providers per platform action.
- Where browser profiles and proxies are stored in production.
- Whether to use BullMQ or Temporal after the first worker prototype.
- Which OpenAI model and structured output schema to standardize for content generation.
- Which actions are legally and operationally acceptable for each target account and platform.

## Verification Standard

Do not claim a task is complete until:

- Its tests fail before implementation.
- Its tests pass after implementation.
- `pnpm typecheck` passes for touched packages.
- Database migrations apply cleanly.
- Any worker behavior has an audit log or persisted state.
- Risky platform actions have review/block fallback behavior.

