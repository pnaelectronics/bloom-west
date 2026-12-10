"use client";

import { ShopImage } from "@/components/ShopImage";
import { useEffect, useState } from "react";
import { Totals } from "@/components/Totals";
import { readBrowserCart, resolveBrowserLines, writeBrowserCart, type BrowserCart } from "@/lib/browser-store";
import { formatAud } from "@/lib/format";
import { sitePath } from "@/lib/paths";

export function StaticCart() {
  const [cart, setCart] = useState<BrowserCart | null>(null);
  useEffect(() => setCart(readBrowserCart()), []);
  if (!cart) return <div className="mx-auto max-w-6xl px-4 py-10">Loading cart…</div>;
  const lines = resolveBrowserLines(cart);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  function update(next: BrowserCart) {
    writeBrowserCart(next);
    setCart(next);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Cart</h1>
      {lines.length === 0 ? (
        <p className="mt-6 max-w-lg text-lg">
          Your cart is empty. <a className="underline" href={sitePath("/shop")}>Browse the shop</a> and choose a bunch.
        </p>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="space-y-6">
            {lines.map((line) => (
              <li key={line.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b border-line pb-6">
                <div className="relative aspect-[4/5] bg-paper-deep">
                  {line.image ? <ShopImage src={line.image} alt={line.imageAlt} fill sizes="96px" className="object-cover" /> : null}
                </div>
                <div>
                  <h2 className="font-serif text-2xl">
                    <a className="hover:underline" href={sitePath(`/product/${line.slug}`)}>{line.name}</a>
                  </h2>
                  <p className="text-sm text-muted">{line.sizeLabel} · {formatAud(line.unitPriceCents)} each</p>
                  {line.addons.length ? <p className="text-sm text-muted">Add-ons: {line.addons.map((addon) => addon.name).join(", ")}</p> : null}
                  {line.cardMessage ? <p className="mt-2 text-sm">Card: {line.cardMessage}</p> : null}
                  <p className="mt-2 font-semibold">{formatAud(line.lineTotalCents)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button className="btn btn-line min-h-11 px-3" type="button" aria-label={`Reduce quantity of ${line.name}`} disabled={line.quantity <= 1} onClick={() => update({ ...cart, lines: cart.lines.map((item) => item.id === line.id ? { ...item, quantity: item.quantity - 1 } : item) })}>−</button>
                    <span>{line.quantity}</span>
                    <button className="btn btn-line min-h-11 px-3" type="button" aria-label={`Increase quantity of ${line.name}`} disabled={line.quantity >= 10} onClick={() => update({ ...cart, lines: cart.lines.map((item) => item.id === line.id ? { ...item, quantity: item.quantity + 1 } : item) })}>+</button>
                  </div>
                  <button className="mt-2 text-sm underline" type="button" onClick={() => update({ ...cart, lines: cart.lines.filter((item) => item.id !== line.id) })}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="border border-line bg-card p-5">
            <h2 className="font-serif text-2xl">Summary</h2>
            <div className="mt-4">
              <Totals subtotal={subtotal} discount={0} delivery={null} total={subtotal} gst={Math.round(subtotal / 11)} />
            </div>
            <a className="btn btn-primary mt-5 w-full" href={sitePath("/checkout")}>Checkout</a>
          </aside>
        </div>
      )}
    </div>
  );
}
