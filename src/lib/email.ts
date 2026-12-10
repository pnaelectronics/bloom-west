import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { brand } from "@/config/brand";
import { renderOrderEmail, renderOrderText } from "@/lib/email-template";
import type { Order } from "@/lib/types";

async function writeOutbox(order: Order, html: string, text: string) {
  const dir = path.join(process.cwd(), "data", "outbox");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${order.number}.html`), html, "utf8");
  await writeFile(path.join(dir, `${order.number}.txt`), text, "utf8");
}

export async function sendOrderEmail(order: Order): Promise<Order["email"]> {
  const html = renderOrderEmail(order);
  const text = renderOrderText(order);
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (apiKey && from) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [order.sender.email],
          subject: `Your ${brand.name} order ${order.number}`,
          html,
          text,
        }),
      });
      if (!response.ok) {
        await writeOutbox(order, html, text);
        return {
          mode: "failed",
          detail: "The email provider rejected the message. A copy was saved in the studio outbox.",
        };
      }
      return { mode: "sent", detail: `Sent to ${order.sender.email}.` };
    } catch {
      await writeOutbox(order, html, text);
      return { mode: "failed", detail: "The email could not be sent. A copy was saved in the studio outbox." };
    }
  }
  await writeOutbox(order, html, text);
  return {
    mode: "mock",
    detail: "No email provider is configured, so the confirmation was saved on the server instead of being sent.",
  };
}
