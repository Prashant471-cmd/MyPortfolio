"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Plus,
  Redo2,
  Save,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  adminFetch,
  pushUndo,
  redoStep,
  undoStep,
  type UndoState,
} from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";
import { SplitPreviewPane } from "@/components/admin/SplitPreviewPane";
import { VersionHistoryDrawer } from "@/components/admin/VersionHistoryDrawer";
import type { PageBlock } from "@/lib/validators/blocks";

interface PageRecord {
  id: string;
  slug: string;
  title: string;
  status: "draft" | "scheduled" | "published";
  scheduledFor: string | null;
  draftBlocksJson: PageBlock[];
  seoTitle: string;
  seoDescription: string;
  seoOgImageUrl: string;
  seoCanonical: string;
  seoNoindex: boolean;
  isHome: boolean;
}

const BLOCK_TYPES: Array<{ type: PageBlock["type"]; label: string }> = [
  { type: "hero", label: "Hero" },
  { type: "case_study_grid", label: "Case Study Grid" },
  { type: "skills", label: "Skills & Process Accordion" },
  { type: "about", label: "About & Journey" },
  { type: "experience_timeline", label: "Experience Timeline" },
  { type: "testimonials", label: "Testimonials" },
  { type: "logos_clients", label: "Logos / Clients" },
  { type: "gallery", label: "Gallery" },
  { type: "rich_text", label: "Rich Text" },
  { type: "cta", label: "Call to Action" },
  { type: "contact_form", label: "Contact Form" },
  { type: "faq", label: "FAQ" },
  { type: "custom_block", label: "Custom Structured Block" },
];

function createDefaultBlock(type: PageBlock["type"]): PageBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const base = {
    id,
    visible: true,
    variant: "default" as const,
    background: "canvas" as const,
    spacingTop: "md" as const,
    spacingBottom: "md" as const,
  };
  switch (type) {
    case "hero":
      return {
        ...base,
        type,
        data: {
          firstName: "PRASHANT",
          lastName: "DEUJA",
          role: "UI/UX Designer & Front-end Developer",
          valueProp: "Clear digital interfaces designed in Figma and built with React.",
          ctaLabel: "View my work",
          ctaHref: "#work",
          ctaIcon: "layout-grid",
          portraitUrl: "/media/portrait-hero.webp",
          portraitSmUrl: "/media/portrait-hero-sm.webp",
          portraitAlt: "Portrait of Prashant Deuja",
        },
      };
    case "case_study_grid":
      return { ...base, type, data: { heading: "Selected work", subtitle: "", showCount: true, onlyFeatured: true } };
    case "skills":
      return { ...base, type, data: { heading: "Skills & process", subtitle: "", items: [] } };
    case "about":
      return {
        ...base,
        type,
        data: {
          heading: "About",
          lead: "",
          paragraphs: ["Write about your background here."],
          resumeLabel: "",
          resumeUrl: null,
          skillsTitle: "Core focus areas",
          skills: [],
          timeline: [],
          certificationsTitle: "Certifications",
          certifications: [],
          stackGroups: [],
        },
      };
    case "experience_timeline":
      return { ...base, type, data: { heading: "Experience", subtitle: "", items: [{ date: "2026", title: "Role title", org: "Organization", note: "" }] } };
    case "testimonials":
      return { ...base, type, data: { heading: "Testimonials", items: [{ quote: "Real testimonial quote", author: "Name", role: "Role" }] } };
    case "logos_clients":
      return { ...base, type, data: { heading: "Worked with", items: [{ name: "Organization", logoUrl: "", href: null }] } };
    case "gallery":
      return { ...base, type, data: { heading: "Gallery", images: [{ url: "/media/attendance-1.webp", alt: "Screenshot", caption: "" }] } };
    case "rich_text":
      return { ...base, type, data: { heading: "Section heading", html: "<p>Write sanitized rich text here.</p>" } };
    case "cta":
      return {
        ...base,
        type,
        variant: "centered",
        background: "subtle",
        data: {
          showAvailability: true,
          heading: "Have a project in mind?",
          body: "Let's collaborate.",
          primaryLabel: "Email me",
          primaryHref: "mailto:deujaprashant21@gmail.com",
          primaryIcon: "send",
          showCopyEmail: true,
        },
      };
    case "contact_form":
      return { ...base, type, data: { heading: "Send a message", subtitle: "Messages land directly in your admin inbox.", submitLabel: "Send message" } };
    case "faq":
      return { ...base, type, data: { heading: "FAQ", items: [{ question: "Question?", answer: "Answer." }] } };
    case "custom_block":
      return { ...base, type, data: { badge: "", heading: "Custom block", bodyHtml: "<p>Structured safe content block.</p>", imageUrl: "", imageAlt: "", ctaLabel: "", ctaHref: null } };
  }
}

function SortableBlockCard({
  block,
  selected,
  onSelect,
  onToggleVisible,
  onDuplicate,
  onDelete,
}: {
  block: PageBlock;
  selected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: block.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`nm-card p-3 flex items-center gap-2 transition-all ${
        selected ? "ring-2 ring-[#f97316]/60" : ""
      } ${!block.visible ? "opacity-60" : ""}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${block.type} block`}
        className="nm-btn h-8 w-8 inline-flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4 text-[#5c5c61]" />
      </button>

      <button type="button" onClick={onSelect} className="flex-1 text-left min-w-0">
        <p className="text-sm font-bold text-[#1d1d1f] truncate capitalize">
          {block.type.replace(/_/g, " ")}
        </p>
        <p className="text-xs text-[#5c5c61] truncate">
          {block.background} · {block.variant}
        </p>
      </button>

      <button
        type="button"
        onClick={onToggleVisible}
        aria-label={block.visible ? "Hide block" : "Show block"}
        className="nm-btn h-8 w-8 inline-flex items-center justify-center"
      >
        {block.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        onClick={onDuplicate}
        aria-label="Duplicate block"
        className="nm-btn h-8 w-8 inline-flex items-center justify-center"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete block"
        className="nm-btn h-8 w-8 inline-flex items-center justify-center text-red-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [undo, setUndo] = useState<UndoState<PageBlock[]>>({
    past: [],
    present: [],
    future: [],
  });
  const [selectedBlockId, setSelectedBlockId] = useState<string>("");
  const [dirty, setDirty] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previewRefresh, setPreviewRefresh] = useState(0);
  const [newBlockType, setNewBlockType] = useState<PageBlock["type"]>("rich_text");
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [confirmDeleteBlock, setConfirmDeleteBlock] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "success" | "warning" | "error"; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const autosaveTimer = useRef<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const loadPages = useCallback(async (selectId?: string) => {
    const res = await adminFetch<{ pages: PageRecord[] }>("/api/admin/pages");
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Failed to load pages." });
      return;
    }
    const list = res.data.pages ?? [];
    setPages(list);
    const chosen = list.find((p) => p.id === (selectId ?? activeId)) ?? list[0];
    if (chosen) {
      setActiveId(chosen.id);
      setTitle(chosen.title);
      setSlug(chosen.slug);
      setSeoTitle(chosen.seoTitle);
      setSeoDescription(chosen.seoDescription);
      setScheduledFor(chosen.scheduledFor ? chosen.scheduledFor.slice(0, 16) : "");
      setUndo({ past: [], present: chosen.draftBlocksJson ?? [], future: [] });
      setSelectedBlockId(chosen.draftBlocksJson?.[0]?.id ?? "");
      setDirty(false);
    }
  }, [activeId]);

  useEffect(() => {
    loadPages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activePage = pages.find((p) => p.id === activeId) ?? null;

  const savePage = useCallback(
    async (mode: "draft" | "publish" | "schedule", silent = false) => {
      if (!activePage) return;
      setSaving(true);
      const res = await adminFetch<{ page: PageRecord }>(`/api/admin/pages/${activePage.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          mode,
          saveRevision: mode !== "draft",
          slug: activePage.isHome ? "/" : slug,
          title,
          status: mode === "publish" ? "published" : mode === "schedule" ? "scheduled" : activePage.status,
          scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : null,
          blocks: undo.present,
          seoTitle,
          seoDescription,
          seoOgImageUrl: activePage.seoOgImageUrl ?? "",
          seoCanonical: activePage.seoCanonical ?? "",
          seoNoindex: activePage.seoNoindex ?? false,
          isHome: activePage.isHome,
        }),
      });
      setSaving(false);
      if (!res.ok) {
        setToast({ tone: "error", msg: res.data.error || "Save failed." });
        return;
      }
      setDirty(false);
      setPreviewRefresh((n) => n + 1);
      setPages((prev) => prev.map((p) => (p.id === activePage.id ? res.data.page : p)));
      if (!silent) {
        setToast({
          tone: "success",
          msg:
            mode === "publish"
              ? "Published! Public site updated."
              : mode === "schedule"
              ? "Scheduled for automatic publishing."
              : "Draft saved.",
        });
      }
    },
    [activePage, slug, title, scheduledFor, undo.present, seoTitle, seoDescription]
  );

  // Autosave drafts after 2s idle
  useEffect(() => {
    if (!dirty || !activePage) return;
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    autosaveTimer.current = window.setTimeout(() => {
      savePage("draft", true);
    }, 2000);
    return () => {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    };
  }, [dirty, undo.present, title, slug, seoTitle, seoDescription, activePage, savePage]);

  // Unsaved-changes guard
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Keyboard shortcuts (Ctrl+S, Ctrl+Z, Ctrl+Shift+Z)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        savePage("draft");
      } else if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        setUndo((u) => undoStep(u));
        setDirty(true);
      } else if (e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        setUndo((u) => redoStep(u));
        setDirty(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [savePage]);

  const updateBlocks = (next: PageBlock[]) => {
    setUndo((u) => pushUndo(u, next));
    setDirty(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = undo.present.findIndex((b) => b.id === active.id);
    const newIndex = undo.present.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    updateBlocks(arrayMove(undo.present, oldIndex, newIndex));
  };

  const createPage = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch<{ page: PageRecord }>("/api/admin/pages", {
      method: "POST",
      body: JSON.stringify({
        title: newPageTitle,
        slug: newPageSlug.startsWith("/") ? newPageSlug : `/${newPageSlug}`,
        status: "draft",
        blocks: [createDefaultBlock("rich_text")],
      }),
    });
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Could not create page." });
      return;
    }
    setNewPageTitle("");
    setNewPageSlug("");
    setToast({ tone: "success", msg: `Created draft page "${res.data.page.title}".` });
    await loadPages(res.data.page.id);
  };

  const selectedBlock = undo.present.find((b) => b.id === selectedBlockId) ?? null;

  const updateSelectedBlock = (updater: (b: PageBlock) => PageBlock) => {
    if (!selectedBlock) return;
    updateBlocks(undo.present.map((b) => (b.id === selectedBlock.id ? updater(b) : b)));
  };

  return (
    <AdminShell
      title="Page Builder"
      subtitle={dirty ? "Unsaved draft changes (autosaves in 2s)" : "All changes synced"}
      actions={
        <>
          <button
            type="button"
            disabled={undo.past.length === 0}
            onClick={() => {
              setUndo((u) => undoStep(u));
              setDirty(true);
            }}
            aria-label="Undo"
            className="nm-btn h-10 w-10 inline-flex items-center justify-center"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={undo.future.length === 0}
            onClick={() => {
              setUndo((u) => redoStep(u));
              setDirty(true);
            }}
            aria-label="Redo"
            className="nm-btn h-10 w-10 inline-flex items-center justify-center"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            disabled={!activePage}
            className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm"
          >
            <History className="h-4 w-4" />
            History
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="nm-btn h-10 px-4 text-sm"
          >
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => savePage("draft")}
            className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => savePage("publish")}
            className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm"
          >
            <Send className="h-4 w-4" />
            Publish
          </button>
        </>
      }
    >
      {toast && (
        <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />
      )}

      {/* Page selector + create new page */}
      <div className="nm-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              data-selected={p.id === activeId}
              onClick={() => loadPages(p.id)}
              className="nm-chip h-9 px-4 text-sm font-semibold text-[#1d1d1f] transition-all"
            >
              {p.title} <span className="opacity-70 text-xs">({p.status})</span>
            </button>
          ))}
        </div>

        <form onSubmit={createPage} className="flex flex-wrap items-center gap-2">
          <input
            required
            placeholder="New page title"
            value={newPageTitle}
            onChange={(e) => setNewPageTitle(e.target.value)}
            className="nm-inset h-9 px-3 text-xs w-36"
          />
          <input
            required
            placeholder="/services"
            value={newPageSlug}
            onChange={(e) => setNewPageSlug(e.target.value)}
            className="nm-inset h-9 px-3 text-xs w-28"
          />
          <button type="submit" className="nm-btn h-9 px-3 text-xs inline-flex items-center gap-1">
            <Plus className="h-3.5 w-3.5" /> Add page
          </button>
        </form>
      </div>

      {activePage && (
        <div className={`grid grid-cols-1 gap-6 ${showPreview ? "xl:grid-cols-12" : ""}`}>
          {/* Left editor column */}
          <div className={`${showPreview ? "xl:col-span-6" : ""} space-y-6`}>
            {/* Page metadata + schedule */}
            <div className="nm-card p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                  <span>Page Title</span>
                  <input
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setDirty(true);
                    }}
                    className="nm-inset w-full h-10 px-3 text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                  <span>Slug</span>
                  <input
                    value={slug}
                    disabled={activePage.isHome}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setDirty(true);
                    }}
                    className="nm-inset w-full h-10 px-3 text-sm disabled:opacity-60"
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                  <span>SEO Title</span>
                  <input
                    value={seoTitle}
                    onChange={(e) => {
                      setSeoTitle(e.target.value);
                      setDirty(true);
                    }}
                    className="nm-inset w-full h-10 px-3 text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                  <span>Schedule publish</span>
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="nm-inset flex-1 h-10 px-3 text-xs"
                    />
                    <button
                      type="button"
                      disabled={!scheduledFor}
                      onClick={() => savePage("schedule")}
                      className="nm-btn h-10 px-3 text-xs shrink-0"
                    >
                      Schedule
                    </button>
                  </div>
                </label>
              </div>
              <label className="block space-y-1 text-xs font-semibold text-[#5c5c61]">
                <span>SEO Description</span>
                <textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => {
                    setSeoDescription(e.target.value);
                    setDirty(true);
                  }}
                  className="nm-inset w-full p-3 text-sm"
                />
              </label>
            </div>

            {/* Drag-and-drop block list */}
            <div className="nm-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-[family-name:var(--font-display)] text-base font-bold">
                  Sections ({undo.present.length})
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Block type to add"
                    value={newBlockType}
                    onChange={(e) => setNewBlockType(e.target.value as PageBlock["type"])}
                    className="nm-inset h-9 px-3 text-xs font-semibold"
                  >
                    {BLOCK_TYPES.map((bt) => (
                      <option key={bt.type} value={bt.type}>
                        {bt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const blk = createDefaultBlock(newBlockType);
                      updateBlocks([...undo.present, blk]);
                      setSelectedBlockId(blk.id);
                    }}
                    className="nm-btn-primary h-9 px-4 text-xs inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add block
                  </button>
                </div>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={undo.present.map((b) => b.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2.5">
                    {undo.present.map((block) => (
                      <SortableBlockCard
                        key={block.id}
                        block={block}
                        selected={block.id === selectedBlockId}
                        onSelect={() => setSelectedBlockId(block.id)}
                        onToggleVisible={() =>
                          updateBlocks(
                            undo.present.map((b) =>
                              b.id === block.id ? { ...b, visible: !b.visible } : b
                            )
                          )
                        }
                        onDuplicate={() => {
                          const copy: PageBlock = {
                            ...JSON.parse(JSON.stringify(block)),
                            id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                          };
                          const idx = undo.present.findIndex((b) => b.id === block.id);
                          const next = [...undo.present];
                          next.splice(idx + 1, 0, copy);
                          updateBlocks(next);
                        }}
                        onDelete={() => setConfirmDeleteBlock(block.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>

            {/* Block inspector */}
            {selectedBlock && (
              <div className="nm-card p-5 space-y-4">
                <h2 className="font-[family-name:var(--font-display)] text-base font-bold capitalize">
                  Edit {selectedBlock.type.replace(/_/g, " ")}
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                    <span>Variant</span>
                    <select
                      value={selectedBlock.variant}
                      onChange={(e) =>
                        updateSelectedBlock((b) => ({
                          ...b,
                          variant: e.target.value as PageBlock["variant"],
                        }))
                      }
                      className="nm-inset w-full h-9 px-2 text-xs"
                    >
                      <option value="default">Default</option>
                      <option value="centered">Centered</option>
                      <option value="split">Split</option>
                      <option value="compact">Compact</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                    <span>Background</span>
                    <select
                      value={selectedBlock.background}
                      onChange={(e) =>
                        updateSelectedBlock((b) => ({
                          ...b,
                          background: e.target.value as PageBlock["background"],
                        }))
                      }
                      className="nm-inset w-full h-9 px-2 text-xs"
                    >
                      <option value="canvas">Canvas</option>
                      <option value="surface">Surface</option>
                      <option value="subtle">Subtle</option>
                      <option value="ink">Ink Dark</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                    <span>Top space</span>
                    <select
                      value={selectedBlock.spacingTop}
                      onChange={(e) =>
                        updateSelectedBlock((b) => ({
                          ...b,
                          spacingTop: e.target.value as PageBlock["spacingTop"],
                        }))
                      }
                      className="nm-inset w-full h-9 px-2 text-xs"
                    >
                      <option value="none">None</option>
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-semibold text-[#5c5c61]">
                    <span>Bottom space</span>
                    <select
                      value={selectedBlock.spacingBottom}
                      onChange={(e) =>
                        updateSelectedBlock((b) => ({
                          ...b,
                          spacingBottom: e.target.value as PageBlock["spacingBottom"],
                        }))
                      }
                      className="nm-inset w-full h-9 px-2 text-xs"
                    >
                      <option value="none">None</option>
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
                  </label>
                </div>

                {/* Friendly field inputs for common fields + structured JSON editor for nested lists */}
                <label className="block space-y-1 text-xs font-semibold text-[#5c5c61]">
                  <span>Block Content (JSON — validated &amp; sanitized server-side)</span>
                  <textarea
                    rows={12}
                    spellCheck={false}
                    defaultValue={JSON.stringify(selectedBlock.data, null, 2)}
                    key={selectedBlock.id}
                    onBlur={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        updateSelectedBlock((b) => ({ ...b, data: parsed }) as PageBlock);
                      } catch {
                        setToast({ tone: "error", msg: "Invalid JSON in block content." });
                      }
                    }}
                    className="nm-inset w-full p-4 font-mono text-xs leading-relaxed"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Right live preview column */}
          {showPreview && (
            <div className="xl:col-span-6 xl:sticky xl:top-6 self-start">
              <SplitPreviewPane
                entityType="page"
                slug={activePage.slug}
                refreshKey={previewRefresh}
              />
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteBlock)}
        title="Remove section block?"
        description="This removes the section from the current draft. You can still Undo or restore from Version History."
        confirmLabel="Remove"
        onCancel={() => setConfirmDeleteBlock(null)}
        onConfirm={() => {
          if (confirmDeleteBlock) {
            updateBlocks(undo.present.filter((b) => b.id !== confirmDeleteBlock));
            if (selectedBlockId === confirmDeleteBlock) setSelectedBlockId("");
          }
          setConfirmDeleteBlock(null);
        }}
      />

      {activePage && (
        <VersionHistoryDrawer
          open={historyOpen}
          entityType="page"
          entityId={activePage.id}
          onClose={() => setHistoryOpen(false)}
          onRestored={() => {
            setToast({ tone: "success", msg: "Restored selected version!" });
            loadPages(activePage.id);
          }}
        />
      )}
    </AdminShell>
  );
}
