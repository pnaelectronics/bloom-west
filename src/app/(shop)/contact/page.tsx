import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call, email or write to ${brand.name} in Perth.`,
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.GITHUB_PAGES === "true") {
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
      </div>
    );
  }
  const sent = (await searchParams).sent === "1";
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Hello</p>
        <h1 className="mt-2 font-serif text-4xl md:text-5xl">Contact</h1>
        <p className="mt-4 text-lg">We reply on studio days, usually within a few hours.</p>
        <p className="mt-4">
          <a className="underline" href={brand.phoneHref}>{brand.phone}</a>
          <br />
          <a className="underline" href={`mailto:${brand.email}`}>{brand.email}</a>
        </p>
        <p className="mt-4 text-muted">
          {brand.street}, {brand.suburb} {brand.state} {brand.postcode}
          <br />
          {brand.addressNote}
          <br />
          {brand.studioHours}
        </p>
      </div>
      <div>
        {sent ? (
          <p role="status" className="border border-pine bg-card p-4">Thanks. We have your message and will reply by email.</p>
        ) : (
          <ContactForm />
        )}
      </div>
    </div>
  );
}
