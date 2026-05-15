# Social Auto Ops System Design

## Goal

Build a semi-automated social media operations system for Facebook, Reddit, TikTok, and X. The system manages multiple virtual persona accounts, collects social and industry signals, generates post/comment drafts, applies account-level automation policies, executes allowed actions, and records metrics and risks.

## Product Principles

- Automation first, but account-level policy controls every action.
- Every persona is a virtual role, not an impersonation of a real person.
- Every platform is supported from the first version, with platform actions released by risk level.
- High-risk actions degrade to review or manual execution.
- All generated and executed actions are auditable.
- Account sessions are isolated. Personas may share ideas or knowledge, but never browser profiles or login state.

## System Layers

### Automation Execution Engine

The execution engine is the core system. It creates scheduled runs, plans work per account, executes platform actions through API or browser adapters, handles retries, pauses risky accounts, and logs all decisions.

Main responsibilities:

- Daily and ad hoc scheduling.
- Account-level task planning.
- Execution queues.
- Browser profile isolation.
- API and browser automation routing.
- Rate limits and active windows.
- Risk gate enforcement.
- Failure classification and recovery.
- Audit logs and evidence snapshots.

### Content Intelligence Center

The content layer turns external signals and internal knowledge into safe, persona-aligned ideas, post drafts, and comment drafts.

Main responsibilities:

- Social crawling.
- Competitor and industry monitoring.
- Knowledge base ingestion.
- Topic and idea scoring.
- Persona fit checks.
- Post and comment generation.
- Duplicate and similarity checks.
- Feedback learning from metrics.

### Operations Console

The console is the human control surface. It manages matrices, personas, platform accounts, automation policy, reviews, execution jobs, risk events, calendars, and metrics.

Main responsibilities:

- Matrix management.
- Persona and platform account management.
- Automation policy configuration.
- Review queues.
- Publishing calendar.
- Execution monitoring.
- Risk center.
- Metrics dashboards.

## Core Domain Model

### Matrix

A matrix groups related personas around a theme, market, product, or audience.

Fields:

- name
- theme
- language
- target markets
- default platforms
- shared content sources
- shared knowledge base
- default automation policy

### Persona

A virtual role with its own identity boundary, tone, interests, opinions, and memory.

Fields:

- name
- role description
- identity boundary
- voice profile
- interests
- avoid topics
- stable opinions
- knowledge permissions
- memory summary

### PlatformAccount

A platform-specific account bound to a persona.

Fields:

- platform
- handle
- persona id
- matrix id
- automation level
- risk level
- health status
- daily limits
- active window
- session id

### AutomationPolicy

An account/platform policy that decides whether an action is automatic, reviewed, blocked, or suggestion-only.

Action settings:

- collect
- draft post
- publish post
- draft comment
- publish comment
- like
- follow
- repost
- direct message

Recommended default:

- New accounts: collect and draft only.
- Mature accounts: low-risk actions may auto-execute.
- High-value accounts: review for publish/comment.
- Direct messages: disabled in the first version.

### ContentSource

A configured source for monitoring or knowledge.

Types:

- platform keyword
- subreddit
- X account/list/search
- TikTok account/topic
- Facebook page/group
- RSS/news
- website
- uploaded document
- manual URL

### ContentIdea

A scored candidate topic extracted from sources.

Scores:

- trend
- relevance
- freshness
- persona fit
- controversy
- risk

### PostDraft

A generated post candidate for one platform and one persona.

Fields:

- platform
- persona id
- source idea id
- body
- media suggestions
- used sources
- risk score
- status

### CommentOpportunity

A candidate post or thread where a persona may comment.

Scores:

- persona fit
- conversation value
- expected visibility
- freshness
- risk

### CommentDraft

A generated comment for an opportunity.

Comment types:

- supplemental information
- question
- light agreement
- experience sharing
- counterpoint
- resource recommendation
- clarification

### ReviewTask

A human decision task created when policy or risk requires review.

Actions:

- approve
- edit and approve
- reject
- mark as off-persona
- add topic to avoid list
- change content source weight

### ExecutionJob

The universal job model for all platform actions.

Statuses:

- pending
- running
- succeeded
- failed
- paused
- blocked
- review required

Fields:

- platform
- account id
- persona id
- action type
- payload
- risk score
- policy decision
- retry count
- error type
- evidence snapshot
- audit reason

### PlatformSession

The isolated login/session container for a platform account.

Fields:

- browser profile path
- cookie state
- proxy/network outlet
- login status
- last health check
- risk flags

### RiskEvent

Any event that should change account, platform, or adapter behavior.

Types:

- login expired
- captcha
- two-factor required
- account restricted
- API rate limited
- browser selector broken
- content rejected
- suspected shadowban
- high negative feedback

### MetricSnapshot

Post-action performance data.

Metrics:

- impressions
- likes
- replies/comments
- reposts/shares
- saves
- clicks
- followers delta
- deletion/rejection
- warnings

## Platform Strategy

All four platforms are included in the first version, but actions are capability-gated.

### Reddit

First-version capabilities:

- Collect subreddit posts.
- Search keywords.
- Find comment opportunities.
- Generate post/comment drafts.
- Execute low-frequency comments when policy allows.
- Collect metrics.

### X

First-version capabilities:

- Collect keywords, trends, competitor accounts, and search streams.
- Generate posts, replies, threads, and quote drafts.
- Execute low-frequency posts/replies when policy allows.
- Collect metrics.

### TikTok

First-version capabilities:

- Collect trends, competitor videos, titles, hashtags, and comments.
- Generate video scripts, titles, captions, hashtags, and comment drafts.
- Default publish/comment execution to review or manual.
- Collect available metrics.

### Facebook

First-version capabilities:

- Collect public pages, groups, and competitor pages where access permits.
- Generate page/group post drafts and comment drafts.
- Default publish/comment execution to review.
- Collect available metrics.

## Daily Run Flow

```text
DailyRun
  -> Load matrix, account, persona, and policy
  -> Crawl content sources
  -> Score content ideas
  -> Generate post drafts
  -> Find comment opportunities
  -> Generate comment drafts
  -> Run persona, policy, and risk checks
  -> Auto-execute, send to review, or block
  -> Collect metrics
  -> Update account memory
  -> Record audit logs
```

## Risk Gate

Every publish or interaction request must pass the risk gate.

Checks:

- Persona consistency.
- Platform and community rules.
- Duplicate or near-duplicate content.
- Sensitive topics.
- Unsupported factual claims.
- Aggressive, abusive, or manipulative language.
- Account frequency limits.
- Platform risk level.
- Account health.
- Historical negative feedback.

Outputs:

- auto execute
- review required
- blocked

## Failure Handling

- Network error: retry.
- API rate limit: delay.
- Login expired: pause account and request manual login.
- Captcha or two-factor: pause account and request manual handling.
- Browser selector broken: pause adapter action type.
- Content rejected: record reason and update generation strategy.
- Suspected restriction: downgrade account automation level.
- High negative feedback: increase review threshold.

## Operations Console

Primary pages:

- Dashboard.
- Matrices.
- Personas.
- Platform accounts.
- Automation policies.
- Content sources.
- Review queue.
- Publishing calendar.
- Execution jobs.
- Risk center.
- Metrics.
- Account memory.

## MVP Scope

First phase:

- Monorepo foundation.
- Domain schema.
- Matrix/persona/account/policy CRUD.
- Content source configuration.
- Daily scheduler.
- Execution job queue.
- Platform adapter interfaces for all four platforms.
- Stub or limited collectors for all four platforms.
- Post and comment draft generation.
- Risk gate.
- Review queue.
- Browser profile/session model.
- Execution logging.
- Risk event logging.

Second phase:

- Stronger browser automation.
- Concurrent multi-account scheduling.
- Login health checks.
- Retry/delay policies.
- Account health score.
- Calendar scheduling.
- Batch review.
- Similarity checks.

Third phase:

- RAG knowledge base.
- Competitor monitoring.
- Persona long-term memory.
- Feedback learning.
- Multi-language support.
- A/B drafts.
- Weekly reports.

Out of scope for the first version:

- Direct-message automation.
- Mass following or unfollowing.
- Mass likes.
- Captcha bypass.
- Ban evasion.
- Impersonating real people.
- High-frequency duplicate comments.
- Fully automatic high-risk political, financial, or medical commentary.

## Recommended Tech Stack

- TypeScript.
- Node.js.
- Fastify or NestJS.
- PostgreSQL.
- Prisma.
- Redis.
- BullMQ or Temporal.
- Playwright.
- Next.js.
- React.
- Tailwind CSS.
- shadcn/ui.
- OpenAI API with structured outputs.
- pgvector or Qdrant for RAG.
- Docker Compose for local development.

## Recommended Repository Layout

```text
apps/web
apps/api
apps/worker
packages/core
packages/db
packages/platforms
packages/agents
packages/browser
packages/rag
```

