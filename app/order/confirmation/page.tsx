import Link from "next/link";
import { paidBeefOrder, stripeCheckout, stripeTestKey } from "@/lib/ranch/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order Confirmation", robots: { index: false, follow: false } };

async function confirmOrder(id: unknown) {
  const key = stripeTestKey();
  if (!key || typeof id !== "string" || !/^cs_test_[A-Za-z0-9]+$/.test(id)) return;
  try {
    const response = await stripeCheckout(`/${id}`, key);
    if (!response.ok) return;
    const session = await response.json();
    return paidBeefOrder(session);
  } catch {
    return;
  }
}

export default async function OrderConfirmation({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const order = await confirmOrder((await searchParams).session_id);
  const paymentLabel = order?.kind === "deposit" ? "deposit" : "payment";
  return <main id="main" className="wrap section">
    <section className="orderPanel">
      <h1>{order ? `Test ${paymentLabel} received` : "Order confirmation unavailable"}</h1>
      <p>{order
        ? `Stripe confirmed your test $${order.amount} ${paymentLabel} for ${order.label}. No money was charged.`
        : "If you just paid, refresh this page to check your payment again."}</p>
      <Link className="button" href="/">Back to the ranch</Link>
    </section>
  </main>;
}
