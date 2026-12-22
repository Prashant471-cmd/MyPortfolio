"use client";

import { useEffect, useState } from "react";
import { History, RotateCcw, X } from "lucide-react";
import { adminFetch } from "./AdminClientLib";

interface RevisionRow {
  id: string;
  versionNumber: number;
  changeNote: string;
  createdAt: string;
}

export function VersionHistoryDrawer({
  open,
  entityType,
  entityId,
  onClose,
  onRestored,
}: {
  open: boolean;
  entityType: "page" | "case_study" | "theme" | "settings";
  entityId: string;
  onClose: () => void;
  onRestored: () => void;
}) {
  const [rows, setRows] = useState<RevisionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !entityId) return;
    setLoading(true);
    setError("");
    adminFetch<{ revisions: RevisionRow[] }>(
      `/api/admin/revisions?entityType=${entityType}&entityId=${encodeURIComponent(entityId)}`
    ).then((res) => {
      if (res.ok) setRows(res.data.revisions ?? []);
      else setError(res.data.error || "Could not load version history.");
      setLoading(false);
    });
  }, [open, entityType, entityId]);

  if (!open) return null;

  const restore = async (revisionId: string) => {
    setRestoringId(revisionId);
    setError("");
    const res = await adminFetch("/api/admin/revisions", {
      method: "POST",
      body: JSON.stringify({ revisionId }),
    });
    setRestoringId(null);
    if (!res.ok) {
      setError(res.data.error || "Restore failed.");
      return;
    }
    onRestored();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Version history"
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs"
    >
      <div className="nm-card-elevated w-full max-w-md h-full rounded-r-none p-6 flex flex-col gap-5 overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#005bbf]" />
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
              Version History
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close version history"
            className="nm-btn h-9 w-9 inline-flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && <div className="nm-alert-error rounded-2xl p-3 text-sm font-semibold">{error}</div>}

        {loading ? (
          <p className="text-sm text-[#5c5c61]">Loading versions...</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-[#5c5c61]">No saved revisions yet.</p>
        ) : (
          <ul className="space-y-3 list-none p-0 m-0">
            {rows.map((rev) => (
              <li key={rev.id} className="nm-card p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="nm-chip px-2.5 py-0.5 text-xs font-bold text-[#005bbf]">
                    v{rev.versionNumber}
                  </span>
                  <span className="text-xs text-[#5c5c61] tabular-nums">
                    {new Date(rev.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-[#1d1d1f]">{rev.changeNote || "Saved snapshot"}</p>
                <button
                  type="button"
                  disabled={restoringId === rev.id}
                  onClick={() => restore(rev.id)}
                  className="nm-btn h-9 px-4 text-xs inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {restoringId === rev.id ? "Restoring..." : "Restore version"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
