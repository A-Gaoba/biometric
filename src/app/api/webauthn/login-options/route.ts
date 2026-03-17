import { NextRequest, NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const RP_ID = process.env.WEBAUTHN_RP_ID ?? "localhost";

// POST /api/webauthn/login-options
// Body: { email: string }
// Returns WebAuthn authentication options and stores challenge in session
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { credentials: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email." },
        { status: 404 }
      );
    }

    if (user.credentials.length === 0) {
      return NextResponse.json(
        {
          error:
            "No biometric credential registered. Please register your device first.",
        },
        { status: 400 }
      );
    }

    const allowCredentials = user.credentials.map((cred) => ({
      id: cred.credentialId,
      type: "public-key" as const,
      transports: cred.transports
        ? (JSON.parse(cred.transports) as AuthenticatorTransport[])
        : undefined,
    }));

    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      timeout: 60_000,
      allowCredentials,
      userVerification: "required",
    });

    const session = await getSession();
    session.challenge = options.challenge;
    session.pendingUserId = user.id;
    await session.save();

    return NextResponse.json(options);
  } catch (err) {
    console.error("[POST /api/webauthn/login-options]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
