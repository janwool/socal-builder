import { JobStatus } from "./domain.js";

const allowedTransitions: Record<JobStatus, JobStatus[]> = {
  [JobStatus.Pending]: [
    JobStatus.Running,
    JobStatus.ReviewRequired,
    JobStatus.Blocked,
    JobStatus.Paused
  ],
  [JobStatus.Running]: [
    JobStatus.Succeeded,
    JobStatus.Failed,
    JobStatus.Paused,
    JobStatus.Blocked,
    JobStatus.ReviewRequired
  ],
  [JobStatus.Failed]: [JobStatus.Pending, JobStatus.Paused, JobStatus.Blocked],
  [JobStatus.Paused]: [JobStatus.Pending, JobStatus.Blocked],
  [JobStatus.ReviewRequired]: [JobStatus.Pending, JobStatus.Blocked],
  [JobStatus.Succeeded]: [],
  [JobStatus.Blocked]: []
};

export function canTransitionJobStatus(from: JobStatus, to: JobStatus): boolean {
  return allowedTransitions[from].includes(to);
}

