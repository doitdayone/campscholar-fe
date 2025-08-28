import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("_access_token")?.value;
  const pathname = req.nextUrl.pathname;

  const publicRoutes = ["/", "/sign-in"];

  const isPublic = publicRoutes.includes(pathname);
  if (!token && !isPublic) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }
  if (token && pathname === "/sign-in") {
    return NextResponse.redirect(new URL("/practice", req.url));
  }

  return NextResponse.next();
}
export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
