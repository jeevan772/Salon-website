import { NextResponse } from "next/server";

export async function POST() { return NextResponse.json({ error: "Admin panel is currently paused." }, { status: 403 }); }

/* ============================================================================
 * ORIGINAL DATABASE ROUTE (Preserved as line comments for future use)
 * ============================================================================ */
// import { NextResponse } from "next/server";
// import { z } from "zod";
// import {
//   ADMIN_COOKIE_NAME,
//   checkLoginRateLimit,
//   clearLoginAttempts,
//   createSessionToken,
//   getClientIp,
//   isAuthConfigured,
//   isSecureRequest,
//   recordFailedLogin,
//   verifyPassword,
// } from "@/lib/auth";
//
// const loginSchema = z.object({
//   password: z.string().min(1, "Password is required"),
// });
//
// export async function POST(req: Request) {
//   if (!isAuthConfigured()) {
//     return NextResponse.json(
//       {
//         error:
//           "Server authentication is not configured. Set ADMIN_PASSWORD and SESSION_SECRET (min 16 chars) in .env.",
//       },
//       { status: 503 }
//     );
//   }
//
//   const ip = getClientIp(req);
//   const limit = checkLoginRateLimit(ip);
//   if (!limit.allowed) {
//     return NextResponse.json(
//       { error: `Too many failed attempts. Try again in ${limit.retryAfterSec}s.` },
//       { status: 429 }
//     );
//   }
//
//   try {
//     const body = await req.json().catch(() => null);
//     const parsed = loginSchema.safeParse(body);
//     if (!parsed.success || !verifyPassword(parsed.data.password)) {
//       recordFailedLogin(ip);
//       return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
//     }
//
//     clearLoginAttempts(ip);
//     const token = createSessionToken();
//     const res = NextResponse.json({ ok: true });
//     res.cookies.set(ADMIN_COOKIE_NAME, token, {
//       httpOnly: true,
//       sameSite: "lax",
//       secure: isSecureRequest(req),
//       path: "/",
//       maxAge: 60 * 60 * 24,
//     });
//     return res;
//   } catch (error) {
//     console.error("POST /api/admin/login failed:", error);
//     return NextResponse.json({ error: "Login failed unexpectedly." }, { status: 500 });
//   }
// }
