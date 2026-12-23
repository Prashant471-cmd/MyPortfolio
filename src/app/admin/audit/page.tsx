"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  summary: string;
  createdAt: string;
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [importText, setImportText] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "success" | "error"; msg: string } | null>(null);

  const load = async () => {
    const res = await adminFetch<{ logs: AuditRow[] }>("/api/admin/audit");
    if (res.ok) setLogs(res.data.logs ?? []);
    else setToast({ tone: "error", msg: res.data.error || "Owner access required." });
  };

  useEffect(() => {
    load();
  }, []);

  const exportBackup = async () => {
    const res = await fetch("/api/admin/backup", { credentials: "include" });
    if (!res.ok) {
      setToast({ tone: "error", msg: "Could not export backup." });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ tone: "success", msg: "JSON backup downloaded (secrets excluded)." });
    load();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImportText(await f.text());
    e.target.value = "";
  };

  const confirmImport = async () => {
    if (!importText) return;
    try {
      const payload = JSON.parse(importText);
      const res = await adminFetch("/api/admin/backup", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setImportText(null);
      if (!res.ok) {
        setToast({ tone: "error", msg: res.data.error || "Import failed validation." });
        return;
      }
      setToast({ tone: "success", msg: "Backup imported and site revalidated!" });
      load();
    } catch {
      setImportText(null);
      setToast({ tone: "error", msg: "Invalid JSON file." });
    }
  };

  return (
    <AdminShell
      title="Audit Log & Backups"
      subtitle="Append-only record of every login, publish, and security change"
      actions={
        <>
          <button type="button" onClick={exportBackup} className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <Download className="h-4 w-4" /> Export JSON
          </button>
          <label className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm cursor-pointer">
            <Upload className="h-4 w-4" /> Import JSON
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </>
      }
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <div className="nm-card p-5 overflow-x-auto">
        <table className="w-full text-left border-separate border-spacing-y-2 text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wider text-[color:var(--nm-muted)]">
              <th className="py-2 px-4">When</th>
              <th className="py-2 px-4">Actor</th>
              <th className="py-2 px-4">Action</th>
              <th className="py-2 px-4">Summary</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((row, idx) => (
              <tr
                key={row.id}
                className={
                  idx % 2 === 0
                    ? "bg-[color:var(--nm-surface-sunk)]/75"
                    : "bg-[color:var(--nm-surface-raised)]"
                }
              >
                <td className="py-3 px-4 rounded-l-[14px] text-xs text-[color:var(--nm-muted)] whitespace-nowrap tabular-nums">
                  {new Date(row.createdAt).toLocaleString()}
                </td>
                <td className="py-3 px-4 font-medium text-[color:var(--nm-ink)] whitespace-nowrap">
                  {row.actorEmail || "system"}
                </td>
                <td className="py-3 px-4">
                  <span className="nm-chip px-2.5 py-0.5 text-xs font-mono font-semibold text-[color:var(--nm-accent-text)]">
                    {row.action}
                  </span>
                </td>
                <td className="py-3 px-4 rounded-r-[14px] text-[color:var(--nm-ink)]">{row.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(importText)}
        title="Restore from JSON backup?"
        description="This validates and replaces pages, case studies, theme tokens, navigation, socials, redirects, and site settings transactionally."
        confirmLabel="Import & overwrite"
        onCancel={() => setImportText(null)}
        onConfirm={confirmImport}
      />
    </AdminShell>
  );
}
