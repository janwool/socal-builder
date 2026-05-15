import { JobStatus } from "@social-auto/core";
import { WorkerStore } from "./queues.js";

const retryableErrors = new Set(["network", "rate_limit", "timeout"]);

export function rescheduleRetryableJob(store: WorkerStore, jobId: string) {
  const job = store.executionJobs.find((item) => item.id === jobId);

  if (!job || !job.errorType || !retryableErrors.has(job.errorType)) {
    return null;
  }

  job.status = JobStatus.Pending;
  job.retryCount += 1;
  job.updatedAt = new Date();
  return job;
}

