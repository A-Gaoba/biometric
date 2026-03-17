import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-5xl">
            🔐
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-5xl font-bold text-gray-900">Hemyar</h1>
          <p className="text-xl text-gray-500">
            Secure login using your device biometrics
          </p>
        </div>

        {/* Feature list */}
        <ul className="text-left inline-block space-y-2 text-gray-600">
          {[
            "🖐️  Fingerprint / Touch ID / Windows Hello",
            "🔒  No raw biometric data ever sent to server",
            "⚡  Powered by WebAuthn / Passkeys",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          <Link
            href="/register"
            className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            Create Account
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 rounded-xl bg-white text-indigo-600 font-semibold border-2 border-indigo-200 hover:bg-indigo-50 transition-colors"
          >
            Login
          </Link>
        </div>

        {/* Admin link */}
        <p className="text-sm text-gray-400">
          <Link href="/admin" className="hover:text-gray-600 underline">
            Admin / Test View
          </Link>
        </p>
      </div>
    </main>
  );
}
