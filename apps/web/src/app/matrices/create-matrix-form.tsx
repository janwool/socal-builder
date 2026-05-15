"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, MatrixRow } from "../../lib/api";

export function CreateMatrixForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [language, setLanguage] = useState("en");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");

    try {
      await apiPost<MatrixRow>("/matrices", {
        name,
        theme,
        language,
        targetMarkets: []
      });
      setName("");
      setTheme("");
      setLanguage("en");
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <input
        className="input"
        name="name"
        onChange={(event) => setName(event.target.value)}
        placeholder="Matrix name"
        required
        value={name}
      />
      <input
        className="input"
        name="theme"
        onChange={(event) => setTheme(event.target.value)}
        placeholder="Theme"
        required
        value={theme}
      />
      <input
        className="input"
        name="language"
        onChange={(event) => setLanguage(event.target.value)}
        placeholder="Language"
        required
        value={language}
      />
      <button className="button" disabled={status === "saving"} type="submit">
        {status === "saving" ? "Creating..." : "Create Matrix"}
      </button>
      {status === "saved" ? <div className="subtle">Matrix created.</div> : null}
      {status === "error" ? <div className="subtle">Create failed. Check API server.</div> : null}
    </form>
  );
}

