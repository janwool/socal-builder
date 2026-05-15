import { apiGet, MatrixRow } from "../../lib/api";
import { CreateMatrixForm } from "./create-matrix-form";

export default async function MatricesPage() {
  const matrices = await apiGet<MatrixRow[]>("/matrices", []);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Matrices</h1>
          <div className="subtle">Shared themes, source pools, and default operating policy.</div>
        </div>
      </header>
      <section className="grid cols-2">
        <div className="panel">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Theme</th>
                <th>Language</th>
              </tr>
            </thead>
            <tbody>
              {matrices.map((matrix) => (
                <tr key={matrix.id}>
                  <td>{matrix.name}</td>
                  <td>{matrix.theme}</td>
                  <td>{matrix.language}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CreateMatrixForm />
      </section>
    </>
  );
}
