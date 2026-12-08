import { groundProductOrder, minimumGroundProductPounds } from "@/lib/ranch/ground-beef";
import { packages } from "@/lib/ranch/content";
import { z } from "zod";
import { stripeCheckout, stripeConfig } from "@/lib/ranch/stripe";

const checkoutDetails = z.object({
  message: z.string().trim().min(1).max(5000),
  website: z.literal("").default(""),
  requestId: z.string().uuid(),
  orderDetails: z.object({
    timing: z.string().trim().min(1).max(200),
    instructions: z.string().trim().max(2000),
    preparation: z.enum(["Standard cuts and packaging", "Custom cuts", "No preferences specified"]).optional(),
    cuts: z.array(z.object({
      label: z.string().regex(/^[A-Za-z][A-Za-z ().-]{0,31}$/),
      value: z.string().trim().min(1).max(120),
    })).max(18).default([]),
  }).optional(),
});

const checkoutSchema = z.union([
  checkoutDetails.extend({ interest: z.enum(["quarter", "half", "whole"]) }),
  checkoutDetails.extend({ interest: z.enum(["ground", "patties"]), lean: z.number(), pounds: z.number() }),
]);

function checkoutPreview(text: string, limit: number) {
  if (text.length <= limit) return text;
  return text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, "").trimEnd() + "…";
}

const failure = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  const source = URL.parse(origin);
  if (!source || source.origin !== origin || !["http:", "https:"].includes(source.protocol) ||
      source.host !== request.headers.get("host")) {
    return failure("Please start checkout from the order page.", 403);
  }

  const config = stripeConfig();
  if (!config) return failure("Checkout is temporarily unavailable. Please try again later.", 503);

  const body = await request.json().catch(() => null);
  const result = checkoutSchema.safeParse(body);
  if (!result.success) return failure("Please check your order details.", 400);
  const order = result.data;
  const ground = "lean" in order ? groundProductOrder(order.interest, order.lean, order.pounds) : undefined;
  const share = packages.find(({ id }) => id === order.interest);
  const line = ground ?? (share && {
    label: `5 Diamonds Ranches · ${share.label} deposit`,
    unitPrice: share.deposit,
    pounds: 1,
  });
  if (!line) {
    return failure(`Choose a blend and enter at least ${minimumGroundProductPounds} whole pounds.`, 400);
  }

  const unitCents = line.unitPrice * 100;
  const totalCents = String(unitCents * line.pounds);
  const cancelQuery = new URLSearchParams({ interest: order.interest, checkout: "cancelled" });
  if ("lean" in order && ground) {
    cancelQuery.set("lean", String(order.lean));
    cancelQuery.set("pounds", String(ground.pounds));
  }
  const params = new URLSearchParams({
    mode: "payment",
    customer_creation: "always",
    "name_collection[individual][enabled]": "true",
    billing_address_collection: "required",
    "shipping_address_collection[allowed_countries][0]": "US",
    "custom_text[shipping_address][message]": "The ranch will confirm pickup or delivery arrangements separately.",
    client_reference_id: order.requestId,
    "allowed_payment_method_types[0]": "card",
    "adaptive_pricing[enabled]": "false",
    "line_items[0][quantity]": String(line.pounds),
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(unitCents),
    "line_items[0][price_data][product_data][name]": line.label,
    "payment_intent_data[metadata][order_reference]": order.requestId,
    "metadata[order_type]": ground ? "ground_product_order" : "beef_share_deposit",
    success_url: `${origin}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/order?${cancelQuery}`,
  });
  if (ground) {
    params.set("metadata[ground_product_label]", ground.label);
    params.set("metadata[pounds]", String(ground.pounds));
    params.set("metadata[total_cents]", totalCents);
    params.set("payment_intent_data[metadata][ground_product_label]", ground.label);
    params.set("payment_intent_data[metadata][pounds]", String(ground.pounds));
  } else if (share) {
    params.set("metadata[beef_share]", share.id);
    params.set("metadata[deposit_cents]", totalCents);
    params.set("payment_intent_data[metadata][beef_share]", share.id);
  }
  // Keep the full order summary on the session for existing ranch email integrations.
  const characters = Array.from(order.message);
  for (let offset = 0; offset < characters.length; offset += 240) {
    const field = `order_notes_${offset / 240}`;
    const value = characters.slice(offset, offset + 240).join("");
    params.set(`metadata[${field}]`, value);
  }

  if (order.orderDetails) {
    const { timing, instructions, preparation, cuts } = order.orderDetails;
    const orderTiming = `Preferred timing: ${timing.replace(/\s+/g, " ")}`;
    const preparationSummary = share && preparation ? preparation : "";
    const itemSummary = [preparationSummary, orderTiming].filter(Boolean).join(" · ");
    const cutLines = share ? cuts.map(({ label, value }) => `${label}: ${value.replace(/\s+/g, " ")}`) : [];
    const detailLines = [
      preparationSummary,
      orderTiming,
      ...cutLines,
      ...(instructions ? ["", "Special instructions", instructions] : []),
    ];
    if (!preparationSummary) detailLines.shift();

    params.set("line_items[0][price_data][product_data][description]", checkoutPreview(itemSummary, 115));
    params.set("payment_intent_data[description]", checkoutPreview(detailLines.join("\n"), 480));
    if (cutLines.length || instructions) {
      params.set("custom_text[submit][message]", checkoutPreview(["Order details", ...detailLines].join("\n"), 1150));
    }
  }

  try {
    const response = await stripeCheckout("", config.key, params, order.requestId);
    const result = await response.json().catch(() => null);
    if (response.ok && result?.livemode === config.livemode && typeof result.url === "string") {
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
