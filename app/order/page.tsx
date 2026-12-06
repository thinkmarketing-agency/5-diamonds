import { InspectionBadge } from "@/components/ranch/beef-quality";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BeefOrder } from "@/components/ranch/beef-order";
import { contactReady } from "@/lib/ranch/contact";
import { stripeTestKey } from "@/lib/ranch/stripe";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Build Your Beef Order", description: "Choose your beef and submit an order request to the team at 5 Diamonds Ranches.", alternates: { canonical: "/order" } };
export default function OrderPage() {
  const testCheckout = Boolean(stripeTestKey());
  return (
    <main id="main">
      <section className="orderHero">
        <div className="wrap">
          <p className="eyebrow">From our ranch to your freezer</p>
          <InspectionBadge className="orderInspectionBadge" />
          <h1>Build Your<br />Beef Order.</h1>
          <p>A few simple steps. Personalized service from our ranch team.<br />Choose your beef, tell us what matters, and we’ll work out the details together.</p>
        </div>
      </section>
      {testCheckout && (
        <div className="wrap">
          <p className="notice"><strong>Test payments only.</strong> Use a Stripe test card. Test deposits won’t charge your card, send an order request, or reserve beef.</p>
        </div>
      )}
      <Suspense fallback={<p className="wrap">Loading your beef request…</p>}>
        <BeefOrder enabled={contactReady()} testCheckout={testCheckout} />
      </Suspense>
    </main>
  );
}
