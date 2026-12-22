"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { IconGlyph } from "./IconGlyph";

interface SocialItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  placement: "hero" | "footer" | "both";
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className="surface-pill inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-[color:var(--color-ink)]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-[color:var(--color-status-ok)]" aria-hidden="true" />
            <span>Email copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copy email</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${email} copied to clipboard.` : ""}
      </span>
    </>
  );
}

export function PublicFooter({
  fullName,
  copyrightText,
  avatarUrl,
  socials,
}: {
  fullName: string;
  copyrightText: string;
  avatarUrl: string;
  socials: SocialItem[];
}) {
  const footerSocials = socials.filter((s) => s.placement === "footer" || s.placement === "both");

  return (
    <footer className="bg-[color:var(--color-surface-subtle)] border-t border-[color:var(--stroke-divider)] py-8">
      <div className="page-container flex flex-col md:flex-row items-center justify-between gap-5">
        <Link
          href="/"
          className="on-dark btn-primary-dark inline-flex h-11 items-center gap-2.5 rounded-full pl-1.5 pr-5 text-sm font-semibold"
        >
          <img
            src={avatarUrl}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover object-top"
          />
          <span>{fullName}</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {footerSocials.map((social) => {
            const isExternal = social.href.startsWith("http");
            return (
              <a
                key={social.id}
                href={social.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                aria-label={
                  isExternal
                    ? `${fullName} on ${social.label} (opens in new tab)`
                    : social.label
                }
                className="surface-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-[color:var(--color-ink)]"
              >
                <IconGlyph name={social.iconName} className="h-4 w-4 shrink-0" />
                <span>{social.label}</span>
              </a>
            );
          })}
        </div>

        <p className="text-[13px] font-medium text-[color:var(--color-muted)]">
          {copyrightText}
        </p>
      </div>
    </footer>
  );
}
