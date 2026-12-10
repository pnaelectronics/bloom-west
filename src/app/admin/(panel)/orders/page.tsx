import Link from "next/link";
import { formatAud, formatDateTime } from "@/lib/format";
import { listOrders } from "@/lib/orders";
import { orderStatuses } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const status = String((await searchParams).status || "");
  const known = orderStatuses.some((item) => item.id === status);
  const orders = listOrders(known ? status : "");
  return (
    <div>
      <h1 className="font-serif text-4xl">Orders</h1>
      <nav className="mt-4 flex flex-wrap gap-3 text-sm" aria-label="Filter orders">
        <Link className="underline" href="/admin/orders">All</Link>
        {orderStatuses.map((item) => (
          <a key={item.id} className="underline" href={`/admin/orders?status=${item.id}`}>{item.label}</a>
        ))}
      </nav>
      <ul className="mt-6 divide-y divide-line">
        {orders.map((order) => (
          <li key={order.id} className="grid gap-1 py-3 sm:grid-cols-5 sm:items-center">
            <a className="underline" href={`/admin/orders/${order.id}`}>{order.number}</a>
            <span>{order.recipient.name}</span>
            <span>{order.recipient.suburb}</span>
            <span>{formatAud(order.totalCents)}</span>
            <span className="text-muted">{orderStatuses.find((item) => item.id === order.status)?.label} · {formatDateTime(order.createdAt)}</span>
          </li>
        ))}
        {orders.length === 0 ? <li className="py-4 text-muted">No orders in this view.</li> : null}
      </ul>
    </div>
  );
}
