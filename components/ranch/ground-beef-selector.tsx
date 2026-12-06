"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { pattyOutline } from "@/lib/ranch/patty-outline";
import { groundBeefOrderLimits, groundProducts, type GroundProduct } from "@/lib/ranch/ground-beef";
export function GroundBeefSelector() {
  const [product, setProduct] = useState<GroundProduct>("ground");
  const [lean, setLean] = useState(80);
  const panel = useId();
  const outlineFilter = useId();
  const silhouette = useId();
  const current = groundProducts[product];
  const blend = current.blends.find(b => b.lean === lean) || current.blends[0];
  function chooseProduct(id: GroundProduct) {
    setProduct(id);
    if (!groundProducts[id].blends.some(b => b.lean === lean)) setLean(80);
  }
  const angle = blend.lean / 100 * 2 * Math.PI;
  const endX = 367 + 500 * Math.sin(angle);
  const endY = 285 - 500 * Math.cos(angle);
  const wedge = `M 367 285 L 367 -215 A 500 500 0 1 1 ${endX} ${endY} Z`;
  return <section className="section wrap groundSection" aria-labelledby="ground-heading">
    <div className="sectionHeading"><div><p className="eyebrow">Ranch beef for everyday meals</p><h2 id="ground-heading">Ground beef &amp; patties.</h2></div><p>Generally in stock. Ask our team about current availability and fulfillment.</p></div>
    <div className="packageTabs groundProductTabs" role="group" aria-label="Choose ground beef or patties">{(Object.keys(groundProducts) as GroundProduct[]).map(id => <button key={id} type="button" aria-pressed={product === id} aria-controls={panel} onClick={() => chooseProduct(id)}>{groundProducts[id].label}</button>)}</div>
    <div className="groundBody" id={panel}>
      <div className="pattyVisual"><svg viewBox="0 0 300 300" role="img" aria-label={`${blend.lean}% lean, ${100 - blend.lean}% fat patty illustration`}><defs><filter id={outlineFilter} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .918 0 0 0 0 .863 0 0 0 0 .765 -.3333 -.3333 -.3333 0 1" /></filter><clipPath id={silhouette}><path d={pattyOutline} /></clipPath></defs><svg x="26" y="33" width="248" height="234" viewBox="120 50 500 470"><g clipPath={`url(#${silhouette})`}><path d={pattyOutline} className="pattyBase" /><path d={wedge} className="pattyLean" /></g><image href="/burger-patty-outline-v2.png" width="735" height="568" filter={`url(#${outlineFilter})`} /></svg></svg></div>
      <div className="groundDetails"><p className="eyebrow">{current.label}</p><h3>Choose your blend.</h3><div className="blendChoices" role="group" aria-label="Lean to fat ratio">{current.blends.map(b => <button type="button" key={b.lean} aria-pressed={blend.lean === b.lean} onClick={() => setLean(b.lean)}><strong>{b.lean}/{100 - b.lean}</strong><span>${b.price}/lb</span></button>)}</div><div className="groundPrice" aria-live="polite" aria-atomic="true"><span>{blend.lean}% lean / {100 - blend.lean}% fat</span><strong>${blend.price}<small> / lb</small></strong></div><p className="smallCopy">{product === "ground" ? `Order ${groundBeefOrderLimits.min}–${groundBeefOrderLimits.max} lb at checkout.` : "Price per pound. Package sizes, final quantity and availability are confirmed with your request."}</p><Link className="button" href={`/order?interest=${product}&lean=${blend.lean}`}>{product === "ground" ? "Order ground beef" : "Request hamburger patties"}</Link></div>
    </div>
  </section>;
}
