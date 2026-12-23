"use client";

import { useEffect, useState } from "react";
import { Archive, Check, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";

interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: "unread" | "read" | "archived";
  createdAt: string;
}

export default function AdminInboxPage() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "read" | "archived">("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "success" | "error"; msg: string } | null>(null);

  const load = async () => {
    const res = await adminFetch<{ messages: MessageRow[] }>("/api/admin/messages");
    if (res.ok) setMessages(res.data.messages ?? []);
    else setToast({ tone: "error", msg: res.data.error || "Owner access required." });
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: MessageRow["status"]) => {
    const res = await adminFetch("/api/admin/messages", {
      method: "PATCH",
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    const res = await adminFetch(`/api/admin/messages?id=${encodeURIComponent(deleteId)}`, {
      method: "DELETE",
    });
    setDeleteId(null);
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== deleteId));
      setToast({ tone: "success", msg: "Message deleted." });
    }
  };

  const shown = filter === "all" ? messages : messages.filter((m) => m.status === filter);

  return (
    <AdminShell
      title="Contact Inbox"
      subtitle="Owner-only messages submitted from your public contact form"
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <div className="nm-tab-track" role="tablist" aria-label="Filter messages">
        {(["all", "unread", "read", "archived"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            data-active={filter === tab}
            onClick={() => setFilter(tab)}
            className="nm-tab h-9 px-4 rounded-full text-xs font-semibold capitalize"
          >
            {tab}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="nm-card-pressed p-10 text-center text-sm text-[color:var(--nm-muted)]">
          No messages in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((m) => (
            <div key={m.id} className="nm-card p-5 md:p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[color:var(--nm-ink)]">
                    {m.subject || "Contact message"}
                  </p>
                  <p className="text-sm text-[color:var(--nm-muted)]">
                    {m.name} &lt;{m.email}&gt; · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="nm-chip px-3 py-1 text-xs font-bold uppercase text-[color:var(--nm-accent-text)]">
                  {m.status}
                </span>
              </div>
              <p className="nm-inset p-4 text-sm leading-relaxed whitespace-pre-wrap text-[color:var(--nm-ink)]">
                {m.body}
              </p>
              <div className="flex flex-wrap gap-2">
                {m.status !== "read" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(m.id, "read")}
                    className="nm-btn h-9 px-4 text-xs inline-flex items-center gap-1.5"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark read
                  </button>
                )}
                {m.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(m.id, "archived")}
                    className="nm-btn h-9 px-4 text-xs inline-flex items-center gap-1.5"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteId(m.id)}
                  className="nm-btn h-9 px-4 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete message permanently?"
        description="This contact submission will be removed from your database and cannot be recovered."
        confirmLabel="Delete message"
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}
