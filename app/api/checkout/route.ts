import { NextRequest, NextResponse } from "next/server";
import { packages } from "@/lib/ranch/content";
import { stripeCheckout, stripeTestKey } from "@/lib/ranch/stripe";

export async function POST(request: NextRequest) {
  const key = stripeTestKey();
  if (!key) return new NextResponse("Test checkout is unavailable.", { status: 503 });

  const origin = request.headers.get("origin") ?? "";
  const source = URL.parse(origin);
  if (!source || source.origin !== origin || !["http:", "https:"].includes(source.protocol) ||
      source.host !== request.headers.get("host")) {
    return new NextResponse("Invalid request origin.", { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const share = packages.find(({ id }) => id === form?.get("share"));
  if (!share) return new NextResponse("Choose a beef share.", { status: 400 });

  const orderUrl = `${origin}/order?interest=${share.id}`;
  const params = new URLSearchParams({
    mode: "payment",
    "payment_method_types[0]": "card",
    "adaptive_pricing[enabled]": "false",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(share.deposit * 100),
    "line_items[0][price_data][product_data][name]": `5 Diamonds Ranches · ${share.label} test deposit`,
    "metadata[beef_share]": share.id,
    success_url: `${origin}/order/test-payment?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${orderUrl}&checkout=cancelled`,
  });

  try {
    const response = await stripeCheckout("", key, params);
    if (response.ok) {
      const session = await response.json();
      if (session.livemode === false && typeof session.url === "string") {
        const url = new URL(session.url);
        if (url.origin === "https://checkout.stripe.com") return NextResponse.redirect(url, 303);
      }
    }
  } catch {
    // The order page provides a retry if Stripe is unreachable.
  }
  return NextResponse.redirect(`${orderUrl}&checkout=error`, 303);
}
