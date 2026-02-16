import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession, getAuthSession, getTenantProfile } from "@/lib/session";
import { db } from "@/lib/db";
import { tenantProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const { session, profile } = result;

  return NextResponse.json({
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    },
    profile: {
      id: profile.id,
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      locale: profile.locale,
      pushToken: profile.pushToken,
    },
    apartment: {
      id: profile.apartment.id,
      unitNumber: profile.apartment.unitNumber,
      floor: profile.apartment.floor,
      type: profile.apartment.type,
      area: profile.apartment.area,
      section: profile.apartment.section,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await getAuthSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const allowedFields = ["phone", "locale", "pushToken"] as const;

  const updates: Record<string, string> = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  await db
    .update(tenantProfile)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(tenantProfile.userId, session.user.id));

  const profile = await getTenantProfile(session.user.id);

  return NextResponse.json({
    profile: {
      id: profile!.id,
      firstName: profile!.firstName,
      lastName: profile!.lastName,
      phone: profile!.phone,
      locale: profile!.locale,
      pushToken: profile!.pushToken,
    },
  });
}
