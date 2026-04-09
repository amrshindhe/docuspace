import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  // Find spaces the user has access to
  const accessibleSpaces = await prisma.space.findMany({
    where: {
      OR: [
        { createdById: session.user.id },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    select: { id: true },
  });

  const spaceIds = accessibleSpaces.map((s) => s.id);

  const pages = await prisma.page.findMany({
    where: {
      spaceId: { in: spaceIds },
      status: { not: "archived" },
      title: { contains: query },
    },
    include: {
      space: { select: { id: true, name: true, key: true, color: true } },
      createdBy: { select: { id: true, name: true, image: true } },
    },
    take: 20,
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(pages);
}
