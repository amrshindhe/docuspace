import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const spaces = await prisma.space.findMany({
    where: {
      OR: [
        { createdById: session.user.id },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { pages: true, members: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(spaces);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, key, description, color } = body;

  if (!name || !key) {
    return NextResponse.json(
      { error: "Name and key are required" },
      { status: 400 }
    );
  }

  // Validate key format: uppercase letters only, 2-10 chars
  const cleanKey = key.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleanKey.length < 2 || cleanKey.length > 10) {
    return NextResponse.json(
      { error: "Space key must be 2-10 uppercase letters/numbers" },
      { status: 400 }
    );
  }

  try {
    const space = await prisma.space.create({
      data: {
        name,
        key: cleanKey,
        description: description || null,
        color: color || "#0052CC",
        createdById: session.user.id,
        members: {
          create: { userId: session.user.id, role: "admin" },
        },
      },
      include: {
        createdBy: { select: { id: true, name: true, image: true } },
        _count: { select: { pages: true, members: true } },
      },
    });

    return NextResponse.json(space, { status: 201 });
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A space with this key already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create space" },
      { status: 500 }
    );
  }
}
