# Simple PRD — Real Biometric Login Website (WebAuthn Version)

## 1. Goal

Build a simple full-stack website that allows users to register and log in using real device biometrics such as fingerprint, Touch ID, or Windows Hello.

The system must work in real testing on supported devices.

This is a university lab, so the project should be:
- simple
- functional
- easy to explain
- easy to run locally

---

## 2. Main Idea

The website will use WebAuthn / passkeys.

Flow:
1. User creates an account
2. User registers a biometric credential on their device
3. User logs in using fingerprint or device biometric verification
4. Server verifies the WebAuthn response
5. If valid, access is granted

Important:
- The website does NOT read the raw fingerprint
- The fingerprint stays on the user’s device
- The server only verifies the secure authentication response

---

## 3. Main Features

### 3.1 User Registration
- User enters name, email, password (optional but helpful for fallback)
- User account is created in the database

### 3.2 Biometric Enrollment
- User clicks "Register Fingerprint / Biometric"
- Browser starts WebAuthn registration
- User verifies with fingerprint / Touch ID / Windows Hello
- Credential public key is stored in database

### 3.3 Biometric Login
- User enters email or selects account
- User clicks "Login with Fingerprint"
- Browser starts WebAuthn authentication
- User verifies with fingerprint / biometric on device
- Server verifies response
- If valid, user is logged in

### 3.4 Dashboard
After login, user sees a simple dashboard:
- welcome message
- account info
- biometric credential status
- logout button

### 3.5 Admin/Test View (optional simple page)
A simple admin/test page can show:
- list of registered users
- whether they have a biometric credential
- last login time

---

## 4. Pages

The app should have these pages:

1. Home page
2. Register page
3. Login page
4. Dashboard page
5. Optional admin/test page

---

## 5. Database (Simple)

Use a simple database with these tables/models:

### User
- id
- name
- email
- passwordHash (optional if password fallback is included)
- createdAt
- updatedAt

### WebAuthnCredential
- id
- userId
- credentialId
- publicKey
- counter
- transports (optional)
- createdAt

### LoginLog (optional)
- id
- userId
- loginMethod
- success
- createdAt

---

## 6. Minimum Logic

### Registration Flow
1. Create user
2. Generate WebAuthn registration options
3. Browser performs biometric registration
4. Server verifies registration response
5. Save credential

### Login Flow
1. Generate WebAuthn authentication options
2. Browser performs biometric authentication
3. Server verifies authentication response
4. Create session
5. Redirect to dashboard

---

## 7. MVP Requirements

The app is complete if:

- user can create account
- user can register a biometric credential
- user can log in with fingerprint / device biometric
- server correctly verifies WebAuthn responses
- session login works
- dashboard is protected
- logout works
- project runs locally
- code is simple and clear

---

## 8. Tech Stack

Use a simple full-stack stack:

- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- SQLite
- WebAuthn library:
  - @simplewebauthn/server
  - @simplewebauthn/browser

This stack is enough for a lab and easy to run locally.

---

## 9. Non-Goals

Do NOT build:
- raw fingerprint image capture
- custom fingerprint matching engine
- complex admin system
- hardware scanner drivers
- microservices
- advanced security infrastructure

---

## 10. Notes

This project uses real biometric verification, but through WebAuthn.
The fingerprint itself is handled by the device and is never sent to the website.
This is the correct and modern way to build biometric login for the web.