"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Plus,
  Home,
  FolderOpen,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CreateSpaceDialog } from "@/components/spaces/create-space-dialog";
import { PageTree } from "@/components/layout/page-tree";

interface Space {
  id: string;
  name: string;
  key: string;
  color: string;
  _count: { pages: number };
}

export function Sidebar({
  spaces,
  userId,
}: {
  spaces: Space[];
  userId: string;
}) {
  const pathname = usePathname();
  const [expandedSpaces, setExpandedSpaces] = useState<Set<string>>(new Set());
  const [showCreateSpace, setShowCreateSpace] = useState(false);

  // Detect which space is currently active from the URL
  const activeSpaceId = pathname.match(/\/spaces\/([^/]+)/)?.[1];

  const toggleSpace = (spaceId: string) => {
    setExpandedSpaces((prev) => {
      const next = new Set(prev);
      if (next.has(spaceId)) {
        next.delete(spaceId);
      } else {
        next.add(spaceId);
      }
      return next;
    });
  };

  return (
    <>
      <aside className="w-[260px] flex-shrink-0 bg-[#F4F5F7] border-r border-gray-200 flex flex-col h-full overflow-hidden">
        {/* App logo */}
        <Link
          href="/home"
          className="flex items-center gap-2.5 px-4 py-3.5 border-b border-gray-200 hover:bg-surface-hover transition-colors flex-shrink-0"
        >
          <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">W</span>
          </div>
          <span className="font-bold text-gray-800 text-sm">
            {process.env.NEXT_PUBLIC_APP_NAME || "WikiDocs"}
          </span>
        </Link>

        {/* Global nav */}
        <nav className="px-2 py-2 flex-shrink-0">
          <NavItem href="/home" icon={<Home className="w-4 h-4" />} label="Home" active={pathname === "/home"} />
          <NavItem href="/spaces" icon={<LayoutGrid className="w-4 h-4" />} label="All Spaces" active={pathname === "/spaces"} />
        </nav>

        <div className="px-3 py-1.5 flex-shrink-0">
          <div className="h-px bg-gray-200" />
        </div>

        {/* Spaces list */}
        <div className="flex-1 overflow-y-auto px-2 py-1">
          <div className="flex items-center justify-between px-2 py-1 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Spaces
            </span>
            <button
              onClick={() => setShowCreateSpace(true)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-surface-active transition-colors text-gray-500 hover:text-gray-700"
              title="Create space"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {spaces.length === 0 ? (
            <div className="px-2 py-3 text-center">
              <p className="text-xs text-gray-400 mb-2">No spaces yet</p>
              <button
                onClick={() => setShowCreateSpace(true)}
                className="text-xs text-brand-500 hover:underline"
              >
                Create your first space
              </button>
            </div>
          ) : (
            <ul className="space-y-0.5">
              {spaces.map((space) => {
                const isExpanded = expandedSpaces.has(space.id);
                const isActive = activeSpaceId === space.id;

                return (
                  <li key={space.id}>
                    <div
                      className={cn(
                        "flex items-center gap-1 rounded-md group transition-colors",
                        isActive ? "bg-blue-50" : "hover:bg-surface-hover"
                      )}
                    >
                      <button
                        onClick={() => toggleSpace(space.id)}
                        className="flex items-center gap-2 flex-1 px-2 py-2 text-left min-w-0"
                      >
                        <ChevronRight
                          className={cn(
                            "w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform",
                            isExpanded && "rotate-90"
                          )}
                        />
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: space.color }}
                        >
                          {space.key[0]}
                        </div>
                        <span
                          className={cn(
                            "text-sm truncate font-medium",
                            isActive ? "text-brand-600" : "text-gray-700"
                          )}
                        >
                          {space.name}
                        </span>
                      </button>

                      <Link
                        href={`/spaces/${space.id}`}
                        className="p-1.5 mr-1 opacity-0 group-hover:opacity-100 hover:bg-surface-active rounded text-gray-500 hover:text-gray-700 transition-all"
                        title="Open space"
                      >
                        <FolderOpen className="w-3 h-3" />
                      </Link>
                    </div>

                    {isExpanded && (
                      <div className="ml-4 border-l border-gray-200 pl-2 mt-0.5">
                        <PageTree spaceId={space.id} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Bottom create space button */}
        <div className="px-3 py-3 flex-shrink-0 border-t border-gray-200">
          <button
            onClick={() => setShowCreateSpace(true)}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-surface-hover hover:text-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create space
          </button>
        </div>
      </aside>

      <CreateSpaceDialog
        open={showCreateSpace}
        onClose={() => setShowCreateSpace(false)}
      />
    </>
  );
}

function NavItem({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
        active
          ? "bg-blue-50 text-brand-600"
          : "text-gray-600 hover:bg-surface-hover hover:text-gray-800"
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
