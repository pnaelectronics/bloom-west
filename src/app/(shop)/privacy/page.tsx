import type { Metadata } from "next";
import { privacy } from "@/content/pages";

export const metadata: Metadata = { title: "Privacy", description: "What we collect to deliver flowers, and what we do with it." };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Privacy</h1>
      <div className="mt-8 space-y-6">
        {privacy.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl">{section.heading}</h2>
            <p className="mt-2 leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
