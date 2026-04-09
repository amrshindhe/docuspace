"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageNode {
  id: string;
  title: string;
  emoji: string;
  parentId: string | null;
  _count: { children: number };
}

export function PageTree({ spaceId }: { spaceId: string }) {
  const [pages, setPages] = useState<PageNode[]>([]);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    fetch(`/api/spaces/${spaceId}/pages`)
      .then((r) => r.json())
      .then((data) => {
        setPages(Array.isArray(data) ? data : []);
      })
      .catch(() => setPages([]))
      .finally(() => setLoading(false));
  }, [spaceId]);

  if (loading) {
    return (
      <div className="flex items-center gap-1 px-2 py-2 text-gray-400">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span className="text-xs">Loading...</span>
      </div>
    );
  }

  const rootPages = pages.filter((p) => !p.parentId);

  if (rootPages.length === 0) {
    return (
      <p className="px-2 py-2 text-xs text-gray-400">No pages yet</p>
    );
  }

  return (
    <ul className="space-y-0.5 py-1">
      {rootPages.map((page) => (
        <PageTreeNode
          key={page.id}
          page={page}
          allPages={pages}
          spaceId={spaceId}
          depth={0}
          pathname={pathname}
        />
      ))}
    </ul>
  );
}

function PageTreeNode({
  page,
  allPages,
  spaceId,
  depth,
  pathname,
}: {
  page: PageNode;
  allPages: PageNode[];
  spaceId: string;
  depth: number;
  pathname: string;
}) {
  const children = allPages.filter((p) => p.parentId === page.id);
  const hasChildren = children.length > 0 || page._count.children > 0;
  const [expanded, setExpanded] = useState(false);
  const isActive = pathname === `/spaces/${spaceId}/pages/${page.id}`;

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-1 rounded-md group transition-colors",
          isActive ? "bg-blue-50" : "hover:bg-surface-hover"
        )}
        style={{ paddingLeft: `${depth * 8}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-gray-400"
          >
            <ChevronRight
              className={cn(
                "w-3 h-3 transition-transform",
                expanded && "rotate-90"
              )}
            />
          </button>
        ) : (
          <span className="flex-shrink-0 w-4 h-4" />
        )}

        <Link
          href={`/spaces/${spaceId}/pages/${page.id}`}
          className={cn(
            "flex items-center gap-1.5 flex-1 py-1.5 pr-2 text-xs truncate",
            isActive ? "text-brand-600 font-medium" : "text-gray-600"
          )}
        >
          <span className="flex-shrink-0">{page.emoji}</span>
          <span className="truncate">{page.title}</span>
        </Link>
      </div>

      {expanded && children.length > 0 && (
        <ul className="space-y-0.5">
          {children.map((child) => (
            <PageTreeNode
              key={child.id}
              page={child}
              allPages={allPages}
              spaceId={spaceId}
              depth={depth + 1}
              pathname={pathname}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
