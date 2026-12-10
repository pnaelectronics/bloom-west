import "server-only";

import { getDb } from "@/lib/db";
import { sendOrderEmail } from "@/lib/email";
import type { Order, OrderStatus } from "@/lib/types";

type Row = { payload: string };

function parse(row: Row | undefined) {
  if (!row) return null;
  try {
    return JSON.parse(row.payload) as Order;
  } catch {
    return null;
  }
}

export function getOrder(id: string) {
  const row = getDb().prepare("SELECT payload FROM orders WHERE id = ?").get(id) as Row | undefined;
  return parse(row);
}

export function listOrders(status = "") {
  const rows = (
    status
      ? getDb().prepare("SELECT payload FROM orders WHERE status = ? ORDER BY created_at DESC LIMIT 200").all(status)
      : getDb().prepare("SELECT payload FROM orders ORDER BY created_at DESC LIMIT 200").all()
  ) as Row[];
  return rows.flatMap((row) => {
    const order = parse(row);
    return order ? [order] : [];
  });
}

export function insertOrder(order: Order) {
  getDb()
    .prepare(
      `INSERT INTO orders (id, number, status, total_cents, sender_email, recipient_name, payload, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      order.id,
      order.number,
      order.status,
      order.totalCents,
      order.sender.email,
      order.recipient.name,
      JSON.stringify(order),
      order.createdAt,
    );
}

export function saveOrder(order: Order) {
  getDb()
    .prepare(
      `UPDATE orders
       SET status = ?, total_cents = ?, sender_email = ?, recipient_name = ?, payload = ?
       WHERE id = ?`,
    )
    .run(order.status, order.totalCents, order.sender.email, order.recipient.name, JSON.stringify(order), order.id);
}

export function deleteOrder(id: string) {
  getDb().prepare("DELETE FROM orders WHERE id = ?").run(id);
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  const order = getOrder(id);
  if (!order) return null;
  order.status = status;
  saveOrder(order);
  return order;
}

export async function markOrderPaid(orderId: string, sessionId: string) {
  const order = getOrder(orderId);
  if (!order || order.status === "cancelled") return order;
  let shouldSend = false;
  if (order.status === "pending_payment") {
    order.status = "confirmed";
    order.payment.paidAt = new Date().toISOString();
    order.payment.stripeSessionId = sessionId;
  }
  if (order.email.mode === "pending") {
    order.email = { mode: "sending", detail: "Sending confirmation" };
    shouldSend = true;
  }
  saveOrder(order);
  if (shouldSend) {
    order.email = await sendOrderEmail(order);
    saveOrder(order);
  }
  return order;
}

export function listMessages() {
  return getDb()
    .prepare("SELECT id, name, email, phone, body, created_at FROM messages ORDER BY id DESC LIMIT 100")
    .all() as {
    id: number;
    name: string;
    email: string;
    phone: string;
    body: string;
    created_at: string;
  }[];
}

export function insertMessage(input: { name: string; email: string; phone: string; body: string }) {
  getDb()
    .prepare("INSERT INTO messages (name, email, phone, body, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(input.name, input.email, input.phone, input.body, new Date().toISOString());
}
