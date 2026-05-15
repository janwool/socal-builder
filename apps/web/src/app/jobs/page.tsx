import { apiGet, ExecutionJobRow } from "../../lib/api";
import { PatchActionButton } from "../action-button";

export default async function JobsPage() {
  const jobs = await apiGet<ExecutionJobRow[]>("/execution-jobs", []);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Execution Jobs</h1>
          <div className="subtle">Queued, running, failed, and completed platform actions.</div>
        </div>
      </header>
      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Platform</th>
              <th>Action</th>
              <th>Status</th>
              <th>Retries</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.platform}</td>
                <td>{job.actionType}</td>
                <td>{job.status}</td>
                <td>{job.retryCount}</td>
                <td>
                  <div className="toolbar">
                    <PatchActionButton
                      label="Run Stub"
                      path={`/execution-jobs/${job.id}`}
                      payload={{ status: "succeeded", evidenceSnapshot: "stub_execution" }}
                    />
                    <PatchActionButton
                      label="Retry"
                      path={`/execution-jobs/${job.id}`}
                      payload={{ status: "pending", retryCount: job.retryCount + 1 }}
                      secondary
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
