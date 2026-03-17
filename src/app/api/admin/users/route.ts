import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/admin/users — returns all users with credential status
// (No auth guard in this lab version — add one for production)
export async function GET(_req: NextRequest) {
  try {
    const users = await prisma.user.findMany({
      include: {
        credentials: { select: { id: true, createdAt: true } },
        loginLogs: {
          where: { success: true },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { createdAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      createdAt: u.createdAt,
      hasCredential: u.credentials.length > 0,
      credentialCount: u.credentials.length,
      lastLogin: u.loginLogs[0]?.createdAt ?? null,
    }));

    return NextResponse.json({ users: result });
  } catch (err) {
    console.error("[GET /api/admin/users]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
