import { apiGet, MatrixRow, PersonaRow } from "../../lib/api";
import { CreatePersonaForm } from "./create-persona-form";

export default async function PersonasPage() {
  const [personas, matrices] = await Promise.all([
    apiGet<PersonaRow[]>("/personas", []),
    apiGet<MatrixRow[]>("/matrices", [])
  ]);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Personas</h1>
          <div className="subtle">Virtual roles with separate voice, boundaries, and memory.</div>
        </div>
      </header>
      <section className="grid cols-2">
        <div className="panel">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Voice</th>
              </tr>
            </thead>
            <tbody>
              {personas.map((persona) => (
                <tr key={persona.id}>
                  <td>{persona.name}</td>
                  <td>{persona.roleDescription}</td>
                  <td>{persona.voiceProfile}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CreatePersonaForm matrices={matrices} />
      </section>
    </>
  );
}
