import Link from "next/link";
import { paidBeefOrder, stripeCheckout, stripeConfig } from "@/lib/ranch/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order Confirmation", robots: { index: false, follow: false } };

async function confirmOrder(id: unknown) {
  if (typeof id !== "string" || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return;
  const config = stripeConfig(id.startsWith("cs_live_"));
  if (!config) return;
  try {
    const response = await stripeCheckout(`/${id}`, config.key);
    if (!response.ok) return;
    const session = await response.json();
    const order = paidBeefOrder(session, config.livemode);
    if (order) return { ...order, livemode: config.livemode };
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
      <h1>{order ? `${order.livemode ? "" : "Test "}${paymentLabel === "deposit" ? "Deposit" : "Payment"} received` : "Order confirmation unavailable"}</h1>
      <p>{order
        ? `Stripe confirmed your ${order.livemode ? "" : "test "}$${order.amount} ${paymentLabel} for ${order.label}.${order.livemode ? "" : " No money was charged."}`
        : "If you just paid, refresh this page to check your payment again."}</p>
      <Link className="button" href="/">Back to the ranch</Link>
    </section>
  </main>;
}
