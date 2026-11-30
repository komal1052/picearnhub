import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const announcements = await prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: 20,
    });
    return NextResponse.json({ announcements });
  } catch {
    return NextResponse.json({ announcements: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন নোটিশ প্রকাশ করতে পারবেন।" }, { status: 403 });
    }

    const { title, content, badgeTag, linkUrl, priority } = await req.json();

    if (!title || !String(title).trim()) {
      return NextResponse.json({ error: "নোটিশের বিবরণ দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title: String(title).trim(),
        content: content ? String(content).trim() : String(title).trim(),
        badgeTag: badgeTag || "NOTICE",
        linkUrl: linkUrl || null,
        priority: typeof priority === "number" ? priority : 5,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, announcement });
  } catch (error) {
    console.error("Announcement create error:", error);
    return NextResponse.json({ error: "নোটিশ প্রকাশ করা যায়নি।" }, { status: 500 });
  }
}
