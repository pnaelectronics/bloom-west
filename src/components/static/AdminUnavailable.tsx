import { Logo } from "@/components/Logo";
import { TestBanner } from "@/components/static/TestBanner";
import { sitePath } from "@/lib/paths";

export function AdminUnavailable() {
  return (
    <>
      <TestBanner />
      <main id="main" className="mx-auto max-w-xl px-4 py-24">
        <Logo />
        <h1 className="mt-8 font-serif text-4xl">Admin is available on the full version only</h1>
        <p className="mt-4 leading-relaxed">
          This test site can browse the shop and place a demo order in this browser. It cannot edit products, view a studio order list, or take a real payment.
        </p>
        <a className="btn btn-primary mt-6" href={sitePath("/")}>
          Back to the shop
        </a>
      </main>
    </>
  );
}
