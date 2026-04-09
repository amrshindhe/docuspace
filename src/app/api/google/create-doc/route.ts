import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createGoogleDoc, createGoogleSheet, createGoogleSlides } from "@/lib/google";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!session.accessToken) {
    return NextResponse.json(
      { error: "No Google access token. Please sign out and sign in again." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const { title, docType = "doc" } = body;

  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  try {
    let result: { id: string; url: string };

    switch (docType) {
      case "sheet":
        result = await createGoogleSheet(session.accessToken, title);
        break;
      case "slides":
        result = await createGoogleSlides(session.accessToken, title);
        break;
      default:
        result = await createGoogleDoc(session.accessToken, title);
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Failed to create Google Doc:", err);
    return NextResponse.json(
      {
        error:
          "Failed to create Google Doc. Make sure you granted Drive access during sign-in.",
      },
      { status: 500 }
    );
  }
}
