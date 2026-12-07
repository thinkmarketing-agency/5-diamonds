import { GroundBeefSelector } from "@/components/ranch/ground-beef-selector";
import { InspectionBadge } from "@/components/ranch/beef-quality";
import type { Metadata } from "next";
import { Intro, FAQ } from "@/components/ranch/shared";
import { BeefExplorer } from "@/components/ranch/beef-explorer";
export const metadata: Metadata = {
  title: "Beef & Pricing",
  description:
    "Compare prices for Oregon ground beef, hamburger patties, and quarter, half, and whole beef shares. See estimated packaged weights and share deposits.",
  alternates: { canonical: "/beef-pricing" },
};
export default function BeefPricing() {
  return (
    <main id="main">
      <Intro
        eyebrow="Oregon beef · Ground, patties & beef shares"
        title="Pay for the beef you take home."
      >
        <p>
          Our pricing is based on finished, packaged beef — the cuts
          that fill your freezer. Explore ground beef, hamburger patties, or a quarter, half or whole share.
        </p>
      </Intro>
      <div className="wrap pricingInspection"><InspectionBadge /><p>USDA-inspected beef.<br />Raised with care. Prepared for your table.</p></div>
      <GroundBeefSelector />
      <div className="wrap sectionHeading"><div><p className="eyebrow">Plan ahead. Stock your freezer.</p><h2>Quarter, half &amp; whole beef.</h2></div><p>Processed to order, with timing confirmed by our team.</p></div>
      <BeefExplorer />
      <section className="section wrap weightComparison" aria-labelledby="weight-comparison-heading">
        <h2 id="weight-comparison-heading">Packaged weight vs. hanging weight</h2>
        <div className="comparisonGrid">
          <article>
            <span className="eyebrow">How 5 Diamonds prices beef</span>
            <h3>Packaged weight</h3>
            <p>
              We price your beef by the pound using the finished cuts you take
              home. We confirm your final packaged weight and any processing
              charges or other fees before the remaining balance is due.
            </p>
          </article>
          <article>
            <span className="eyebrow">How some other sellers price beef</span>
            <h3>Hanging weight</h3>
            <p>
              The seller charges by the weight of the carcass before cutting,
              trimming, and packaging. The finished cuts you take home weigh
              less, and processing may be billed separately.
            </p>
          </article>
        </div>
      </section>
      <FAQ firstQuestion={{
        question: "How do I compare hanging-weight and packaged-weight prices?",
        answer: "Divide each quote’s total, including processing and fees, by the estimated pounds of beef you’ll take home. That gives you a price per take-home pound for each quote.",
      }} />
    </main>
  );
}
