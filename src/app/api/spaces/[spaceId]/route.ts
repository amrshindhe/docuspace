import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function getSpaceAccess(
  spaceId: string,
  userId: string,
  requireAdmin = false
) {
  const space = await prisma.space.findUnique({
    where: { id: spaceId },
    include: { members: { where: { userId } } },
  });

  if (!space) return null;

  const isCreator = space.createdById === userId;
  const member = space.members[0];
  const isAdmin = isCreator || member?.role === "admin";

  if (requireAdmin && !isAdmin) return null;
  if (!isCreator && !member) return null;

  return { space, isAdmin };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId } = await params;

  // spaceId can be either the DB id or the space key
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
      },
      pages: {
        where: { status: { not: "archived" } },
        include: {
          createdBy: { select: { id: true, name: true, image: true } },
          _count: { select: { children: true } },
        },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!space) {
    return NextResponse.json({ error: "Space not found" }, { status: 404 });
  }

  return NextResponse.json(space);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId } = await params;
  const access = await getSpaceAccess(spaceId, session.user.id, true);
  if (!access) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, description, color } = body;

  const space = await prisma.space.update({
    where: { id: spaceId },
    data: { name, description, color },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { pages: true, members: true } },
    },
  });

  return NextResponse.json(space);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId } = await params;
  const access = await getSpaceAccess(spaceId, session.user.id, true);
  if (!access) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.space.delete({ where: { id: spaceId } });
  return NextResponse.json({ success: true });
}
