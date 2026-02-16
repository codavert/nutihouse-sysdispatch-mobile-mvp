import { betterAuth } from "better-auth";
import { bearer } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./db/schema";

const trustedOrigins = (process.env.TRUSTED_ORIGINS || "http://localhost:3001")
  .split(",")
  .map((o) => o.trim());

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "TENANT",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days for mobile
    updateAge: 60 * 60 * 24, // 1 day
  },
  plugins: [bearer()],
  trustedOrigins,
});

export type Session = typeof auth.$Infer.Session;
