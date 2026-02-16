import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { maintenanceRequest } from "@/lib/db/schema";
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

  const request_ = await db.query.maintenanceRequest.findFirst({
    where: and(
      eq(maintenanceRequest.id, id),
      eq(maintenanceRequest.tenantId, result.profile.id)
    ),
  });

  if (!request_) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ request: request_ });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const { id } = await params;

  const existing = await db.query.maintenanceRequest.findFirst({
    where: and(
      eq(maintenanceRequest.id, id),
      eq(maintenanceRequest.tenantId, result.profile.id)
    ),
  });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.status !== "PENDING") {
    return NextResponse.json(
      { error: "Can only cancel pending requests" },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(maintenanceRequest)
    .set({ status: "CANCELLED", updatedAt: new Date() })
    .where(eq(maintenanceRequest.id, id))
    .returning();

  return NextResponse.json({ request: updated });
}
