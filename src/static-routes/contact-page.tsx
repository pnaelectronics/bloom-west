import type { Metadata } from "next";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call or email ${brand.name} in Perth.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Hello</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Contact</h1>
      <p className="mt-4 text-lg">This test site does not store messages. Email the studio instead.</p>
      <p className="mt-4">
        <a className="underline" href={brand.phoneHref}>{brand.phone}</a>
        <br />
        <a className="underline" href={`mailto:${brand.email}`}>{brand.email}</a>
      </p>
      <p className="mt-4 text-muted">
        {brand.street}, {brand.suburb} {brand.state} {brand.postcode}
        <br />
        {brand.addressNote}
      </p>
    </div>
  );
}
