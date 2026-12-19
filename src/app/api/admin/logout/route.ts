import { NextResponse } from "next/server";

export async function POST() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }

/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { ADMIN_COOKIE_NAME, isSecureRequest } from "@/lib/auth";
//
// export async function POST(req: Request) {
//   const res = NextResponse.json({ ok: true });
//   res.cookies.set(ADMIN_COOKIE_NAME, "", {
//     httpOnly: true,
//     sameSite: "lax",
//     secure: isSecureRequest(req),
//     path: "/",
//     maxAge: 0,
//   });
//   return res;
// }
