import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// POST /api/auth/logout — clears the session cookie
export async function POST(_req: NextRequest) {
  try {
    const session = await getSession();
    session.destroy();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/auth/logout]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
