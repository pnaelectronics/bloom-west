import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-serif text-4xl">We cannot find that page</h1>
      <Link className="btn btn-primary mt-6" href="/">Home</Link>
    </main>
  );
}
