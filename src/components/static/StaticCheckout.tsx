"use client";

import { useEffect, useMemo, useState } from "react";
import { brand } from "@/config/brand";
import { suburbFromKey, suburbKey, suburbsSorted, type Suburb } from "@/config/suburbs";
import { Totals } from "@/components/Totals";
import {
  placeDemoOrder,
  readBrowserCart,
  resolveBrowserLines,
  type BrowserCart,
} from "@/lib/browser-store";
import { cutoffMinutes, deliveryDateError, deliveryWindowNote, earliestDate, latestDate, perthNow } from "@/lib/delivery";
import { formatAud, formatLongDate } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import { discountCents, resolvePromo, summarise } from "@/lib/pricing";

export function StaticCheckout() {
  const [cart, setCart] = useState<BrowserCart | null>(null);
  const [suburbId, setSuburbId] = useState("");
  const [filter, setFilter] = useState("");
  const [date, setDate] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const clock = perthNow();
  const zones = useMemo(() => suburbsSorted(), []);

  useEffect(() => {
    const stored = readBrowserCart();
    setCart(stored);
    setPromoCode(stored.promoCode || "");
    setDate(stored.deliveryDate || earliestDate({ sameDay: true }, clock.ymd, clock.minutes, cutoffMinutes()));
    const lines = resolveBrowserLines(stored);
    setMessages(Object.fromEntries(lines.map((line) => [line.id, line.cardMessage])));
  }, [clock.minutes, clock.ymd]);

  if (!cart) return <div className="mx-auto max-w-6xl px-4 py-10">Loading checkout…</div>;
  const lines = resolveBrowserLines(cart);
  const suburb = suburbFromKey(suburbId);
  const sameDayEarliest = earliestDate({ sameDay: true }, clock.ymd, clock.minutes, cutoffMinutes());
  const earliest = suburb ? earliestDate(suburb, clock.ymd, clock.minutes, cutoffMinutes()) : sameDayEarliest;
  const visible = zones.filter((zone) => {
    const query = filter.trim().toLowerCase();
    if (!query) return true;
    return zone.suburb.toLowerCase().includes(query) || zone.postcode.startsWith(query);
  });
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const promo = resolvePromo(promoCode, {
    code: brand.defaultPromo.code,
    percent: brand.defaultPromo.percent,
    active: brand.defaultPromo.active,
  });
  const discount = promo.error ? 0 : discountCents(subtotal, promo.percent);
  const totals = summarise(subtotal, discount, suburb?.feeCents ?? 0);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) || "").trim();
    const nextErrors: Record<string, string> = {};
    const zone = suburbFromKey(value("suburbKey"));
    const chosenDate = value("deliveryDate");
    if (value("recipientName").length < 2) nextErrors.recipientName = "Enter the recipient’s name.";
    if (value("recipientPhone").replace(/\D/g, "").length < 8) nextErrors.recipientPhone = "Enter a phone number we can call on delivery.";
    if (value("line1").length < 4) nextErrors.line1 = "Enter the street address.";
    if (!zone) nextErrors.suburb = "Choose a suburb from the list.";
    if (zone) {
      const dateError = deliveryDateError(chosenDate, zone, clock.ymd, clock.minutes);
      if (dateError) nextErrors.date = dateError;
    }
    if (value("senderName").length < 2) nextErrors.senderName = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("senderEmail"))) nextErrors.senderEmail = "Enter an email for the confirmation.";
    if (value("senderPhone").replace(/\D/g, "").length < 8) nextErrors.senderPhone = "Enter your mobile number.";
    if (promoCode.trim() && promo.error) nextErrors.promo = promo.error;
    if (lines.length === 0) nextErrors.form = "Your cart is empty.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !zone) return;
    const nextCart = {
      ...cart!,
      lines: cart!.lines.map((line) => ({ ...line, cardMessage: (messages[line.id] || "").slice(0, 300) })),
      promoCode,
      deliveryDate: chosenDate,
    };
    placeDemoOrder({
      cart: nextCart,
      suburb: zone,
      date: chosenDate,
      promoCode,
      sender: { name: value("senderName"), email: value("senderEmail"), phone: value("senderPhone") },
      recipient: {
        name: value("recipientName"),
        phone: value("recipientPhone"),
        line1: value("line1"),
        line2: value("line2"),
        suburb: zone.suburb,
        postcode: zone.postcode,
        instructions: value("instructions").slice(0, 240),
      },
    });
    window.location.assign(sitePath("/order/confirmation"));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Checkout</h1>
      <p className="mt-3 max-w-2xl text-muted">Tell us where it is going, when it should arrive, and what the card should say. Prices include GST.</p>
      {lines.length === 0 ? (
        <p className="mt-8 text-lg">Your cart is empty. <a className="underline" href={sitePath("/shop")}>Browse the shop</a> first.</p>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <form onSubmit={submit} className="space-y-8" noValidate>
            <p className="border border-pine bg-card p-4" role="note">
              Demo checkout. No payment is taken. This test site never uses a real card or Stripe.
            </p>
            {Object.keys(errors).length > 0 ? (
              <div role="alert" className="border border-clay bg-card p-4">
                <p className="font-semibold">Please check the form.</p>
                <ul className="mt-2 list-disc pl-5">{Object.entries(errors).map(([key, message]) => <li key={key}>{message}</li>)}</ul>
              </div>
            ) : null}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl">Delivery</h2>
              <div>
                <label className="label" htmlFor="suburbFilter">Find a suburb or postcode</label>
                <input id="suburbFilter" className="field" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Perth or 6000" />
              </div>
              <div>
                <label className="label" htmlFor="suburbKey">Suburb</label>
                <select id="suburbKey" name="suburbKey" className="field" required value={suburbId} onChange={(event) => setSuburbId(event.target.value)}>
                  <option value="">Choose a suburb</option>
                  {(visible.length ? visible : zones).map((zone: Suburb) => (
                    <option key={suburbKey(zone)} value={suburbKey(zone)}>
                      {zone.suburb} {zone.postcode} — {formatAud(zone.feeCents)}{zone.sameDay ? "" : " · next day"}
                    </option>
                  ))}
                </select>
                {suburb ? <p className="hint">{deliveryWindowNote(suburb, clock.ymd, clock.minutes)}</p> : <p className="hint">Delivery fees include GST. The list is a sample of Greater Perth.</p>}
                {errors.suburb ? <p className="error">{errors.suburb}</p> : null}
              </div>
              <div>
                <label className="label" htmlFor="deliveryDate">Delivery date</label>
                <input id="deliveryDate" name="deliveryDate" type="date" className="field" required min={earliest} max={latestDate(clock.ymd)} value={date} onChange={(event) => setDate(event.target.value)} />
                <p className="hint">Earliest: {formatLongDate(earliest)}. We are closed on Christmas Day.</p>
                {errors.date ? <p className="error">{errors.date}</p> : null}
              </div>
              <div>
                <label className="label" htmlFor="instructions">Delivery note</label>
                <textarea id="instructions" name="instructions" className="field" maxLength={240} />
              </div>
            </section>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl">Recipient</h2>
              <Field name="recipientName" label="Name" />
              <Field name="recipientPhone" label="Phone" />
              <Field name="line1" label="Address" />
              <Field name="line2" label="Address line 2" />
            </section>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl">Your details</h2>
              <Field name="senderName" label="Name" />
              <Field name="senderEmail" label="Email" type="email" />
              <Field name="senderPhone" label="Mobile" />
            </section>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl">Card message</h2>
              {lines.map((line) => (
                <div key={line.id}>
                  <label className="label" htmlFor={`message_${line.id}`}>Message for {line.name}</label>
                  <textarea id={`message_${line.id}`} className="field" maxLength={300} value={messages[line.id] ?? ""} onChange={(event) => setMessages((current) => ({ ...current, [line.id]: event.target.value }))} />
                </div>
              ))}
            </section>
            <section className="space-y-3">
              <h2 className="font-serif text-2xl">Promo code</h2>
              <p className="text-sm text-muted">{brand.defaultPromo.code} takes {brand.defaultPromo.percent}% off flowers and add-ons, not delivery.</p>
              <label className="label" htmlFor="promoCode">Code</label>
              <input id="promoCode" className="field max-w-xs" value={promoCode} onChange={(event) => setPromoCode(event.target.value)} />
              {errors.promo ? <p className="error">{errors.promo}</p> : null}
            </section>
            <button className="btn btn-primary" type="submit">Confirm demo order</button>
          </form>
          <aside className="border border-line bg-card p-5 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl">Your order</h2>
            <ul className="mt-4 space-y-4 text-sm">
              {lines.map((line) => (
                <li key={line.id}>
                  <p className="font-semibold">{line.name}</p>
                  <p className="text-muted">{line.sizeLabel} · Qty {line.quantity}</p>
                  <p>{formatAud(line.lineTotalCents)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <Totals
                subtotal={totals.subtotalCents}
                discount={totals.discountCents}
                delivery={suburb ? totals.deliveryCents : null}
                total={suburb ? totals.totalCents : subtotal - discount}
                gst={suburb ? totals.gstCents : Math.round((subtotal - discount) / 11)}
                promoCode={promo.code}
                deliveryLabel="Choose a suburb"
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Field({ name, label, type = "text" }: { name: string; label: string; type?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} className="field" />
    </div>
  );
}
