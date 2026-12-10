import type { Metadata } from "next";
import { faqs } from "@/content/pages";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Same-day cutoff, delivery suburbs, GST, substitutions and cancellations.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Questions</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">FAQ</h1>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {faqs.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="cursor-pointer font-serif text-2xl">{item.q}</summary>
            <p className="mt-3 leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
