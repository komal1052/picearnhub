import { NextRequest, NextResponse } from "next/server";
import { notifyContactAlert } from "@/lib/telegram";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const rateLimited = enforceRateLimit(req, "contact_form", 5, 10 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const { name, contact, message } = await req.json();

    const cleanName = String(name || "").trim();
    const cleanContact = String(contact || "").trim();
    const cleanMessage = String(message || "").trim();

    if (!cleanName || !cleanContact || !cleanMessage) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে নাম, যোগাযোগের তথ্য এবং বার্তা লিখুন।" },
        { status: 400 }
      );
    }

    if (cleanMessage.length > 2000) {
      return NextResponse.json(
        { error: "বার্তাটি সর্বোচ্চ ২০০০ অক্ষরের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    await notifyContactAlert({
      name: cleanName,
      contact: cleanContact,
      message: cleanMessage,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "বার্তা পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
