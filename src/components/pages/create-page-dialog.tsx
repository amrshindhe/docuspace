"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, FileText, Table2, Presentation, Link2, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";

const DOC_TYPES = [
  { value: "doc", label: "Google Doc", icon: FileText, color: "text-blue-600" },
  { value: "sheet", label: "Google Sheet", icon: Table2, color: "text-green-600" },
  { value: "slides", label: "Google Slides", icon: Presentation, color: "text-yellow-600" },
] as const;

const EMOJIS = ["📄", "📊", "📝", "🗒️", "📋", "🎯", "🚀", "💡", "🔧", "📌", "📎", "🗂️"];

interface Props {
  open: boolean;
  onClose: () => void;
  spaceId: string;
  parentId?: string;
  parentTitle?: string;
}

export function CreatePageDialog({
  open,
  onClose,
  spaceId,
  parentId,
  parentTitle,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"link" | "create">("create");
  const [form, setForm] = useState({
    title: "",
    emoji: "📄",
    docType: "doc" as "doc" | "sheet" | "slides",
    googleDocUrl: "",
  });

  if (!open) return null;

  const handleDocTypeChange = (type: "doc" | "sheet" | "slides") => {
    setForm((f) => ({
      ...f,
      docType: type,
      emoji: type === "doc" ? "📄" : type === "sheet" ? "📊" : "📽️",
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let googleDocUrl = mode === "link" ? form.googleDocUrl : undefined;
      let googleDocId: string | undefined;

      // If creating a new Google Doc
      if (mode === "create") {
        setCreating(true);
        const res = await fetch("/api/google/create-doc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: form.title, docType: form.docType }),
        });
        const data = await res.json();
        setCreating(false);

        if (!res.ok) {
          setError(data.error || "Failed to create Google Doc");
          return;
        }

        googleDocUrl = data.url;
        googleDocId = data.id;
      }

      // Create the page
      const res = await fetch(`/api/spaces/${spaceId}/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          emoji: form.emoji,
          docType: form.docType,
          googleDocUrl: googleDocUrl || null,
          parentId: parentId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create page");
        return;
      }

      onClose();
      setForm({ title: "", emoji: "📄", docType: "doc", googleDocUrl: "" });
      router.push(`/spaces/${spaceId}/pages/${data.id}`);
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 mx-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">New Page</h2>
            {parentTitle && (
              <p className="text-xs text-gray-500 mt-0.5">
                Under: {parentTitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          {/* Title + Emoji */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Page title *
            </label>
            <div className="flex gap-2">
              <div className="relative">
                <select
                  value={form.emoji}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, emoji: e.target.value }))
                  }
                  className="appearance-none w-14 h-10 border border-gray-300 rounded-lg px-2 text-lg text-center focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer bg-white"
                >
                  {EMOJIS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Untitled page"
                required
                autoFocus
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Document type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DOC_TYPES.map(({ value, label, icon: Icon, color }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleDocTypeChange(value)}
                  className={cn(
                    "flex flex-col items-center gap-1 p-3 rounded-lg border-2 text-xs font-medium transition-all",
                    form.docType === value
                      ? "border-brand-500 bg-blue-50 text-brand-600"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                  )}
                >
                  <Icon className={cn("w-5 h-5", form.docType === value ? "text-brand-500" : color)} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Link vs Create */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Google Doc source
            </label>
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setMode("create")}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                  mode === "create"
                    ? "border-brand-500 bg-blue-50 text-brand-600"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
              >
                <Wand2 className="w-4 h-4" />
                Create new
              </button>
              <button
                type="button"
                onClick={() => setMode("link")}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                  mode === "link"
                    ? "border-brand-500 bg-blue-50 text-brand-600"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
              >
                <Link2 className="w-4 h-4" />
                Link existing
              </button>
            </div>

            {mode === "create" ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2.5 text-sm text-blue-700">
                A new {DOC_TYPES.find((d) => d.value === form.docType)?.label} will be created in your Google Drive.
              </div>
            ) : (
              <input
                type="url"
                value={form.googleDocUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, googleDocUrl: e.target.value }))
                }
                placeholder="https://docs.google.com/document/d/..."
                required={mode === "link"}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {creating ? "Creating Doc..." : "Create Page"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
