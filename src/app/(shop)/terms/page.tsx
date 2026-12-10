import type { Metadata } from "next";
import { terms } from "@/content/pages";

export const metadata: Metadata = { title: "Terms", description: "Ordering, delivery, GST and cancellation terms." };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Terms</h1>
      <p className="mt-3 text-sm text-muted">These are plain-language shop terms, not a substitute for legal advice.</p>
      <div className="mt-8 space-y-6">
        {terms.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl">{section.heading}</h2>
            <p className="mt-2 leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
