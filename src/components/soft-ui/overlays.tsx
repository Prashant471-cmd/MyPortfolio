"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";

export function SoftAlert({
  tone,
  children,
  onDismiss,
}: {
  tone: "success" | "warning" | "error";
  children: React.ReactNode;
  onDismiss?: () => void;
}) {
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
      <span className="flex-1">{children}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="h-7 w-7 rounded-full inline-flex items-center justify-center hover:bg-black/10 cursor-pointer border-0 bg-transparent text-current"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function SoftToast({
  tone,
  message,
  onDismiss,
}: {
  tone: "success" | "warning" | "error";
  message: string;
  onDismiss: () => void;
}) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[var(--z-toast)] max-w-sm">
      <SoftAlert tone={tone} onDismiss={onDismiss}>
        {message}
      </SoftAlert>
    </div>
  );
}

export function SoftTooltip({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-flex group">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 whitespace-nowrap rounded-full bg-[color:var(--nm-slab-bg)] text-[color:var(--nm-ink-on-dark)] px-3 py-1.5 text-xs font-semibold shadow-[var(--nm-elev-3)] z-[var(--z-popover)]"
      >
        {content}
      </span>
    </span>
  );
}

export function SoftDropdown({
  label,
  items,
}: {
  label: string;
  items: Array<{ id: string; label: string; onSelect: () => void }>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="nm-btn h-10 px-4 text-sm inline-flex items-center gap-2"
      >
        {label}
      </button>
      {open && (
        <div
          role="menu"
          className="nm-card-elevated absolute right-0 mt-2.5 min-w-[180px] p-2 z-[var(--z-popover)] flex flex-col gap-1"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
              className="nm-btn-ghost text-left h-9 px-3.5 rounded-full text-sm text-[color:var(--nm-ink)]"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SoftModal({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="nm-card-elevated max-w-md w-full p-6 md:p-7 space-y-4"
        style={{ boxShadow: "var(--nm-elev-5)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[color:var(--nm-ink)]">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-[color:var(--nm-muted)] leading-relaxed">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="nm-btn h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SoftEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="nm-card-pressed p-10 text-center flex flex-col items-center gap-3">
      <div className="nm-card h-12 w-12 rounded-full inline-flex items-center justify-center text-[color:var(--nm-accent-text)]">
        {icon}
      </div>
      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[color:var(--nm-ink)]">
        {title}
      </h3>
      <p className="text-sm text-[color:var(--nm-muted)] max-w-[42ch]">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
