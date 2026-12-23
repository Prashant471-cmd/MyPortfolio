"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, ShieldCheck } from "lucide-react";
import { adminFetch, setCsrfToken } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";
import { ThemeToggle } from "@/components/soft-ui/ThemeToggle";

export default function Setup2faPage() {
  const router = useRouter();
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminFetch<{ qrDataUrl: string; secret: string; csrfToken: string }>(
      "/api/auth/2fa/enroll"
    ).then((res) => {
      if (!res.ok) {
        if (res.status === 401) router.replace("/admin/login");
        else setError(res.data.error || "Could not start 2FA enrollment.");
        return;
      }
      if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);
      setQrDataUrl(res.data.qrDataUrl);
      setSecret(res.data.secret);
    });
  }, [router]);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminFetch<{ backupCodes: string[] }>("/api/auth/2fa/enroll", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error || "Verification failed.");
      return;
    }
    setBackupCodes(res.data.backupCodes);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 relative">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle />
      </div>
      <div className="nm-card-elevated w-full max-w-lg p-7 md:p-9 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto nm-card h-14 w-14 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-[color:var(--nm-accent-text)]" />
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-black text-[color:var(--nm-ink)]">
            {backupCodes ? "Save Your Backup Codes" : "Enable Mandatory 2FA"}
          </h1>
          <p className="text-sm text-[color:var(--nm-muted)]">
            {backupCodes
              ? "Store these single-use recovery codes somewhere safe. They will not be shown again."
              : "Scan the QR code with Google Authenticator, 1Password, or Authy to protect your admin panel."}
          </p>
        </div>

        {error && <ToastBanner tone="error" message={error} onDismiss={() => setError("")} />}

        {backupCodes ? (
          <div className="space-y-5">
            <div className="nm-inset p-4 grid grid-cols-2 gap-2.5 text-center font-mono text-sm font-bold">
              {backupCodes.map((c) => (
                <div key={c} className="nm-card py-2 rounded-xl">
                  {c}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(backupCodes.join("\n"))}
                className="nm-btn flex-1 h-11 inline-flex items-center justify-center gap-2 text-sm"
              >
                <Copy className="h-4 w-4" />
                Copy codes
              </button>
              <button
                type="button"
                onClick={() => router.replace("/admin")}
                className="nm-btn-primary flex-1 h-11 text-sm"
              >
                Enter Studio
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={confirm} className="space-y-5">
            {qrDataUrl ? (
              <div className="flex flex-col items-center gap-3">
                <div className="nm-card p-3">
                  <img src={qrDataUrl} alt="TOTP QR Code" width={200} height={200} className="rounded-lg" />
                </div>
                <p className="text-xs text-[color:var(--nm-muted)] text-center break-all font-mono">
                  Manual key: <strong className="text-[color:var(--nm-ink)]">{secret}</strong>
                </p>
              </div>
            ) : (
              <p className="text-center text-sm text-[color:var(--nm-muted)]">Generating authenticator key...</p>
            )}

            <div className="space-y-2">
              <label htmlFor="enroll-code" className="text-sm font-semibold text-[color:var(--nm-ink)]">
                Enter the 6-digit code to confirm
              </label>
              <input
                id="enroll-code"
                type="text"
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="nm-inset w-full h-12 px-4 text-center text-lg font-bold tracking-[0.25em]"
              />
            </div>

            <button type="submit" disabled={busy || !qrDataUrl} className="nm-btn-primary w-full h-12 text-sm">
              {busy ? "Confirming..." : "Confirm & Generate Backup Codes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
