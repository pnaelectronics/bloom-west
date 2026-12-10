import type { Metadata } from "next";
import { ShopImage } from "@/components/ShopImage";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is a small flower studio in Perth, run by ${brand.owner}.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 lg:grid-cols-2">
      <div className="prose-links">
        <p className="eyebrow">The studio</p>
        <h1 className="mt-2 font-serif text-4xl md:text-5xl">A small flower studio in Perth</h1>
        <p className="mt-4 text-lg leading-relaxed">
          {brand.name} is run by {brand.owner}. We tie bunches in the morning and deliver them across {brand.deliveryArea} the same day, when you order before {brand.sameDayCutoffLabel}.
        </p>
        <p className="mt-4 leading-relaxed">
          The work is simple on purpose: seasonal flowers, a card written properly, and a driver who can find the letterbox. If a stem is not good enough that morning, we swap it for something of similar colour and value and say so on the card.
        </p>
        <p className="mt-4 leading-relaxed">
          Studio visits are by appointment on {brand.street}, {brand.suburb}. Most people never need to come in. Order here, and we will bring it to the door.
        </p>
      </div>
      <div className="relative aspect-[4/5] bg-paper-deep">
        <ShopImage src="/images/studio.jpg" alt="Buckets of roses and mixed flowers outside a flower shop" fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
    </div>
  );
}
