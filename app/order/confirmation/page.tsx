import Link from "next/link";
import { paidDeposit, stripeCheckout, stripeTestKey } from "@/lib/ranch/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Deposit Confirmation", robots: { index: false, follow: false } };

async function confirmDeposit(id: unknown) {
  const key = stripeTestKey();
  if (!key || typeof id !== "string" || !/^cs_test_[A-Za-z0-9]+$/.test(id)) return;
  try {
    const response = await stripeCheckout(`/${id}`, key);
    if (!response.ok) return;
    const session = await response.json();
    const share = paidDeposit(session);
    if (share) return { share, amount: session.amount_total / 100 };
  } catch {
    return;
  }
}

export default async function DepositConfirmation({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const deposit = await confirmDeposit((await searchParams).session_id);
  return <main id="main" className="wrap section">
    <section className="orderPanel">
      <h1>{deposit ? "Test deposit received" : "Deposit confirmation unavailable"}</h1>
      <p>{deposit
        ? `Stripe confirmed your test $${deposit.amount} deposit for ${deposit.share.label}. No money was charged.`
        : "If you just paid, refresh this page to check your payment again."}</p>
      <Link className="button" href="/">Back to the ranch</Link>
    </section>
  </main>;
}
