"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  hasCredential: boolean;
  credentialCount: number;
  lastLogin: string | null;
}

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setUsers(data.users);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              🛠️ Admin / Test View
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              All registered users and their biometric status
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm hover:bg-gray-200 transition-colors"
          >
            ← Home
          </Link>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
            <div className="text-3xl font-bold text-indigo-600">
              {users.length}
            </div>
            <div className="text-sm text-gray-500 mt-1">Total Users</div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
            <div className="text-3xl font-bold text-green-600">
              {users.filter((u) => u.hasCredential).length}
            </div>
            <div className="text-sm text-gray-500 mt-1">With Biometric</div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-5 text-center">
            <div className="text-3xl font-bold text-orange-500">
              {users.filter((u) => !u.hasCredential).length}
            </div>
            <div className="text-sm text-gray-500 mt-1">No Credential</div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-gray-400">Loading…</div>
          ) : error ? (
            <div className="p-10 text-center text-red-500">{error}</div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              No users registered yet.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">
                    Name
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">
                    Email
                  </th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600">
                    Biometric
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">
                    Last Login
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {u.name}
                    </td>
                    <td className="px-5 py-3 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3 text-center">
                      {u.hasCredential ? (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                          ✅ {u.credentialCount} key{u.credentialCount !== 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 text-xs font-medium">
                          ⚠️ None
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {u.lastLogin
                        ? new Date(u.lastLogin).toLocaleString("en-US", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                        : "Never"}
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center">
          This page is unprotected — for demo/lab use only.
        </p>
      </div>
    </main>
  );
}
