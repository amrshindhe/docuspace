"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, LayoutGrid, Users, FileText } from "lucide-react";
import { CreateSpaceDialog } from "@/components/spaces/create-space-dialog";
import { timeAgo } from "@/lib/utils";

interface Space {
  id: string;
  name: string;
  key: string;
  color: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: { name: string | null; image: string | null };
  _count: { pages: number; members: number };
}

export default function SpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetch("/api/spaces")
      .then((r) => r.json())
      .then(setSpaces)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Spaces</h1>
            <p className="text-gray-500 text-sm mt-1">
              Organize your team&apos;s knowledge into spaces
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create space
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-40 bg-gray-100 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : spaces.length === 0 ? (
          <div className="text-center py-20">
            <LayoutGrid className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              No spaces yet
            </h3>
            <p className="text-gray-400 mb-6 text-sm">
              Create your first space to start organizing your team&apos;s docs.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
            >
              Create your first space
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {spaces.map((space) => (
              <Link
                key={space.id}
                href={`/spaces/${space.id}`}
                className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-brand-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                    style={{ backgroundColor: space.color }}
                  >
                    {space.key[0]}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors truncate">
                      {space.name}
                    </h3>
                    <span className="text-xs font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                      {space.key}
                    </span>
                  </div>
                </div>

                {space.description && (
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                    {space.description}
                  </p>
                )}

                <div className="flex items-center gap-3 text-xs text-gray-400 mt-auto">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {space._count.pages} pages
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {space._count.members} members
                  </span>
                  <span className="ml-auto">
                    {timeAgo(space.updatedAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <CreateSpaceDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </>
  );
}
