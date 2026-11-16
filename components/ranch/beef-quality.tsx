import Image from "next/image";
import Link from "next/link";
export function InspectionBadge({ className = "" }: { className?: string }) {
  return <Image unoptimized src="/usda-inspected-beef-transparent.png" alt="USDA Inspected Beef" width={1024} height={1024} className={`inspectionBadge ${className}`} />;
}
export function BeefQuality() {
  return <section className="beefQuality" aria-label="Our beef standards"><div className="wrap beefQualityInner">
    <InspectionBadge />
    <div><p className="eyebrow">USDA-inspected beef · Certified Organic</p><p>Free-range cattle. Beef raised without antibiotics.</p><Link href="/standard" className="textLink">Learn about our raising practices</Link></div>
  </div></section>;
}
