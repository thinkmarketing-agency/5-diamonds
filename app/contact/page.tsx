import Link from "next/link";
import type { Metadata } from "next";
import { Intro } from "@/components/ranch/shared";
import { ContactForm } from "@/components/ranch/contact-form";
import { contactReady } from "@/lib/ranch/contact";
import { brand } from "@/lib/ranch/content";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach out to 5 Diamonds Ranches with questions about the ranch, beef or hay.",
  alternates: { canonical: "/contact" },
};
export default function ContactPage() {
  return (
    <main id="main">
      <Intro
        eyebrow="Let’s talk"
        title="Have a question? Reach out."
      >
        <p>
          Ask about the ranch, our beef or hay. We’re happy to help. Ready to plan a beef request? <Link className="textLink" href="/order">Build Your Beef Order</Link>.
        </p>
      </Intro>
      <section className="wrap section contactGrid">
        <div>
          <ContactForm enabled={contactReady()} />
        </div>
        <aside className="contactAside">
          <p className="eyebrow">5 Diamonds Ranches</p>
          <h2>
            Oregon raised.
            <br />
            Family rooted.
          </h2>
          <dl>
            <dt>Email</dt>
            <dd>
              {brand.email ? (
                <a href={`mailto:${brand.email}`}>{brand.email}</a>
              ) : (
                "Contact details coming soon"
              )}
            </dd>
            {brand.phone && <><dt>Phone</dt><dd><a href={`tel:${brand.phone}`}>{brand.phone}</a></dd></>}
            <dt>Ranch locations</dt>
            <dd>
              Crane &amp; Central Point, Oregon.
              <br />
              Family owned by the Robey family.
            </dd>
            <dt>Pickup & service areas</dt>
            <dd>Pickup and any delivery options are confirmed directly with your request.</dd>
          </dl>
          <p className="eyebrow">{brand.tagline}</p>
        </aside>
      </section>
    </main>
  );
}
