import { NextRequest, NextResponse } from "next/server";
import { AspectRatio } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { processAndStorePhoto } from "@/lib/storage";
import { notifyPhotoUploadAlert } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "ছবি আপলোড করতে অনুগ্রহ করে লগইন করুন।" }, { status: 401 });
    }

    const { title, description, category, contestId, isAiGenerated, aiModelUsed, imageBase64, aspectRatio } =
      await req.json();

    if (!title || !imageBase64) {
      return NextResponse.json({ error: "ছবির টাইটেল এবং ছবি দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "ইউজার একাউন্ট খুঁজে পাওয়া যায়নি। আবার লগইন করুন।" }, { status: 401 });
    }

    const validRatios: AspectRatio[] = ["RATIO_16_9", "RATIO_9_16", "RATIO_1_1", "RATIO_4_5"];
    const resolvedRatio: AspectRatio = validRatios.includes(aspectRatio) ? aspectRatio : "RATIO_16_9";
    const cleanTitle = String(title).trim();

    // ১. sharp দিয়ে WebP অপ্টিমাইজেশন + Vercel Blob স্টোরেজ আপলোড
    const stored = await processAndStorePhoto({
      imageInput: String(imageBase64),
      userId: user.id,
      title: cleanTitle,
    });

    // ২. ডাটাবেসে ছবি ও ভ্যারিয়েন্ট তৈরি
    const newPhoto = await prisma.photo.create({
      data: {
        userId: user.id,
        title: cleanTitle,
        description: description ? String(description).trim() : null,
        imageUrl: stored.imageUrl,
        category: category || "Nature",
        aspectRatio: resolvedRatio,
        isFree: true,
        status: "APPROVED",
        isAiGenerated: Boolean(isAiGenerated),
        aiModelUsed: isAiGenerated ? aiModelUsed || "AI Tool" : null,
        voteCount: 0,
        viewCount: 1,
        variants:
          stored.variants.length > 0
            ? {
                create: stored.variants.map((v) => ({
                  tier: v.tier,
                  storageKey: v.storageKey,
                  fileSizeKb: v.fileSizeKb,
                  width: v.width,
                  height: v.height,
                  isWatermarked: v.isWatermarked,
                  price: v.price,
                })),
              }
            : undefined,
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, badge: true, location: true },
        },
        variants: true,
      },
    });

    // ২. কনটেস্টে যুক্ত করা (যদি কনটেস্ট থাকে)
    let targetContestId = contestId;
    if (!targetContestId) {
      const activeContest = await prisma.contest.findFirst({
        where: { status: "ACTIVE" },
        orderBy: { endTime: "asc" },
      });
      if (activeContest) targetContestId = activeContest.id;
    }

    if (targetContestId) {
      try {
        await prisma.contestEntry.create({
          data: {
            contestId: targetContestId,
            photoId: newPhoto.id,
            userId: user.id,
            votesReceived: 0,
          },
        });
      } catch (entryErr) {
        console.warn("Contest entry notice:", entryErr);
      }
    }

    // ৩. পয়েন্ট বোনাস দেওয়া + লেজার আপডেট
    let updatedPoints = user.pointsBalance;
    try {
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { pointsBalance: { increment: 15 } },
        select: { pointsBalance: true },
      });
      updatedPoints = updatedUser.pointsBalance;
      await prisma.pointTransaction.create({
        data: {
          userId: user.id,
          amount: 15,
          reason: "PHOTO_UPLOAD",
          description: `Photo submission bonus: ${newPhoto.title}`,
        },
      });
    } catch (ptErr) {
      console.warn("Points update notice:", ptErr);
    }

    // ৪. টেলিগ্রামে নোটিফিকেশন পাঠানো
    notifyPhotoUploadAlert({
      title: newPhoto.title,
      category: newPhoto.category,
      creatorName: user.name || "Creator",
      isAiGenerated: newPhoto.isAiGenerated,
      aiModel: newPhoto.aiModelUsed,
      photoId: newPhoto.id,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "ছবি সফলভাবে জমা হয়েছে!",
      photo: newPhoto,
      pointsBalance: updatedPoints,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "ছবি আপলোড ব্যর্থ হয়েছে।" }, { status: 400 });
  }
}
