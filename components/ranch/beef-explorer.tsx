"use client";
import { useState, useId, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { packages, type PackageId } from "@/lib/ranch/content";
import { cowLabels, cowAssortment } from "@/lib/ranch/cow-shares";

import { CowShare } from "./cow-share";

function Explorer() {
  const params = useSearchParams();
  const initial =
    packages.find((p) => p.id === params.get("package"))?.id ?? "quarter";
  const [selected, setSelected] = useState<PackageId>(initial);
  const pkg = packages.find((p) => p.id === selected)!;
  const panelId = useId();
  function selectPackage(id: PackageId) {
    setSelected(id);
    const url = new URL(window.location.href);
    url.searchParams.set("package", id);
    window.history.replaceState(null, "", url);
  }
  return (
    <>
      <section className="wrap beefSelector" aria-label="Explore beef packages">
        <div
          className="packageTabs"
          role="group"
          aria-label="Choose your beef share"
        >
          {packages.map((p) => (
            <button
              type="button"
              key={p.id}
              aria-pressed={selected === p.id}
              aria-controls={panelId}
              onClick={() => selectPackage(p.id)}
            >
              {cowLabels[p.id]}
            </button>
          ))}
        </div>
        <div className="selectorBody stackedSelector" id={panelId}>
          <div className="shareVisual">
            <CowShare share={pkg.share} />
          </div>
          <div className="packageDetails" aria-live="polite" aria-atomic="true">
            <p className="eyebrow">{cowLabels[pkg.id]} · Packaged beef</p>
            <h2>{pkg.description}</h2>
            <p className="packageFit">{pkg.household}</p>
            <dl className="stats">
              <div>
                <dt>Take-home packaged weight</dt>
                <dd>{pkg.pounds ? `Approx. ${pkg.pounds} lb` : "Coming soon"}</dd>
              </div>
              <div>
                <dt>Price per packaged pound</dt>
                <dd>
                  {`$${pkg.pricePerPound.toFixed(2)}`}
                </dd>
              </div>
              <div>
                <dt>Estimated beef cost</dt>
                <dd>
                  {pkg.pounds
                    ? `$${(pkg.pounds * pkg.pricePerPound).toFixed(2)}`
                    : "Coming soon"}
                </dd>
              </div>
              <div>
                <dt>Deposit</dt>
                <dd>${pkg.deposit}</dd>
              </div>
            </dl>
            <p className="smallCopy">
              Estimates use approximate packaged weights. Final weight, cut mix,
              and processing charges vary. Pay your deposit at checkout. The ranch will confirm availability, final packaged weight, any additional charges, and the remaining balance.
            </p>
            <section id="assortment" className="shareAssortment" aria-labelledby="assortment-title">
        <div className="sectionHeading">
          <div>
            <p className="eyebrow">Your estimated assortment</p>
            <h2 id="assortment-title">Inside your {cowLabels[pkg.id].toLowerCase()}.</h2>
          </div>
          <p>{pkg.share === 100 ? "The ranch’s full-cow estimates." : `Estimated at ${pkg.share}% of the ranch’s full-cow cut list.`} Actual weights and portions vary.</p>
        </div>
        <div className="assortmentGrid">
          {cowAssortment(selected).map((group) => (
            <article key={group.name}>
              <p className="eyebrow">{group.weight}</p>
              <h3>{group.name}</h3>
              <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
          <article>
            <p className="eyebrow">Allocation varies</p>
            <h3>Extras</h3>
            <ul>{["Soup bones", "Tallow", "Heart", "Liver", "Tongue", "Kidneys"].map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        </div>
        <p className="smallCopy">Planning estimates, not guaranteed counts. Fractional cuts represent portion equivalents; the butcher will confirm the actual allocation, including specialty cuts and extras. Category ranges are approximate and may not add up to your estimated packaged weight.</p>
            </section>
            <div className="actions">
              <Link className="button" href={`/order?interest=${pkg.id}`}>
                Build my {cowLabels[pkg.id].toLowerCase()} order
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
export function BeefExplorer() {
  return (
    <Suspense fallback={<p className="wrap">Loading your beef guide…</p>}>
      <Explorer />
    </Suspense>
  );
}
