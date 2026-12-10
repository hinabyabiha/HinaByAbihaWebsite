export async function settleNotificationJobs(jobs: Promise<unknown>[]) {
  return Promise.allSettled(jobs);
}
