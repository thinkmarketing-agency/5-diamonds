import { InspectionBadge } from "@/components/ranch/beef-quality";
import type { Metadata } from "next";
import { Intro, Standard, Callout, Diamonds } from "@/components/ranch/shared";
export const metadata: Metadata = {
  title: "The 5 Diamonds Standard",
  description:
    "Five principles behind 5 Diamonds Ranches: pasture, connection, animal care, choice and clear packaged-weight pricing.",
  alternates: { canonical: "/standard" },
};
export default function StandardPage() {
  return (
    <main id="main" className="standardPage">
      <Intro
        eyebrow="Five diamonds. One commitment."
        title="The 5 Diamonds Standard."
      >
        <p>
          A closer connection to the land, the cattle and the beef you bring
          home.
        </p>
      </Intro>
      <div className="standardBanner wrap">
        <InspectionBadge />
        <Diamonds />
        <p>ROOM TO ROAM. A REASON TO TRUST.</p>
      </div>
      <section className="wrap section standardPrinciples">
        <Standard full />
      </section>
      <section className="wrap section carePolicy"><p className="eyebrow">Care without compromise</p><h2>Healthy cattle. Responsible care.</h2><p>The cattle in our beef program are free range and raised without antibiotics. When a sick animal needs antibiotic treatment, it receives the care it needs and is removed from the ranch. That animal does not return to our antibiotic-free beef program.</p><p>USDA inspection and organic certification describe different standards. Inspection concerns the beef processing system; organic certification covers production and handling requirements.</p></section>
      <Callout />
    </main>
  );
}
