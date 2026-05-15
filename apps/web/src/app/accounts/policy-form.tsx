"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountRow, apiPut } from "../../lib/api";

export function PolicyForm({ accounts }: { accounts: AccountRow[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const accountId = String(form.get("accountId"));
    setStatus("saving");

    try {
      await apiPut(`/policies/policy-${accountId}`, {
        accountId,
        matrixId: null,
        actionSettings: {
          collect: "auto",
          publish_comment: form.get("publishComment"),
          publish_post: form.get("publishPost")
        },
        dailyLimits: {
          publish_comment: Number(form.get("dailyCommentLimit") || 10),
          publish_post: Number(form.get("dailyPostLimit") || 1)
        },
        hourlyLimits: {},
        activeWindow: null
      });
      setStatus("idle");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <select className="input" name="accountId" required>
        <option value="">Account</option>
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.platform} / {account.handle}
          </option>
        ))}
      </select>
      <select className="input" name="publishComment">
        <option value="review">Comments require review</option>
        <option value="auto">Auto low-risk comments</option>
        <option value="block">Block comments</option>
      </select>
      <select className="input" name="publishPost">
        <option value="review">Posts require review</option>
        <option value="auto">Auto low-risk posts</option>
        <option value="block">Block posts</option>
      </select>
      <input className="input" name="dailyCommentLimit" placeholder="Daily comment limit" />
      <input className="input" name="dailyPostLimit" placeholder="Daily post limit" />
      <button className="button" disabled={status === "saving"} type="submit">
        {status === "saving" ? "Saving..." : "Save Policy"}
      </button>
      {status === "error" ? <div className="subtle">Save failed.</div> : null}
    </form>
  );
}

