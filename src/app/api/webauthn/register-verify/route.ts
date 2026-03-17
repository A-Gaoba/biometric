import { NextRequest, NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const RP_ID = process.env.WEBAUTHN_RP_ID ?? "localhost";
const ORIGIN = process.env.WEBAUTHN_ORIGIN ?? "http://localhost:3000";

// POST /api/webauthn/register-verify
// Body: { registration: RegistrationResponseJSON }
// Verifies the browser's attestation response and saves the credential
export async function POST(req: NextRequest) {
  try {
    const { registration } = (await req.json()) as {
      registration: RegistrationResponseJSON;
    };

    const session = await getSession();
    const expectedChallenge = session.challenge;
    const userId = session.pendingUserId;

    if (!expectedChallenge || !userId) {
      return NextResponse.json(
        { error: "No pending registration challenge. Please start again." },
        { status: 400 }
      );
    }

    const verification = await verifyRegistrationResponse({
      response: registration,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json(
        { error: "Registration verification failed." },
        { status: 400 }
      );
    }

    // In @simplewebauthn/server v10+, credential info is under registrationInfo.credential
    const { credential } = verification.registrationInfo;

    await prisma.webAuthnCredential.create({
      data: {
        userId,
        credentialId: credential.id, // already a base64url string
        publicKey: Buffer.from(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports
          ? JSON.stringify(credential.transports)
          : null,
      },
    });

    // Clear the temporary challenge from the session
    delete session.challenge;
    delete session.pendingUserId;
    await session.save();

    return NextResponse.json({ verified: true });
  } catch (err) {
    console.error("[POST /api/webauthn/register-verify]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
