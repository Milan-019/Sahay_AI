import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  if (
    pathname === "/.well-known/appspecific/com.chrome.devtools.json" ||
    pathname.includes("com.chrome.devtools.json")
  ) {
    return new NextResponse("{}", {
      status: 200,
      headers: {
        "content-type": "application/json",
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/.well-known/:path*",
  ],
};
