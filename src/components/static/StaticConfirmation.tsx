"use client";

import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { readLastDemoOrder, type DemoOrder } from "@/lib/browser-store";
import { formatAud, formatLongDate } from "@/lib/format";
import { sitePath } from "@/lib/paths";

export function StaticConfirmation() {
  const [order, setOrder] = useState<DemoOrder | null | undefined>(undefined);
  useEffect(() => setOrder(readLastDemoOrder()), []);
  if (order === undefined) return <div className="mx-auto max-w-3xl px-4 py-10">Loading confirmation…</div>;
  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl">No demo order in this browser</h1>
        <a className="btn btn-primary mt-6" href={sitePath("/shop")}>Browse the shop</a>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Demo order</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Thank you. {order.number} is confirmed.</h1>
      <p className="mt-4 text-lg">This confirmation is stored in this browser only. No email was sent and no card was charged.</p>
      <section className="mt-8 border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">Delivery</h2>
        <p className="mt-2">
          {formatLongDate(order.delivery.date)}
          <br />
          {order.recipient.name}
          <br />
          {order.recipient.line1}
          {order.recipient.line2 ? <><br />{order.recipient.line2}</> : null}
          <br />
          {order.recipient.suburb} {order.recipient.postcode}
          <br />
          {order.recipient.phone}
        </p>
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Items</h2>
        <ul className="mt-3 divide-y divide-line">
          {order.lines.map((line) => (
            <li key={`${line.slug}-${line.sizeLabel}`} className="py-3">
              <div className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold">{line.name}</span>
                  <span className="block text-sm text-muted">{line.sizeLabel} · Qty {line.quantity}</span>
                  {line.addons.length ? <span className="block text-sm text-muted">{line.addons.join(", ")}</span> : null}
                  {line.cardMessage ? <span className="mt-1 block text-sm">Card: {line.cardMessage}</span> : null}
                </span>
                <span>{formatAud(line.lineTotalCents)}</span>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatAud(order.subtotalCents)}</dd></div>
          {order.discountCents ? <div className="flex justify-between"><dt>Promo {order.promoCode}</dt><dd>−{formatAud(order.discountCents)}</dd></div> : null}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{formatAud(order.deliveryCents)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total, incl. GST</dt><dd>{formatAud(order.totalCents)}</dd></div>
          <div className="flex justify-between text-muted"><dt>GST included</dt><dd>{formatAud(order.gstCents)}</dd></div>
        </dl>
      </section>
      <p className="mt-8 text-sm text-muted">Questions? Call {brand.phone} or email {brand.email}.</p>
    </div>
  );
}
