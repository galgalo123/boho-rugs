import { NextResponse, type NextRequest } from "next/server";
import { isLookOnly } from "@/lib/look-only";

/** The owner's pages, orders and checkout do not exist in the look-only copy. */
export function proxy(request: NextRequest) {
  return isLookOnly() ? NextResponse.rewrite(new URL("/not-here", request.url)) : NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/api/:path*", "/order/:path*", "/rugs/:slug/buy"] };
