import path from "node:path";

export const env = {
  appBaseUrl: process.env.APP_BASE_URL ?? "http://localhost:3000",
  storageRoot:
    process.env.STORAGE_ROOT ??
    path.join(process.cwd(), "storage"),
  webhookSecret: process.env.WEBHOOK_SECRET ?? "dev-webhook-secret",
};
