"use client";

import { forwardRef, useId } from "react";
import { Check, ChevronDown, Loader2, Minus } from "lucide-react";

/* ------------------------------ Buttons ------------------------------ */
export interface SoftButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "icon";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const SoftButton = forwardRef<HTMLButtonElement, SoftButtonProps>(
  ({ variant = "secondary", size = "md", loading = false, className = "", children, disabled, ...props }, ref) => {
    const base =
      variant === "primary"
        ? "nm-btn-primary"
        : variant === "ghost"
        ? "nm-btn-ghost"
        : "nm-btn";
    const sizeCls =
      variant === "icon"
        ? size === "sm"
          ? "h-9 w-9 p-0"
          : size === "lg"
          ? "h-12 w-12 p-0"
          : "h-11 w-11 p-0"
        : size === "sm"
        ? "h-9 px-4 text-xs"
        : size === "lg"
        ? "h-12 px-7 text-[15px]"
        : "h-11 px-5 text-sm";

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={`${base} ${sizeCls} inline-flex items-center justify-center gap-2 whitespace-nowrap select-none ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
SoftButton.displayName = "SoftButton";

/* ------------------------- Inputs & Textarea ------------------------- */
export interface SoftInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const SoftInput = forwardRef<HTMLInputElement, SoftInputProps>(
  ({ label, error, leadingIcon, trailingIcon, className = "", id, ...props }, ref) => {
    const genId = useId();
    const inputId = id ?? genId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-sm font-semibold text-[color:var(--nm-ink)]">
            {label}
          </label>
        )}
        <div
          data-error={Boolean(error)}
          className={`nm-inset flex items-center gap-2.5 h-11 px-4 rounded-full ${className}`}
        >
          {leadingIcon && <span className="text-[color:var(--nm-muted)] shrink-0">{leadingIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${inputId}-err` : undefined}
            className="w-full bg-transparent text-sm text-[color:var(--nm-ink)] placeholder:text-[color:var(--nm-muted)] border-0 outline-none focus:outline-none focus-visible:shadow-none!"
            {...props}
          />
          {trailingIcon && <span className="text-[color:var(--nm-muted)] shrink-0">{trailingIcon}</span>}
        </div>
        {error && (
          <p id={`${inputId}-err`} className="text-xs font-semibold text-[color:var(--nm-error-ink)] bg-[color:var(--nm-error-bg)] px-3 py-1 rounded-full self-start">
            {error}
          </p>
        )}
      </div>
    );
  }
);
SoftInput.displayName = "SoftInput";

export interface SoftTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const SoftTextarea = forwardRef<HTMLTextAreaElement, SoftTextareaProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const genId = useId();
    const fieldId = id ?? genId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={fieldId} className="text-sm font-semibold text-[color:var(--nm-ink)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error) || undefined}
          data-error={Boolean(error)}
          className={`nm-inset w-full p-4 text-sm text-[color:var(--nm-ink)] placeholder:text-[color:var(--nm-muted)] resize-y ${className}`}
          {...props}
        />
        {error && (
          <p className="text-xs font-semibold text-[color:var(--nm-error-ink)] bg-[color:var(--nm-error-bg)] px-3 py-1 rounded-full self-start">
            {error}
          </p>
        )}
      </div>
    );
  }
);
SoftTextarea.displayName = "SoftTextarea";

export function SoftSelect({
  label,
  options,
  error,
  id,
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}) {
  const genId = useId();
  const fieldId = id ?? genId;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={fieldId} className="text-sm font-semibold text-[color:var(--nm-ink)]">
          {label}
        </label>
      )}
      <div className={`nm-inset relative flex items-center h-11 rounded-full ${className}`} data-error={Boolean(error)}>
        <select
          id={fieldId}
          className="w-full h-full appearance-none bg-transparent pl-4 pr-10 text-sm text-[color:var(--nm-ink)] border-0 outline-none cursor-pointer focus-visible:shadow-none!"
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[color:var(--nm-surface)] text-[color:var(--nm-ink)]">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="h-4 w-4 text-[color:var(--nm-muted)] pointer-events-none absolute right-3.5" aria-hidden="true" />
      </div>
      {error && <p className="text-xs font-semibold text-[color:var(--nm-error-ink)]">{error}</p>}
    </div>
  );
}

/* --------------------- Checkbox, Radio, Switch, Slider --------------------- */
export function SoftCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label className={`inline-flex items-center gap-3 select-none ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className={`h-6 w-6 rounded-[8px] inline-flex items-center justify-center transition-all peer-focus-visible:shadow-[var(--nm-focus-ring)] ${
          checked || indeterminate
            ? "bg-gradient-to-br from-[var(--nm-primary-hi)] to-[var(--nm-primary)] text-[color:var(--nm-primary-ink)] shadow-[var(--nm-primary-shadow)]"
            : "bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-1)]"
        }`}
      >
        {indeterminate ? <Minus className="h-3.5 w-3.5" /> : checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
      </span>
      <span className="text-sm font-medium text-[color:var(--nm-ink)]">{label}</span>
    </label>
  );
}

export function SoftRadio({
  checked,
  name,
  value,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  name: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label className={`inline-flex items-center gap-3 select-none ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className="h-6 w-6 rounded-full inline-flex items-center justify-center bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-1)] peer-focus-visible:shadow-[var(--nm-focus-ring)]"
      >
        {checked && (
          <span className="h-3 w-3 rounded-full bg-[color:var(--nm-primary)] shadow-[0_0_8px_var(--nm-primary-glow)]" />
        )}
      </span>
      <span className="text-sm font-medium text-[color:var(--nm-ink)]">{label}</span>
    </label>
  );
}

export function SoftSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed rounded-full"
    >
      <span
        aria-hidden="true"
        className={`relative h-7 w-12 rounded-full transition-all duration-200 ${
          checked
            ? "bg-gradient-to-r from-[var(--nm-primary)] to-[var(--nm-primary-hi)] shadow-[var(--nm-primary-shadow)]"
            : "bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-2)]"
        }`}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-[color:var(--nm-surface-raised)] shadow-[var(--nm-elev-1)] transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
      <span className="text-sm font-medium text-[color:var(--nm-ink)]">{label}</span>
    </button>
  );
}

export function SoftSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  unit = "",
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  unit?: string;
}) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-[color:var(--nm-ink)]">{label}</span>
        <span className="text-xs font-bold text-[color:var(--nm-accent-text)] tabular-nums">
          {value}{unit}
        </span>
      </div>
      <div className="relative h-7 flex items-center">
        <div className="w-full h-3 rounded-full bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-1)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--nm-primary)] to-[var(--nm-primary-hi)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-[color:var(--nm-surface-raised)] shadow-[var(--nm-elev-2)] pointer-events-none"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}

/* ------------------------ Chips, Badges, Tabs ------------------------ */
export function SoftChip({
  selected,
  disabled,
  icon,
  children,
  onClick,
  className = "",
}: {
  selected?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      data-selected={Boolean(selected)}
      onClick={onClick}
      className={`nm-chip inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold cursor-pointer ${className}`}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function SoftBadge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: "neutral" | "accent" | "success" | "warning" | "error";
  children: React.ReactNode;
  className?: string;
}) {
  const toneCls =
    tone === "accent"
      ? "bg-[color:var(--nm-primary)] text-[color:var(--nm-primary-ink)] shadow-[var(--nm-primary-shadow)]"
      : tone === "success"
      ? "bg-[color:var(--nm-success-bg)] text-[color:var(--nm-success-ink)] shadow-[var(--nm-elev-1)]"
      : tone === "warning"
      ? "bg-[color:var(--nm-warning-bg)] text-[color:var(--nm-warning-ink)] shadow-[var(--nm-elev-1)]"
      : tone === "error"
      ? "bg-[color:var(--nm-error-bg)] text-[color:var(--nm-error-ink)] shadow-[var(--nm-elev-1)]"
      : "nm-chip text-[color:var(--nm-ink)]";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${toneCls} ${className}`}>
      {children}
    </span>
  );
}

export function SoftTabs({
  tabs,
  activeId,
  onChange,
  variant = "segmented",
  ariaLabel = "Tabs",
}: {
  tabs: Array<{ id: string; label: string; icon?: React.ReactNode }>;
  activeId: string;
  onChange: (id: string) => void;
  variant?: "segmented" | "underline";
  ariaLabel?: string;
}) {
  if (variant === "underline") {
    return (
      <div role="tablist" aria-label={ariaLabel} className="nm-underline-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeId === tab.id}
            data-active={activeId === tab.id}
            onClick={() => onChange(tab.id)}
            className="nm-underline-tab inline-flex items-center gap-1.5 text-sm"
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <div role="tablist" aria-label={ariaLabel} className="nm-tab-track">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeId === tab.id}
          data-active={activeId === tab.id}
          onClick={() => onChange(tab.id)}
          className="nm-tab h-9 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

/* --------------------- Cards, Avatar, Progress, Skeleton --------------------- */
export function SoftCard({
  variant = "raised",
  elevation = 2,
  className = "",
  children,
}: {
  variant?: "raised" | "pressed" | "stacked";
  elevation?: 1 | 2 | 3 | 4 | 5;
  className?: string;
  children: React.ReactNode;
}) {
  const cls =
    variant === "pressed"
      ? "nm-card-pressed"
      : variant === "stacked"
      ? "nm-card-stacked"
      : "nm-card";
  return (
    <div
      className={`${cls} ${className}`}
      style={variant === "raised" ? { boxShadow: `var(--nm-elev-${elevation})` } : undefined}
    >
      {children}
    </div>
  );
}

export function SoftAvatar({
  src,
  alt,
  fallback,
  size = "md",
}: {
  src?: string;
  alt: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
}) {
  const sz = size === "sm" ? "h-9 w-9 text-xs" : size === "lg" ? "h-16 w-16 text-lg" : "h-12 w-12 text-sm";
  return (
    <span className={`inline-flex ${sz} rounded-full overflow-hidden items-center justify-center bg-[color:var(--nm-surface-raised)] shadow-[var(--nm-elev-2)] font-bold text-[color:var(--nm-ink)] shrink-0`}>
      {src ? <img src={src} alt={alt} className="h-full w-full object-cover object-top" /> : fallback}
    </span>
  );
}

export function SoftProgress({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-[color:var(--nm-ink)]">{label}</span>
        <span className="text-[color:var(--nm-accent-text)] tabular-nums">{Math.round(pct)}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-3 w-full rounded-full bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-1)] overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--nm-primary)] to-[var(--nm-primary-hi)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function SoftSkeleton({ className = "h-10 w-full" }: { className?: string }) {
  return <div aria-hidden="true" className={`nm-skeleton ${className}`} />;
}

export function SoftPagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav aria-label="Pagination" className="inline-flex items-center gap-2">
      <SoftButton
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Prev
      </SoftButton>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={`h-9 w-9 rounded-full text-xs font-bold tabular-nums cursor-pointer ${
            p === page ? "nm-btn-primary" : "nm-btn"
          }`}
        >
          {p}
        </button>
      ))}
      <SoftButton
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </SoftButton>
    </nav>
  );
}
