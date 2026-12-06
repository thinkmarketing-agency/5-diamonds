import Link from "next/link";
import { packages } from "@/lib/ranch/content";
import { stripeCheckout, stripeTestKey } from "@/lib/ranch/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test Payment", robots: { index: false, follow: false } };

async function paidShare(id: unknown) {
  const key = stripeTestKey();
  if (!key || typeof id !== "string" || !/^cs_test_[A-Za-z0-9]+$/.test(id)) return;
  try {
    const response = await stripeCheckout(`/${id}`, key);
    if (!response.ok) return;
    const session = await response.json();
    if (session.livemode !== false || session.mode !== "payment" || session.status !== "complete" ||
        session.payment_status !== "paid" || session.currency !== "usd") return;
    return packages.find(share =>
      share.id === session.metadata?.beef_share && session.amount_total === share.deposit * 100,
    );
  } catch {
    return;
  }
}

export default async function TestPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const share = await paidShare((await searchParams).session_id);
  return <main id="main" className="wrap section">
    <section className="orderPanel">
      <h1>{share ? "Test payment complete" : "Test payment could not be confirmed"}</h1>
      <p>{share
        ? `Stripe confirmed the $${share.deposit} test deposit for ${share.label}. No money was charged and no beef was reserved.`
        : "If you just finished checkout, refresh this page to check the payment again."}</p>
      <Link className="button" href={share ? `/order?interest=${share.id}` : "/order"}>Back to your beef order</Link>
    </section>
  </main>;
}
