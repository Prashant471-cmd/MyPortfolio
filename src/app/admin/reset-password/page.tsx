"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";
import { ThemeToggle } from "@/components/soft-ui/ThemeToggle";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminFetch("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error || "Could not reset password.");
      return;
    }
    setOk(true);
    setTimeout(() => router.push("/admin/login"), 1400);
  };

  return (
    <div className="nm-card-elevated w-full max-w-md p-8 space-y-6">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-black text-center">
        Set New Password
      </h1>
      {error && <ToastBanner tone="error" message={error} />}
      {ok && <ToastBanner tone="success" message="Password updated. Redirecting to login..." />}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="new-pw" className="text-sm font-semibold">
            New password (12+ chars, upper, lower, number)
          </label>
          <input
            id="new-pw"
            type="password"
            required
            minLength={12}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="nm-inset w-full h-12 px-4 text-sm"
          />
        </div>
        <button type="submit" disabled={busy || !token} className="nm-btn-primary w-full h-12 text-sm">
          {busy ? "Updating..." : "Update password"}
        </button>
      </form>
      <div className="text-center">
        <Link href="/admin/login" className="text-xs font-semibold text-[color:var(--nm-accent-text)] hover:underline">
          Back to login
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle />
      </div>
      <Suspense fallback={<div className="nm-card p-6 text-sm">Loading...</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
