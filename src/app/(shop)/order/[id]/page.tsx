import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Stripe from "stripe";
import { brand } from "@/config/brand";
import { formatAud, formatDateTime, formatLongDate } from "@/lib/format";
import { getOrder, markOrderPaid } from "@/lib/orders";
import { orderStatuses } from "@/lib/types";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  let order = getOrder(id);
  if (!order) notFound();
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : "";
  if (sessionId && order.payment.mode === "stripe" && process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.orderId === order.id && session.payment_status === "paid") {
      order = (await markOrderPaid(order.id, session.id)) ?? order;
    }
  }
  const status = orderStatuses.find((item) => item.id === order.status)?.label ?? order.status;
  const emailNote =
    order.email.mode === "sent"
      ? order.email.detail
      : order.email.mode === "mock"
        ? "A confirmation email was prepared and saved on the server. No email provider is configured, so it was not sent."
        : order.email.mode === "failed"
          ? order.email.detail
          : order.status === "pending_payment"
            ? "We will email you once the payment is confirmed."
            : "The confirmation email is being prepared.";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">{order.payment.mode === "demo" ? "Demo order" : "Order"}</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Thank you. {order.number} is {status.toLowerCase()}.</h1>
      <p className="mt-4 text-lg">{emailNote}</p>
      {order.payment.mode === "demo" ? (
        <p className="mt-3 text-sm text-muted">No card was charged. This confirmation is the demo-mode receipt.</p>
      ) : null}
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
        {order.recipient.instructions ? <p className="mt-2 text-sm">Note: {order.recipient.instructions}</p> : null}
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Items</h2>
        <ul className="mt-3 divide-y divide-line">
          {order.lines.map((line, index) => (
            <li key={`${line.slug}-${index}`} className="py-3">
              <div className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold">{line.name}</span>
                  <span className="block text-sm text-muted">{line.sizeLabel} · Qty {line.quantity}</span>
                  {line.addons.length ? <span className="block text-sm text-muted">{line.addons.map((addon) => addon.name).join(", ")}</span> : null}
                  {line.cardMessage ? <span className="mt-1 block text-sm">Card: {line.cardMessage}</span> : null}
                </span>
                <span>{formatAud(line.lineTotalCents)}</span>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatAud(order.subtotalCents)}</dd></div>
          {order.discountCents ? <div className="flex justify-between"><dt>Promo {order.promo?.code}</dt><dd>−{formatAud(order.discountCents)}</dd></div> : null}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{formatAud(order.deliveryCents)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total, incl. GST</dt><dd>{formatAud(order.totalCents)}</dd></div>
          <div className="flex justify-between text-muted"><dt>GST included</dt><dd>{formatAud(order.gstCents)}</dd></div>
        </dl>
      </section>
      <p className="mt-8 text-sm text-muted">
        Questions about this order? Call {brand.phone} or email {brand.email}. Placed {formatDateTime(order.createdAt)}.
      </p>
    </div>
  );
}
