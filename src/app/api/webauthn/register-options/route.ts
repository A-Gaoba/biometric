import { NextRequest, NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const RP_NAME = "Hemyar";
const RP_ID = process.env.WEBAUTHN_RP_ID ?? "localhost";

// POST /api/webauthn/register-options
// Body: { userId: string }
// Returns WebAuthn registration options and stores challenge in session
export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "userId is required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { credentials: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // Build excludeCredentials so the same authenticator can't be registered twice
    const excludeCredentials = user.credentials.map((cred) => ({
      id: cred.credentialId,
      type: "public-key" as const,
      transports: cred.transports
        ? (JSON.parse(cred.transports) as AuthenticatorTransport[])
        : undefined,
    }));

    const options = await generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: RP_ID,
      userID: Buffer.from(user.id),
      userName: user.email,
      userDisplayName: user.name,
      timeout: 60_000,
      attestationType: "none",
      excludeCredentials,
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "required",
        authenticatorAttachment: "platform",
      },
    });

    // Persist the challenge in the session (temporary)
    const session = await getSession();
    session.challenge = options.challenge;
    session.pendingUserId = userId;
    await session.save();

    return NextResponse.json(options);
  } catch (err) {
    console.error("[POST /api/webauthn/register-options]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
