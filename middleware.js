import { NextResponse } from "next/server";

function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(Buffer.from(payload, "base64").toString());
  } catch {
    return null;
  }
}

export function middleware(req) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  // const token = req.cookies.get("access_token")?.value;

  // if (!token) {
  //   return NextResponse.redirect(new URL("/auth/login", req.url));
  // }

  // const payload = decodeJwt(token);

  // if (!payload || payload.exp * 1000 < Date.now()) {
  //   return NextResponse.redirect(new URL("/auth/login", req.url));
  // }

  // const roles =
  //   payload.roles ||
  //   (payload.role ? [payload.role] : []);

  // if (!roles.includes("admin")) {
  //   return NextResponse.redirect(new URL("/403", req.url));
  // }

  // return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
