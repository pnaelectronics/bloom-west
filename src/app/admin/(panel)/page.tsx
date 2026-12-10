import { listAllProducts } from "@/lib/catalog";
import { listMessages, listOrders } from "@/lib/orders";
import { formatAud, formatDateTime } from "@/lib/format";
import { paymentMode } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function AdminHome() {
  const products = listAllProducts();
  const orders = listOrders();
  const messages = listMessages();
  const mode = paymentMode();
  return (
    <div>
      <h1 className="font-serif text-4xl">Overview</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Payments: {mode === "test" ? "Stripe test mode" : mode === "demo" ? "Demo mode, no card charge" : "Blocked, the Stripe key is not a test key"}.
      </p>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="border border-line bg-card p-4"><dt className="text-sm text-muted">Products</dt><dd className="font-serif text-3xl">{products.length}</dd></div>
        <div className="border border-line bg-card p-4"><dt className="text-sm text-muted">Orders</dt><dd className="font-serif text-3xl">{orders.length}</dd></div>
        <div className="border border-line bg-card p-4"><dt className="text-sm text-muted">Messages</dt><dd className="font-serif text-3xl">{messages.length}</dd></div>
      </dl>
      <h2 className="mt-10 font-serif text-2xl">Recent orders</h2>
      <ul className="mt-3 divide-y divide-line">
        {orders.slice(0, 6).map((order) => (
          <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3">
            <a className="underline" href={`/admin/orders/${order.id}`}>{order.number}</a>
            <span>{order.recipient.name}</span>
            <span>{formatAud(order.totalCents)}</span>
            <span className="text-muted">{formatDateTime(order.createdAt)}</span>
          </li>
        ))}
        {orders.length === 0 ? <li className="py-3 text-muted">No orders yet.</li> : null}
      </ul>
    </div>
  );
}
