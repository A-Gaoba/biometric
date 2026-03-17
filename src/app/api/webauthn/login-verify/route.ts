import { NextRequest, NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const RP_ID = process.env.WEBAUTHN_RP_ID ?? "localhost";
const ORIGIN = process.env.WEBAUTHN_ORIGIN ?? "http://localhost:3000";

// POST /api/webauthn/login-verify
// Body: { authentication: AuthenticationResponseJSON }
// Verifies the assertion response, updates counter, and creates a session
export async function POST(req: NextRequest) {
  try {
    const { authentication } = (await req.json()) as {
      authentication: AuthenticationResponseJSON;
    };

    const session = await getSession();
    const expectedChallenge = session.challenge;
    const userId = session.pendingUserId;

    if (!expectedChallenge || !userId) {
      return NextResponse.json(
        { error: "No pending login challenge. Please start again." },
        { status: 400 }
      );
    }

    // The credential ID from the browser response is a base64url string
    const credentialIdFromResponse = authentication.id;

    const storedCredential = await prisma.webAuthnCredential.findUnique({
      where: { credentialId: credentialIdFromResponse },
      include: { user: true },
    });

    if (!storedCredential || storedCredential.userId !== userId) {
      return NextResponse.json(
        { error: "Credential not found or does not belong to this user." },
        { status: 400 }
      );
    }

    // In @simplewebauthn/server v10+, pass `credential` (not `authenticator`)
    const verification = await verifyAuthenticationResponse({
      response: authentication,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
      credential: {
        id: storedCredential.credentialId, // base64url string
        publicKey: new Uint8Array(storedCredential.publicKey), // Buffer → Uint8Array
        counter: storedCredential.counter,
        transports: storedCredential.transports
          ? JSON.parse(storedCredential.transports)
          : undefined,
      },
    });

    if (!verification.verified || !verification.authenticationInfo) {
      await prisma.loginLog.create({
        data: { userId, loginMethod: "webauthn", success: false },
      });
      return NextResponse.json(
        { error: "Authentication verification failed." },
        { status: 400 }
      );
    }

    // Update the credential counter to prevent replay attacks
    await prisma.webAuthnCredential.update({
      where: { id: storedCredential.id },
      data: { counter: verification.authenticationInfo.newCounter },
    });

    // Log successful login
    await prisma.loginLog.create({
      data: { userId, loginMethod: "webauthn", success: true },
    });

    // Set session — user is now authenticated
    const user = storedCredential.user;
    delete session.challenge;
    delete session.pendingUserId;
    session.userId = user.id;
    session.userEmail = user.email;
    session.userName = user.name;
    await session.save();

    return NextResponse.json({ verified: true, userId: user.id });
  } catch (err) {
    console.error("[POST /api/webauthn/login-verify]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
