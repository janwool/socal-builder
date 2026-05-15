"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountRow, apiPost, MatrixRow, PersonaRow } from "../../lib/api";

export function CreateAccountForm({
  matrices,
  personas
}: {
  matrices: MatrixRow[];
  personas: PersonaRow[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("saving");

    try {
      await apiPost<AccountRow>("/accounts", {
        personaId: form.get("personaId"),
        matrixId: form.get("matrixId") || null,
        platform: form.get("platform"),
        handle: form.get("handle"),
        automationLevel: form.get("automationLevel"),
        riskLevel: form.get("riskLevel"),
        isNew: form.get("isNew") === "true"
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
      <select className="input" name="personaId" required>
        <option value="">Persona</option>
        {personas.map((persona) => (
          <option key={persona.id} value={persona.id}>
            {persona.name}
          </option>
        ))}
      </select>
      <select className="input" name="matrixId">
        <option value="">No matrix</option>
        {matrices.map((matrix) => (
          <option key={matrix.id} value={matrix.id}>
            {matrix.name}
          </option>
        ))}
      </select>
      <select className="input" name="platform" required>
        <option value="reddit">Reddit</option>
        <option value="x">X</option>
        <option value="tiktok">TikTok</option>
        <option value="facebook">Facebook</option>
      </select>
      <input className="input" name="handle" placeholder="Handle" required />
      <select className="input" name="automationLevel">
        <option value="review_first">Review first</option>
        <option value="low_risk_auto">Low-risk auto</option>
        <option value="draft_only">Draft only</option>
        <option value="collect_only">Collect only</option>
        <option value="full_auto">Full auto</option>
      </select>
      <select className="input" name="riskLevel">
        <option value="medium">Medium risk</option>
        <option value="low">Low risk</option>
        <option value="high">High risk</option>
        <option value="critical">Critical risk</option>
      </select>
      <select className="input" name="isNew">
        <option value="true">New account</option>
        <option value="false">Mature account</option>
      </select>
      <button className="button" disabled={status === "saving"} type="submit">
        {status === "saving" ? "Creating..." : "Create Account"}
      </button>
      {status === "error" ? <div className="subtle">Create failed.</div> : null}
    </form>
  );
}

