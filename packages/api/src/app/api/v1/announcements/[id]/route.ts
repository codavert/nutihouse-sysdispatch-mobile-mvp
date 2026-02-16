import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { announcement, announcementRead } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const { id } = await params;

  const item = await db.query.announcement.findFirst({
    where: eq(announcement.id, id),
  });

  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Auto-mark as read
  await db
    .insert(announcementRead)
    .values({
      announcementId: id,
      tenantId: result.profile.id,
    })
    .onConflictDoNothing();

  return NextResponse.json({ announcement: item });
}
