"use client";

import { AlertTriangle, CheckCircle2, XCircle, X } from "lucide-react";

export function ToastBanner({
  tone,
  message,
  onDismiss,
}: {
  tone: "success" | "warning" | "error";
  message: string;
  onDismiss?: () => void;
}) {
  if (!message) return null;
  const cls =
    tone === "success"
      ? "nm-alert-success"
      : tone === "warning"
      ? "nm-alert-warning"
      : "nm-alert-error";
  const Icon =
    tone === "success" ? CheckCircle2 : tone === "warning" ? AlertTriangle : XCircle;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`${cls} rounded-full px-5 py-3 text-sm font-semibold flex items-center gap-2.5`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-full hover:bg-black/10 border-0 bg-transparent text-current cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm p-4"
    >
      <div className="nm-card-elevated max-w-md w-full p-6 md:p-7 space-y-5">
        <h2
          id="confirm-title"
          className="font-[family-name:var(--font-display)] text-xl font-bold text-[color:var(--nm-ink)]"
        >
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-[color:var(--nm-muted)]">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="nm-btn px-5 h-10 text-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              destructive
                ? "rounded-full px-5 h-10 text-sm font-bold text-white border-0 cursor-pointer bg-gradient-to-br from-[#dc2626] to-[#b91c1c] shadow-[4px_5px_14px_rgba(185,28,28,0.34)]"
                : "nm-btn-primary px-5 h-10 text-sm"
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
