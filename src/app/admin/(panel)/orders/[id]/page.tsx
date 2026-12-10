import { notFound } from "next/navigation";
import { formatAud, formatDateTime, formatLongDate } from "@/lib/format";
import { getOrder } from "@/lib/orders";
import { resendConfirmation, updateStatus } from "@/server/admin-actions";
import { orderStatuses } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrderAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const order = getOrder((await params).id);
  if (!order) notFound();
  const sp = await searchParams;
  return (
    <div className="max-w-3xl">
      <p className="eyebrow">{order.payment.mode === "demo" ? "Demo" : "Stripe test"}</p>
      <h1 className="mt-2 font-serif text-4xl">{order.number}</h1>
      <p className="mt-2 text-muted">Placed {formatDateTime(order.createdAt)} · {order.sender.email}</p>
      {sp.saved === "1" ? <p role="status" className="mt-3">Status updated.</p> : null}
      {sp.sent === "1" ? <p role="status" className="mt-3">Confirmation prepared again. {order.email.detail}</p> : null}
      <form action={updateStatus} className="mt-6 flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={order.id} />
        <label className="text-sm font-semibold">
          Status
          <select className="field mt-1" name="status" defaultValue={order.status}>
            {orderStatuses.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Update status</button>
      </form>
      <section className="mt-8">
        <h2 className="font-serif text-2xl">Recipient</h2>
        <p className="mt-2">
          {order.recipient.name}<br />
          {order.recipient.line1}{order.recipient.line2 ? `, ${order.recipient.line2}` : ""}<br />
          {order.recipient.suburb} {order.recipient.postcode}<br />
          {order.recipient.phone}<br />
          {formatLongDate(order.delivery.date)} · {formatAud(order.deliveryCents)}
        </p>
        {order.recipient.instructions ? <p className="mt-2">Note: {order.recipient.instructions}</p> : null}
      </section>
      <section className="mt-6">
        <h2 className="font-serif text-2xl">Sender</h2>
        <p className="mt-2">{order.sender.name}<br />{order.sender.email}<br />{order.sender.phone}</p>
      </section>
      <ul className="mt-6 divide-y divide-line">
        {order.lines.map((line, index) => (
          <li key={`${line.name}-${index}`} className="py-3">
            <div className="flex justify-between gap-4">
              <span>{line.name} · {line.sizeLabel} · Qty {line.quantity}</span>
              <span>{formatAud(line.lineTotalCents)}</span>
            </div>
            {line.cardMessage ? <p className="text-sm">Card: {line.cardMessage}</p> : null}
          </li>
        ))}
      </ul>
      <p className="mt-4 font-semibold">Total {formatAud(order.totalCents)} incl. GST ({formatAud(order.gstCents)})</p>
      <p className="mt-4 text-sm text-muted">Email: {order.email.mode}. {order.email.detail}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className="btn btn-line" href={`/admin/orders/${order.id}/email`}>View email</a>
        <form action={resendConfirmation}>
          <input type="hidden" name="id" value={order.id} />
          <button className="btn btn-line" type="submit">Prepare confirmation again</button>
        </form>
      </div>
    </div>
  );
}
