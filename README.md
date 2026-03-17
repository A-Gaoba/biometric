# Hemyar — WebAuthn Biometric Login

A simple full-stack app demonstrating biometric login (fingerprint, Face ID, Windows Hello) using **WebAuthn / Passkeys**.

Built with Next.js 14, TypeScript, Tailwind CSS, Prisma, SQLite, and @simplewebauthn.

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

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the environment file

Rename `env.txt` to `.env.local`:

```bash
# Windows
copy env.txt .env.local

# Mac / Linux
cp env.txt .env.local
```

The file contains:

```
SESSION_SECRET=hemyar-webauthn-lab-secret-key-minimum-32-chars-required
DATABASE_URL="file:./dev.db"
WEBAUTHN_RP_ID=localhost
WEBAUTHN_ORIGIN=http://localhost:3000
```

> For a deployed version, change `WEBAUTHN_RP_ID` to your domain and `WEBAUTHN_ORIGIN` to your HTTPS URL.

### 3. Set up the database

```bash
npm run db:push
```

This creates `prisma/dev.db` (SQLite) and runs the schema.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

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
npm run dev          # Start dev server
npm run db:push      # Apply schema to SQLite
npm run db:studio    # Open Prisma Studio (visual DB browser)
npm run build        # Build for production
```

---

## Notes for the lab

- WebAuthn only works on `localhost` or HTTPS — it will not work on plain `http://` with a non-localhost domain
- The fingerprint/face scan happens entirely on the device via the OS — the website never sees it
- The server stores a **public key**, not any biometric data
- `counter` in the credential prevents replay attacks
- Sessions are encrypted cookies using `iron-session`
