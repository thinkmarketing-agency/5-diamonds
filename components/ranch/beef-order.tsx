"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { groundProductOrder, minimumGroundProductPounds, groundProducts, validGroundProductWeight } from "@/lib/ranch/ground-beef";
import { brand, packages } from "@/lib/ranch/content";
const products = [
  { id: "ground", name: "Ground beef", description: "Everyday meals, ranch beef.", timing: "Generally in stock." },
  { id: "patties", name: "Hamburger patties", description: "Made for your next cookout.", timing: "Generally in stock." },
  { id: "quarter", name: "Quarter beef", description: "A first step toward a stocked freezer.", timing: "Processed to order. The ranch will confirm processing dates." },
  { id: "half", name: "Half beef", description: "Plan ahead for family meals.", timing: "Processed to order. The ranch will confirm processing dates." },
  { id: "whole", name: "Whole beef", description: "Make room for the full share.", timing: "Processed to order. The ranch will confirm processing dates." },
];
const yesNo = ["Yes", "No"];
const cutGroups = [
  {
    title: "Steaks, roasts and ground beef",
    fields: [
      { id: "bone", label: "Bone preference", options: ["Bone in", "Bone out"] },
      { id: "steaksPerPackage", label: "Steaks per package", options: ["2", "3"] },
      { id: "steakThickness", label: "Steak thickness", options: ["¾ in", "1 in", "1¼ in", "1½ in"] },
      { id: "roastSize", label: "Roast size", options: ["2–3 lb", "3–4 lb", "4–5 lb"] },
      { id: "groundPackaging", label: "Ground beef package size", options: ["1 lb", "5 lb"] },
    ],
  },
  {
    title: "Individual cuts and bones",
    fields: [
      { id: "topRound", label: "Top round", options: ["Roast", "Steak", "Cube", "Grind"] },
      { id: "bottomRound", label: "Bottom round", options: ["Whole", "Roast", "Cube", "Grind"] },
      { id: "brisket", label: "Brisket", options: yesNo },
      { id: "triTip", label: "Tri-tip", options: yesNo },
      { id: "flank", label: "Flank", options: yesNo },
      { id: "ossoBucco", label: "Osso buco (sliced shank)", options: yesNo },
      { id: "shortRibs", label: "Short ribs", options: yesNo },
      { id: "bones", label: "Bones", options: ["Marrow", "Knuckle", "Marrow and knuckle", "None"] },
    ],
  },
  {
    title: "Stew meat and hamburger patties",
    fields: [
      { id: "stewMeat", label: "Stew meat", options: yesNo },
      { id: "patties", label: "Hamburger patties", options: yesNo },
    ],
  },
];
const pattySizes = ["3 per lb (⅓ lb each)", "4 per lb (¼ lb each)", "2 per lb (½ lb each)"];

const steps = ["Choose your beef", "Make it yours", "Review order"];
const stepHeadings = ["How would you like your beef?", "Make it yours.", "Review your order."];
export function BeefOrder({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  const params = useSearchParams();
  const [product, setProduct] = useState(() => products.find(p => p.id === params.get("interest"))?.id || "");
  const [lean, setLean] = useState(() => Number(params.get("lean")) || 80);
  const cancelled = params.get("checkout") === "cancelled";
  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState(() => params.get("pounds") || String(minimumGroundProductPounds));
  const [quantityError, setQuantityError] = useState("");
  const [preferences, setPreferences] = useState("");
  const [standard, setStandard] = useState(false);
  const [cuts, setCuts] = useState<Partial<Record<string, string>>>({});
  const [stewWeight, setStewWeight] = useState("");
  const [pattyWeight, setPattyWeight] = useState("");
  const [pattySize, setPattySize] = useState("");
  const [cutError, setCutError] = useState("");
  const [flexible, setFlexible] = useState(true);
  const [timing, setTiming] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const stepStart = useRef<HTMLElement>(null);
  const lastView = useRef(step);
  const attempt = useRef<{ payload: string; id: string } | null>(null);
  const selected = products.find(p => p.id === product);
  const share = packages.find(pkg => pkg.id === product);
  const isShare = Boolean(share);
  const isGroundProduct = product === "ground" || product === "patties";
  const groundProduct = isGroundProduct ? groundProducts[product] : null;
  const blend = groundProduct?.blends.find(b => b.lean === lean) || groundProduct?.blends[0];
  const blendSummary = blend ? `${blend.lean}/${100 - blend.lean} — $${blend.price}/lb` : "";
  const groundOrder = isGroundProduct && blend
    ? groundProductOrder(product, blend.lean, Number(quantity))
    : undefined;
  const cutSelections = cutGroups.flatMap(group => group.fields.flatMap(({ id, label }) => {
    const value = cuts[id];
    return value ? [{ label, value }] : [];
  }));
  if (cuts.stewMeat === "Yes" && stewWeight) {
    cutSelections.push({ label: "Stew meat quantity", value: `${stewWeight} lb` });
  }
  if (cuts.patties === "Yes") {
    cutSelections.push({ label: "Patty quantity", value: `${pattyWeight} lb` }, { label: "Patty size", value: pattySize });
  }
  const cutSummary = standard
    ? "Standard cuts and packaging — guidance requested"
    : cutSelections.map(({ label, value }) => `${label}: ${value}`).join("\n") || "No cut preferences specified";
  const timingSummary = flexible ? "Flexible" : timing.trim() || "To be confirmed";
  useEffect(() => {
    if (lastView.current === step) return;
    lastView.current = step;
    heading.current?.focus({ preventScroll: true });
    stepStart.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);
  function advance() {
    if (step === 1 && !isShare && !validGroundProductWeight(Number(quantity))) {
      setQuantityError(`Enter at least ${minimumGroundProductPounds} whole pounds.`);
      return;
    }
    if (step === 1 && isGroundProduct && !groundOrder) {
      setQuantityError("Please contact the ranch to arrange an order of that size.");
      return;
    }
    if (step === 1 && isShare && !standard) {
      const weight = Number(pattyWeight);
      if (cuts.patties === "Yes" && (!Number.isFinite(weight) || weight < 50 || !pattySize)) {
        setCutError("Choose a patty size and enter at least 50 lb for hamburger patties.");
        return;
      }
      if (cuts.stewMeat === "Yes" && stewWeight && (!Number.isFinite(Number(stewWeight)) || Number(stewWeight) <= 0)) {
        setCutError("Enter a stew meat quantity greater than zero, or leave it blank.");
        return;
      }
    }
    setCutError("");
    setStep(step + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !checkoutEnabled || !selected || (!share && !groundOrder)) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    const message = [
      `Product: ${selected.name}`,
      share ? `Price: $${share.pricePerPound.toFixed(2)} per packaged pound` : `Blend: ${blendSummary}`,
      share ? cutSummary : `Quantity: ${Number(quantity)} lb`,
      `Preferences: ${preferences.trim() || "None provided"}`,
      `Preferred timing: ${timingSummary}`,
    ].join("\n");
    const payload = JSON.stringify({
      ...fields,
      interest: product,
      message,
      orderDetails: {
        timing: timingSummary,
        instructions: preferences.trim(),
        ...(share && {
          preparation: standard ? "Standard cuts and packaging" : cutSelections.length ? "Custom cuts" : "No preferences specified",
          cuts: standard ? [] : cutSelections,
        }),
      },
      ...(groundOrder && blend && { lean: blend.lean, pounds: groundOrder.pounds }),
    });
    if (attempt.current?.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
    setSending(true); setError("");
    try {
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(payload), requestId: attempt.current.id }), signal: AbortSignal.timeout(30000) });
      const body = await response.json();
      if (!response.ok || typeof body.url !== "string") {
        throw new Error(body.error || "We couldn’t open checkout. Please try again.");
      }
      window.location.assign(body.url);
    } catch (err) {
      setSending(false);
      setError(err instanceof Error && err.name !== "TimeoutError" ? err.message : "We couldn’t complete this step. Please try again.");
    }
  }
  return <section ref={stepStart} className="wrap section orderLayout orderStepStart">
    <div className="orderMain">
      <ol className="orderSteps" aria-label="Order progress">{steps.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
      <div className="orderPanel">
        <p className="eyebrow">Step {step + 1} of {steps.length}{selected ? ` · ${selected.name}` : ""}</p>
        <h2 ref={heading} tabIndex={-1}>{stepHeadings[step]}</h2>
        {step === 0 && <>{cancelled && <p role="status">Checkout was cancelled. You can start again below.</p>}<p>Choose what you’re interested in. Our team will confirm availability.</p><fieldset className="productChoices"><legend className="sr-only">Choose a beef product</legend>{products.map(p => {
          const shareOption = packages.find(pkg => pkg.id === p.id);
          return <label key={p.id} className={product === p.id ? "productChoice selected" : "productChoice"}><input type="radio" name="product" checked={product === p.id} onChange={() => setProduct(p.id)} /><span><strong>{p.name}</strong><span>{p.description}</span>{shareOption && <span>${shareOption.pricePerPound.toFixed(2)} per packaged pound · ${shareOption.deposit} deposit</span>}<small>{p.timing}</small></span></label>;
        })}</fieldset></>}
        {step === 1 && <div className="inquiryForm"><p>{isShare ? "Select Options from the Butcher." : "Choose your blend and how many pounds you’d like."}</p>{isShare && <>
<label className="cutCheck"><input type="checkbox" checked={standard} onChange={e => setStandard(e.target.checked)} /><span><strong>Not sure? Start with standard</strong><small>Start with standard cuts and packaging. Our team will help you understand the standard preparation options.</small></span></label>
{!standard && <div className="cutDetails">
  {cutGroups.map(group => (
    <fieldset className="cutGroup" key={group.title}>
      <legend>{group.title}</legend>
      <div className="cutFields">
        {group.fields.map(({ id, label, options }) => (
          <div className="cutField" key={id}>
            <label>{label}
              <select value={cuts[id] || ""} onChange={event => setCuts({ ...cuts, [id]: event.target.value })}>
                <option value="">No preference</option>
                {options.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
            {id === "stewMeat" && cuts.stewMeat === "Yes" && (
              <label>Stew meat quantity in pounds (optional)
                <input type="number" min="0" step="any" value={stewWeight} onChange={event => setStewWeight(event.target.value)} />
              </label>
            )}
            {id === "patties" && cuts.patties === "Yes" && (
              <div className="inquiryForm">
                <p className="smallCopy" id="patty-minimum">Minimum 50 lb. The butcher lists a processing charge of $1.25 per pound for patties.</p>
                <label>Patty quantity in pounds
                  <input type="number" min="50" step="any" value={pattyWeight} onChange={event => setPattyWeight(event.target.value)} aria-describedby="patty-minimum" required />
                </label>
                <label>Patty size
                  <select value={pattySize} onChange={event => setPattySize(event.target.value)} required>
                    <option value="">Choose a size</option>
                    {pattySizes.map(size => <option key={size}>{size}</option>)}
                  </select>
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </fieldset>
  ))}
</div>}
{!standard && cutError && <p role="alert">{cutError}</p>}
</>}{groundProduct && <label>Lean / fat blend<select value={blend?.lean} onChange={e => setLean(Number(e.target.value))}>{groundProduct.blends.map(b => <option value={b.lean} key={b.lean}>{b.lean}/{100 - b.lean} — ${b.price}/lb</option>)}</select></label>}{!isShare && <>
  <label>Pounds of {groundProduct?.label.toLowerCase()}
    <input type="number" inputMode="numeric" min={minimumGroundProductPounds}
      step={1} value={quantity} aria-describedby="ground-weight-limit"
      aria-invalid={Boolean(quantityError)} onChange={event => { setQuantity(event.target.value); setQuantityError(""); }} />
  </label>
  <p id="ground-weight-limit" className="smallCopy">{minimumGroundProductPounds} lb minimum, in whole pounds.</p>
  {quantityError && <p role="alert">{quantityError}</p>}
  <p aria-live="polite">{groundOrder && <>Order total <strong>${groundOrder.total}</strong></>}</p>
</>}<label>{isShare ? "Special instructions for the butcher (optional)" : "Packaging preferences or questions (optional)"}<textarea rows={5} value={preferences} maxLength={2000} onChange={e => setPreferences(e.target.value)} placeholder={isShare ? "How you cook, preferred portions, or anything you’d like to ask the butcher. Not sure? We’ll help." : "Tell us what would work for you, or ask our team for guidance."} /></label><fieldset className="cutGroup"><legend>When are you hoping to have your beef?</legend><div className="cutOptions"><label className="cutCheck"><input type="radio" name="timingChoice" checked={flexible} onChange={() => setFlexible(true)} /><span>I’m flexible</span></label><label className="cutCheck"><input type="radio" name="timingChoice" checked={!flexible} onChange={() => setFlexible(false)} /><span>I have a preferred timeframe</span></label></div>{!flexible && <label>Preferred date or timeframe<input value={timing} maxLength={200} onChange={e => setTiming(e.target.value)} placeholder="For example: early September" /></label>}<p className="smallCopy">The ranch will confirm availability and timing with you.</p></fieldset>{isShare && <p className="smallCopy">Our team will confirm preparation, packaging, and processing dates with the butcher.</p>}</div>}
        {step === 2 && <form className="inquiryForm" onSubmit={submit} aria-busy={sending}>{share ? <><dl className="orderSummary"><dt>Beef share</dt><dd>{share.label}</dd><dt>Price per packaged pound</dt><dd>${share.pricePerPound.toFixed(2)}</dd><dt>Butcher preferences</dt><dd className="orderReviewNotes">{cutSummary}</dd><dt>Special instructions</dt><dd className="orderReviewNotes">{preferences.trim() || "None provided"}</dd><dt>Preferred timing</dt><dd>{timingSummary}</dd><dt>Deposit due today</dt><dd>${share.deposit}</dd></dl><p>Your deposit goes toward the final balance. You’ll enter your contact, address, and payment details at Stripe Checkout.</p></> : groundOrder ? <>
          <dl className="orderSummary">
            <dt>Your beef</dt><dd>{groundOrder.label}</dd>
            <dt>Quantity</dt><dd>{groundOrder.pounds} lb</dd>
            <dt>Price per pound</dt><dd>${groundOrder.unitPrice}</dd>
            <dt>Notes</dt><dd className="orderReviewNotes">{preferences.trim() || "None provided"}</dd>
            <dt>Preferred timing</dt><dd>{timingSummary}</dd>
            <dt>Total due today</dt><dd>${groundOrder.total}</dd>
          </dl>
          <p>You’ll enter your contact, address, and payment details at Stripe Checkout.</p>
        </> : null}
          {!checkoutEnabled && <p role="status" className="notice">Checkout is temporarily unavailable. Please <a className="textLink" href={`mailto:${brand.email}`}>contact the ranch</a>.</p>}
          <div className="formTrap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {error && <p role="alert">{error} <a href={`mailto:${brand.email}`}>Email the ranch</a></p>}
          <button className="button" disabled={!checkoutEnabled || sending || (!share && !groundOrder)} type="submit">
            {sending ? "Opening checkout…" : share ? `Pay $${share.deposit} deposit` : `Pay $${groundOrder?.total}`}
          </button>
        </form>}
        <div className="orderActions">
          {step > 0 && <button className="button outline" type="button" disabled={sending} onClick={() => setStep(step - 1)}>Back</button>}
          {step < 2 && <button className="button" type="button" disabled={!selected} onClick={advance}>{step === 1 ? "Review my order" : "Make it yours"}</button>}
        </div>
      </div>
    </div>
    <aside className="orderAside"><p className="eyebrow">Beef • Hay • Family</p><h2>Good beef starts with a conversation.</h2><p>Choose your beef and tell us how you’d like it prepared. Our ranch team will follow up to confirm the details.</p><p>Have a question first?</p><Link className="textLink" href="/contact">Reach out to the ranch</Link></aside>
  </section>;
}
