import nodemailer from "nodemailer";

export interface EmailSendResult {
  sent: boolean;
  provider: "resend" | "smtp" | null;
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isEmailConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
}

function buildResetEmailHtml(name: string | null | undefined, resetUrl: string): string {
  const displayName = escapeHtml(name?.trim() || "ফটোগ্রাফার");
  const safeUrl = escapeHtml(resetUrl);

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8f7ff; padding:24px; color:#1e1b4b;">
      <div style="max-width:520px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:18px; overflow:hidden;">
        <div style="background:linear-gradient(135deg,#2e1065,#6d28d9); padding:20px 24px; color:#ffffff;">
          <h1 style="margin:0; font-size:20px; font-weight:800;">PicEarnHub</h1>
          <p style="margin:4px 0 0; font-size:12px; color:#e9d5ff;">পাসওয়ার্ড রিসেট রিকোয়েস্ট / Password Reset</p>
        </div>
        <div style="padding:24px; font-size:14px; line-height:1.6;">
          <p style="margin-top:0;">হ্যালো <strong>${displayName}</strong>,</p>
          <p>আপনার PicEarnHub অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার অনুরোধ করা হয়েছে। নিচের বাটনে ক্লিক করে ১৫ মিনিটের মধ্যে নতুন পাসওয়ার্ড সেট করুন:</p>
          <p style="margin:24px 0; text-align:center;">
            <a href="${safeUrl}" style="display:inline-block; background:#6d28d9; color:#ffffff; text-decoration:none; font-weight:700; padding:12px 24px; border-radius:999px;">
              পাসওয়ার্ড রিসেট করুন / Reset Password
            </a>
          </p>
          <p style="font-size:12px; color:#6b7280;">বাটন কাজ না করলে নিচের লিংকটি ব্রাউজারে কপি-পেস্ট করুন:</p>
          <p style="font-size:12px; word-break:break-all; background:#f3f4f6; padding:10px 12px; border-radius:10px; color:#374151;">${safeUrl}</p>
          <p style="font-size:12px; color:#6b7280; margin-bottom:0;">আপনি যদি এই অনুরোধ না করে থাকেন, তাহলে এই ইমেইলটি উপেক্ষা করুন। লিংকটি ১৫ মিনিট পর স্বয়ংক্রিয়ভাবে অকার্যকর হয়ে যাবে।</p>
        </div>
      </div>
    </div>
  `.trim();
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name?: string | null;
  resetUrl: string;
}): Promise<EmailSendResult> {
  const subject = "PicEarnHub — পাসওয়ার্ড রিসেট লিংক / Reset Your Password";
  const html = buildResetEmailHtml(params.name, params.resetUrl);
  const text = `হ্যালো ${params.name?.trim() || "ব্যবহারকারী"},\n\nআপনার PicEarnHub পাসওয়ার্ড রিসেট করতে এই লিংকে যান (১৫ মিনিটের মধ্যে):\n${params.resetUrl}\n\nআপনি এই অনুরোধ না করলে ইমেইলটি উপেক্ষা করুন।`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const from = process.env.EMAIL_FROM?.trim() || "PicEarnHub <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject,
          html,
          text,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: "resend" };
      }
      const errBody = await res.text().catch(() => "");
      console.error("Resend email send failed:", res.status, errBody);
    } catch (err) {
      console.error("Resend email error:", err);
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
      const port = Number(process.env.SMTP_PORT || 465);
      const secure = process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE === "true"
        : port === 465;
      const from = process.env.EMAIL_FROM?.trim() || `PicEarnHub <${smtpUser}>`;

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from,
        to: params.to,
        subject,
        text,
        html,
      });

      return { sent: true, provider: "smtp" };
    } catch (err) {
      console.error("SMTP email send error:", err);
      return { sent: false, provider: "smtp", reason: "smtp_failed" };
    }
  }

  return { sent: false, provider: null, reason: "not_configured" };
}
