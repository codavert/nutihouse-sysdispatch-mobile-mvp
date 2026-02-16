import { NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { getRealtimeValues } from "@/lib/services/consumption.service";

export async function GET() {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const data = await getRealtimeValues(result.profile.apartmentId);
  return NextResponse.json({ values: data });
}
