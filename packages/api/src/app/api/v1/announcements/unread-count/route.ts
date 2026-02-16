import { NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { announcement, announcementRead } from "@/lib/db/schema";
import { and, lte, or, gt, isNull, eq } from "drizzle-orm";

export async function GET() {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const now = new Date();
  const tenantId = result.profile.id;

  // Get all active announcements
  const allAnnouncements = await db
    .select({ id: announcement.id })
    .from(announcement)
    .where(
      and(
        lte(announcement.publishedAt, now),
        or(isNull(announcement.expiresAt), gt(announcement.expiresAt, now))
      )
    );

  // Get read ones
  const reads = await db
    .select({ announcementId: announcementRead.announcementId })
    .from(announcementRead)
    .where(eq(announcementRead.tenantId, tenantId));

  const readIds = new Set(reads.map((r) => r.announcementId));
  const count = allAnnouncements.filter((a) => !readIds.has(a.id)).length;

  return NextResponse.json({ count });
}
