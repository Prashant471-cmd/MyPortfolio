"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";

export function ContactFormBlock({
  heading,
  subtitle,
  submitLabel,
}: {
  heading: string;
  subtitle: string;
  submitLabel: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, body, website }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Could not send your message. Please try again.");
        return;
      }
      setStatus("sent");
      setFeedback("Message sent. Thank you for reaching out!");
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <section
      id="contact-form"
      className="py-16 md:py-24 border-b border-[color:var(--stroke-divider)] scroll-mt-20"
    >
      <div className="page-container max-w-[720px]">
        <div className="space-y-2 mb-8">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold tracking-[-0.03em]">
            {heading}
          </h2>
          {subtitle && (
            <p className="text-base text-[color:var(--color-muted)]">{subtitle}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="surface-card rounded-[18px] p-6 md:p-8 space-y-5">
          {/* Honeypot field hidden from assistive tech & humans */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website">Leave blank</label>
            <input
              id="contact-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cf-name" className="text-sm font-semibold text-[color:var(--color-ink)]">
                Name
              </label>
              <input
                id="cf-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 rounded-[12px] border border-[color:var(--color-border)] bg-[color:var(--color-canvas)] px-4 text-sm text-[color:var(--color-ink)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cf-email" className="text-sm font-semibold text-[color:var(--color-ink)]">
                Email
              </label>
              <input
                id="cf-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 rounded-[12px] border border-[color:var(--color-border)] bg-[color:var(--color-canvas)] px-4 text-sm text-[color:var(--color-ink)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cf-subject" className="text-sm font-semibold text-[color:var(--color-ink)]">
              Subject (optional)
            </label>
            <input
              id="cf-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-11 rounded-[12px] border border-[color:var(--color-border)] bg-[color:var(--color-canvas)] px-4 text-sm text-[color:var(--color-ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cf-body" className="text-sm font-semibold text-[color:var(--color-ink)]">
              Message
            </label>
            <textarea
              id="cf-body"
              required
              minLength={10}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-[12px] border border-[color:var(--color-border)] bg-[color:var(--color-canvas)] p-4 text-sm text-[color:var(--color-ink)]"
            />
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-[12px] px-4 py-3 text-sm font-medium ${
                status === "sent"
                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                  : "bg-red-50 text-red-900 border border-red-200"
              }`}
            >
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="on-dark btn-primary-dark inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold disabled:opacity-60"
          >
            {status === "sent" ? (
              <Check className="h-4 w-4 text-[color:var(--color-accent-on-dark)]" />
            ) : (
              <Send className="h-4 w-4 text-[color:var(--color-accent-on-dark)]" />
            )}
            <span>{status === "sending" ? "Sending..." : submitLabel}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
