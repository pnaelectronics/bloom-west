"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="mt-3">Please try again. If it keeps happening, call the studio.</p>
      <button className="btn btn-primary mt-6" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
