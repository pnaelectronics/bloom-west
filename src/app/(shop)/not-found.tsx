import { sitePath } from "@/lib/paths";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-serif text-4xl">We cannot find that page</h1>
      <p className="mt-3">The bunch may have been retired, or the link is out of date.</p>
      <a className="btn btn-primary mt-6" href={sitePath("/shop")}>Back to the shop</a>
    </div>
  );
}
