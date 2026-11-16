"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { groundProducts } from "@/lib/ranch/ground-beef";
import { brand } from "@/lib/ranch/content";
const products = [
  { id: "ground", name: "Ground beef", description: "Everyday meals, ranch beef.", timing: "Generally in stock; availability confirmed on request." },
  { id: "patties", name: "Hamburger patties", description: "Made for your next cookout.", timing: "Generally in stock; availability confirmed on request." },
  { id: "quarter", name: "Quarter beef", description: "A first step toward a stocked freezer.", timing: "Processed to order. Processing dates confirmed on request." },
  { id: "half", name: "Half beef", description: "Plan ahead for family meals.", timing: "Processed to order. Processing dates confirmed on request." },
  { id: "whole", name: "Whole beef", description: "Make room for the full share.", timing: "Processed to order. Processing dates confirmed on request." },
];
const steps = ["Choose your beef", "Make it yours", "Review", "Send request"];
export function BeefOrder({ enabled }: { enabled: boolean }) {
  const params = useSearchParams();
  const [product, setProduct] = useState(() => products.find(p => p.id === params.get("interest"))?.id || "");
  const [lean, setLean] = useState(() => Number(params.get("lean")) || 80);
  const [step, setStep] = useState(0);
  const [quantity, setQuantity] = useState("");
  const [preferences, setPreferences] = useState("");
  const [standard, setStandard] = useState(false);
  const [steak, setSteak] = useState("");
  const [roast, setRoast] = useState("");
  const [packaging, setPackaging] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [patties, setPatties] = useState(false);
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
  const isShare = ["quarter", "half", "whole"].includes(product);
  const groundProduct = product === "ground" || product === "patties" ? groundProducts[product] : null;
  const blend = groundProduct?.blends.find(b => b.lean === lean) || groundProduct?.blends[0];
  const blendSummary = blend ? `${blend.lean}/${100 - blend.lean} — $${blend.price}/lb` : "";
  const cutSummary = isShare ? (standard ? "Standard cuts and packaging — guidance requested" : `Steak thickness: ${steak || "To be confirmed"}\nRoast size: ${roast || "To be confirmed"}\nGround beef packaging: ${packaging || "To be confirmed"}\nInterested in patties: ${patties ? "Yes" : "No preference stated"}`) + `\nAdditional requests: ${extras.join(", ") || "None requested"}` : "";
  const timingSummary = flexible ? "Flexible" : timing.trim() || "To be confirmed";
  useEffect(() => { heading.current?.focus(); }, [step, status]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !selected) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    const message = `BEEF ORDER REQUEST\nProduct: ${selected.name}\n${blendSummary ? `Blend: ${blendSummary}\n` : ""}${!isShare ? `Requested quantity: ${quantity.trim() || "To be confirmed"}\n` : ""}\n${cutSummary ? `${cutSummary}\n` : ""}Preferences: ${preferences.trim() || "None provided"}\nPreferred timing: ${timingSummary}\n\nCustomer understands: availability, final pricing and weight basis, processing options and fulfillment must be confirmed by the ranch team. No payment or reservation.`;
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
        {step === 0 && <><p>Choose what you’re interested in. Our team will confirm availability.</p><fieldset className="productChoices"><legend className="sr-only">Choose a beef product</legend>{products.map(p => <label key={p.id} className={product === p.id ? "productChoice selected" : "productChoice"}><input type="radio" name="product" checked={product === p.id} onChange={() => setProduct(p.id)} /><span><strong>{p.name}</strong><span>{p.description}</span><small>{p.timing}</small></span></label>)}</fieldset></>}
        {step === 1 && <div className="inquiryForm"><p>{isShare ? "Tell us how you like to cook. Our team will confirm cut and packaging options with the butcher." : "Tell us roughly how much you’d like. Our team will confirm package sizes and current availability."}</p>{isShare && <>
<label className="cutCheck"><input type="checkbox" checked={standard} onChange={e => setStandard(e.target.checked)} /><span><strong>Not sure? Help me choose.</strong><small>Start with standard cuts and packaging. Our team will help you understand the standard preparation options.</small></span></label>
{!standard && <div className="cutDetails">{[
{ legend: "1. Steak thickness", value: steak, set: setSteak, options: ["Standard — 1 inch", "Thick cut — 1.5 inches", "Ask about other options"] },
{ legend: "2. Roast size", value: roast, set: setRoast, options: ["2–3 lb", "3–4 lb", "4–5 lb"] },
{ legend: "3. Ground beef packaging", value: packaging, set: setPackaging, options: ["1 lb packages", "2 lb packages"] },
].map(group => <fieldset className="cutGroup" key={group.legend}><legend>{group.legend}</legend><div className="cutOptions">{[...group.options, "Help me choose"].map(option => <label className="cutCheck" key={option}><input type="radio" name={group.legend} checked={group.value === option} onChange={() => group.set(option)} /><span>{option}</span></label>)}</div></fieldset>)}<label className="cutCheck"><input type="checkbox" checked={patties} onChange={e => setPatties(e.target.checked)} /><span>Interested in hamburger patties</span></label></div>}
<fieldset className="cutGroup"><legend>{standard ? "Additional preferences" : "4. Additional preferences"} (optional)</legend><p className="smallCopy">Subject to availability and allocation for your share.</p><div className="cutOptions">{["Soup bones", "Marrow bones", "Organ meats", "Beef fat / suet"].map(extra => <label className="cutCheck" key={extra}><input type="checkbox" checked={extras.includes(extra)} onChange={e => setExtras(e.target.checked ? [...extras, extra] : extras.filter(item => item !== extra))} /><span>{extra}</span></label>)}</div></fieldset>
</>}{groundProduct && <label>Lean / fat blend<select value={blend?.lean} onChange={e => setLean(Number(e.target.value))}>{groundProduct.blends.map(b => <option value={b.lean} key={b.lean}>{b.lean}/{100 - b.lean} — ${b.price}/lb</option>)}</select></label>}{!isShare && <label>How much would you like? (optional)<input value={quantity} maxLength={200} onChange={e => setQuantity(e.target.value)} placeholder="For example: about 10 lb" /></label>}<label>{isShare ? "Butcher preferences or questions (optional)" : "Packaging preferences or questions (optional)"}<textarea rows={5} value={preferences} maxLength={2000} onChange={e => setPreferences(e.target.value)} placeholder={isShare ? "How you cook, preferred portions, or anything you’d like to ask the butcher. Not sure? We’ll help." : "Tell us what would work for you, or ask our team for guidance."} /></label><fieldset className="cutGroup"><legend>When are you hoping to have your beef?</legend><div className="cutOptions"><label className="cutCheck"><input type="radio" name="timingChoice" checked={flexible} onChange={() => setFlexible(true)} /><span>I’m flexible</span></label><label className="cutCheck"><input type="radio" name="timingChoice" checked={!flexible} onChange={() => setFlexible(false)} /><span>I have a preferred timeframe</span></label></div>{!flexible && <label>Preferred date or timeframe<input value={timing} maxLength={200} onChange={e => setTiming(e.target.value)} placeholder="For example: early September" /></label>}<p className="smallCopy">Timing is a request. Availability and processing schedules will be confirmed before your order is agreed.</p></fieldset><p className="smallCopy">These are requests for discussion. Our team will confirm all options with the butcher, including standard preparation, cuts, sizes, packaging, extras and processing dates.</p></div>}
        {step === 2 && <><dl className="orderSummary"><dt>Your beef</dt><dd>{selected?.name}</dd>{!isShare && <><dt>Blend</dt><dd>{blendSummary}</dd><dt>Requested quantity</dt><dd>{quantity || "To be confirmed"}</dd></>}{isShare && <><dt>Butcher preferences</dt><dd>{cutSummary}</dd></>}<dt>Notes</dt><dd>{preferences || "None provided"}</dd><dt>Preferred timing</dt><dd>{timingSummary}</dd></dl><div className="orderExpectations"><h3>What happens next</h3><p>{selected?.timing} {isShare && "This is an order-and-wait product; processing depends on the butcher’s schedule."}</p><p>{isShare ? "Our team will confirm the final packaged weight, pricing, processing charges, any other fees, and pickup or delivery arrangements before you commit." : "Our team will confirm package sizes, final quantity, total pricing, any fulfillment charges, and pickup or delivery arrangements before you commit."}</p><p>No payment is collected here. Sending a request does not reserve beef or guarantee a processing date.</p></div></>}
        {step === 3 && <form className="inquiryForm" onSubmit={submit} aria-busy={status === "sending"}><p>Send your {selected?.name.toLowerCase()} request to 5 Diamonds Ranches. A member of our team will follow up to finalize the details.</p>{!enabled && <p role="status" className="notice">Online requests are temporarily unavailable. Please <a className="textLink" href={`mailto:${brand.email}`}>email the ranch</a> to arrange your beef request.</p>}<fieldset disabled={status === "sending"}><div className="formTrap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div><div className="formRow"><label>Name<input name="name" value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} required autoComplete="name" maxLength={120} /></label><label>Email<input name="email" type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} required autoComplete="email" maxLength={254} /></label></div><label>Preferred reply<select name="method" value={method} onChange={e => setMethod(e.target.value)}><option value="email">Email</option><option value="phone">Phone call</option><option value="text">Text message</option></select></label><label>Phone {method === "email" ? "(optional)" : ""}<input name="phone" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} type="tel" autoComplete="tel" required={method !== "email"} maxLength={40} /></label><label className="orderAcknowledgment"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} required />I understand this is a request. Our team will confirm availability, pricing and fulfillment before an order is agreed.</label><p className="smallCopy">Your details and selections are sent through our email service so our team can respond. Please don’t include payment details.</p></fieldset>{error && <p role="alert">{error} <a href={`mailto:${brand.email}`}>Email the ranch</a></p>}<button className="button" disabled={!enabled || status === "sending"} type="submit">{status === "sending" ? "Sending…" : "Send my beef request"}</button></form>}
        <div className="orderActions">{step > 0 && <button className="button outline" type="button" disabled={status === "sending"} onClick={() => setStep(step - 1)}>Back</button>}{step < 3 && <button className="button" type="button" disabled={!selected} onClick={() => setStep(step + 1)}>{step === 1 ? "Review my request" : step === 2 ? "Add my contact details" : "Make it yours"}</button>}</div>
      </div>
    </div>
    <aside className="orderAside"><p className="eyebrow">Beef • Hay • Family</p><h2>Good beef starts with a conversation.</h2><p>Submit your preferences. Our ranch team will follow up to confirm the details.</p><p>Have a question first?</p><Link className="textLink" href="/contact">Reach out to the ranch</Link></aside>
  </section>;
}
