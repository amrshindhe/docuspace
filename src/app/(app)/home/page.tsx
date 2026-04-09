import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDate, timeAgo } from "@/lib/utils";
import { FileText, Table2, Presentation, LayoutGrid, Plus } from "lucide-react";

export const metadata = { title: "Home" };

function DocIcon({ type }: { type: string }) {
  switch (type) {
    case "sheet": return <Table2 className="w-4 h-4 text-green-600" />;
    case "slides": return <Presentation className="w-4 h-4 text-yellow-600" />;
    default: return <FileText className="w-4 h-4 text-blue-600" />;
  }
}

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const [spaces, recentPages] = await Promise.all([
    prisma.space.findMany({
      where: {
        OR: [
          { createdById: session.user.id },
          { members: { some: { userId: session.user.id } } },
        ],
      },
      include: {
        _count: { select: { pages: true, members: true } },
        createdBy: { select: { name: true, image: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.page.findMany({
      where: {
        status: { not: "archived" },
        space: {
          OR: [
            { createdById: session.user.id },
            { members: { some: { userId: session.user.id } } },
          ],
        },
      },
      include: {
        createdBy: { select: { name: true, image: true } },
        space: { select: { id: true, name: true, key: true, color: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {session.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s what&apos;s happening in your wiki.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent pages */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">
              Recently updated
            </h2>
          </div>

          {recentPages.length === 0 ? (
            <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 p-8 text-center">
              <p className="text-gray-400 text-sm mb-3">No pages yet.</p>
              <p className="text-xs text-gray-400">
                Create a space and add your first page to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {recentPages.map((page) => (
                <Link
                  key={page.id}
                  href={`/spaces/${page.space.id}/pages/${page.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                >
                  <span className="text-xl flex-shrink-0">{page.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate group-hover:text-brand-600 transition-colors">
                      {page.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                      <span
                        className="px-1.5 py-0.5 rounded text-white text-[10px] font-semibold"
                        style={{ backgroundColor: page.space.color }}
                      >
                        {page.space.key}
                      </span>
                      <span>{page.space.name}</span>
                      <span>·</span>
                      <span>Updated {timeAgo(page.updatedAt)}</span>
                    </div>
                  </div>
                  <DocIcon type={page.docType} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Spaces sidebar */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">
              Your spaces
            </h2>
            <Link
              href="/spaces"
              className="text-xs text-brand-500 hover:underline"
            >
              View all
            </Link>
          </div>

          {spaces.length === 0 ? (
            <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 p-6 text-center">
              <LayoutGrid className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No spaces yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {spaces.map((space) => (
                <Link
                  key={space.id}
                  href={`/spaces/${space.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: space.color }}
                  >
                    {space.key[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">
                      {space.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {space._count.pages} page
                      {space._count.pages !== 1 ? "s" : ""}
                      {" · "}
                      {space._count.members} member
                      {space._count.members !== 1 ? "s" : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
