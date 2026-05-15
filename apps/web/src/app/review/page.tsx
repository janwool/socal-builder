import { apiGet, ReviewTaskRow } from "../../lib/api";
import { PatchActionButton } from "../action-button";

export default async function ReviewPage() {
  const tasks = await apiGet<ReviewTaskRow[]>("/review-tasks", []);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Review Queue</h1>
          <div className="subtle">Posts and comments waiting for human judgment.</div>
        </div>
      </header>
      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Platform</th>
              <th>Action</th>
              <th>Risk</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.platform}</td>
                <td>{task.actionType}</td>
                <td>{task.riskScore}</td>
                <td>{task.status}</td>
                <td>
                  <div className="toolbar">
                    <PatchActionButton
                      label="Approve"
                      path={`/review-tasks/${task.id}`}
                      payload={{ status: "approved" }}
                    />
                    <PatchActionButton
                      label="Reject"
                      path={`/review-tasks/${task.id}`}
                      payload={{ status: "rejected" }}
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
