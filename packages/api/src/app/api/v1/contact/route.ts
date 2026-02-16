import { NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { db } from "@/lib/db";
import { buildingContact } from "@/lib/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const contacts = await db
    .select()
    .from(buildingContact)
    .orderBy(desc(buildingContact.isPrimary));

  return NextResponse.json({ contacts });
}
