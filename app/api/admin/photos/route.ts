import { NextRequest, NextResponse } from "next/server";
import { PhotoStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { deletePhotoBlobs } from "@/lib/storage";

const ALLOWED_STATUSES: PhotoStatus[] = [
  "PENDING_MODERATION",
  "APPROVED",
  "REJECTED",
  "FLAGGED",
];

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const statusParam = req.nextUrl.searchParams.get("status");
    const where =
      statusParam && ALLOWED_STATUSES.includes(statusParam as PhotoStatus)
        ? { status: statusParam as PhotoStatus }
        : undefined;

    const photos = await prisma.photo.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        title: true,
        imageUrl: true,
        category: true,
        aspectRatio: true,
        status: true,
        isAiGenerated: true,
        aiModelUsed: true,
        voteCount: true,
        viewCount: true,
        moderationNotes: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, email: true, badge: true },
        },
      },
    });

    return NextResponse.json({ photos });
  } catch (error) {
    console.error("Admin photos GET error:", error);
    return NextResponse.json({ error: "Failed to load photos." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { photoId, status, moderationNotes } = await req.json();
    if (!photoId || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid photo status update." }, { status: 400 });
    }

    const updated = await prisma.photo.update({
      where: { id: photoId },
      data: {
        status,
        moderationNotes: moderationNotes !== undefined ? String(moderationNotes).trim() : undefined,
      },
      select: { id: true, status: true, moderationNotes: true },
    });

    return NextResponse.json({ success: true, photo: updated });
  } catch (error) {
    console.error("Admin photos PATCH error:", error);
    return NextResponse.json({ error: "Failed to update photo status." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const photoId = req.nextUrl.searchParams.get("photoId");
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
    }

    const existing = await prisma.photo.findUnique({
      where: { id: photoId },
      select: {
        imageUrl: true,
        variants: { select: { storageKey: true } },
      },
    });

    await prisma.photo.delete({ where: { id: photoId } });

    if (existing) {
      await deletePhotoBlobs([
        existing.imageUrl,
        ...existing.variants.map((v) => v.storageKey),
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin photos DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete photo." }, { status: 500 });
  }
}
