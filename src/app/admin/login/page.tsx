"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import { adminFetch, setCsrfToken } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"password" | "totp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminFetch<{
      nextStep: "enroll-2fa" | "verify-2fa";
      csrfToken: string;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setBusy(false);

    if (!res.ok) {
      setError(res.data.error || "Sign in failed.");
      return;
    }

    if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);

    if (res.data.nextStep === "enroll-2fa") {
      router.push("/admin/setup-2fa");
      return;
    }
    setStep("totp");
  };

  const handleTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminFetch("/api/auth/2fa/verify", {
      method: "POST",
      body: JSON.stringify({ code: totpCode }),
    });
    setBusy(false);

    if (!res.ok) {
      setError(res.data.error || "Invalid verification code.");
      return;
    }
    router.replace("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8">
      <div className="nm-card-elevated w-full max-w-md p-7 md:p-9 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto nm-card h-14 w-14 flex items-center justify-center">
            {step === "password" ? (
              <Lock className="h-6 w-6 text-[#005bbf]" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-6 w-6 text-[#005bbf]" aria-hidden="true" />
            )}
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.03em] text-[#1d1d1f]">
            {step === "password" ? "Portfolio Studio" : "Two-Factor Check"}
          </h1>
          <p className="text-sm text-[#5c5c61]">
            {step === "password"
              ? "Sign in to manage your portfolio content, theme, and inbox."
              : "Enter the 6-digit code from your authenticator app or a backup code."}
          </p>
        </div>

        {error && <ToastBanner tone="error" message={error} onDismiss={() => setError("")} />}

        {step === "password" ? (
          <form onSubmit={handlePassword} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="login-email" className="text-sm font-semibold text-[#1d1d1f]">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="nm-inset w-full h-12 px-4 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="login-password" className="text-sm font-semibold text-[#1d1d1f]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="nm-inset w-full h-12 px-4 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="nm-btn-primary w-full h-12 text-sm inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="h-4 w-4" />
              <span>{busy ? "Signing in..." : "Continue"}</span>
            </button>

            <div className="text-center pt-1">
              <Link
                href="/admin/forgot-password"
                className="text-xs font-semibold text-[#005bbf] hover:underline"
              >
                Forgot your password?
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleTotp} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="totp-code" className="text-sm font-semibold text-[#1d1d1f]">
                Authenticator or backup code
              </label>
              <input
                id="totp-code"
                type="text"
                inputMode="text"
                autoComplete="one-time-code"
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456 or XXXXX-XXXXX"
                className="nm-inset w-full h-12 px-4 text-center text-base font-bold tracking-[0.2em]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="nm-btn-primary w-full h-12 text-sm"
            >
              {busy ? "Verifying..." : "Verify & Enter Studio"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("password");
                setTotpCode("");
                setError("");
              }}
              className="nm-btn w-full h-10 text-xs"
            >
              Use a different account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
