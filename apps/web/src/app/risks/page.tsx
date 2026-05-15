import { apiGet, RiskEventRow } from "../../lib/api";

export default async function RisksPage() {
  const risks = await apiGet<RiskEventRow[]>("/risk-events", []);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Risk Center</h1>
          <div className="subtle">Login failures, rate limits, captcha, and adapter warnings.</div>
        </div>
      </header>
      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Platform</th>
              <th>Event</th>
              <th>Severity</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {risks.map((risk) => (
              <tr key={risk.id}>
                <td>{risk.platform ?? "global"}</td>
                <td>{risk.eventType}</td>
                <td>
                  <span className={`status ${risk.severity === "critical" ? "danger" : "warn"}`}>
                    {risk.severity}
                  </span>
                </td>
                <td>{risk.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

