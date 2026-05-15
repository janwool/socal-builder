import { apiGet, AccountRow, MatrixRow, PersonaRow } from "../../lib/api";
import { CreateAccountForm } from "./create-account-form";
import { PolicyForm } from "./policy-form";

export default async function AccountsPage() {
  const [accounts, matrices, personas] = await Promise.all([
    apiGet<AccountRow[]>("/accounts", []),
    apiGet<MatrixRow[]>("/matrices", []),
    apiGet<PersonaRow[]>("/personas", [])
  ]);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Platform Accounts</h1>
          <div className="subtle">Per-platform automation levels, risk tiers, and health state.</div>
        </div>
      </header>
      <section className="grid cols-2">
        <div className="panel">
          <table className="table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Handle</th>
                <th>Automation</th>
                <th>Risk</th>
                <th>Health</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.platform}</td>
                  <td>{account.handle}</td>
                  <td>{account.automationLevel}</td>
                  <td>
                    <span className={`status ${account.riskLevel === "high" ? "danger" : "warn"}`}>
                      {account.riskLevel}
                    </span>
                  </td>
                  <td>{account.healthStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CreateAccountForm matrices={matrices} personas={personas} />
        <PolicyForm accounts={accounts} />
      </section>
    </>
  );
}
