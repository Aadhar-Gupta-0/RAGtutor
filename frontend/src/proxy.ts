import { timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";

// Password gate for hosted deployments. When SITE_PASSWORD is set, every page and
// API route (each one can spend OpenAI credit) requires HTTP Basic auth. Any
// username works; only the password is checked. Locally, leave it unset.

function passwordMatches(given: string, expected: string) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function proxy(request: NextRequest) {
  const expected = process.env.SITE_PASSWORD;
  if (!expected) return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const password = decoded.slice(decoded.indexOf(":") + 1);
    if (passwordMatches(password, expected)) return NextResponse.next();
  }

  return new NextResponse("Password required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="RAGtutor", charset="UTF-8"' },
  });
}

export const config = {
  // Static build assets carry no data and no OpenAI access; everything else is gated.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
