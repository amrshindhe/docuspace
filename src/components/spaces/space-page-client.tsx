"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { CreatePageDialog } from "@/components/pages/create-page-dialog";

interface Props {
  spaceId: string;
  isAdmin: boolean;
}

export function SpacePageClient({ spaceId, isAdmin }: Props) {
  const [showCreate, setShowCreate] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  const handleDeleteSpace = async () => {
    if (
      !confirm(
        "Are you sure? This will permanently delete the space and all its pages."
      )
    )
      return;

    setDeleting(true);
    try {
      await fetch(`/api/spaces/${spaceId}`, { method: "DELETE" });
      router.push("/spaces");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-3 py-2 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Page
        </button>
        {isAdmin && (
          <button
            onClick={handleDeleteSpace}
            disabled={deleting}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete space"
          >
            {deleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <CreatePageDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        spaceId={spaceId}
      />
    </>
  );
}
