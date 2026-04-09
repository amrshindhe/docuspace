import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ExternalLink, Plus, Pencil, Trash2 } from "lucide-react";
import { formatDate, getViewUrl, docTypeLabel } from "@/lib/utils";
import { GoogleDocEmbed } from "@/components/pages/google-doc-embed";
import { PageActionsClient } from "@/components/pages/page-actions-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spaceId: string; pageId: string }>;
}) {
  const { pageId } = await params;
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    select: { title: true },
  });
  return { title: page?.title || "Page" };
}

export default async function PageView({
  params,
}: {
  params: Promise<{ spaceId: string; pageId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) notFound();

  const { spaceId, pageId } = await params;

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      space: {
        select: {
          id: true,
          name: true,
          key: true,
          color: true,
          createdById: true,
          members: { where: { userId: session.user.id } },
        },
      },
      parent: { select: { id: true, title: true, emoji: true } },
      children: {
        where: { status: { not: "archived" } },
        include: {
          createdBy: { select: { name: true } },
          _count: { select: { children: true } },
        },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!page || page.status === "archived") notFound();

  const hasAccess =
    page.space.createdById === session.user.id ||
    page.space.members.length > 0;

  if (!hasAccess) notFound();

  const canEdit =
    page.space.createdById === session.user.id ||
    page.space.members.some((m) =>
      ["admin", "member"].includes(m.role)
    );

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-gray-500 mb-3">
          <Link
            href={`/spaces/${page.space.id}`}
            className="hover:text-brand-600 transition-colors font-medium"
            style={{ color: page.space.color }}
          >
            {page.space.name}
          </Link>
          {page.parent && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <Link
                href={`/spaces/${page.space.id}/pages/${page.parent.id}`}
                className="hover:text-gray-700 transition-colors"
              >
                {page.parent.emoji} {page.parent.title}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
          <span className="text-gray-700 font-medium truncate max-w-[200px]">
            {page.emoji} {page.title}
          </span>
        </nav>

        {/* Title row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl flex-shrink-0">{page.emoji}</span>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">
              {page.title}
            </h1>
          </div>

          <PageActionsClient
            pageId={page.id}
            spaceId={page.space.id}
            title={page.title}
            emoji={page.emoji}
            googleDocUrl={page.googleDocUrl}
            docType={page.docType as "doc" | "sheet" | "slides"}
            canEdit={canEdit}
          />
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <div className="flex items-center gap-2">
            {page.createdBy.image ? (
              <img
                src={page.createdBy.image}
                alt={page.createdBy.name || ""}
                className="w-5 h-5 rounded-full"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
                {page.createdBy.name?.[0]}
              </div>
            )}
            <span className="text-sm text-gray-600">
              {page.createdBy.name}
            </span>
          </div>
          <span className="text-gray-300">·</span>
          <span className="text-sm text-gray-400">
            Created {formatDate(page.createdAt)}
          </span>
          {page.updatedAt > page.createdAt && (
            <>
              <span className="text-gray-300">·</span>
              <span className="text-sm text-gray-400">
                Updated {formatDate(page.updatedAt)}
              </span>
            </>
          )}
          {page.googleDocId && (
            <>
              <span className="text-gray-300">·</span>
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                {docTypeLabel(page.docType)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {page.googleDocId ? (
          <GoogleDocEmbed
            docId={page.googleDocId}
            docType={page.docType as "doc" | "sheet" | "slides"}
            title={page.title}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-20 px-6 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              No document linked
            </h3>
            <p className="text-sm text-gray-400 mb-6 max-w-sm">
              This page doesn&apos;t have a Google Doc linked yet. Edit the page
              to attach a Google Doc, Sheet, or Slides.
            </p>
            {canEdit && (
              <PageActionsClient
                pageId={page.id}
                spaceId={page.space.id}
                title={page.title}
                emoji={page.emoji}
                googleDocUrl={page.googleDocUrl}
                docType={page.docType as "doc" | "sheet" | "slides"}
                canEdit={canEdit}
                showEditDirectly
              />
            )}
          </div>
        )}
      </div>

      {/* Child pages */}
      {page.children.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Subpages
          </h3>
          <div className="flex flex-wrap gap-2">
            {page.children.map((child) => (
              <Link
                key={child.id}
                href={`/spaces/${page.space.id}/pages/${child.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors border border-gray-200"
              >
                <span>{child.emoji}</span>
                <span>{child.title}</span>
                {child._count.children > 0 && (
                  <span className="text-xs text-gray-400">
                    ({child._count.children})
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
