import { NextResponse } from "next/server";
import { getDataSourceMode } from "@/services/data-service";

export function GET() {
  return NextResponse.json({
    status: "ok",
    mode: getDataSourceMode(),
    timestamp: new Date().toISOString(),
  });
}
