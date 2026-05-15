# Local Smoke Test

Use this checklist to verify the first-phase system locally.

## 1. Install

```bash
pnpm install
```

Expected:

- Dependencies install successfully.
- `pnpm-lock.yaml` exists.

## 2. Generate Prisma Client

```bash
pnpm --filter @social-auto/db exec prisma generate
```

Expected:

- Prisma loads `packages/db/prisma/schema.prisma`.
- Prisma Client is generated.

## 3. Create Local SQLite Database

```bash
pnpm --filter @social-auto/db exec prisma db push
```

Expected:

- SQLite database exists at `packages/db/prisma/dev.db`.
- Prisma Client is generated.

## 4. Run Automated Verification

```bash
pnpm test
pnpm typecheck
```

Expected:

- Core tests pass.
- Platform adapter contract tests pass.
- RiskGate tests pass.
- API route tests pass.
- Browser session tests pass.
- Worker daily-run tests pass.
- TypeScript type checks pass across the workspace.

## 5. Start API

```bash
pnpm --filter @social-auto/api dev
```

Expected:

- API starts on `http://localhost:3001`.
- `GET /health` returns `{ "status": "ok" }`.

## 6. Create Test Records

Create a matrix:

```bash
curl -X POST http://localhost:3001/matrices \
  -H "content-type: application/json" \
  -d '{"name":"AI Builders","theme":"AI automation","language":"en","targetMarkets":["US"]}'
```

Create a persona:

```bash
curl -X POST http://localhost:3001/personas \
  -H "content-type: application/json" \
  -d '{"matrixId":null,"name":"Careful Builder","roleDescription":"Product operator","identityBoundary":"Virtual persona","voiceProfile":"Calm and specific","interests":["automation"],"avoidTopics":["guaranteed crypto"],"stableOpinions":[]}'
```

Create a platform account:

```bash
curl -X POST http://localhost:3001/accounts \
  -H "content-type: application/json" \
  -d '{"personaId":"<persona-id>","matrixId":"<matrix-id>","platform":"reddit","handle":"careful_builder","automationLevel":"low_risk_auto","riskLevel":"low","isNew":false}'
```

Create an automation policy:

```bash
curl -X PUT http://localhost:3001/policies/policy-<account-id> \
  -H "content-type: application/json" \
  -d '{"accountId":"<account-id>","matrixId":null,"actionSettings":{"collect":"auto","publish_comment":"auto","publish_post":"review"},"dailyLimits":{"publish_comment":10,"publish_post":1},"hourlyLimits":{},"activeWindow":null}'
```

Expected:

- Create requests return `201`; policy returns `200`.
- List endpoints return created records while the API process stays running.

## 7. Trigger Daily Run

```bash
curl -X POST http://localhost:3001/daily-run \
  -H "content-type: application/json" \
  -d '{}'
```

Expected:

- Response includes `accountsProcessed`.
- `executionJobsCreated` or `reviewTasksCreated` is greater than zero.

Check generated jobs:

```bash
curl http://localhost:3001/execution-jobs
curl http://localhost:3001/review-tasks
```

## 8. Start Web Console

In a second terminal:

```bash
pnpm --filter @social-auto/web dev
```

Expected:

- Next.js starts.
- Dashboard, matrices, personas, accounts, review, jobs, and risks pages render.

## 9. Worker Behavior Covered by Tests

The current worker does not expose a CLI yet. Its smoke behavior is verified by:

```bash
pnpm --filter @social-auto/worker test
```

Expected:

- Daily run creates collection jobs.
- Risky drafts create review tasks.
- Low-risk comment drafts create execution jobs.
- Retryable failed jobs are rescheduled.
