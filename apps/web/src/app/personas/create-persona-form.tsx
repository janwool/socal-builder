"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, MatrixRow, PersonaRow } from "../../lib/api";

export function CreatePersonaForm({ matrices }: { matrices: MatrixRow[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("saving");

    try {
      await apiPost<PersonaRow>("/personas", {
        matrixId: form.get("matrixId") || null,
        name: form.get("name"),
        roleDescription: form.get("roleDescription"),
        identityBoundary: form.get("identityBoundary"),
        voiceProfile: form.get("voiceProfile"),
        interests: form.get("interests"),
        avoidTopics: form.get("avoidTopics"),
        stableOpinions: form.get("stableOpinions")
      });
      event.currentTarget.reset();
      setStatus("idle");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <select className="input" name="matrixId">
        <option value="">No matrix</option>
        {matrices.map((matrix) => (
          <option key={matrix.id} value={matrix.id}>
            {matrix.name}
          </option>
        ))}
      </select>
      <input className="input" name="name" placeholder="Persona name" required />
      <input className="input" name="roleDescription" placeholder="Role description" required />
      <input className="input" name="identityBoundary" placeholder="Identity boundary" required />
      <input className="input" name="voiceProfile" placeholder="Voice profile" required />
      <input className="input" name="interests" placeholder="Interests, comma separated" />
      <input className="input" name="avoidTopics" placeholder="Avoid topics, comma separated" />
      <input className="input" name="stableOpinions" placeholder="Stable opinions, comma separated" />
      <button className="button" disabled={status === "saving"} type="submit">
        {status === "saving" ? "Creating..." : "Create Persona"}
      </button>
      {status === "error" ? <div className="subtle">Create failed.</div> : null}
    </form>
  );
}

