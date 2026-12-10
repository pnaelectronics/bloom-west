"use client";

import { useMemo, useState } from "react";
import { brand, sizeDetail, type SizeId } from "@/config/brand";
import { readBrowserCart, writeBrowserCart } from "@/lib/browser-store";
import { cutoffMinutes, earliestDate, isClosedDay, latestDate, perthNow } from "@/lib/delivery";
import { formatAud } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import { sizePrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export function StaticBuyBox({ product }: { product: Product }) {
  const clock = perthNow();
  const minDate = earliestDate({ sameDay: true }, clock.ymd, clock.minutes, cutoffMinutes());
  const maxDate = latestDate(clock.ymd);
  const [size, setSize] = useState<SizeId>("standard");
  const [addons, setAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [date, setDate] = useState(minDate);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const priced = sizePrice(product.priceCents, size, product.compareAtCents);
  const addonSum = brand.addons.filter((addon) => addons.includes(addon.id)).reduce((sum, addon) => sum + addon.priceCents, 0);
  const total = useMemo(() => (priced.priceCents + addonSum) * quantity, [priced.priceCents, addonSum, quantity]);

  function addToCart(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < minDate || date > maxDate || isClosedDay(date)) {
      setError("Choose a delivery date within the next three weeks, and not Christmas Day.");
      return;
    }
    const cart = readBrowserCart();
    cart.lines.push({
      id: Math.random().toString(16).slice(2, 12),
      slug: product.slug,
      size,
      addonIds: addons,
      quantity,
      cardMessage: message.slice(0, 300),
    });
    cart.deliveryDate = date;
    writeBrowserCart(cart);
    setAdded(true);
    setError("");
    window.location.assign(sitePath("/cart"));
  }

  return (
    <form onSubmit={addToCart} className="space-y-6">
      {added ? (
        <p role="status" className="border border-pine bg-card px-4 py-3">
          {product.name} is in your cart. <a className="underline" href={sitePath("/cart")}>View cart</a>
        </p>
      ) : null}
      {error ? <p role="alert" className="border border-clay bg-card px-4 py-3 text-clay">{error}</p> : null}
      <fieldset>
        <legend className="label">Size</legend>
        <div className="grid gap-2">
          {brand.sizes.map((option) => {
            const optionPrice = sizePrice(product.priceCents, option.id, product.compareAtCents);
            const selected = size === option.id;
            return (
              <label key={option.id} className={`flex cursor-pointer items-start justify-between gap-3 border p-3 ${selected ? "border-pine bg-white" : "border-line bg-card"}`}>
                <span>
                  <input className="mr-2" type="radio" name="size" value={option.id} checked={selected} onChange={() => setSize(option.id)} />
                  <span className="font-semibold">{option.label}</span>
                  <span className="mt-1 block text-sm text-muted">{sizeDetail(product.category, option.id)}</span>
                </span>
                <span className="text-right">
                  <span className="block font-semibold">{formatAud(optionPrice.priceCents)}</span>
                  {optionPrice.compareAtCents ? <span className="text-sm text-muted line-through">{formatAud(optionPrice.compareAtCents)}</span> : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Add-ons</legend>
        <div className="grid gap-2">
          {brand.addons.map((addon) => (
            <label key={addon.id} className="flex items-start gap-3 border border-line bg-card p-3">
              <input
                type="checkbox"
                checked={addons.includes(addon.id)}
                onChange={(event) => {
                  setAddons((current) => (event.target.checked ? [...current, addon.id] : current.filter((id) => id !== addon.id)));
                }}
              />
              <span className="flex-1">
                <span className="font-semibold">{addon.name}</span>
                <span className="block text-sm text-muted">{addon.description}</span>
              </span>
              <span className="font-semibold">{formatAud(addon.priceCents)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="deliveryDate">Delivery date</label>
        <input className="field" id="deliveryDate" type="date" required min={minDate} max={maxDate} value={date} onChange={(event) => setDate(event.target.value)} />
        <p className="hint">One date covers the whole order. Outer suburbs may be next-day only. You will confirm the address at checkout.</p>
      </div>
      <div>
        <label className="label" htmlFor="cardMessage">Card message</label>
        <textarea className="field" id="cardMessage" maxLength={300} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="A line or two for the gift tag" />
        <p className="hint">{message.length}/300. The gift tag is included. A printed card is an add-on.</p>
      </div>
      <div className="flex items-end gap-3">
        <div>
          <label className="label" htmlFor="quantity">Quantity</label>
          <input className="field w-24" id="quantity" type="number" min={1} max={10} value={quantity} onChange={(event) => setQuantity(Math.min(10, Math.max(1, Number(event.target.value) || 1)))} />
        </div>
        <button className="btn btn-primary flex-1" type="submit">Add to cart · {formatAud(total)}</button>
      </div>
    </form>
  );
}
