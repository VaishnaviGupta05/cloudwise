import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "CloudWise",
    problem: 2,
    timestamp: new Date().toISOString(),
  });
}
