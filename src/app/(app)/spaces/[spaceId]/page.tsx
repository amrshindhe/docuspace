import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDate, timeAgo } from "@/lib/utils";
import { FileText, Table2, Presentation, Users, Plus, Settings } from "lucide-react";
import { SpacePageClient } from "@/components/spaces/space-page-client";

function DocIcon({ type }: { type: string }) {
  switch (type) {
    case "sheet": return <Table2 className="w-4 h-4 text-green-600" />;
    case "slides": return <Presentation className="w-4 h-4 text-yellow-600" />;
    default: return <FileText className="w-4 h-4 text-blue-600" />;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  const space = await prisma.space.findFirst({
    where: { OR: [{ id: spaceId }, { key: spaceId.toUpperCase() }] },
  });
  return { title: space?.name || "Space" };
}

export default async function SpacePage({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) notFound();

  const { spaceId } = await params;

  const space = await prisma.space.findFirst({
    where: {
      AND: [
        { OR: [{ id: spaceId }, { key: spaceId.toUpperCase() }] },
        {
          OR: [
            { createdById: session.user.id },
            { members: { some: { userId: session.user.id } } },
          ],
        },
      ],
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
        take: 5,
      },
      pages: {
        where: { status: { not: "archived" }, parentId: null },
        include: {
          createdBy: { select: { name: true, image: true } },
          _count: { select: { children: true } },
        },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
      _count: { select: { pages: true, members: true } },
    },
  });

  if (!space) notFound();

  const isAdmin =
    space.createdById === session.user.id ||
    space.members.some(
      (m) => m.userId === session.user.id && m.role === "admin"
    );

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Space header */}
      <div className="flex items-start gap-4 mb-8">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
          style={{ backgroundColor: space.color }}
        >
          {space.key[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{space.name}</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs mr-2">
                  {space.key}
                </span>
                {space._count.pages} pages · {space._count.members} members
              </p>
            </div>
            <SpacePageClient spaceId={space.id} isAdmin={isAdmin} />
          </div>
          {space.description && (
            <p className="text-gray-600 mt-2 text-sm">{space.description}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pages */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">Pages</h2>
          </div>

          {space.pages.length === 0 ? (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-10 text-center">
              <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium mb-1">No pages yet</p>
              <p className="text-xs text-gray-400 mb-4">
                Create your first page to start documenting.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {space.pages.map((page) => (
                <Link
                  key={page.id}
                  href={`/spaces/${space.id}/pages/${page.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-200"
                >
                  <span className="text-xl flex-shrink-0">{page.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate group-hover:text-brand-600">
                      {page.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                      <span>
                        By {page.createdBy.name}
                      </span>
                      <span>·</span>
                      <span>{timeAgo(page.updatedAt)}</span>
                      {page._count.children > 0 && (
                        <>
                          <span>·</span>
                          <span>{page._count.children} subpages</span>
                        </>
                      )}
                    </div>
                  </div>
                  <DocIcon type={page.docType} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Members */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-gray-500" />
            <h2 className="text-base font-semibold text-gray-800">Members</h2>
          </div>
          <div className="space-y-2">
            {space.members.map(({ user, role }) => (
              <div
                key={user.id}
                className="flex items-center gap-2 p-2 rounded-lg"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || ""}
                    className="w-8 h-8 rounded-full flex-shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                    {user.name?.[0] || "?"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
                <span className="ml-auto text-xs text-gray-400 capitalize flex-shrink-0">
                  {role}
                </span>
              </div>
            ))}
            {space._count.members > 5 && (
              <p className="text-xs text-gray-400 px-2">
                +{space._count.members - 5} more members
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
