"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { SectionReveal } from "@/components/soft-ui/SectionReveal";
import { SoftAlert } from "@/components/soft-ui/overlays";

export function ContactFormBlock({
  heading,
  subtitle,
  submitLabel,
  revealEnabled = true,
  revealDurationMs = 600,
  revealStyle = "fade-up",
}: {
  heading: string;
  subtitle: string;
  submitLabel: string;
  revealEnabled?: boolean;
  revealDurationMs?: number;
  revealStyle?: "fade-up" | "fade" | "none";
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
    <SectionReveal
      id="contact-form"
      enabled={revealEnabled}
      durationMs={revealDurationMs}
      style={revealStyle}
      className="py-16 md:py-24 scroll-mt-20"
    >
      <div className="page-container max-w-[720px]">
        <div className="space-y-2 mb-8" data-reveal-item style={{ ["--reveal-index" as string]: 0 }}>
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold tracking-[-0.03em]">
            {heading}
          </h2>
          {subtitle && (
            <p className="text-base text-[color:var(--nm-muted)]">{subtitle}</p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          data-reveal-item
          style={{ ["--reveal-index" as string]: 1 }}
          className="nm-card rounded-[24px] p-6 md:p-9 space-y-5"
        >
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
              <label htmlFor="cf-name" className="text-sm font-semibold text-[color:var(--nm-ink)]">
                Name
              </label>
              <input
                id="cf-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="nm-inset w-full h-12 rounded-full px-5 text-sm text-[color:var(--nm-ink)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cf-email" className="text-sm font-semibold text-[color:var(--nm-ink)]">
                Email
              </label>
              <input
                id="cf-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nm-inset w-full h-12 rounded-full px-5 text-sm text-[color:var(--nm-ink)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cf-subject" className="text-sm font-semibold text-[color:var(--nm-ink)]">
              Subject (optional)
            </label>
            <input
              id="cf-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="nm-inset w-full h-12 rounded-full px-5 text-sm text-[color:var(--nm-ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cf-body" className="text-sm font-semibold text-[color:var(--nm-ink)]">
              Message
            </label>
            <textarea
              id="cf-body"
              required
              minLength={10}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="nm-inset w-full rounded-[20px] p-5 text-sm text-[color:var(--nm-ink)]"
            />
          </div>

          {feedback && (
            <SoftAlert tone={status === "sent" ? "success" : "error"}>
              {feedback}
            </SoftAlert>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="nm-btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold"
          >
            {status === "sent" ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{status === "sending" ? "Sending..." : submitLabel}</span>
          </button>
        </form>
      </div>
    </SectionReveal>
  );
}
