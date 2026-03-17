"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { startAuthentication } from "@simplewebauthn/browser";

type Step = "email" | "biometric";

export default function LoginPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ─── Step 1: Look up the user and fetch auth options ─────────────────────
  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/webauthn/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start login.");
        return;
      }

      // Options are ready — move to biometric step and immediately prompt
      setStep("biometric");
      await doAuthentication(data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ─── Step 2: Trigger browser biometric prompt then verify ────────────────
  async function doAuthentication(options: object) {
    setError("");
    setLoading(true);

    try {
      // Browser asks the user to authenticate with their biometric
      let authentication;
      try {
        authentication = await startAuthentication(
          options as Parameters<typeof startAuthentication>[0]
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("cancelled") || msg.includes("NotAllowedError")) {
          setError("Biometric prompt was cancelled. Please try again.");
        } else {
          setError(`Biometric error: ${msg}`);
        }
        setStep("email");
        return;
      }

      // Send the assertion response to the server for verification
      const verRes = await fetch("/api/webauthn/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authentication }),
      });

      const verData = await verRes.json();
      if (!verRes.ok) {
        setError(verData.error ?? "Login failed. Please try again.");
        setStep("email");
        return;
      }

      // Success — redirect to dashboard
      router.push("/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
      setStep("email");
    } finally {
      setLoading(false);
    }
  }

  // ─── Manual retry from biometric step ────────────────────────────────────
  async function handleRetry() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/webauthn/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start login.");
        return;
      }
      await doAuthentication(data);
    } catch {
      setError("Network error. Please try again.");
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
          <div className="text-5xl mb-3">🖐️</div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 mt-1">Login with your biometric</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {/* ── Step 1: Email ── */}
          {step === "email" && (
            <form onSubmit={handleEmailSubmit} className="space-y-5">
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
                  autoFocus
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
                {loading ? "Loading…" : "Continue with Biometric →"}
              </button>
            </form>
          )}

          {/* ── Step 2: Biometric waiting ── */}
          {step === "biometric" && (
            <div className="space-y-6 text-center">
              {loading ? (
                <>
                  <div className="text-6xl animate-pulse">🖐️</div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                      Waiting for biometric…
                    </h2>
                    <p className="text-gray-500 mt-2 text-sm">
                      Please use your fingerprint, Face ID, or Windows Hello
                      when prompted.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-6xl">🔐</div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    Biometric prompt
                  </h2>
                </>
              )}

              {error && (
                <div className="space-y-3">
                  <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
                    {error}
                  </p>
                  <button
                    onClick={handleRetry}
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => { setStep("email"); setError(""); }}
                    className="w-full py-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    ← Use a different email
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          No account yet?{" "}
          <Link href="/register" className="text-indigo-600 hover:underline font-medium">
            Register here
          </Link>
        </p>
      </div>
    </main>
  );
}
