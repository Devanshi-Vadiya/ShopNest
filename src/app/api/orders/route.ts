import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sp = req.nextUrl.searchParams;
    if (user.role === "ADMIN") {
      const result = await getAdminOrders({
        status: sp.get("status") || "ALL",
        search: sp.get("search") || "",
        page: Number(sp.get("page") || "1"),
        limit: Number(sp.get("limit") || "15"),
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(user.id, sp.get("filter") || "all");
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
