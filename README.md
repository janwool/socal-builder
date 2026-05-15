# Social Auto Ops

Semi-automated social media operations system for Facebook, Reddit, TikTok, and X.

The first phase provides a TypeScript monorepo foundation with:

- Core social operations domain model.
- Account-level automation policy decisions.
- Risk gate for generated posts and comments.
- Platform adapter contracts for Facebook, Reddit, TikTok, and X.
- Worker daily-run orchestration.
- Browser session isolation helpers.
- Fastify API backed by SQLite through Prisma.
- Next.js operations console.
- Prisma SQLite schema for local persistence.

## Workspace

```text
apps/api          Fastify operations API
apps/worker       Daily scheduler and execution worker
apps/web          Next.js operations console
packages/core     Shared domain, policy, risk, and state machine
packages/db       Prisma schema and client export
packages/platforms Platform adapter contracts and stubs
packages/agents   RiskGate and future agent services
packages/browser  Browser profile/session isolation
packages/rag      Future knowledge base package
```

## Local Setup

Install dependencies:

```bash
pnpm install
```

Generate Prisma client:

```bash
pnpm --filter @social-auto/db exec prisma generate
```

Create or update the local SQLite database:

```bash
pnpm --filter @social-auto/db exec prisma db push
```

Run tests:

```bash
pnpm test
```

Run type checks:

```bash
pnpm typecheck
```

Start the API:

```bash
pnpm --filter @social-auto/api dev
```

Start the web console:

```bash
pnpm --filter @social-auto/web dev
```

The web console expects the API at `http://localhost:3001` unless `NEXT_PUBLIC_API_URL` is set.

## Local Flow

Use the web console to:

1. Create a matrix.
2. Create a persona.
3. Create a platform account.
4. Save an automation policy for that account.
5. Click `Run Daily Cycle`.
6. Review generated execution jobs or review tasks.
7. Approve/reject review tasks or mark stub execution jobs as succeeded.

All data is persisted in `packages/db/prisma/dev.db`.

## Current Limitations

- Platform adapters are safe stubs. They do not execute real social actions yet.
- API routes use SQLite by default; unit tests still use an in-memory repository.
- Redis/BullMQ is not wired into the local MVP yet.
- The project directory is not currently a git repository, so implementation checkpoints were not committed.
