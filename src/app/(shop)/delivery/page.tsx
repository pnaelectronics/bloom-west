import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { suburbsSorted } from "@/config/suburbs";
import { formatAud } from "@/lib/format";

export const metadata: Metadata = {
  title: "Delivery",
  description: `Same-day flower delivery across ${brand.deliveryArea}. Order before ${brand.sameDayCutoffLabel}.`,
};

export default function DeliveryPage() {
  const zones = suburbsSorted();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">{brand.deliveryArea}</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Delivery</h1>
      <div className="prose-links mt-4 space-y-4 leading-relaxed">
        <p>
          We deliver across {brand.deliveryArea}, {brand.deliveryRegion}. Order before {brand.sameDayCutoffLabel} for same-day delivery in the suburbs marked same day. After the cutoff, or for outer suburbs, the earliest day is tomorrow.
        </p>
        <p>The studio is closed on Christmas Day. Fees below include GST and are a sample list you can edit in the suburb file.</p>
        <p>If nobody is home we will call. Add a note at checkout if we may leave the flowers somewhere shaded. Flowers left in the sun will not be replaced.</p>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {zones.map((zone) => (
          <li key={`${zone.suburb}-${zone.postcode}`} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
            <span>
              <span className="font-semibold">{zone.suburb}</span>
              <span className="text-muted"> · {zone.postcode}</span>
            </span>
            <span>
              {formatAud(zone.feeCents)}
              <span className="text-muted"> · {zone.sameDay ? "Same day" : "Next day"}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
