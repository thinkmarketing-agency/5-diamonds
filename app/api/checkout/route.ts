import { packages } from "@/lib/ranch/content";
import { inquirySchema } from "@/lib/ranch/contact";
import { stripeCheckout, stripeTestKey } from "@/lib/ranch/stripe";

const failure = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  const source = URL.parse(origin);
  if (!source || source.origin !== origin || !["http:", "https:"].includes(source.protocol) ||
      source.host !== request.headers.get("host")) {
    return failure("Please start checkout from the order page.", 403);
  }

  const key = stripeTestKey();
  if (!key) return failure("Checkout is temporarily unavailable. Please try again later.", 503);

  const body = await request.json().catch(() => null);
  const result = inquirySchema.safeParse(body);
  if (!result.success || result.data.website) return failure("Please check your contact details.", 400);
  const order = result.data;
  const share = packages.find(({ id }) => id === order.interest);
  if (!share) return failure("Choose a beef share.", 400);

  const deposit = String(share.deposit * 100);
  const params = new URLSearchParams({
    mode: "payment",
    customer_email: order.email,
    billing_address_collection: "required",
    "shipping_address_collection[allowed_countries][0]": "US",
    "custom_text[shipping_address][message]": "The ranch will confirm pickup or delivery arrangements separately.",
    client_reference_id: order.requestId,
    "allowed_payment_method_types[0]": "card",
    "adaptive_pricing[enabled]": "false",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": deposit,
    "line_items[0][price_data][product_data][name]": `5 Diamonds Ranches · ${share.label} deposit`,
    "payment_intent_data[metadata][beef_share]": share.id,
    "payment_intent_data[metadata][order_reference]": order.requestId,
    "metadata[order_type]": "beef_share_deposit",
    "metadata[beef_share]": share.id,
    "metadata[deposit_cents]": deposit,
    "metadata[order_name]": order.name,
    "metadata[reply_method]": order.method,
    success_url: `${origin}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/order?interest=${share.id}&checkout=cancelled`,
  });
  if (order.phone) params.set("metadata[order_phone]", order.phone);
  // Stripe metadata values have a 500-character limit. Leave room for Unicode.
  const characters = Array.from(order.message);
  for (let offset = 0; offset < characters.length; offset += 240) {
    params.set(`metadata[order_notes_${offset / 240}]`, characters.slice(offset, offset + 240).join(""));
  }

  try {
    const response = await stripeCheckout("", key, params, order.requestId);
    const result = await response.json().catch(() => null);
    if (response.ok && result?.livemode === false && typeof result.url === "string") {
      const url = URL.parse(result.url);
      if (url?.origin === "https://checkout.stripe.com") return Response.json({ url: url.href });
    }
    const stripeRequestId = response.headers.get("request-id");
    console.error("Stripe Checkout session creation failed", {
      status: response.status,
      reference: order.requestId,
      stripeRequestId,
      stripeErrorType: result?.error?.type,
      stripeErrorCode: result?.error?.code,
      stripeParameter: result?.error?.param,
      unexpectedSession: response.ok,
    });
    if (stripeRequestId && /^req_[A-Za-z0-9]+$/.test(stripeRequestId)) {
      return failure(`We couldn’t open checkout. Your details are still here. Stripe reference: ${stripeRequestId}.`, 502);
    }
  } catch {
    console.error("Stripe Checkout request failed", { reference: order.requestId });
  }
  return failure("We couldn’t open checkout. Your details are still here. Please try again.", 502);
}
