import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseGoogleDocUrl } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId } = await params;

  const pages = await prisma.page.findMany({
    where: {
      space: {
        OR: [{ id: spaceId }, { key: spaceId.toUpperCase() }],
      },
      status: { not: "archived" },
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { children: true } },
    },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(pages);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId } = await params;

  // Verify space access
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
  });

  if (!space) {
    return NextResponse.json({ error: "Space not found" }, { status: 404 });
  }

  const body = await req.json();
  const { title, googleDocUrl, docType, parentId, emoji, status } = body;

  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  let googleDocId: string | null = null;
  let resolvedUrl: string | null = null;
  let resolvedType: string = docType || "doc";

  if (googleDocUrl) {
    const parsed = parseGoogleDocUrl(googleDocUrl);
    if (parsed) {
      googleDocId = parsed.id;
      resolvedUrl = googleDocUrl;
      resolvedType = parsed.type;
    } else {
      return NextResponse.json(
        { error: "Invalid Google Doc URL" },
        { status: 400 }
      );
    }
  }

  // Count existing root pages for ordering
  const count = await prisma.page.count({
    where: { spaceId: space.id, parentId: parentId || null },
  });

  const page = await prisma.page.create({
    data: {
      title,
      googleDocId,
      googleDocUrl: resolvedUrl,
      docType: resolvedType,
      status: status || "published",
      emoji: emoji || "📄",
      spaceId: space.id,
      parentId: parentId || null,
      createdById: session.user.id,
      order: count,
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { children: true } },
    },
  });

  return NextResponse.json(page, { status: 201 });
}
