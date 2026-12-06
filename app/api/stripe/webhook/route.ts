import { createHmac, timingSafeEqual } from "node:crypto";
import { brand } from "@/lib/ranch/content";
import { contactReady } from "@/lib/ranch/contact";
import { paidDeposit, stripeTestKey, type CheckoutSession } from "@/lib/ranch/stripe";

export const runtime = "nodejs";

function validSignature(raw: string, header: string, secret: string) {
  const parts = header.split(",");
  const timestamp = parts.find(part => part.startsWith("t="))?.slice(2) ?? "";
  if (!/^\d{1,12}$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest();
  return parts.some(part => /^v1=[0-9a-f]{64}$/.test(part) &&
    timingSafeEqual(expected, Buffer.from(part.slice(3), "hex")));
}

export async function POST(request: Request) {
  const key = stripeTestKey();
  const secret = process.env.STRIPE_TEST_WEBHOOK_SECRET?.trim();
  if (!key || !secret || !contactReady()) return new Response(null, { status: 503 });

  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("stripe-signature") ?? "", secret)) {
    return new Response(null, { status: 400 });
  }
  const event = JSON.parse(raw);
  if (event.type !== "checkout.session.completed") return new Response(null, { status: 204 });
  const session: CheckoutSession = event.data.object;
  const share = paidDeposit(session);
  if (!share || !session.metadata) return new Response(null, { status: 204 });

  const notes: string[] = [];
  for (let index = 0; session.metadata[`order_notes_${index}`] !== undefined; index++) {
    notes.push(session.metadata[`order_notes_${index}`]);
  }
  const email = session.customer_email;
  const shipping = session.collected_information?.shipping_details ?? session.shipping_details;
  const address = shipping?.address;
  const shippingLines = address ? [
    "Shipping address",
    shipping?.name,
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(" "),
    address.country,
    "",
  ].filter(line => line != null) : [];
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `beef-deposit/${session.id}`,
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [brand.email],
        reply_to: email,
        subject: `Test beef deposit: ${share.label}`,
        text: [
          `Stripe recorded a test $${session.amount_total / 100} deposit for ${share.label}.`,
          `Checkout reference: ${session.id}`,
          `Name: ${session.metadata.order_name}`,
          `Email: ${email ?? "Not provided"}`,
          `Phone: ${session.metadata.order_phone || "Not provided"}`,
          `Preferred reply: ${session.metadata.reply_method}`,
          "",
          ...shippingLines,
          notes.join(""),
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return new Response(null, { status: 204 });
    console.error("Paid deposit email rejected", { status: response.status, sessionId: session.id });
  } catch {
    console.error("Paid deposit email failed", { sessionId: session.id });
  }
  return new Response(null, { status: 502 });
}
