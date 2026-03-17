"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { startRegistration } from "@simplewebauthn/browser";

type Step = "account" | "biometric" | "done";

export default function RegisterPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("account");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ─── Step 1: Create account ───────────────────────────────────────────────
  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create account.");
        return;
      }

      setUserId(data.userId);
      setStep("biometric");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ─── Step 2: Register biometric ───────────────────────────────────────────
  async function handleRegisterBiometric() {
    setError("");
    setLoading(true);

    try {
      // 1. Get registration options from server
      const optRes = await fetch("/api/webauthn/register-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const options = await optRes.json();
      if (!optRes.ok) {
        setError(options.error ?? "Failed to start registration.");
        return;
      }

      // 2. Browser calls the authenticator (prompts for biometric)
      let registration;
      try {
        registration = await startRegistration(options);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("cancelled") || msg.includes("NotAllowedError")) {
          setError("Biometric prompt was cancelled. Please try again.");
        } else {
          setError(`Biometric error: ${msg}`);
        }
        return;
      }

      // 3. Send the registration response to the server for verification
      const verRes = await fetch("/api/webauthn/register-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registration }),
      });

      const verData = await verRes.json();
      if (!verRes.ok) {
        setError(verData.error ?? "Verification failed.");
        return;
      }

      setStep("done");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔐</div>
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-500 mt-1">
            Register and enroll your biometric
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {(["account", "biometric", "done"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  step === s
                    ? "bg-indigo-600 text-white"
                    : i < ["account", "biometric", "done"].indexOf(step)
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i < ["account", "biometric", "done"].indexOf(step) ? "✓" : i + 1}
              </div>
              {i < 2 && <div className="w-10 h-0.5 bg-gray-200" />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {/* ── Step 1: Account form ── */}
          {step === "account" && (
            <form onSubmit={handleCreateAccount} className="space-y-5">
              <h2 className="text-xl font-semibold text-gray-800">
                Your details
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Alice Smith"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="alice@example.com"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {loading ? "Creating…" : "Create Account →"}
              </button>
            </form>
          )}

          {/* ── Step 2: Biometric enrollment ── */}
          {step === "biometric" && (
            <div className="space-y-6 text-center">
              <div className="text-6xl">🖐️</div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Register your biometric
                </h2>
                <p className="text-gray-500 mt-2 text-sm">
                  Account created for <strong>{email}</strong>.
                  <br />
                  Click below and follow the prompt to register your fingerprint,
                  Face ID, or Windows Hello.
                </p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700 text-left space-y-1">
                <p>✅ Your fingerprint stays on your device</p>
                <p>✅ We only store a secure cryptographic key</p>
                <p>✅ Nothing is sent to the server except the key</p>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                onClick={handleRegisterBiometric}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {loading ? "Waiting for biometric…" : "Register Fingerprint / Biometric"}
              </button>
            </div>
          )}

          {/* ── Step 3: Done ── */}
          {step === "done" && (
            <div className="space-y-6 text-center">
              <div className="text-6xl">🎉</div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  All set!
                </h2>
                <p className="text-gray-500 mt-2">
                  Your biometric is registered. You can now log in with just
                  your fingerprint.
                </p>
              </div>
              <button
                onClick={() => router.push("/login")}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors"
              >
                Go to Login →
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-600 hover:underline font-medium">
            Login here
          </Link>
        </p>
      </div>
    </main>
  );
}
