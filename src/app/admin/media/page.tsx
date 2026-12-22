"use client";

import { useEffect, useState } from "react";
import { Copy, Trash2, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";

interface Asset {
  id: string;
  filename: string;
  mimeType: string;
  bytes: number;
  width: number;
  height: number;
  publicUrl: string;
  altText: string;
  tagsJson: string[];
  usageCount: number;
  variantsJson: Array<{ format: string; width: number }>;
}

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [tags, setTags] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);
  const [toast, setToast] = useState<{ tone: "success" | "warning" | "error"; msg: string } | null>(null);

  const load = async () => {
    const res = await adminFetch<{ assets: Asset[] }>("/api/admin/media");
    if (res.ok) setAssets(res.data.assets ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("altText", altText);
    form.append("tags", tags);

    const res = await adminFetch<{ asset: Asset }>("/api/admin/media", {
      method: "POST",
      body: form,
    });
    setUploading(false);
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Upload failed." });
      return;
    }
    setFile(null);
    setAltText("");
    setTags("");
    setToast({ tone: "success", msg: `Uploaded & optimized "${res.data.asset.filename}" to WebP/AVIF!` });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/media/${deleteTarget.id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (!res.ok) {
      setToast({ tone: "warning", msg: res.data.error || "Could not delete asset." });
      return;
    }
    setToast({ tone: "success", msg: "Unused asset deleted." });
    load();
  };

  return (
    <AdminShell
      title="Media Library"
      subtitle="Auto-optimized to WebP/AVIF with metadata stripping & required alt text"
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <form onSubmit={upload} className="nm-card p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <label className="md:col-span-4 space-y-1.5 text-xs font-semibold text-[#5c5c61]">
          <span>Image file (PNG, JPEG, WebP, AVIF, GIF · max 10 MB)</span>
          <input
            type="file"
            required
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="nm-inset w-full p-2.5 text-xs"
          />
        </label>
        <label className="md:col-span-4 space-y-1.5 text-xs font-semibold text-[#5c5c61]">
          <span>Alt text (required for accessibility)</span>
          <input
            type="text"
            required
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Describe what the image shows"
            className="nm-inset w-full h-11 px-3 text-sm"
          />
        </label>
        <label className="md:col-span-2 space-y-1.5 text-xs font-semibold text-[#5c5c61]">
          <span>Tags</span>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="ui, mobile"
            className="nm-inset w-full h-11 px-3 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={uploading}
          className="md:col-span-2 nm-btn-primary h-11 px-4 inline-flex items-center justify-center gap-1.5 text-sm"
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Optimizing..." : "Upload"}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {assets.map((asset) => (
          <div key={asset.id} className="nm-card p-4 flex flex-col gap-3">
            <div className="nm-inset rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center p-2">
              <img src={asset.publicUrl} alt={asset.altText} className="max-h-full max-w-full object-contain rounded-lg" />
            </div>
            <div className="space-y-1 min-w-0">
              <p className="text-sm font-bold text-[#1d1d1f] truncate">{asset.filename}</p>
              <p className="text-xs text-[#5c5c61] truncate">{asset.altText}</p>
              <p className="text-[11px] text-[#5c5c61] tabular-nums">
                {asset.width}×{asset.height} · {(asset.bytes / 1024).toFixed(1)} KB · {asset.usageCount} use(s)
              </p>
            </div>
            <div className="mt-auto flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(asset.publicUrl);
                  setToast({ tone: "success", msg: `Copied ${asset.publicUrl}` });
                }}
                className="nm-btn flex-1 h-9 text-xs inline-flex items-center justify-center gap-1"
              >
                <Copy className="h-3.5 w-3.5" /> Copy URL
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(asset)}
                aria-label={`Delete ${asset.filename}`}
                className="nm-btn h-9 w-9 inline-flex items-center justify-center text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.filename ?? ""}?`}
        description="Only unused assets can be deleted. If referenced by a draft or published page, the server will block deletion safely."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}
