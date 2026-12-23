"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";
import { ThemeToggle } from "@/components/soft-ui/ThemeToggle";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminFetch<{ message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error || "Request failed.");
      return;
    }
    setDoneMsg(res.data.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle />
      </div>
      <div className="nm-card-elevated w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto nm-card h-12 w-12 flex items-center justify-center">
            <Mail className="h-5 w-5 text-[color:var(--nm-accent-text)]" />
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-black text-[color:var(--nm-ink)]">
            Reset Password
          </h1>
          <p className="text-sm text-[color:var(--nm-muted)]">
            We&apos;ll email you a single-use reset link valid for 15 minutes.
          </p>
        </div>

        {error && <ToastBanner tone="error" message={error} />}
        {doneMsg && <ToastBanner tone="success" message={doneMsg} />}

        <form onSubmit={submit} className="space-y-4">
          <input
            type="email"
            required
            aria-label="Account email"
            placeholder="you@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="nm-inset w-full h-12 px-4 text-sm"
          />
          <button type="submit" disabled={busy} className="nm-btn-primary w-full h-12 text-sm">
            {busy ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <div className="text-center">
          <Link href="/admin/login" className="text-xs font-semibold text-[color:var(--nm-accent-text)] hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
