# Hemyar — WebAuthn Biometric Login

A simple full-stack app demonstrating biometric login (fingerprint, Face ID, Windows Hello) using **WebAuthn / Passkeys**.

Built with Next.js 16, TypeScript, Tailwind CSS, Prisma, and @simplewebauthn.

---

## How it works

1. User creates an account (name + email)
2. User registers their device biometric (fingerprint / Touch ID / Windows Hello)
3. The browser generates a cryptographic key pair — **the biometric never leaves the device**
4. The server stores only the public key
5. On login, the device signs a challenge with the private key; the server verifies the signature

---

## Requirements

- **Node.js 18+**
- A device and browser that support WebAuthn:
  - Chrome / Edge / Firefox / Safari (modern versions)
  - Must be on `localhost` (or HTTPS for deployed versions)
  - Device must have a biometric sensor or PIN (Windows Hello, Touch ID, fingerprint)

---

## Local Development (SQLite)

### 1. Install dependencies

```bash
npm install
```

### 2. Create the environment file

Create a `.env.local` file in the project root with:

```env
SESSION_SECRET=hemyar-webauthn-lab-secret-key-minimum-32-chars-required
DATABASE_URL="file:./dev.db"
WEBAUTHN_RP_ID=localhost
WEBAUTHN_ORIGIN=http://localhost:3000
```

### 3. Set up the local database

```bash
npm run db:push
```

This creates `prisma/dev.db` (SQLite) and applies the schema.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploying to Vercel

> **Important:** SQLite is a local file-based database that does **not** work on Vercel
> (the filesystem is ephemeral and resets between deployments). You need a hosted
> PostgreSQL database for Vercel.

### Step 1 — Get a free PostgreSQL database

Use [Neon](https://neon.tech) (recommended) or [Supabase](https://supabase.com).  
Both have a free tier. After creating a project, copy the **connection string**:

```
postgresql://user:password@host/dbname?sslmode=require
```

### Step 2 — Switch the schema provider

In `prisma/schema.prisma`, change **one line**:

```diff
- provider = "sqlite"
+ provider = "postgresql"
```

Then push the schema to your PostgreSQL database:

```bash
DATABASE_URL="postgresql://..." npx prisma@5 db push
```

> After this, revert `provider` back to `"sqlite"` for local development,
> or keep it as `"postgresql"` if you use Neon locally too.

### Step 3 — Set Vercel environment variables

In your Vercel project → **Settings → Environment Variables**, add:

| Variable | Value |
|---|---|
| `SESSION_SECRET` | any string, at least 32 characters |
| `DATABASE_URL` | your PostgreSQL connection string |
| `WEBAUTHN_RP_ID` | your Vercel domain, e.g. `hemyar.vercel.app` |
| `WEBAUTHN_ORIGIN` | `https://hemyar.vercel.app` |

### Step 4 — Update schema for production and push

Make sure `prisma/schema.prisma` has `provider = "postgresql"` before deploying.

### Step 5 — Deploy

```bash
git push
```

Vercel runs `prisma generate && next build` automatically (configured in `package.json`).

---

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Landing page |
| Register | `/register` | Create account + enroll biometric (2 steps) |
| Login | `/login` | Enter email → biometric prompt |
| Dashboard | `/dashboard` | Protected — shows credentials & login history |
| Admin | `/admin` | Test view — all users and their status |

---

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/users` | Create a new user |
| POST | `/api/webauthn/register-options` | Generate WebAuthn registration options |
| POST | `/api/webauthn/register-verify` | Verify registration and save credential |
| POST | `/api/webauthn/login-options` | Generate WebAuthn authentication options |
| POST | `/api/webauthn/login-verify` | Verify authentication and start session |
| GET | `/api/auth/me` | Get current session user |
| POST | `/api/auth/logout` | Clear session |
| GET | `/api/admin/users` | List all users with credential status |

---

## Database Schema

```
User
  id, name, email, createdAt, updatedAt

WebAuthnCredential
  id, userId, credentialId (base64url), publicKey (bytes),
  counter, transports, createdAt

LoginLog
  id, userId, loginMethod, success, createdAt
```

---

## Useful commands

```bash
npm run dev          # Start dev server (SQLite, localhost)
npm run db:push      # Apply schema to current DATABASE_URL
npm run db:studio    # Open Prisma Studio (visual DB browser)
npm run build        # Build for production (runs prisma generate first)
```

---

## Notes for the lab

- WebAuthn only works on `localhost` or HTTPS — it will not work on plain `http://` with a non-localhost domain
- The fingerprint/face scan happens entirely on the device via the OS — the website never sees it
- The server stores a **public key**, not any biometric data
- `counter` in the credential prevents replay attacks
- Sessions are encrypted cookies using `iron-session`
- Change `provider` in `prisma/schema.prisma` to `"postgresql"` when deploying to Vercel
