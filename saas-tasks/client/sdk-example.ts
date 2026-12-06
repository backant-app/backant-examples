/**
 * Frontend client example using @backant-app/auth-sdk and @backant-app/live-sdk.
 *
 * Install in your React / Next.js / Vite frontend:
 *   npm install @backant-app/auth-sdk @backant-app/live-sdk
 */
import { createAuthSDK } from "@backant-app/auth-sdk";
import { createLiveSDK } from "@backant-app/live-sdk";

const BASE_URL = "https://api.backant.app";
const SERVER_ID = "<your-server-id>";
const ENV = "dev" as const;

export const auth = createAuthSDK({
  baseUrl: BASE_URL,
  serverId: SERVER_ID,
  env: ENV,
});

export type LiveModels = {
  Task: {
    fields: "id" | "title" | "status";
    filters: { status?: "todo" | "in_progress" | "done" };
    orderBy: "createdAt" | "updatedAt";
    maxLimit: 50;
    __result: {
      id: string;
      title: string;
      status: string;
      createdAt: string;
      updatedAt: string;
    };
  };
};

export const { defineQuery, useLive, fetchQuery } = createLiveSDK<LiveModels>({
  baseUrl: BASE_URL,
  serverId: SERVER_ID,
  env: ENV,
  authToken: () => auth.getAccessToken(),
  organizationId: () => auth.getOrganizationId(),
});

export async function signInAndSelectOrg(email: string, password: string) {
  await auth.login(email, password);
  const orgs = await auth.listOrganizations();
  const firstOrg = orgs.data?.[0]?.organization;
  if (firstOrg) {
    auth.setOrganizationId(firstOrg.id);
  }
  return firstOrg ?? null;
}
