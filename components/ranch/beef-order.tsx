"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { groundBeefOrder, groundBeefOrderLimits, groundProducts } from "@/lib/ranch/ground-beef";
import { brand, packages } from "@/lib/ranch/content";
const products = [
  { id: "ground", name: "Ground beef", description: "Everyday meals, ranch beef.", timing: "Generally in stock; availability confirmed on request." },
  { id: "patties", name: "Hamburger patties", description: "Made for your next cookout.", timing: "Generally in stock; availability confirmed on request." },
  { id: "quarter", name: "Quarter beef", description: "A first step toward a stocked freezer.", timing: "Processed to order. Processing dates confirmed on request." },
  { id: "half", name: "Half beef", description: "Plan ahead for family meals.", timing: "Processed to order. Processing dates confirmed on request." },
  { id: "whole", name: "Whole beef", description: "Make room for the full share.", timing: "Processed to order. Processing dates confirmed on request." },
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

const steps = ["Choose your beef", "Make it yours", "Review", "Send request"];
export function BeefOrder({ enabled, checkoutEnabled }: { enabled: boolean; checkoutEnabled: boolean }) {
  const params = useSearchParams();
  const [product, setProduct] = useState(() => products.find(p => p.id === params.get("interest"))?.id || "");
  const [lean, setLean] = useState(() => Number(params.get("lean")) || 80);
  const cancelled = params.get("checkout") === "cancelled";
  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState("");
  const [groundPounds, setGroundPounds] = useState(() => params.get("pounds") || String(groundBeefOrderLimits.min));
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
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const [acknowledged, setAcknowledged] = useState(false);
  const [method, setMethod] = useState("email");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const stepStart = useRef<HTMLElement>(null);
  const lastView = useRef({ step, sent: false });
  const attempt = useRef<{ payload: string; id: string } | null>(null);
  const selected = products.find(p => p.id === product);
  const share = packages.find(pkg => pkg.id === product);
  const isShare = Boolean(share);
  const isGround = product === "ground";
  const usesCheckout = isShare || isGround;
  const canSubmit = usesCheckout ? checkoutEnabled : enabled;
  const visibleSteps = usesCheckout ? ["Choose your beef", "Make it yours", "Review order"] : steps;
  const visibleStep = usesCheckout && step === 3 ? 2 : step;
  const groundProduct = product === "ground" || product === "patties" ? groundProducts[product] : null;
  const blend = groundProduct?.blends.find(b => b.lean === lean) || groundProduct?.blends[0];
  const blendSummary = blend ? `${blend.lean}/${100 - blend.lean} — $${blend.price}/lb` : "";
  const groundOrder = isGround && blend ? groundBeefOrder(blend.lean, Number(groundPounds)) : undefined;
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
  const sent = status === "success";
  useEffect(() => {
    if (lastView.current.step === step && lastView.current.sent === sent) return;
    lastView.current = { step, sent };
    heading.current?.focus({ preventScroll: true });
    stepStart.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step, sent]);
  function advance() {
    if (step === 1 && isGround && !groundOrder) {
      const { min, max } = groundBeefOrderLimits;
      setQuantityError(`Enter a whole number of pounds from ${min} to ${max}.`);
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
    setStep(step === 1 && usesCheckout ? 3 : step + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !canSubmit || !selected || (isGround && !groundOrder)) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    const details = [
      `Product: ${selected.name}`,
      share ? `Price: $${share.pricePerPound} per packaged pound` : `Blend: ${blendSummary}`,
      share ? cutSummary : `Quantity: ${groundOrder ? groundOrder.pounds + " lb" : quantity.trim() || "To be confirmed"}`,
      `Preferences: ${preferences.trim() || "None provided"}`,
      `Preferred timing: ${timingSummary}`,
    ].join("\n");
    const message = usesCheckout ? details : `BEEF ORDER REQUEST\n${details}\n\nCustomer understands: availability, final pricing and weight basis, processing options and fulfillment must be confirmed by the ranch team. No payment or reservation.`;
    const payload = JSON.stringify({
      ...fields,
      interest: product,
      message,
      ...(usesCheckout && {
        orderDetails: {
          timing: timingSummary,
          instructions: preferences.trim(),
          ...(share && {
            preparation: standard ? "Standard cuts and packaging" : cutSelections.length ? "Custom cuts" : "No preferences specified",
            cuts: standard ? [] : cutSelections,
          }),
        },
      }),
      ...(groundOrder && blend && { lean: blend.lean, pounds: groundOrder.pounds }),
    });
    if (attempt.current?.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
    setStatus("sending"); setError("");
    try {
      const response = await fetch(usesCheckout ? "/api/checkout" : "/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(payload), requestId: attempt.current.id }), signal: AbortSignal.timeout(30000) });
      const body = await response.json();
      if (usesCheckout && response.ok && typeof body.url === "string") {
        window.location.assign(body.url);
        return;
      }
      if (!response.ok || body.ok !== true) throw new Error(body.error || "We could not send your request. Please try again.");
      setStatus("success");
    } catch (err) {
      setStatus("idle"); setError(err instanceof Error && err.name !== "TimeoutError" ? err.message : "We couldn’t complete this step. Please try again.");
    }
  }
  if (sent) return <section ref={stepStart} className="wrap section orderPanel orderStepStart"><h2 ref={heading} tabIndex={-1}>Your request has been sent.</h2><p>A member of our ranch team will follow up using your preferred contact method to discuss availability, pricing and next steps. Your beef is not reserved yet.</p><Link className="button" href="/">Back to the ranch</Link></section>;
  return <section ref={stepStart} className="wrap section orderLayout orderStepStart">
    <div className="orderMain">
      <ol className="orderSteps" aria-label="Order progress">{visibleSteps.map((label, index) => <li key={label} aria-current={visibleStep === index ? "step" : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
      <div className="orderPanel">
        <p className="eyebrow">Step {visibleStep + 1} of {visibleSteps.length}{selected ? ` · ${selected.name}` : ""}</p>
        <h2 ref={heading} tabIndex={-1}>{usesCheckout && step === 3 ? "Review your order." : ["How would you like your beef?", "Make it yours.", "A clear picture before you commit.", "Let’s get the conversation started."][step]}</h2>
        {step === 0 && <>{cancelled && <p role="status">Checkout was cancelled. You can start again below.</p>}<p>Choose what you’re interested in. Our team will confirm availability.</p><fieldset className="productChoices"><legend className="sr-only">Choose a beef product</legend>{products.map(p => {
          const shareOption = packages.find(pkg => pkg.id === p.id);
          return <label key={p.id} className={product === p.id ? "productChoice selected" : "productChoice"}><input type="radio" name="product" checked={product === p.id} onChange={() => setProduct(p.id)} /><span><strong>{p.name}</strong><span>{p.description}</span>{shareOption && <span>${shareOption.pricePerPound} per packaged pound · ${shareOption.deposit} deposit</span>}<small>{p.timing}</small></span></label>;
        })}</fieldset></>}
        {step === 1 && <div className="inquiryForm"><p>{isShare ? "Select Options from the Butcher." : isGround ? "Choose your blend and how many pounds you’d like." : "Tell us roughly how much you’d like. Our team will confirm package sizes and current availability."}</p>{isShare && <>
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
</>}{groundProduct && <label>Lean / fat blend<select value={blend?.lean} onChange={e => setLean(Number(e.target.value))}>{groundProduct.blends.map(b => <option value={b.lean} key={b.lean}>{b.lean}/{100 - b.lean} — ${b.price}/lb</option>)}</select></label>}{product === "patties" && <label>How much would you like? (optional)<input value={quantity} maxLength={200} onChange={e => setQuantity(e.target.value)} placeholder="For example: about 10 lb" /></label>}
{isGround && <>
  <label>Pounds of ground beef
    <input type="number" inputMode="numeric" min={groundBeefOrderLimits.min} max={groundBeefOrderLimits.max}
      step={1} value={groundPounds} aria-describedby="ground-weight-limit"
      aria-invalid={Boolean(quantityError)} onChange={event => { setGroundPounds(event.target.value); setQuantityError(""); }} />
  </label>
  <p id="ground-weight-limit" className="smallCopy">{groundBeefOrderLimits.min}–{groundBeefOrderLimits.max} lb per order, in whole pounds.</p>
  {quantityError && <p role="alert">{quantityError}</p>}
  <p aria-live="polite">{groundOrder && <>Order total <strong>${groundOrder.total}</strong></>}</p>
</>}<label>{isShare ? "Special instructions for the butcher (optional)" : "Packaging preferences or questions (optional)"}<textarea rows={5} value={preferences} maxLength={2000} onChange={e => setPreferences(e.target.value)} placeholder={isShare ? "How you cook, preferred portions, or anything you’d like to ask the butcher. Not sure? We’ll help." : "Tell us what would work for you, or ask our team for guidance."} /></label><fieldset className="cutGroup"><legend>When are you hoping to have your beef?</legend><div className="cutOptions"><label className="cutCheck"><input type="radio" name="timingChoice" checked={flexible} onChange={() => setFlexible(true)} /><span>I’m flexible</span></label><label className="cutCheck"><input type="radio" name="timingChoice" checked={!flexible} onChange={() => setFlexible(false)} /><span>I have a preferred timeframe</span></label></div>{!flexible && <label>Preferred date or timeframe<input value={timing} maxLength={200} onChange={e => setTiming(e.target.value)} placeholder="For example: early September" /></label>}<p className="smallCopy">Timing is a request. Availability and processing schedules will be confirmed before your order is agreed.</p></fieldset>{isShare && <p className="smallCopy">Our team will confirm preparation, packaging, and processing dates with the butcher.</p>}</div>}
        {step === 2 && !usesCheckout && <><dl className="orderSummary"><dt>Your beef</dt><dd>{selected?.name}</dd><dt>Blend</dt><dd>{blendSummary}</dd><dt>Requested quantity</dt><dd>{quantity || "To be confirmed"}</dd><dt>Notes</dt><dd>{preferences || "None provided"}</dd><dt>Preferred timing</dt><dd>{timingSummary}</dd></dl><p>Our team will confirm package sizes, final quantity, total pricing, and pickup or delivery arrangements.</p></>}
        {step === 3 && <form className="inquiryForm" onSubmit={submit} aria-busy={status === "sending"}>{share ? <><dl className="orderSummary"><dt>Beef share</dt><dd>{share.label}</dd><dt>Price per packaged pound</dt><dd>${share.pricePerPound}</dd><dt>Butcher preferences</dt><dd className="orderReviewNotes">{cutSummary}</dd><dt>Special instructions</dt><dd className="orderReviewNotes">{preferences.trim() || "None provided"}</dd><dt>Preferred timing</dt><dd>{timingSummary}</dd><dt>Deposit due today</dt><dd>${share.deposit}</dd></dl><p>Your deposit goes toward the final balance. You’ll enter your contact, address, and payment details at Stripe Checkout.</p></> : groundOrder ? <>
          <dl className="orderSummary">
            <dt>Your beef</dt><dd>{groundOrder.label}</dd>
            <dt>Quantity</dt><dd>{groundOrder.pounds} lb</dd>
            <dt>Price per pound</dt><dd>${groundOrder.unitPrice}</dd>
            <dt>Notes</dt><dd className="orderReviewNotes">{preferences.trim() || "None provided"}</dd>
            <dt>Preferred timing</dt><dd>{timingSummary}</dd>
            <dt>Total due today</dt><dd>${groundOrder.total}</dd>
          </dl>
          <p>You’ll enter your contact, address, and payment details at Stripe Checkout.</p>
        </> : <p>Send your {selected?.name.toLowerCase()} request to 5 Diamonds Ranches. Our team will follow up to finalize the details.</p>}{!canSubmit && <p role="status" className="notice">{usesCheckout ? "Checkout is temporarily unavailable." : "Online requests are temporarily unavailable."} Please <a className="textLink" href={`mailto:${brand.email}`}>contact the ranch</a>.</p>}<fieldset disabled={status === "sending"}><div className="formTrap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>{!usesCheckout && <><div className="formRow"><label>Name<input name="name" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} required autoComplete="name" maxLength={120} /></label><label>Email<input name="email" type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} required autoComplete="email" maxLength={254} /></label></div><label>Preferred reply<select name="method" value={method} onChange={e => setMethod(e.target.value)}><option value="email">Email</option><option value="phone">Phone call</option><option value="text">Text message</option></select></label><label>Phone {method === "email" ? "(optional)" : ""}<input name="phone" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} type="tel" autoComplete="tel" required={method !== "email"} maxLength={40} /></label><label className="orderAcknowledgment"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} required />I understand this is a request. Our team will confirm availability, pricing and fulfillment before an order is agreed.</label><p className="smallCopy">Your details and selections are sent through our email service so our team can respond. Please don’t include payment details.</p></>}</fieldset>{error && <p role="alert">{error} <a href={`mailto:${brand.email}`}>Email the ranch</a></p>}<button className="button" disabled={!canSubmit || status === "sending" || (isGround && !groundOrder)} type="submit">{usesCheckout ? (status === "sending" ? "Opening checkout…" : share ? `Pay $${share.deposit} deposit` : `Pay $${groundOrder?.total}`) : (status === "sending" ? "Sending…" : "Send my beef request")}</button></form>}
        <div className="orderActions">{step > 0 && <button className="button outline" type="button" disabled={status === "sending"} onClick={() => setStep(step === 3 && usesCheckout ? 1 : step - 1)}>Back</button>}{step < 3 && <button className="button" type="button" disabled={!selected} onClick={advance}>{step === 1 ? (usesCheckout ? "Review my order" : "Review my request") : step === 2 ? "Add my contact details" : "Make it yours"}</button>}</div>
      </div>
    </div>
    <aside className="orderAside"><p className="eyebrow">Beef • Hay • Family</p><h2>Good beef starts with a conversation.</h2><p>Choose your beef and tell us how you’d like it prepared. Our ranch team will follow up to confirm the details.</p><p>Have a question first?</p><Link className="textLink" href="/contact">Reach out to the ranch</Link></aside>
  </section>;
}
