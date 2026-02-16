import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { maintenanceRequest } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { createMaintenanceSchema } from "@/lib/validators/maintenance";

export async function GET(request: NextRequest) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const status = request.nextUrl.searchParams.get("status");

  const conditions = [eq(maintenanceRequest.tenantId, result.profile.id)];
  if (status) {
    conditions.push(
      eq(maintenanceRequest.status, status as typeof maintenanceRequest.status.enumValues[number])
    );
  }

  const requests = await db
    .select()
    .from(maintenanceRequest)
    .where(and(...conditions))
    .orderBy(desc(maintenanceRequest.createdAt));

  return NextResponse.json({ requests });
}

export async function POST(request: NextRequest) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const body = await request.json();
  const parsed = createMaintenanceSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const [newRequest] = await db
    .insert(maintenanceRequest)
    .values({
      tenantId: result.profile.id,
      apartmentId: result.profile.apartmentId,
      ...parsed.data,
    })
    .returning();

  return NextResponse.json({ request: newRequest }, { status: 201 });
}
