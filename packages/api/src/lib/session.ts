import { auth } from "./auth";
import { headers } from "next/headers";
import { db } from "./db";
import { tenantProfile } from "./db/schema";
import { eq } from "drizzle-orm";

export async function getAuthSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

export async function getTenantProfile(userId: string) {
  const profile = await db.query.tenantProfile.findFirst({
    where: eq(tenantProfile.userId, userId),
    with: {
      apartment: true,
    },
  });
  return profile;
}

export async function requireTenantSession() {
  const session = await getAuthSession();
  if (!session) {
    return { error: "Unauthorized", status: 401 } as const;
  }

  const profile = await getTenantProfile(session.user.id);
  if (!profile) {
    return { error: "Tenant profile not found", status: 404 } as const;
  }

  return { session, profile } as const;
}
