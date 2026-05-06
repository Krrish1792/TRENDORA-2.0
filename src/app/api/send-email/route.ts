import { NextResponse } from "next/server";

type SendEmailPayload = {
  to?: string;
  customerName?: string;
  tribe?: string;
  orderId?: string;
  productName?: string;
  amount?: number;
};

export async function POST(request: Request) {
  const brevoApiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;

  if (!brevoApiKey) {
    return NextResponse.json(
      { success: false, error: "Missing BREVO_API_KEY environment variable" },
      { status: 500 },
    );
  }

  if (!senderEmail) {
    return NextResponse.json(
      { success: false, error: "Missing BREVO_SENDER_EMAIL environment variable" },
      { status: 500 },
    );
  }

  let payload: SendEmailPayload;
  try {
    payload = (await request.json()) as SendEmailPayload;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const { to, customerName, tribe, orderId, productName, amount } = payload;
  if (!to || !customerName || !tribe || !orderId || !productName || amount === undefined) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
  }

  const safeAmount = Number(amount);
  if (Number.isNaN(safeAmount)) {
    return NextResponse.json({ success: false, error: "Amount must be a valid number" }, { status: 400 });
  }

  const emailBody = `
    <div style="background:#141414;padding:32px 20px;font-family:Inter,Arial,sans-serif;color:#E5E5E5;">
      <div style="max-width:640px;margin:0 auto;background:#1C1C1C;border:1px solid #2A2A2A;border-radius:16px;padding:28px;">
        <p style="margin:0 0 18px 0;font-size:16px;line-height:1.6;">
          Welcome to <span style="color:#9B5DE5;font-weight:700;">${tribe}</span>, ${customerName}.
        </p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;">Your order is confirmed.</p>

        <div style="background:#111111;border:1px solid #2A2A2A;border-radius:12px;padding:14px 16px;margin:0 0 18px 0;line-height:1.8;">
          <div><span style="color:#9CA3AF;">Order ID:</span> ${orderId}</div>
          <div><span style="color:#9CA3AF;">Product:</span> ${productName}</div>
          <div><span style="color:#9CA3AF;">Amount:</span> ₹${safeAmount}</div>
        </div>

        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;">
          Note: Our team is verifying your UPI payment. This usually takes under 24 hours.
        </p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;">
          Your drop is being prepared with care. We will notify you personally when the next drop launches for your tribe.
        </p>
        <p style="margin:0 0 20px 0;font-size:15px;line-height:1.7;">
          You are not a customer.<br />
          You are a member.
        </p>

        <p style="margin:0;font-size:15px;color:#F72585;">— Trendora 🖤</p>
      </div>
    </div>
  `;

  const brevoPayload = {
    sender: {
      email: senderEmail,
      name: "Trendora",
    },
    to: [{ email: to, name: customerName }],
    subject: `Your ${tribe} drop is confirmed 🖤`,
    htmlContent: emailBody,
  };

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": brevoApiKey,
      },
      body: JSON.stringify(brevoPayload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: `Brevo API error: ${response.status} ${errorText}` },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to send email",
      },
      { status: 500 },
    );
  }
}
