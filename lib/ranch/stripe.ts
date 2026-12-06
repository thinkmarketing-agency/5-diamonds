import { packages } from "@/lib/ranch/content";

export function stripeTestKey() {
  const key = process.env.STRIPE_TEST_SECRET_KEY?.trim();
  return key && /^(sk|rk)_test_[A-Za-z0-9]+$/.test(key) ? key : undefined;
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
  collected_information?: { shipping_details?: ShippingDetails | null } | null;
  shipping_details?: ShippingDetails | null;
  metadata?: Record<string, string>;
};

export function paidDeposit(session: CheckoutSession) {
  if (session.livemode !== false || session.mode !== "payment" ||
      session.status !== "complete" || session.payment_status !== "paid" ||
      session.currency !== "usd" || session.metadata?.order_type !== "beef_share_deposit") return;
  const share = packages.find(share => share.id === session.metadata?.beef_share);
  // The session's line item is fixed at creation. Catalog prices can change before payment.
  if (share && Number.isSafeInteger(session.amount_total) && session.amount_total > 0 &&
      String(session.amount_total) === session.metadata.deposit_cents) return share;
}
