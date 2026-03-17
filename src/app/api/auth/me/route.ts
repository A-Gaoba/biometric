import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// GET /api/auth/me — returns the current logged-in user from session
export async function GET(_req: NextRequest) {
  try {
    const session = await getSession();

    if (!session.userId) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: session.userId,
        email: session.userEmail,
        name: session.userName,
      },
    });
  } catch (err) {
    console.error("[GET /api/auth/me]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
