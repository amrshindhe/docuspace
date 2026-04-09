import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseGoogleDocUrl } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pageId } = await params;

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
          createdBy: { select: { id: true, name: true, image: true } },
          _count: { select: { children: true } },
        },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  // Check access
  const hasAccess =
    page.space.createdById === session.user.id ||
    page.space.members.length > 0;

  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(page);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pageId } = await params;
  const body = await req.json();
  const { title, googleDocUrl, docType, parentId, emoji, status } = body;

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      space: {
        select: {
          createdById: true,
          members: { where: { userId: session.user.id } },
        },
      },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const hasAccess =
    page.space.createdById === session.user.id ||
    page.space.members.length > 0;

  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let googleDocId = page.googleDocId;
  let resolvedUrl = page.googleDocUrl;
  let resolvedType = docType || page.docType;

  if (googleDocUrl !== undefined) {
    if (googleDocUrl === null || googleDocUrl === "") {
      googleDocId = null;
      resolvedUrl = null;
    } else {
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
  }

  const updated = await prisma.page.update({
    where: { id: pageId },
    data: {
      ...(title !== undefined && { title }),
      ...(emoji !== undefined && { emoji }),
      ...(status !== undefined && { status }),
      ...(parentId !== undefined && { parentId }),
      googleDocId,
      googleDocUrl: resolvedUrl,
      docType: resolvedType,
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { children: true } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { pageId } = await params;

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      space: {
        select: {
          createdById: true,
          members: { where: { userId: session.user.id } },
        },
      },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const hasAccess =
    page.space.createdById === session.user.id ||
    page.space.members.some((m) => m.role === "admin");

  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Archive instead of hard delete to preserve children
  await prisma.page.update({
    where: { id: pageId },
    data: { status: "archived" },
  });

  return NextResponse.json({ success: true });
}
