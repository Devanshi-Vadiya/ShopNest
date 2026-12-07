import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
