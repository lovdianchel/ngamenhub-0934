import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./database/schema";

const db = (d1: D1Database) => drizzle(d1, { schema });

export const createAuth = (baseURL: string, d1: D1Database) =>
  betterAuth({
    database: drizzleAdapter(db(d1), {
      provider: "sqlite",
    }),
    emailAndPassword: {
      enabled: true,
    },
    secret: (env as any).BETTER_AUTH_SECRET ?? "ngamenhub-dev-secret-key-2024",
    baseURL,
    trustedOrigins: async (request) => {
      const origin = request?.headers.get("origin");
      if (origin) return [origin];
      return [];
    },
  });
