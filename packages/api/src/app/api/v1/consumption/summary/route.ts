import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/session";
import { getConsumptionSummary } from "@/lib/services/consumption.service";
import { TIME_PERIODS, type TimePeriod } from "@/lib/utils/constants";

export async function GET(request: NextRequest) {
  const result = await requireTenantSession();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const period = (request.nextUrl.searchParams.get("period") || "1m") as TimePeriod;
  if (!TIME_PERIODS.includes(period)) {
    return NextResponse.json(
      { error: `Invalid period. Must be one of: ${TIME_PERIODS.join(", ")}` },
      { status: 400 }
    );
  }

  const data = await getConsumptionSummary(result.profile.apartmentId, period);
  return NextResponse.json({ period, summaries: data });
}
