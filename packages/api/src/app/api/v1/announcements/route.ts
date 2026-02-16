import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { announcement, announcementRead } from "@/lib/db/schema";
import { and, desc, lte, or, gt, isNull, eq, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const page = parseInt(request.nextUrl.searchParams.get("page") || "1");
  const limit = parseInt(request.nextUrl.searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  const now = new Date();
  const tenantId = result.profile.id;

  // Simple approach: fetch announcements then check read status
  const announcements = await db
    .select()
    .from(announcement)
    .where(
      and(
        lte(announcement.publishedAt, now),
        or(isNull(announcement.expiresAt), gt(announcement.expiresAt, now))
      )
    )
    .orderBy(desc(announcement.isPinned), desc(announcement.publishedAt))
    .limit(limit)
    .offset(offset);

  // Get read announcement IDs for this tenant
  const reads = await db
    .select({ announcementId: announcementRead.announcementId })
    .from(announcementRead)
    .where(eq(announcementRead.tenantId, tenantId));

  const readIds = new Set(reads.map((r) => r.announcementId));

  const withReadStatus = announcements.map((a) => ({
    ...a,
    isRead: readIds.has(a.id),
  }));

  return NextResponse.json({ announcements: withReadStatus, page, limit });
}
