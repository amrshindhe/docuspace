"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, Loader2, X, Check } from "lucide-react";
import { CreatePageDialog } from "@/components/pages/create-page-dialog";
import { cn } from "@/lib/utils";

interface Props {
  pageId: string;
  spaceId: string;
  title: string;
  emoji: string;
  googleDocUrl: string | null;
  docType: "doc" | "sheet" | "slides";
  canEdit: boolean;
  showEditDirectly?: boolean;
}

const EMOJIS = ["📄", "📊", "📝", "🗒️", "📋", "🎯", "🚀", "💡", "🔧", "📌", "📎", "🗂️", "📽️"];

export function PageActionsClient({
  pageId,
  spaceId,
  title,
  emoji,
  googleDocUrl,
  docType,
  canEdit,
  showEditDirectly = false,
}: Props) {
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(showEditDirectly);
  const [showAddChild, setShowAddChild] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    title,
    emoji,
    googleDocUrl: googleDocUrl || "",
    docType,
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title,
          emoji: editForm.emoji,
          googleDocUrl: editForm.googleDocUrl || null,
          docType: editForm.docType,
        }),
      });

      if (res.ok) {
        setShowEdit(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Archive this page?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/pages/${pageId}`, { method: "DELETE" });
      router.push(`/spaces/${spaceId}`);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  if (!canEdit && !showEditDirectly) return null;

  return (
    <>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {canEdit && (
          <>
            <button
              onClick={() => setShowAddChild(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
              title="Add subpage"
            >
              <Plus className="w-4 h-4" />
              Add subpage
            </button>
            <button
              onClick={() => setShowEdit(true)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit page"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Archive page"
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          </>
        )}
      </div>

      {/* Edit Dialog */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowEdit(false)}
          />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 mx-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Edit Page</h2>
              <button
                onClick={() => setShowEdit(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Title + Emoji */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <div className="flex gap-2">
                  <select
                    value={editForm.emoji}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, emoji: e.target.value }))
                    }
                    className="w-14 h-10 border border-gray-300 rounded-lg px-2 text-lg text-center focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  >
                    {EMOJIS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, title: e.target.value }))
                    }
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Google Doc URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Google Doc URL
                </label>
                <input
                  type="url"
                  value={editForm.googleDocUrl}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      googleDocUrl: e.target.value,
                    }))
                  }
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEdit(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      <CreatePageDialog
        open={showAddChild}
        onClose={() => setShowAddChild(false)}
        spaceId={spaceId}
        parentId={pageId}
        parentTitle={title}
      />
    </>
  );
}
