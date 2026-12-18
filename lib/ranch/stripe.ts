import { packages } from "@/lib/ranch/content";
import { validGroundProductWeight } from "@/lib/ranch/ground-beef";

export function stripeConfig(livemode = Boolean(process.env.STRIPE_LIVE_SECRET_KEY?.trim())) {
  const mode = livemode ? "live" : "test";
  const key = (livemode ? process.env.STRIPE_LIVE_SECRET_KEY : process.env.STRIPE_TEST_SECRET_KEY)?.trim();
  if (!key || !/^(sk|rk)_(live|test)_[A-Za-z0-9]+$/.test(key) || key.split("_")[1] !== mode) return;
  const webhookSecret = (livemode ? process.env.STRIPE_LIVE_WEBHOOK_SECRET : process.env.STRIPE_TEST_WEBHOOK_SECRET)?.trim();
  return { key, livemode, webhookSecret };
}

export function stripeCheckout(path: string, key: string, body?: URLSearchParams, requestId?: string) {
  const headers = new Headers({
    Authorization: `Bearer ${key}`,
    "Stripe-Version": "2026-11-18.endive",
  });
  if (requestId) headers.set("Idempotency-Key", `beef-deposit/${requestId}`);
  return fetch(`https://api.stripe.com/v1/checkout/sessions${path}`, {
    method: body ? "POST" : "GET",
    headers,
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
}

type ShippingDetails = {
  name?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  } | null;
};

export type CheckoutSession = {
  id: string;
  livemode: boolean;
  mode: string;
  status: string;
  payment_status: string;
  currency: string;
  amount_total: number;
  customer_email?: string;
  customer_details?: {
    email?: string | null;
    individual_name?: string | null;
    name?: string | null;
  } | null;
  collected_information?: { shipping_details?: ShippingDetails | null } | null;
  shipping_details?: ShippingDetails | null;
  metadata?: Record<string, string>;
};

export function paidBeefOrder(session: CheckoutSession, livemode: boolean) {
  const details = session.metadata;
  if (session.livemode !== livemode || session.mode !== "payment" ||
      session.status !== "complete" || session.payment_status !== "paid" ||
      session.currency !== "usd" || !details ||
      !Number.isSafeInteger(session.amount_total) || session.amount_total <= 0) return;
  const amount = session.amount_total / 100;
  // Match the price recorded at session creation, even if catalog prices change.
  if (details.order_type === "beef_share_deposit" && String(session.amount_total) === details.deposit_cents) {
    const share = packages.find(share => share.id === details.beef_share);
    if (share) return { kind: "deposit" as const, label: share.label, amount };
  }
  if ((details.order_type === "ground_product_order" || details.order_type === "ground_beef_order") &&
      String(session.amount_total) === details.total_cents) {
    const pounds = Number(details.pounds);
    const label = details.ground_product_label ?? details.ground_beef_label;
    if (validGroundProductWeight(pounds) && label) {
      return { kind: "ground" as const, label: `${pounds} lb of ${label}`, amount };
    }
  }
}
