"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { suburbFromKey, suburbKey, suburbsSorted, type Suburb } from "@/config/suburbs";
import { deliveryWindowNote, earliestDate, latestDate } from "@/lib/delivery";
import { formatAud, formatLongDate } from "@/lib/format";
import { discountCents, resolvePromo, summarise } from "@/lib/pricing";
import { placeOrder, retryPayment } from "@/server/shop-actions";
import type { FormState, ResolvedLine } from "@/lib/types";
import { Totals } from "@/components/Totals";

const initialState: FormState = { errors: {} };

export function CheckoutForm({
  lines,
  promo,
  today,
  minutes,
  cutoffMinutes,
  initialDate,
  initialPromo,
  paymentMode,
  cancelledOrder,
  stripeFailed,
}: {
  lines: ResolvedLine[];
  promo: { code: string; percent: number; active: boolean };
  today: string;
  minutes: number;
  cutoffMinutes: number;
  initialDate: string;
  initialPromo: string;
  paymentMode: "demo" | "test" | "blocked";
  cancelledOrder: { id: string; number: string } | null;
  stripeFailed: boolean;
}) {
  const [state, action, pending] = useActionState(placeOrder, initialState);
  const [suburbId, setSuburbId] = useState("");
  const [filter, setFilter] = useState("");
  const [date, setDate] = useState(initialDate);
  const [promoCode, setPromoCode] = useState(initialPromo);
  const [messages, setMessages] = useState<Record<string, string>>(
    Object.fromEntries(lines.map((line) => [line.id, line.cardMessage])),
  );
  const zones = useMemo(() => suburbsSorted(), []);
  const suburb = suburbFromKey(suburbId);
  const sameDayEarliest = earliestDate({ sameDay: true }, today, minutes, cutoffMinutes);
  const visibleZones = zones.filter((zone) => {
    const query = filter.trim().toLowerCase();
    if (!query) return true;
    return zone.suburb.toLowerCase().includes(query) || zone.postcode.startsWith(query);
  });
  const earliest = suburb ? earliestDate(suburb, today, minutes, cutoffMinutes) : sameDayEarliest;
  const latest = latestDate(today);

  useEffect(() => {
    if (date && date < earliest) setDate(earliest);
  }, [date, earliest]);

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const promoResult = resolvePromo(promoCode, promo);
  const discount = promoResult.error ? 0 : discountCents(subtotal, promoResult.percent);
  const totals = summarise(subtotal, discount, suburb?.feeCents ?? 0);
  const errors = state.errors;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form action={action} className="space-y-8" noValidate>
        {cancelledOrder ? (
          <div className="border border-line bg-card p-4" role="status">
            <p>Payment for {cancelledOrder.number} was not completed. Your flowers have not been booked.</p>
            {stripeFailed ? <p className="mt-2">Stripe could not open a new test checkout. Check the test key and try again.</p> : null}
          </div>
        ) : null}
        {paymentMode === "demo" ? (
          <p className="border border-pine bg-card p-4" role="note">
            Demo checkout. No payment is taken until a Stripe test key is added. You will still get an order confirmation.
          </p>
        ) : null}
        {paymentMode === "blocked" ? (
          <p className="border border-clay bg-card p-4" role="alert">
            Stripe is configured with a key that is not a test key. No payment can be taken. Use an sk_test_ key, or remove the key to use demo checkout.
          </p>
        ) : null}
        {paymentMode === "test" ? (
          <p className="border border-line bg-card p-4">
            Card payment uses Stripe Checkout in test mode. Use the card 4242 4242 4242 4242. Nothing is charged for real.
          </p>
        ) : null}
        {Object.keys(errors).length > 0 ? (
          <div role="alert" className="border border-clay bg-card p-4">
            <p className="font-semibold">Please check the form.</p>
            <ul className="mt-2 list-disc pl-5">
              {Object.entries(errors).map(([key, message]) => (
                <li key={key}>{message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <section className="space-y-4">
          <h2 className="font-serif text-2xl">Delivery</h2>
          <div>
            <label className="label" htmlFor="suburbFilter">
              Find a suburb or postcode
            </label>
            <input
              id="suburbFilter"
              className="field"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Perth or 6000"
              autoComplete="off"
            />
          </div>
          <div>
            <label className="label" htmlFor="suburbKey">
              Suburb <span aria-hidden="true">*</span>
            </label>
            <select
              id="suburbKey"
              name="suburbKey"
              className="field"
              required
              value={suburbId}
              aria-invalid={Boolean(errors.suburb)}
              onChange={(event) => setSuburbId(event.target.value)}
            >
              <option value="">Choose a suburb</option>
              {(visibleZones.length ? visibleZones : zones).map((zone: Suburb) => (
                <option key={suburbKey(zone)} value={suburbKey(zone)}>
                  {zone.suburb} {zone.postcode} — {formatAud(zone.feeCents)}
                  {zone.sameDay ? "" : " · next day"}
                </option>
              ))}
            </select>
            {errors.suburb ? <p className="error">{errors.suburb}</p> : null}
            {suburb ? <p className="hint">{deliveryWindowNote(suburb, today, minutes)}</p> : (
              <p className="hint">Delivery fees include GST. The list is a sample of Greater Perth.</p>
            )}
          </div>
          <div>
            <label className="label" htmlFor="deliveryDate">
              Delivery date <span aria-hidden="true">*</span>
            </label>
            <input
              id="deliveryDate"
              name="deliveryDate"
              type="date"
              className="field"
              required
              min={earliest}
              max={latest}
              value={date}
              aria-invalid={Boolean(errors.date)}
              onChange={(event) => setDate(event.target.value)}
            />
            <p className="hint">Earliest: {formatLongDate(earliest)}. We are closed on Christmas Day.</p>
            {errors.date ? <p className="error">{errors.date}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="instructions">
              Delivery note
            </label>
            <textarea id="instructions" name="instructions" className="field" maxLength={240} placeholder="Gate code, or leave it in the shade" />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl">Recipient</h2>
          <Field name="recipientName" label="Name" autoComplete="shipping name" error={errors.recipientName} required />
          <Field name="recipientPhone" label="Phone" type="tel" autoComplete="shipping tel" error={errors.recipientPhone} required />
          <Field name="line1" label="Address" autoComplete="shipping address-line1" error={errors.line1} required />
          <Field name="line2" label="Address line 2" autoComplete="shipping address-line2" />
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl">Your details</h2>
          <Field name="senderName" label="Name" autoComplete="name" error={errors.senderName} required />
          <Field name="senderEmail" label="Email" type="email" autoComplete="email" error={errors.senderEmail} required />
          <Field name="senderPhone" label="Mobile" type="tel" autoComplete="tel" error={errors.senderPhone} required />
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl">Card message</h2>
          {lines.map((line) => (
            <div key={line.id}>
              <label className="label" htmlFor={`message_${line.id}`}>
                Message for {line.name}
              </label>
              <textarea
                id={`message_${line.id}`}
                name={`message_${line.id}`}
                className="field"
                maxLength={300}
                value={messages[line.id] ?? ""}
                onChange={(event) => setMessages((current) => ({ ...current, [line.id]: event.target.value }))}
              />
              <p className="hint">{(messages[line.id] ?? "").length}/300</p>
            </div>
          ))}
          {errors.card ? <p className="error">{errors.card}</p> : null}
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl">Promo code</h2>
          {promo.active ? (
            <p className="text-sm text-muted">
              {promo.code} takes {promo.percent}% off flowers and add-ons, not delivery.
            </p>
          ) : null}
          <label className="label" htmlFor="promoCode">
            Code
          </label>
          <input
            id="promoCode"
            name="promoCode"
            className="field max-w-xs"
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value)}
            autoComplete="off"
          />
          {errors.promo ? <p className="error">{errors.promo}</p> : null}
          {promoCode && !promoResult.error && promoResult.percent > 0 ? (
            <p className="hint">{promoResult.code} will be applied.</p>
          ) : null}
        </section>

        {errors.form ? <p role="alert" className="error">{errors.form}</p> : null}
        <button className="btn btn-primary w-full sm:w-auto" type="submit" disabled={pending || paymentMode === "blocked"}>
          {pending ? "Placing order…" : paymentMode === "test" ? "Continue to Stripe test checkout" : "Confirm demo order"}
        </button>
      </form>

      <aside className="border border-line bg-card p-5 lg:sticky lg:top-28">
        <h2 className="font-serif text-2xl">Your order</h2>
        <ul className="mt-4 space-y-4">
          {lines.map((line) => (
            <li key={line.id} className="text-sm">
              <p className="font-semibold">{line.name}</p>
              <p className="text-muted">
                {line.sizeLabel} · Qty {line.quantity}
              </p>
              {line.addons.length ? <p className="text-muted">{line.addons.map((addon) => addon.name).join(", ")}</p> : null}
              <p>{formatAud(line.lineTotalCents)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Totals
            subtotal={totals.subtotalCents}
            discount={totals.discountCents}
            delivery={suburb ? totals.deliveryCents : null}
            total={suburb ? totals.totalCents : totals.subtotalCents - totals.discountCents}
            gst={suburb ? totals.gstCents : Math.round((totals.subtotalCents - totals.discountCents) / 11)}
            promoCode={promoResult.code}
            deliveryLabel="Choose a suburb"
          />
        </div>
      </aside>

      {cancelledOrder && paymentMode === "test" ? (
        <form action={retryPayment} className="lg:col-span-2">
          <input type="hidden" name="orderId" value={cancelledOrder.id} />
          <button className="btn btn-line" type="submit">
            Try payment again for {cancelledOrder.number}
          </button>
        </form>
      ) : null}
    </div>
  );
}

function Field({
  name,
  label,
  error,
  type = "text",
  autoComplete,
  required = false,
}: {
  name: string;
  label: string;
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label} {required ? <span aria-hidden="true">*</span> : null}
      </label>
      <input id={name} name={name} type={type} className="field" autoComplete={autoComplete} required={required} aria-invalid={Boolean(error)} />
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
