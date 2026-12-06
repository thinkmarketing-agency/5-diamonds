"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { groundProducts } from "@/lib/ranch/ground-beef";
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
export function BeefOrder({ enabled, testCheckout }: { enabled: boolean; testCheckout: boolean }) {
  const params = useSearchParams();
  const [product, setProduct] = useState(() => products.find(p => p.id === params.get("interest"))?.id || "");
  const [lean, setLean] = useState(() => Number(params.get("lean")) || 80);
  const checkout = params.get("checkout");
  const [step, setStep] = useState(() => testCheckout && ["quarter", "half", "whole"].includes(product) && (checkout === "cancelled" || checkout === "error") ? 2 : 0);
  const [quantity, setQuantity] = useState("");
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
  const attempt = useRef<{ payload: string; id: string } | null>(null);
  const selected = products.find(p => p.id === product);
  const share = packages.find(pkg => pkg.id === product);
  const isShare = Boolean(share);
  const groundProduct = product === "ground" || product === "patties" ? groundProducts[product] : null;
  const blend = groundProduct?.blends.find(b => b.lean === lean) || groundProduct?.blends[0];
  const blendSummary = blend ? `${blend.lean}/${100 - blend.lean} — $${blend.price}/lb` : "";
  const cutSummary = isShare
    ? standard
      ? "Standard cuts and packaging — guidance requested"
      : [
          ...cutGroups.flatMap(group => group.fields.flatMap(({ id, label }) =>
            cuts[id] ? [`${label}: ${cuts[id]}`] : [],
          )),
          cuts.stewMeat === "Yes" && stewWeight && `Stew meat quantity: ${stewWeight} lb`,
          cuts.patties === "Yes" && `Patty quantity: ${pattyWeight} lb`,
          cuts.patties === "Yes" && `Patty size: ${pattySize}`,
        ].filter(Boolean).join("\n") || "No cut preferences specified"
    : "";
  const timingSummary = flexible ? "Flexible" : timing.trim() || "To be confirmed";
  useEffect(() => { heading.current?.focus(); }, [step, status]);
  function advance() {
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
    if (status === "sending" || !selected) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    const message = `BEEF ORDER REQUEST\nProduct: ${selected.name}\n${share ? `Price: $${share.pricePerPound} per packaged pound\nDeposit: $${share.deposit} (payment to be arranged)\n` : ""}${blendSummary ? `Blend: ${blendSummary}\n` : ""}${!isShare ? `Requested quantity: ${quantity.trim() || "To be confirmed"}\n` : ""}\n${cutSummary ? `${cutSummary}\n` : ""}Preferences: ${preferences.trim() || "None provided"}\nPreferred timing: ${timingSummary}\n\nCustomer understands: availability, final pricing and weight basis, processing options and fulfillment must be confirmed by the ranch team. No payment or reservation.`;
    const payload = JSON.stringify({ ...fields, interest: product, message });
    if (attempt.current?.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
    setStatus("sending"); setError("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(payload), requestId: attempt.current.id }), signal: AbortSignal.timeout(30000) });
      const body = await response.json();
      if (!response.ok || body.ok !== true) throw new Error(body.error || "We could not send your request. Please try again.");
      setStatus("success");
    } catch (err) {
      setStatus("idle"); setError(err instanceof Error && err.name !== "TimeoutError" ? err.message : "We could not confirm delivery. Please retry or email the ranch.");
    }
  }
  if (status === "success") return <section className="wrap section orderPanel"><h2 ref={heading} tabIndex={-1}>Your request has been sent.</h2><p>A member of our ranch team will follow up using your preferred contact method to discuss availability, pricing and next steps. Your beef is not reserved yet.</p><Link className="button" href="/">Back to the ranch</Link></section>;
  return <section className="wrap section orderLayout">
    <div className="orderMain">
      <ol className="orderSteps" aria-label="Order request progress">{steps.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
      <div className="orderPanel">
        <p className="eyebrow">Step {step + 1} of 4{selected ? ` · ${selected.name}` : ""}</p>
        <h2 ref={heading} tabIndex={-1}>{["How would you like your beef?", "Make it yours.", "A clear picture before you commit.", "Let’s get the conversation started."][step]}</h2>
        {step === 0 && <><p>Choose what you’re interested in. Our team will confirm availability.</p><fieldset className="productChoices"><legend className="sr-only">Choose a beef product</legend>{products.map(p => {
          const shareOption = packages.find(pkg => pkg.id === p.id);
          return <label key={p.id} className={product === p.id ? "productChoice selected" : "productChoice"}><input type="radio" name="product" checked={product === p.id} onChange={() => setProduct(p.id)} /><span><strong>{p.name}</strong><span>{p.description}</span>{shareOption && <span>${shareOption.pricePerPound} per packaged pound · ${shareOption.deposit} deposit</span>}<small>{p.timing}</small></span></label>;
        })}</fieldset></>}
        {step === 1 && <div className="inquiryForm"><p>{isShare ? "Tell us how you like to cook. Our team will confirm cut and packaging options with the butcher." : "Tell us roughly how much you’d like. Our team will confirm package sizes and current availability."}</p>{isShare && <>
<label className="cutCheck"><input type="checkbox" checked={standard} onChange={e => setStandard(e.target.checked)} /><span><strong>Not sure? Help me choose.</strong><small>Start with standard cuts and packaging. Our team will help you understand the standard preparation options.</small></span></label>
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
</>}{groundProduct && <label>Lean / fat blend<select value={blend?.lean} onChange={e => setLean(Number(e.target.value))}>{groundProduct.blends.map(b => <option value={b.lean} key={b.lean}>{b.lean}/{100 - b.lean} — ${b.price}/lb</option>)}</select></label>}{!isShare && <label>How much would you like? (optional)<input value={quantity} maxLength={200} onChange={e => setQuantity(e.target.value)} placeholder="For example: about 10 lb" /></label>}<label>{isShare ? "Special instructions for the butcher (optional)" : "Packaging preferences or questions (optional)"}<textarea rows={5} value={preferences} maxLength={2000} onChange={e => setPreferences(e.target.value)} placeholder={isShare ? "How you cook, preferred portions, or anything you’d like to ask the butcher. Not sure? We’ll help." : "Tell us what would work for you, or ask our team for guidance."} /></label><fieldset className="cutGroup"><legend>When are you hoping to have your beef?</legend><div className="cutOptions"><label className="cutCheck"><input type="radio" name="timingChoice" checked={flexible} onChange={() => setFlexible(true)} /><span>I’m flexible</span></label><label className="cutCheck"><input type="radio" name="timingChoice" checked={!flexible} onChange={() => setFlexible(false)} /><span>I have a preferred timeframe</span></label></div>{!flexible && <label>Preferred date or timeframe<input value={timing} maxLength={200} onChange={e => setTiming(e.target.value)} placeholder="For example: early September" /></label>}<p className="smallCopy">Timing is a request. Availability and processing schedules will be confirmed before your order is agreed.</p></fieldset><p className="smallCopy">These are requests for discussion. Our team will confirm all options with the butcher, including standard preparation, cuts, sizes, packaging, extras and processing dates.</p></div>}
        {step === 2 && <><dl className="orderSummary"><dt>Your beef</dt><dd>{selected?.name}</dd>{!isShare && <><dt>Blend</dt><dd>{blendSummary}</dd><dt>Requested quantity</dt><dd>{quantity || "To be confirmed"}</dd></>}{share && <><dt>Price per packaged pound</dt><dd>${share.pricePerPound}</dd><dt>Deposit</dt><dd>${share.deposit}</dd><dt>Butcher preferences</dt><dd>{cutSummary}</dd></>}<dt>Notes</dt><dd>{preferences || "None provided"}</dd><dt>Preferred timing</dt><dd>{timingSummary}</dd></dl><div className="orderExpectations"><h3>What happens next</h3><p>{selected?.timing} {isShare && "This is an order-and-wait product; processing depends on the butcher’s schedule."}</p><p>{isShare ? "Our team will confirm the final packaged weight, processing charges, any other fees, and pickup or delivery arrangements. We’ll follow up to arrange the deposit." : "Our team will confirm package sizes, final quantity, total pricing, any fulfillment charges, and pickup or delivery arrangements before you commit."}</p><p>Sending a request does not reserve beef or guarantee a processing date.</p></div>{testCheckout && share && (
          <form className="inquiryForm" action="/api/checkout" method="post" target="_blank" rel="noopener">
            <input type="hidden" name="share" value={share.id} />
            {checkout === "cancelled" && <p role="status">Test checkout was cancelled.</p>}
            {checkout === "error" && <p role="alert">Stripe checkout could not start. Please try again.</p>}
            <p className="smallCopy">Checkout opens in a new tab. Use a Stripe test card to try the deposit without sending an order request.</p>
            <div><button className="button outline" type="submit">Test the ${share.deposit} deposit</button></div>
          </form>
        )}</>}
        {step === 3 && <form className="inquiryForm" onSubmit={submit} aria-busy={status === "sending"}><p>Send your {selected?.name.toLowerCase()} request to 5 Diamonds Ranches. A member of our team will follow up to finalize the details.{share && ` We’ll follow up to arrange your $${share.deposit} deposit.`}</p>{!enabled && <p role="status" className="notice">Online requests are temporarily unavailable. Please <a className="textLink" href={`mailto:${brand.email}`}>email the ranch</a> to arrange your beef request.</p>}<fieldset disabled={status === "sending"}><div className="formTrap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div><div className="formRow"><label>Name<input name="name" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} required autoComplete="name" maxLength={120} /></label><label>Email<input name="email" type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} required autoComplete="email" maxLength={254} /></label></div><label>Preferred reply<select name="method" value={method} onChange={e => setMethod(e.target.value)}><option value="email">Email</option><option value="phone">Phone call</option><option value="text">Text message</option></select></label><label>Phone {method === "email" ? "(optional)" : ""}<input name="phone" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} type="tel" autoComplete="tel" required={method !== "email"} maxLength={40} /></label><label className="orderAcknowledgment"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} required />I understand this is a request. Our team will confirm availability, pricing and fulfillment before an order is agreed.</label><p className="smallCopy">Your details and selections are sent through our email service so our team can respond. Please don’t include payment details.</p></fieldset>{error && <p role="alert">{error} <a href={`mailto:${brand.email}`}>Email the ranch</a></p>}<button className="button" disabled={!enabled || status === "sending"} type="submit">{status === "sending" ? "Sending…" : "Send my beef request"}</button></form>}
        <div className="orderActions">{step > 0 && <button className="button outline" type="button" disabled={status === "sending"} onClick={() => setStep(step - 1)}>Back</button>}{step < 3 && <button className="button" type="button" disabled={!selected} onClick={advance}>{step === 1 ? "Review my request" : step === 2 ? "Add my contact details" : "Make it yours"}</button>}</div>
      </div>
    </div>
    <aside className="orderAside"><p className="eyebrow">Beef • Hay • Family</p><h2>Good beef starts with a conversation.</h2><p>Submit your preferences. Our ranch team will follow up to confirm the details.</p><p>Have a question first?</p><Link className="textLink" href="/contact">Reach out to the ranch</Link></aside>
  </section>;
}
