# 5 Diamonds Ranches: first-pass content guide

## Edit in one place

- `lib/ranch/content.ts`: packages, cuts, five principles, FAQs, order steps, contact options and brand details.
- `app/our-ranch/page.tsx`: story placeholders for the family, ranch locations, history, cattle and hay.
- `components/ranch/contact-form.tsx`: general question form using the existing email endpoint.

## Before opening reservations

1. Supply packaged pounds, packaged-pound rates, total estimates, freezer space, confirmed cut mix and quantities for each share. Null values currently display “Coming soon” or “To be confirmed” on both home and pricing pages.
2. Review every entry in `ranchClaims`. Cattle count, acreage, DNA testing, antibiotic language, confinement language, finishing options and inspection claims are deliberately held out of public copy pending verification.
3. Confirm deposits, payment terms, processor, packaging, pickup/delivery, service area and availability. Replace placeholders in `steps` and `faqs`.
4. Supply email, phone and ranch location details. The contact and order forms use `/api/contact` with Resend when `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` are configured. Otherwise submission is disabled. Neither form collects payment or makes a reservation.
5. Supply final logo/cattle-brand assets. The temporary text wordmark and simple five-diamond motif do not purport to be the final cattle brand.
6. Replace family story placeholders and add owner-approved ranch photography. The original ranch image is retained. `public/beef-cut-guide.webp` is AI-generated illustrative food imagery, labeled as example cuts; it is not product photography or a package guarantee.

## Validation

- `npm run typecheck`
- `npm run lint`
- `npm test` (build plus existing render/component and contact checks)
- `npm run dev -- --host 127.0.0.1`

Cloudflare runtime declarations were generated with the installed Wrangler from `dist/server/wrangler.json`. Regenerate after runtime changes:

```sh
WRANGLER_LOG_PATH=.wrangler/wrangler.log npx wrangler types worker-runtime.d.ts --config dist/server/wrangler.json --include-env false
```

`worker-env.d.ts` declares the optional database binding used by the existing helper. Hosting bindings remain unchanged.

## Client pricing update

Previously entered packaged-pound rates (reconfirm with Brian before publication): quarter $15, half $13, whole $10. Client sheet estimates quarter at 115 lb and whole at 460 lb (400–500 lb range). Half uses the client sheet’s approximate 260 lb, giving an estimated $3,380 at $13/lb. Processing fees are not yet confirmed. Whole-beef assortment is transcribed in `wholeBeefAssortment`; do not divide its counts to promise smaller-share allocations.

## Guided order request iteration

- `/order`: choose ground beef, patties, quarter, half or whole; enter open-ended preferences; review expectations; submit reply details.
- No priced quote, yield estimate, or specific butcher option is promised in this flow. Confirm the handwritten figures, weight basis, fees and processor options before adding them.
- Product, requested amount/household, preferences and preferred timing are included as labeled fields in the inquiry email body using the existing delivery endpoint.
- Main ordering CTAs point to `/order`; share CTAs preselect the product. `/contact` is for questions and hay inquiries.
- Existing pricing, weight-basis statements and ranch-practice claims elsewhere remain subject to owner verification. This iteration is local only.

## Certification and raising-practices publication gate

Local draft now includes USDA-inspected, Certified Organic, free-range and raised-without-antibiotics copy, based on the owner's November 15 confirmation. Owner does not currently have the organic certificate available. These statements are NOT independently verified and must be checked before publishing.

Before publication: obtain current certificate, certifier name and certified beef/product scope; confirm processor/inspection coverage and final animal-raising wording. The supplied `usda-inspected-beef.jpg` badge represents inspection only and is not an organic seal or evidence of either certification. Source supplied by owner: https://s3.amazonaws.com/imperialdade.com/apps/catalog/digital-assets/167474/secondary/599ecbb452bd7424240b12c6f55af98300a99035-orig.jpg

Treatment policy supplied by owner: sick cattle receive needed antibiotics and are removed from the ranch; treated cattle do not supply the ranch's antibiotic-free beef offering. Do not imply that necessary treatment is withheld. Organic documentation remains pending; no organic seal added.

## Robey family story — owner-confirmed November 15

Owner confirmed 5,500 total acres, Crane and Central Point locations, Brian Robey's name, family ownership, five diamonds representing his wife and four daughters, open pasture/no feedlot confinement, DNA testing of every animal, and treatment/removal policy. Ranch story and shared acreage copy updated accordingly. No daughters' names transcribed because handwriting is ambiguous. Existing pasture image retained; handwritten notes are source material, not ranch photography. Organic certificate remains outstanding. New handwritten share prices conflict with existing rates; this story update does not change pricing.

## Pre-push polish and verification

Tightened site-wide section rhythm, pricing introduction gap and footer. Added supplied Think Marketing logo to linked credit on every page. Updated How It Works and FAQs to match the request workflow, removed unsupported finishing-option promises and empty phone placeholder. Contact/order routes render dynamically so email readiness reflects runtime configuration. Order contact fields survive Back/Next navigation.

Validation: ESLint, production build/type validation, eight automated checks (including routes, assets, internal links, footer identity, and mocked email delivery); mobile 390px and desktop 1440px browser checks; 90/10 patties at $13/lb carried through request and review; contact preservation checked. No real email sent. Before publishing, configure/test Resend and confirm organic certificate and conflicting share prices (site quarter/half/whole $15/$13/$10; handwritten sheet appears $13/$13/$11). Butcher choices and final yield/weight figures still require verification. Do not treat a successful software check as confirmation of these business facts.
