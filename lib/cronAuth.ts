// Shared auth guard for the Vercel Cron HTTP routes.
//
// Vercel automatically sends `Authorization: Bearer $CRON_SECRET` to cron
// invocations. We accept that, and also an `x-cron-secret` header for manual
// triggering. If CRON_SECRET is unset we allow the call (dev convenience) but
// warn — set it in production.

import { config } from "./config";

export function isAuthorizedCron(req: Request): boolean {
  if (!config.cronSecret) {
    console.warn("[cron] CRON_SECRET is not set; allowing unauthenticated call");
    return true;
  }
  const auth = req.headers.get("authorization");
  const header = req.headers.get("x-cron-secret");
  return auth === `Bearer ${config.cronSecret}` || header === config.cronSecret;
}
