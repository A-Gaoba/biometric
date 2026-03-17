# Implementation Plan — Hemyar WebAuthn Biometric Login

## Tech Stack
- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **Prisma** + **SQLite** for data storage
- **@simplewebauthn/server** + **@simplewebauthn/browser** v9 for WebAuthn
- **iron-session** v8 for cookie-based sessions

---

## Project Structure

```
hemyar/
├── prisma/schema.prisma        # DB schema (User, Credential, LoginLog)
├── .env                        # SESSION_SECRET, DATABASE_URL
├── src/
│   ├── lib/
│   │   ├── prisma.ts           # Prisma client singleton
│   │   └── session.ts          # iron-session config + SessionData type
│   └── app/
│       ├── layout.tsx          # Root layout
│       ├── page.tsx            # Home (landing)
│       ├── register/page.tsx   # Register account + enroll biometric
│       ├── login/page.tsx      # Login with biometric
│       ├── dashboard/          # Protected dashboard
│       │   ├── page.tsx        # Server component (reads session)
│       │   └── LogoutButton.tsx
│       ├── admin/page.tsx      # Optional admin view
│       └── api/
│           ├── users/route.ts                        # POST create user
│           ├── webauthn/
│           │   ├── register-options/route.ts         # Generate reg options
│           │   ├── register-verify/route.ts          # Verify + save credential
│           │   ├── login-options/route.ts            # Generate auth options
│           │   └── login-verify/route.ts             # Verify + set session
│           ├── auth/
│           │   ├── me/route.ts                       # GET current user
│           │   └── logout/route.ts                   # POST clear session
│           └── admin/users/route.ts                  # GET all users
```

---

## Database Models

### User
- `id` (cuid), `name`, `email` (unique), `createdAt`, `updatedAt`

### WebAuthnCredential
- `id`, `userId` (FK), `credentialId` (unique, base64url string),
  `publicKey` (Bytes/Buffer), `counter` (Int), `transports` (JSON string), `createdAt`

### LoginLog
- `id`, `userId` (FK), `loginMethod`, `success` (bool), `createdAt`

---

## WebAuthn Registration Flow

```
[Browser] → POST /api/users          → Create User in DB
[Browser] → POST /api/webauthn/register-options  → Generate options, store challenge in session
[Browser] → startRegistration(options)           → Browser prompts biometric
[Browser] → POST /api/webauthn/register-verify   → Verify response, save credential
[Browser] → Redirect to /login
```

## WebAuthn Login Flow

```
[Browser] → POST /api/webauthn/login-options   → Find user, generate options, store challenge
[Browser] → startAuthentication(options)        → Browser prompts biometric
[Browser] → POST /api/webauthn/login-verify    → Verify, update counter, set session
[Browser] → Redirect to /dashboard
```

## Session Data

Stored in an encrypted cookie (iron-session):
```ts
{
  userId?: string       // set after login
  userEmail?: string
  userName?: string
  challenge?: string    // temporary during WebAuthn flows
  pendingUserId?: string
}
```

---

## Key Design Decisions

1. **No password required** — pure WebAuthn only (simpler for a lab)
2. **Credential ID stored as base64url string** — easy to compare with browser responses
3. **Public key stored as raw bytes (Prisma `Bytes`)** — passed directly to `verifyAuthenticationResponse`
4. **Counter tracked** — protects against replay attacks
5. **`authenticatorAttachment: 'platform'`** — prefers built-in sensors (fingerprint, Face ID, Windows Hello)
6. **`userVerification: 'required'`** — ensures biometric is actually used
