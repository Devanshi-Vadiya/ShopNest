import { NextRequest, NextResponse } from "next/server";
import { getProductReviews } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const reviews = await getProductReviews(id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
