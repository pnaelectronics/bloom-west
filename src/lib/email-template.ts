import { brand } from "@/config/brand";
import { formatAud, formatLongDate } from "@/lib/format";
import type { Order } from "@/lib/types";

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderOrderEmail(order: Order) {
  const c = brand.colours;
  const rows = order.lines
    .map((line) => {
      const addons = line.addons.length
        ? `<div style="color:${c.muted};font-size:13px;">Add-ons: ${esc(line.addons.map((addon) => addon.name).join(", "))}</div>`
        : "";
      const message = line.cardMessage
        ? `<div style="margin-top:6px;font-size:13px;">Card: ${esc(line.cardMessage)}</div>`
        : "";
      return `<tr>
        <td style="padding:12px 0;border-bottom:1px solid ${c.line};">
          <strong>${esc(line.name)}</strong>
          <div style="color:${c.muted};font-size:13px;">${esc(line.sizeLabel)} · Qty ${line.quantity}</div>
          ${addons}${message}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid ${c.line};text-align:right;white-space:nowrap;">${esc(formatAud(line.lineTotalCents))}</td>
      </tr>`;
    })
    .join("");
  const discount = order.discountCents
    ? `<tr><td style="padding-top:8px;">Promo ${esc(order.promo?.code ?? "")}</td><td style="padding-top:8px;text-align:right;">−${esc(formatAud(order.discountCents))}</td></tr>`
    : "";
  return `<!doctype html>
<html lang="en-AU">
<body style="margin:0;background:${c.paper};color:${c.ink};font-family:Georgia,serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.paper};padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${c.card};border:1px solid ${c.line};">
        <tr><td style="background:${c.pine};color:${c.paper};padding:24px;">
          <div style="letter-spacing:0.16em;font-size:12px;text-transform:uppercase;">${esc(brand.name)}</div>
          <h1 style="margin:8px 0 0;font-weight:500;font-size:28px;">Order ${esc(order.number)}</h1>
        </td></tr>
        <tr><td style="padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;">
          <p style="margin-top:0;">Hello ${esc(order.sender.name)},</p>
          <p>Thank you for ordering with ${esc(brand.name)}. We will deliver to ${esc(order.recipient.name)} on ${esc(formatLongDate(order.delivery.date))}.</p>
          <p><strong>Deliver to</strong><br>
            ${esc(order.recipient.name)}<br>
            ${esc(order.recipient.line1)}<br>
            ${order.recipient.line2 ? `${esc(order.recipient.line2)}<br>` : ""}
            ${esc(order.recipient.suburb)} ${esc(order.recipient.postcode)}<br>
            ${esc(order.recipient.phone)}
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows}</table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
            <tr><td>Subtotal</td><td style="text-align:right;">${esc(formatAud(order.subtotalCents))}</td></tr>
            ${discount}
            <tr><td style="padding-top:4px;">Delivery</td><td style="padding-top:4px;text-align:right;">${esc(formatAud(order.deliveryCents))}</td></tr>
            <tr><td style="padding-top:8px;"><strong>Total, including GST</strong></td><td style="padding-top:8px;text-align:right;"><strong>${esc(formatAud(order.totalCents))}</strong></td></tr>
            <tr><td colspan="2" style="color:${c.muted};font-size:13px;padding-top:4px;">GST included ${esc(formatAud(order.gstCents))}</td></tr>
          </table>
          <p style="color:${c.muted};font-size:13px;">Prices are in Australian dollars and include GST. Questions? Call ${esc(brand.phone)} or email ${esc(brand.email)}.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function renderOrderText(order: Order) {
  const lines = [
    `${brand.name} — order ${order.number}`,
    ``,
    `Hello ${order.sender.name},`,
    `Thank you for your order. We will deliver to ${order.recipient.name} on ${formatLongDate(order.delivery.date)}.`,
    ``,
    `Deliver to:`,
    order.recipient.name,
    order.recipient.line1,
    order.recipient.line2,
    `${order.recipient.suburb} ${order.recipient.postcode}`,
    order.recipient.phone,
    order.recipient.instructions ? `Note: ${order.recipient.instructions}` : "",
    ``,
    ...order.lines.flatMap((line) => [
      `${line.name} (${line.sizeLabel}) × ${line.quantity} — ${formatAud(line.lineTotalCents)}`,
      line.addons.length ? `  Add-ons: ${line.addons.map((addon) => addon.name).join(", ")}` : "",
      line.cardMessage ? `  Card: ${line.cardMessage}` : "",
    ]),
    ``,
    `Subtotal: ${formatAud(order.subtotalCents)}`,
    order.discountCents ? `Promo ${order.promo?.code}: -${formatAud(order.discountCents)}` : "",
    `Delivery: ${formatAud(order.deliveryCents)}`,
    `Total including GST: ${formatAud(order.totalCents)}`,
    `GST included: ${formatAud(order.gstCents)}`,
    ``,
    `Questions? ${brand.phone} or ${brand.email}`,
  ];
  return lines.filter((line) => line !== "").join("\n");
}
