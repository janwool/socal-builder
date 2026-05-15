import { apiGet, AccountRow, ExecutionJobRow, ReviewTaskRow } from "../lib/api";
import { PostActionButton } from "./action-button";

export default async function HomePage() {
  const [accounts, reviews, jobs] = await Promise.all([
    apiGet<AccountRow[]>("/accounts", []),
    apiGet<ReviewTaskRow[]>("/review-tasks", []),
    apiGet<ExecutionJobRow[]>("/execution-jobs", [])
  ]);

  const failedJobs = jobs.filter((job) => job.status === "failed").length;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Automation Deck</h1>
          <div className="subtle">Account health, pending judgment, and execution pressure.</div>
        </div>
        <div className="toolbar">
          <PostActionButton label="Run Daily Cycle" path="/daily-run" />
          <button className="button secondary">Pause All</button>
        </div>
      </header>
      <section className="grid cols-4">
        <div className="panel">
          <div className="caption">Accounts</div>
          <div className="metric">{accounts.length}</div>
        </div>
        <div className="panel">
          <div className="caption">Review Queue</div>
          <div className="metric">{reviews.length}</div>
        </div>
        <div className="panel">
          <div className="caption">Execution Jobs</div>
          <div className="metric">{jobs.length}</div>
        </div>
        <div className="panel">
          <div className="caption">Failed Jobs</div>
          <div className="metric">{failedJobs}</div>
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="caption">Operating posture</div>
        <p className="subtle">
          High-risk actions fall into review. Browser sessions stay isolated by account. Platform
          adapters can collect immediately and execute only when policy allows.
        </p>
      </section>
    </>
  );
}
