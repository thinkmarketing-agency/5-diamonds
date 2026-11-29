import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Intro, Callout, Diamonds } from "@/components/ranch/shared";
import { brand } from "@/lib/ranch/content";
export const metadata: Metadata = {
  title: "Our Ranch",
  description: "Meet the Robey family behind 5 Diamonds Ranches: 5,500 acres in Crane and Central Point, Oregon, open-pasture cattle and a commitment to responsible care.",
  alternates: { canonical: "/our-ranch" },
};
export default function RanchPage() {
  return <main id="main" className="ranchStoryPage">
    <Intro eyebrow="The Robey family · Oregon" title="Five diamonds. One family’s promise.">
      <p>Family gives this ranch its name. The way we care for our cattle gives that name its meaning.</p>
    </Intro>
    <section className="wrap familyStory" aria-labelledby="family-heading">
      <div><p className="eyebrow">The loves behind the name</p><h2 id="family-heading">A wife. Four daughters.<br />Five diamonds.</h2><Diamonds /></div>
      <div><p>For Brian Robey, the five diamonds represent the five loves of his life: his wife and four daughters. Their place in his life is reflected in the name on the ranch.</p><p>5 Diamonds Ranches is family owned, with a belief that caring for the land, raising cattle responsibly and treating customers fairly belong together. Beef. Hay. Family. Those words describe what we do and what matters to us.</p></div>
    </section>
    <div className="wrap ranchLandscape"><Image unoptimized width={1774} height={887} className="widePhoto" src={brand.image} alt="Cattle grazing in open Oregon pasture with mountains beyond" /></div>
    <section className="wrap section ranchLand" aria-labelledby="land-heading">
      <div><p className="eyebrow">Crane &amp; Central Point, Oregon</p><h2 id="land-heading">5,500 acres.<br />Room to be cattle.</h2></div>
      <div><p>Our ranches in Crane and Central Point give our cattle open pasture to graze and room to roam freely. Good pasture and quality hay are part of their everyday care.</p><p>We raise cattle on the land, without feedlot-style confinement. Open space, attentive husbandry and respect for the animals guide the work at both ranches.</p></div>
    </section>
    <section className="ranchCommitments"><div className="wrap section"><p className="eyebrow">How we raise your beef</p><h2>Care you can ask about.<br />Standards we stand behind.</h2><div className="ranchCommitmentGrid">
      <article><span className="eyebrow">01 · Open pasture</span><h3>Free to roam. Free to graze.</h3><p>Our cattle live on open pasture, rather than in confined feedlot systems. We believe ethical cattle raising starts with giving animals space and meeting their needs every day.</p></article>
      <article><span className="eyebrow">02 · No antibiotics, ever</span><h3>In the beef we sell.</h3><p>Cattle supplying our beef are raised without antibiotics. If an animal becomes sick and needs antibiotics, it receives treatment and is removed from the ranch and our beef program. Necessary care is never withheld to protect a claim.</p></article>
      <article><span className="eyebrow">03 · Every animal DNA tested</span><h3>Science belongs on the ranch.</h3><p>Every animal is DNA tested. Alongside daily observation and hands-on care, testing is part of the Robey family’s approach to knowing the cattle they raise.</p></article>
    </div></div></section>
    <section className="wrap section ranchFair"><div><p className="eyebrow">Fair by the pound</p><h2>Good cattle raising.<br />Straightforward selling.</h2></div><div><p>We put care into raising our cattle, and we believe buying the beef should feel just as considered. Our fair-by-the-pound approach is based on finished, packaged beef: the weight you take home.</p><p>Choose everyday ground beef and patties, or plan ahead for a quarter, half or whole beef. Our team will walk through pricing, processing charges, available butcher preferences and fulfillment before your order is agreed.</p><Link href="/beef-pricing" className="textLink">Explore our beef &amp; pricing</Link></div></section>
    <Callout />
  </main>;
}
