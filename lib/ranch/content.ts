/** Owner-editable content. Null values must never be rendered as confirmed facts. */
export const brand = {
  name: "5 Diamonds Ranches",
  tagline: "BEEF • HAY • FAMILY",
  region: "Oregon",
  image: "/central-oregon-ranch.png",
  email: "5diamondranches@gmail.com",
  phone: null as string | null,
};
export const navigation = [
  { href: "/beef-pricing", label: "Beef & Pricing" },
  { href: "/standard", label: "The 5 Diamonds Standard" },
  { href: "/our-ranch", label: "Our Ranch" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/contact", label: "Contact" },
];
export type PackageId = "quarter" | "half" | "whole";
const beefSharePricePerPound = 12.50;
export const packages: {
  id: PackageId;
  label: string;
  fraction: string;
  share: number;
  description: string;
  household: string;
  pounds: number | null;
  pricePerPound: number;
  deposit: number;
  freezer: string | null;
}[] = [
  {
    id: "quarter",
    label: "¼ Beef",
    fraction: "¼",
    share: 25,
    description: "A good place to begin.",
    household: "For smaller households or a first freezer order.",
    pounds: 115,
    pricePerPound: beefSharePricePerPound,
    deposit: 200,
    freezer: null,
  },
  {
    id: "half",
    label: "½ Beef",
    fraction: "½",
    share: 50,
    description: "Make beef part of the routine.",
    household: "For regular family meals and room to stock up.",
    pounds: 260,
    pricePerPound: beefSharePricePerPound,
    deposit: 350,
    freezer: null,
  },
  {
    id: "whole",
    label: "Whole Beef",
    fraction: "1",
    share: 100,
    description: "Think ahead. Fill the freezer.",
    household: "For frequent beef eaters, larger households or sharing.",
    pounds: 460,
    pricePerPound: beefSharePricePerPound,
    deposit: 500,
    freezer: null,
  },
];
export const principles = [
  {
    title: "Room to roam",
    short: "Pasture comes first.",
    copy: "The Robey family raises cattle across 5,500 acres in Crane and Central Point, Oregon. Open pasture gives them room to roam and graze, without feedlot-style confinement.",
  },
  {
    title: "Know your beef",
    short: "A connection to its source.",
    copy: "Every animal is DNA tested. Our USDA-inspected beef comes from free-range cattle raised without antibiotics.",
  },
  {
    title: "Raised right",
    short: "Care in the everyday work.",
    copy: "Our cattle live on open pasture. If an animal becomes ill and needs antibiotics, it receives treatment and is removed from the ranch’s beef program. Animal health comes first.",
  },
  {
    title: "Beef your way",
    short: "An offering you understand.",
    copy: "Choose ground beef, patties, or a quarter, half or whole share. Tell us your preferences; our team will confirm available cuts, thicknesses and packaging with the butcher.",
  },
  {
    title: "Fair by the pound",
    short: "The weight that comes home.",
    copy: "Our pricing is based on finished, packaged beef rather than hanging weight, so you pay only for the beef you receive.",
  },
];
export const ranchClaims = [
  {
    id: "cattle",
    draft: "Approximately 600–800 cattle at a time",
    status: "needs-owner-confirmation",
  },
  {
    id: "acres",
    draft: "Approximately 5,500 acres",
    status: "needs-owner-confirmation",
  },
  {
    id: "pasture",
    draft: "Open pasture; not confined or feedlot cattle",
    status: "needs-owner-confirmation",
  },
  {
    id: "dna",
    draft: "Cattle are DNA tested",
    status: "needs-owner-confirmation",
  },
  {
    id: "antibiotics",
    draft: "No antibiotics — confirm precise policy and allowed wording",
    status: "needs-owner-confirmation",
  },
  {
    id: "finishing",
    draft: "Grass-fed and/or grass-finished options — confirm offering",
    status: "needs-owner-confirmation",
  },
  {
    id: "processing",
    draft: "USDA-inspected beef — confirm processor and inspection",
    status: "needs-owner-confirmation",
  },
];
export const steps = [
  { title: "Choose your beef", copy: "Select ground beef, hamburger patties, or a quarter, half or whole beef share." },
  { title: "Send your preferences", copy: "Use Build Your Beef Order to tell us your preferred blend or butcher preparation, requested quantity and timing. Buy ground beef or hamburger patties at checkout or pay a deposit for a beef share." },
  { title: "Confirm the details", copy: "Our team will confirm availability, final pricing, processing charges, any other fees and the remaining balance." },
  { title: "Prepare your order", copy: "Ground beef and patties are generally in stock. Beef shares are processed to order, with cuts, packaging and timing confirmed with the butcher." },
  { title: "Bring it home", copy: "We’ll confirm pickup arrangements, any delivery options and the expected timeframe directly with you." },
];
export const faqs = [
  {
    question: "What does packaged-weight pricing mean?",
    answer:
      "It means pricing based on the finished, packaged beef you receive. Hanging weight is measured earlier, before the carcass is trimmed and cut. Those are different weights. The ranch will confirm processing charges and any other fees before the remaining balance is due.",
  },
  {
    question: "How much is the deposit for a beef share?",
    answer: `Beef share deposits are ${packages.map(pkg => `$${pkg.deposit} for a ${pkg.id}`).join(", ")}. Pay your deposit when you check out. It goes toward your final balance.`,
  },
  {
    question: "Can I order beef today?",
    answer:
      "Use Build Your Beef Order to purchase ground beef or hamburger patties, or pay a deposit for a beef share. Ground beef and patties are generally in stock. Beef shares are processed to order.",
  },
  {
    question: "Which cuts will I receive?",
    answer:
      "Our whole-beef estimate includes steaks, roasts, ground beef, specialty cuts and extras. Counts and weights vary; the butcher will confirm cut and packaging options for your share.",
  },
  {
    question: "How much freezer space will I need?",
    answer:
      "Freezer requirements depend on your final packaged weight and how your freezer is arranged. Our team can help you plan around your selected share. Confirm available space before finalizing your order.",
  },
];
export const interestOptions = [
  { value: "ground", label: "Ground beef" },
  { value: "patties", label: "Hamburger patties" },
  ...packages.map((p) => ({ value: p.id, label: p.label })),
  { value: "hay", label: "Hay" },
  { value: "other", label: "Other" },
];
export const cuts = [
  {
    id: "ribeye",
    name: "Ribeye",
    category: "Steaks",
    method: "Grilling / cast iron",
    meal: "Steak night",
    preparation:
      "Sear over high heat, then finish to your preferred doneness and rest before slicing.",
  },
  {
    id: "strip",
    name: "New York strip",
    category: "Steaks",
    method: "Grilling / cast iron",
    meal: "A classic steak supper",
    preparation:
      "Season simply, sear both sides and slice across the grain after resting.",
  },
  {
    id: "sirloin",
    name: "Sirloin",
    category: "Steaks",
    method: "Grilling / skillet",
    meal: "Steak salads and fajitas",
    preparation: "Sear, rest and slice thinly across the grain.",
  },
  {
    id: "filet",
    name: "Tenderloin / filet",
    category: "Steaks",
    method: "Cast iron / oven",
    meal: "A special dinner at home",
    preparation: "Start with a hot sear and finish gently in the oven.",
  },
  {
    id: "chuck",
    name: "Chuck roast",
    category: "Roasts",
    method: "Slow cooker / Dutch oven",
    meal: "Pot roast, shredded beef and tacos",
    preparation:
      "Brown first, then cook slowly with a little liquid until tender.",
  },
  {
    id: "round",
    name: "Rump / round roast",
    category: "Roasts",
    method: "Roasting / braising",
    meal: "Sunday roast and sandwiches",
    preparation: "Cook gently and slice thinly across the grain for serving.",
  },
  {
    id: "ground",
    name: "Ground beef",
    category: "Ground beef",
    method: "Skillet / grill",
    meal: "Burgers, meatballs and weeknight tacos",
    preparation:
      "Shape into patties or brown in a skillet for a versatile meal base.",
  },
  {
    id: "ribs",
    name: "Short ribs",
    category: "Other cuts",
    method: "Braising",
    meal: "Slow Sunday dinners",
    preparation:
      "Brown the ribs, add braising liquid and cook slowly until tender.",
  },
  {
    id: "brisket",
    name: "Brisket",
    category: "Other cuts",
    method: "Smoking / slow roasting",
    meal: "A gathering around the table",
    preparation:
      "Give it low heat and plenty of time, then rest and slice across the grain.",
  },
  {
    id: "stew",
    name: "Stew meat",
    category: "Other cuts",
    method: "Slow cooker / Dutch oven",
    meal: "Hearty stews",
    preparation:
      "Brown in batches, then simmer gently with stock and vegetables.",
  },
];

/** Client-supplied whole-beef estimates; category ranges are not additive guarantees. */
export const wholeBeefAssortment = [
  { name: "Steaks", weight: "90–110 lb", items: ["16–24 ribeyes", "16–24 New York strips", "8–12 T-bones", "4–8 sirloins", "2 flanks", "2 skirts"] },
  { name: "Roasts", weight: "70–100 lb", items: ["6–10 chuck roasts", "2–4 rump roasts", "2–4 arm roasts", "2 sirloin tip roasts", "2 eye of round roasts"] },
  { name: "Ground beef", weight: "160–240 lb", items: ["Packaged ground beef"] },
  { name: "Specialty cuts", weight: "50–70 lb", items: ["2 whole briskets", "Short ribs", "Oxtail"] },
  { name: "Extras", weight: "Weight varies", items: ["Soup bones", "Tallow", "Heart", "Liver", "Tongue", "Kidneys"] },
];
