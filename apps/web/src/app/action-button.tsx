"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiPatch, apiPost } from "../lib/api";

export function PostActionButton({
  label,
  path,
  payload = {},
  secondary = false
}: {
  label: string;
  path: string;
  payload?: unknown;
  secondary?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await apiPost(path, payload);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={`button ${secondary ? "secondary" : ""}`} disabled={busy} onClick={run}>
      {busy ? "Working..." : label}
    </button>
  );
}

export function PatchActionButton({
  label,
  path,
  payload,
  secondary = false
}: {
  label: string;
  path: string;
  payload: unknown;
  secondary?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await apiPatch(path, payload);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={`button ${secondary ? "secondary" : ""}`} disabled={busy} onClick={run}>
      {busy ? "Working..." : label}
    </button>
  );
}

