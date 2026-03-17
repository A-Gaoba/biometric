import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LogoutButton } from "./LogoutButton";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session.userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      credentials: { orderBy: { createdAt: "desc" } },
      loginLogs: {
        where: { success: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <LogoutButton />
        </div>

        {/* Welcome card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Welcome, {user.name}! 👋
              </h2>
              <p className="text-gray-500 text-sm">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Biometric credentials */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-800 text-lg">
            🔑 Registered Credentials
          </h3>

          {user.credentials.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No biometric credentials registered yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {user.credentials.map((cred, i) => (
                <li
                  key={cred.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-100"
                >
                  <span className="text-green-600 text-xl">✅</span>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">
                      Credential #{i + 1}
                    </p>
                    <p className="text-gray-500 text-xs">
                      Registered on{" "}
                      {new Date(cred.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent login activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-800 text-lg">
            🕑 Recent Logins
          </h3>

          {user.loginLogs.length === 0 ? (
            <p className="text-gray-500 text-sm">No login history yet.</p>
          ) : (
            <ul className="space-y-2">
              {user.loginLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between text-sm text-gray-600 py-1.5 border-b border-gray-100 last:border-0"
                >
                  <span>
                    🔐{" "}
                    {new Date(log.createdAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <span className="text-green-600 font-medium text-xs">
                    {log.loginMethod.toUpperCase()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Account info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 text-lg mb-4">
            📋 Account Info
          </h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">User ID</dt>
              <dd className="font-mono text-gray-700 text-xs">{user.id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Member since</dt>
              <dd className="text-gray-700">
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Auth method</dt>
              <dd className="text-indigo-600 font-medium">WebAuthn / Passkey</dd>
            </div>
          </dl>
        </div>
      </div>
    </main>
  );
}
