"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, History, Plus, Save, Send, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";
import { SplitPreviewPane } from "@/components/admin/SplitPreviewPane";
import { VersionHistoryDrawer } from "@/components/admin/VersionHistoryDrawer";
import type { CaseStudyBlock } from "@/lib/validators/blocks";

interface CaseStudyRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  timeline: string;
  toolsJson: string[];
  cardLayout: "desktop" | "dual-web" | "dual-phone";
  cardImagesJson: Array<{ url: string; alt: string }>;
  overview: string;
  outcomeSummary: string;
  outcomeIsPlaceholder: boolean;
  liveUrl: string | null;
  repoUrl: string | null;
  figmaUrl: string | null;
  status: "draft" | "scheduled" | "published";
  scheduledFor: string | null;
  sortOrder: number;
  featured: boolean;
  draftBlocksJson: CaseStudyBlock[];
}

const CS_BLOCK_TYPES: Array<{ type: CaseStudyBlock["type"]; label: string }> = [
  { type: "text", label: "Text Section" },
  { type: "image", label: "Image" },
  { type: "gallery", label: "Gallery" },
  { type: "video", label: "Video Embed" },
  { type: "quote", label: "Quote" },
  { type: "metrics", label: "Metrics" },
  { type: "figma_embed", label: "Figma Embed" },
  { type: "before_after", label: "Before / After" },
  { type: "process_steps", label: "Process Steps" },
];

function newBlock(type: CaseStudyBlock["type"]): CaseStudyBlock {
  const id = `csb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  switch (type) {
    case "text":
      return { id, type, number: "", heading: "Section", html: "<p>Write content here.</p>" };
    case "image":
      return { id, type, url: "/media/attendance-1.webp", alt: "Describe image", caption: "" };
    case "gallery":
      return {
        id,
        type,
        heading: "",
        autoplay: true,
        intervalMs: 2000,
        transition: "fade",
        images: [{ url: "/media/attendance-1.webp", alt: "Slide 1", caption: "" }],
      };
    case "video":
      return { id, type, title: "Demo video", url: "https://www.youtube-nocookie.com/embed/", caption: "" };
    case "quote":
      return { id, type, quote: "Client or mentor quote", author: "", role: "" };
    case "metrics":
      return { id, type, heading: "", items: [{ value: "8+", label: "Screens designed" }] };
    case "figma_embed":
      return { id, type, title: "Figma Prototype", url: "https://www.figma.com/embed?embed_host=share&url=", caption: "" };
    case "before_after":
      return {
        id,
        type,
        heading: "Before & After",
        beforeUrl: "/media/attendance-1.webp",
        beforeAlt: "Before state",
        beforeLabel: "Before",
        afterUrl: "/media/attendance-2.webp",
        afterAlt: "After state",
        afterLabel: "After",
      };
    case "process_steps":
      return {
        id,
        type,
        number: "03",
        heading: "Process",
        steps: [{ step: "01", title: "Research", detail: "Summary of step." }],
      };
  }
}

export default function AdminCaseStudiesPage() {
  const [list, setList] = useState<CaseStudyRow[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [form, setForm] = useState<CaseStudyRow | null>(null);
  const [blocksText, setBlocksText] = useState("[]");
  const [toolsText, setToolsText] = useState("");
  const [addType, setAddType] = useState<CaseStudyBlock["type"]>("text");
  const [scheduledFor, setScheduledFor] = useState("");
  const [previewRefresh, setPreviewRefresh] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<{ tone: "success" | "warning" | "error"; msg: string } | null>(null);

  const load = useCallback(async (selectId?: string) => {
    const res = await adminFetch<{ caseStudies: CaseStudyRow[] }>("/api/admin/case-studies");
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Failed to load case studies." });
      return;
    }
    const items = res.data.caseStudies ?? [];
    setList(items);
    const chosen = items.find((c) => c.id === (selectId ?? activeId)) ?? items[0] ?? null;
    if (chosen) {
      setActiveId(chosen.id);
      setForm(chosen);
      setBlocksText(JSON.stringify(chosen.draftBlocksJson ?? [], null, 2));
      setToolsText((chosen.toolsJson ?? []).join(", "));
      setScheduledFor(chosen.scheduledFor ? chosen.scheduledFor.slice(0, 16) : "");
    }
  }, [activeId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (mode: "draft" | "publish" | "schedule") => {
    if (!form) return;
    let parsedBlocks: CaseStudyBlock[] = [];
    try {
      parsedBlocks = JSON.parse(blocksText);
    } catch {
      setToast({ tone: "error", msg: "Blocks JSON is invalid." });
      return;
    }

    const res = await adminFetch<{ caseStudy: CaseStudyRow }>(
      `/api/admin/case-studies/${form.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          mode,
          saveRevision: mode !== "draft",
          slug: form.slug,
          title: form.title,
          subtitle: form.subtitle,
          year: form.year,
          role: form.role,
          timeline: form.timeline,
          tools: toolsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          cardLayout: form.cardLayout,
          cardImages: form.cardImagesJson,
          overview: form.overview,
          outcomeSummary: form.outcomeSummary,
          outcomeIsPlaceholder: form.outcomeIsPlaceholder,
          liveUrl: form.liveUrl || null,
          repoUrl: form.repoUrl || null,
          figmaUrl: form.figmaUrl || null,
          status: mode === "publish" ? "published" : mode === "schedule" ? "scheduled" : form.status,
          scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : null,
          sortOrder: form.sortOrder,
          featured: form.featured,
          blocks: parsedBlocks,
        }),
      }
    );
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Save failed." });
      return;
    }
    setPreviewRefresh((n) => n + 1);
    setToast({
      tone: "success",
      msg:
        mode === "publish"
          ? "Case study published!"
          : mode === "schedule"
          ? "Scheduled for automatic publishing."
          : "Draft saved.",
    });
    await load(form.id);
  };

  const createNew = async () => {
    if (creating) return;
    setCreating(true);
    const slug = `new-project-${Date.now().toString(36)}`;
    const res = await adminFetch<{ caseStudy: CaseStudyRow }>("/api/admin/case-studies", {
      method: "POST",
      body: JSON.stringify({
        slug,
        title: "New Case Study",
        status: "draft",
        featured: false,
        blocks: [newBlock("text")],
      }),
    });
    setCreating(false);
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Could not create case study." });
      return;
    }
    setToast({ tone: "success", msg: "Draft case study created (hidden until published)." });
    await load(res.data.caseStudy.id);
  };

  const deleteCurrent = async () => {
    if (!form) return;
    const res = await adminFetch(`/api/admin/case-studies/${form.id}`, { method: "DELETE" });
    setConfirmDelete(false);
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Delete failed." });
      return;
    }
    setToast({ tone: "success", msg: "Case study deleted." });
    setActiveId("");
    await load();
  };

  return (
    <AdminShell
      title="Case Studies"
      subtitle="Flexible block editor with draft preview, scheduling & version history"
      actions={
        <>
          <button type="button" disabled={creating} onClick={createNew} className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <Plus className="h-4 w-4" /> {creating ? "Creating..." : "New"}
          </button>
          <button type="button" disabled={!form} onClick={() => setHistoryOpen(true)} className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <History className="h-4 w-4" /> History
          </button>
          <button type="button" disabled={!form} onClick={() => save("draft")} className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button type="button" disabled={!form} onClick={() => save("publish")} className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm">
            <Send className="h-4 w-4" /> Publish
          </button>
        </>
      }
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <div className="nm-card p-4 flex flex-wrap gap-2">
        {list.map((c) => (
          <button
            key={c.id}
            type="button"
            data-selected={c.id === activeId}
            onClick={() => load(c.id)}
            className="nm-chip h-9 px-4 text-xs font-semibold"
          >
            {c.title} <span className="opacity-70">({c.status})</span>
          </button>
        ))}
      </div>

      {form && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 space-y-5">
            <div className="nm-card p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Title</span>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Slug</span>
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Role</span>
                  <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Year / Timeline</span>
                  <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value, timeline: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Tools (comma separated)</span>
                  <input value={toolsText} onChange={(e) => setToolsText(e.target.value)} className="nm-inset w-full h-10 px-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Card Layout</span>
                  <select value={form.cardLayout} onChange={(e) => setForm({ ...form, cardLayout: e.target.value as CaseStudyRow["cardLayout"] })} className="nm-inset w-full h-10 px-3 text-sm">
                    <option value="desktop">Desktop frame</option>
                    <option value="dual-web">Dual web screens</option>
                    <option value="dual-phone">Dual mobile phones</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Live URL</span>
                  <input value={form.liveUrl ?? ""} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" placeholder="https://..." />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>GitHub / Repo URL</span>
                  <input value={form.repoUrl ?? ""} onChange={(e) => setForm({ ...form, repoUrl: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" placeholder="https://github.com/..." />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Figma URL</span>
                  <input value={form.figmaUrl ?? ""} onChange={(e) => setForm({ ...form, figmaUrl: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" placeholder="https://www.figma.com/..." />
                </label>
                <label className="text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                  <span>Schedule publish</span>
                  <div className="flex gap-2">
                    <input type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} className="nm-inset flex-1 h-10 px-2 text-xs" />
                    <button type="button" disabled={!scheduledFor} onClick={() => save("schedule")} className="nm-btn h-10 px-3 text-xs">
                      Set
                    </button>
                  </div>
                </label>
              </div>

              <label className="block text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                <span>One-line outcome</span>
                <input value={form.outcomeSummary} onChange={(e) => setForm({ ...form, outcomeSummary: e.target.value })} className="nm-inset w-full h-10 px-3 text-sm" />
              </label>

              <label className="block text-xs font-semibold text-[color:var(--nm-muted)] space-y-1">
                <span>Overview</span>
                <textarea rows={2} value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} className="nm-inset w-full p-3 text-sm" />
              </label>

              <div className="nm-card-pressed p-4 rounded-[18px] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[color:var(--nm-ink)]">
                    Home Card Preview Images ({form.cardImagesJson.length}/2)
                  </span>
                  {form.cardImagesJson.length < 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          cardImagesJson: [
                            ...form.cardImagesJson,
                            { url: "/media/attendance-1.webp", alt: `${form.title} screenshot` },
                          ],
                        })
                      }
                      className="nm-btn h-8 px-3 text-xs inline-flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Add image
                    </button>
                  )}
                </div>
                {form.cardImagesJson.length === 0 ? (
                  <p className="text-xs text-[color:var(--nm-muted)]">
                    No thumbnail yet — add 1 image for Desktop layout or 2 for Dual Web / Dual Phone.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.cardImagesJson.map((img, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          value={img.url}
                          placeholder="/media/..."
                          aria-label={`Card image ${i + 1} URL`}
                          onChange={(e) => {
                            const next = [...form.cardImagesJson];
                            next[i] = { ...img, url: e.target.value };
                            setForm({ ...form, cardImagesJson: next });
                          }}
                          className="sm:col-span-5 nm-inset h-9 px-3 text-xs"
                        />
                        <input
                          value={img.alt}
                          placeholder="Alt text"
                          aria-label={`Card image ${i + 1} alt text`}
                          onChange={(e) => {
                            const next = [...form.cardImagesJson];
                            next[i] = { ...img, alt: e.target.value };
                            setForm({ ...form, cardImagesJson: next });
                          }}
                          className="sm:col-span-5 nm-inset h-9 px-3 text-xs"
                        />
                        <button
                          type="button"
                          aria-label={`Remove card image ${i + 1}`}
                          onClick={() =>
                            setForm({
                              ...form,
                              cardImagesJson: form.cardImagesJson.filter((_, idx) => idx !== i),
                            })
                          }
                          className="sm:col-span-2 nm-btn h-9 px-2 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center justify-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[color:var(--nm-ink)]">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                  Show on Home Selected Work grid
                </label>
                <button type="button" onClick={() => setConfirmDelete(true)} className="nm-btn h-9 px-3 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>

            {(() => {
              let parsed: CaseStudyBlock[] = [];
              try {
                const candidate = JSON.parse(blocksText);
                if (Array.isArray(candidate)) parsed = candidate;
              } catch {
                return null;
              }
              const galleries = parsed
                .map((b, blockIdx) => ({ b, blockIdx }))
                .filter((x): x is { b: Extract<CaseStudyBlock, { type: "gallery" }>; blockIdx: number } => x.b.type === "gallery");
              if (galleries.length === 0) return null;
              const patchGallery = (
                blockIdx: number,
                fn: (g: Extract<CaseStudyBlock, { type: "gallery" }>) => Extract<CaseStudyBlock, { type: "gallery" }>
              ) => {
                const next = parsed.map((b, idx) =>
                  idx === blockIdx && b.type === "gallery" ? fn(b) : b
                );
                setBlocksText(JSON.stringify(next, null, 2));
              };
              return (
                <div className="nm-card p-5 space-y-4">
                  <h2 className="font-[family-name:var(--font-display)] text-base font-bold">
                    Gallery Carousel Controls
                  </h2>
                  {galleries.map(({ b, blockIdx }) => (
                    <div key={b.id} className="nm-card-pressed p-4 rounded-[18px] space-y-3">
                      <p className="text-xs font-bold text-[color:var(--nm-ink)]">
                        {b.heading || `Gallery #${blockIdx + 1}`}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold pb-2">
                          <input
                            type="checkbox"
                            checked={b.autoplay !== false}
                            onChange={(e) => patchGallery(blockIdx, (g) => ({ ...g, autoplay: e.target.checked }))}
                          />
                          Autoplay
                        </label>
                        <label className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
                          <span>Interval (ms)</span>
                          <input
                            type="number"
                            min={1000}
                            max={12000}
                            step={500}
                            value={b.intervalMs ?? 2000}
                            onChange={(e) =>
                              patchGallery(blockIdx, (g) => ({
                                ...g,
                                intervalMs: Math.max(1000, Math.min(12000, Number(e.target.value) || 2000)),
                              }))
                            }
                            className="nm-inset w-full h-9 px-3 text-xs tabular-nums"
                          />
                        </label>
                        <label className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
                          <span>Transition</span>
                          <select
                            value={b.transition ?? "fade"}
                            onChange={(e) =>
                              patchGallery(blockIdx, (g) => ({
                                ...g,
                                transition: e.target.value as "fade" | "slide",
                              }))
                            }
                            className="nm-inset w-full h-9 px-2 text-xs"
                          >
                            <option value="fade">Cross-fade</option>
                            <option value="slide">Slide</option>
                          </select>
                        </label>
                      </div>
                      <div className="space-y-1.5">
                        {b.images.map((img, i) => (
                          <div key={`${img.url}-${i}`} className="flex items-center gap-2 text-xs">
                            <span className="nm-card flex-1 px-3 py-1.5 rounded-full truncate">
                              {i + 1}. {img.caption || img.alt || img.url}
                            </span>
                            <button
                              type="button"
                              disabled={i === 0}
                              aria-label={`Move slide ${i + 1} up`}
                              onClick={() =>
                                patchGallery(blockIdx, (g) => {
                                  const imgs = [...g.images];
                                  [imgs[i - 1], imgs[i]] = [imgs[i], imgs[i - 1]];
                                  return { ...g, images: imgs };
                                })
                              }
                              className="nm-btn h-8 w-8 inline-flex items-center justify-center"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={i === b.images.length - 1}
                              aria-label={`Move slide ${i + 1} down`}
                              onClick={() =>
                                patchGallery(blockIdx, (g) => {
                                  const imgs = [...g.images];
                                  [imgs[i + 1], imgs[i]] = [imgs[i], imgs[i + 1]];
                                  return { ...g, images: imgs };
                                })
                              }
                              className="nm-btn h-8 w-8 inline-flex items-center justify-center"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            <div className="nm-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-display)] text-base font-bold">
                  Case Study Blocks
                </h2>
                <div className="flex items-center gap-2">
                  <select value={addType} onChange={(e) => setAddType(e.target.value as CaseStudyBlock["type"])} className="nm-inset h-9 px-3 text-xs font-semibold">
                    {CS_BLOCK_TYPES.map((t) => (
                      <option key={t.type} value={t.type}>{t.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const arr = JSON.parse(blocksText) as CaseStudyBlock[];
                        setBlocksText(JSON.stringify([...arr, newBlock(addType)], null, 2));
                      } catch {
                        setToast({ tone: "error", msg: "Fix JSON syntax before adding a block." });
                      }
                    }}
                    className="nm-btn-primary h-9 px-3 text-xs inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </div>
              <textarea
                rows={16}
                spellCheck={false}
                value={blocksText}
                onChange={(e) => setBlocksText(e.target.value)}
                className="nm-inset w-full p-4 font-mono text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="xl:col-span-6 xl:sticky xl:top-6 self-start">
            <SplitPreviewPane entityType="case_study" slug={form.slug} refreshKey={previewRefresh} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete case study?"
        description="This permanently removes the case study from the site. Consider exporting a JSON backup first."
        confirmLabel="Delete permanently"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={deleteCurrent}
      />

      {form && (
        <VersionHistoryDrawer
          open={historyOpen}
          entityType="case_study"
          entityId={form.id}
          onClose={() => setHistoryOpen(false)}
          onRestored={() => {
            setToast({ tone: "success", msg: "Version restored!" });
            load(form.id);
          }}
        />
      )}
    </AdminShell>
  );
}
