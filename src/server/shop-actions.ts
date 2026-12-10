"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { brand, isSizeId } from "@/config/brand";
import { clearCart, newLineId, readCart, writeCart } from "@/lib/cart";
import { getProductBySlug, resolveLines } from "@/lib/catalog";
import { deliveryDateError, earliestDate, isClosedDay, latestDate, perthNow, suburbFromKey } from "@/lib/delivery";
import { sendOrderEmail } from "@/lib/email";
import { deleteOrder, getOrder, insertMessage, insertOrder, saveOrder } from "@/lib/orders";
import { discountCents, resolvePromo, summarise } from "@/lib/pricing";
import { getBanner, nextOrderNumber } from "@/lib/settings";
import { siteUrl, paymentMode } from "@/lib/site";
import { buildStripeLineItems } from "@/lib/stripe-lines";
import type { FormState, Order } from "@/lib/types";

function field(formData: FormData, name: string) {
  return String(formData.get(name) || "").trim();
}

export async function addToCart(formData: FormData) {
  const slug = field(formData, "slug");
  const product = getProductBySlug(slug);
  if (!product || !product.active) redirect("/shop");
  const size = field(formData, "size");
  if (!isSizeId(size)) redirect(`/product/${slug}?error=size`);
  const quantity = Math.min(10, Math.max(1, Math.floor(Number(formData.get("quantity") || 1))));
  const cardMessage = field(formData, "cardMessage").slice(0, 300);
  const date = field(formData, "deliveryDate");
  const addonIds = formData.getAll("addons").map(String).filter((id) => brand.addons.some((addon) => addon.id === id));
  const clock = perthNow();
  const earliest = earliestDate({ sameDay: true }, clock.ymd, clock.minutes);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < earliest || date > latestDate(clock.ymd) || isClosedDay(date)) {
    redirect(`/product/${slug}?error=date`);
  }
  const cart = await readCart();
  cart.lines.push({ id: newLineId(), productId: product.id, size, addonIds, quantity, cardMessage });
  cart.deliveryDate = date;
  await writeCart(cart);
  redirect(`/product/${slug}?added=1`);
}

export async function updateQuantity(formData: FormData) {
  const lineId = field(formData, "lineId");
  const quantity = Math.floor(Number(formData.get("quantity") || 0));
  const cart = await readCart();
  const line = cart.lines.find((item) => item.id === lineId);
  if (!line) redirect("/cart");
  if (quantity <= 0) cart.lines = cart.lines.filter((item) => item.id !== lineId);
  else line.quantity = Math.min(10, quantity);
  await writeCart(cart);
  redirect("/cart");
}

export async function removeLine(formData: FormData) {
  const lineId = field(formData, "lineId");
  const cart = await readCart();
  cart.lines = cart.lines.filter((item) => item.id !== lineId);
  await writeCart(cart);
  redirect("/cart");
}

function phoneOk(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function emailOk(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function startStripeCheckout(order: Order) {
  const key = process.env.STRIPE_SECRET_KEY || "";
  if (!key.startsWith("sk_test_")) throw new Error("Stripe is not in test mode.");
  const stripe = new Stripe(key);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.sender.email,
    client_reference_id: order.id,
    metadata: { orderId: order.id },
    success_url: `${siteUrl()}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/checkout?cancelled=${order.id}`,
    line_items: buildStripeLineItems(order),
    custom_text: {
      submit: {
        message: `${brand.name} will deliver this order. This Stripe checkout is in test mode and does not take a live payment.`,
      },
    },
  });
  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  order.payment.stripeSessionId = session.id;
  saveOrder(order);
  return session.url;
}

export async function placeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const cart = await readCart();
  const lines = resolveLines(cart.lines);
  if (lines.length === 0) return { errors: { form: "Your cart is empty." } };
  if (lines.some((line) => !line.available)) {
    return { errors: { form: "Something in the cart is no longer available. Remove it and try again." } };
  }
  const mode = paymentMode();
  if (mode === "blocked") {
    return {
      errors: {
        form: "Stripe is configured with a key that is not a test key. Remove it, or set an sk_test_ key. No payment was attempted.",
      },
    };
  }

  const recipient = {
    name: field(formData, "recipientName"),
    phone: field(formData, "recipientPhone"),
    line1: field(formData, "line1"),
    line2: field(formData, "line2"),
    instructions: field(formData, "instructions").slice(0, 240),
  };
  const sender = {
    name: field(formData, "senderName"),
    email: field(formData, "senderEmail"),
    phone: field(formData, "senderPhone"),
  };
  const suburb = suburbFromKey(field(formData, "suburbKey"));
  const date = field(formData, "deliveryDate");
  const clock = perthNow();
  const errors: Record<string, string> = {};
  if (recipient.name.length < 2) errors.recipientName = "Enter the recipient’s name.";
  if (!phoneOk(recipient.phone)) errors.recipientPhone = "Enter a phone number we can call on delivery.";
  if (recipient.line1.length < 4) errors.line1 = "Enter the street address.";
  if (!suburb) errors.suburb = "Choose a suburb from the list.";
  if (suburb) {
    const dateError = deliveryDateError(date, suburb, clock.ymd, clock.minutes);
    if (dateError) errors.date = dateError;
  } else if (!date) errors.date = "Choose a delivery date.";
  if (sender.name.length < 2) errors.senderName = "Enter your name.";
  if (!emailOk(sender.email)) errors.senderEmail = "Enter an email for the confirmation.";
  if (!phoneOk(sender.phone)) errors.senderPhone = "Enter your mobile number.";

  const banner = getBanner();
  const promo = resolvePromo(field(formData, "promoCode"), {
    code: banner.promoCode,
    percent: banner.promoPercent,
    active: banner.promoActive,
  });
  if (promo.error) errors.promo = promo.error;

  const messages = lines.map((line) => ({
    id: line.id,
    message: field(formData, `message_${line.id}`).slice(0, 400),
  }));
  if (messages.some((item) => item.message.length > 300)) errors.card = "Card messages can be up to 300 characters.";
  if (Object.keys(errors).length || !suburb) return { errors };

  const pricedLines = lines.map((line) => {
    const message = messages.find((item) => item.id === line.id)?.message ?? "";
    return { ...line, cardMessage: message };
  });
  const subtotal = pricedLines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const discount = discountCents(subtotal, promo.percent);
  const totals = summarise(subtotal, discount, suburb.feeCents);
  const order: Order = {
    id: randomBytes(12).toString("hex"),
    number: nextOrderNumber(),
    status: mode === "test" ? "pending_payment" : "confirmed",
    createdAt: new Date().toISOString(),
    sender,
    recipient: {
      ...recipient,
      suburb: suburb.suburb,
      postcode: suburb.postcode,
    },
    delivery: { date, feeCents: suburb.feeCents, sameDay: suburb.sameDay },
    lines: pricedLines.map((line) => ({
      name: line.name,
      slug: line.slug,
      image: line.image,
      sizeLabel: line.sizeLabel,
      quantity: line.quantity,
      unitPriceCents: line.unitPriceCents,
      addons: line.addons.map((addon) => ({ name: addon.name, priceCents: addon.priceCents })),
      cardMessage: line.cardMessage,
      lineTotalCents: line.lineTotalCents,
    })),
    promo: promo.percent > 0 ? { code: promo.code, percent: promo.percent, discountCents: discount } : null,
    subtotalCents: totals.subtotalCents,
    discountCents: totals.discountCents,
    deliveryCents: totals.deliveryCents,
    totalCents: totals.totalCents,
    gstCents: totals.gstCents,
    payment: { mode: mode === "test" ? "stripe" : "demo", stripeSessionId: null, paidAt: null },
    email: { mode: "pending", detail: "" },
  };

  if (mode === "demo") {
    order.payment.paidAt = order.createdAt;
    order.email = await sendOrderEmail(order);
    insertOrder(order);
    await clearCart();
    redirect(`/order/${order.id}`);
  }

  insertOrder(order);
  await clearCart();
  let checkoutUrl = "";
  try {
    checkoutUrl = await startStripeCheckout(order);
  } catch {
    deleteOrder(order.id);
    await writeCart(cart);
    return { errors: { form: "Stripe could not start the test checkout. Nothing was charged, and your cart is still here." } };
  }
  redirect(checkoutUrl);
}

export async function retryPayment(formData: FormData) {
  const order = getOrder(field(formData, "orderId"));
  if (!order || order.status !== "pending_payment") redirect("/cart");
  let checkoutUrl = "";
  try {
    checkoutUrl = await startStripeCheckout(order);
  } catch {
    redirect(`/checkout?cancelled=${order.id}&stripe=failed`);
  }
  redirect(checkoutUrl);
}

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  if (field(formData, "website")) redirect("/contact?sent=1");
  const name = field(formData, "name");
  const email = field(formData, "email");
  const phone = field(formData, "phone");
  const body = field(formData, "body");
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Enter your name.";
  if (!emailOk(email)) errors.email = "Enter a valid email.";
  if (phone && !phoneOk(phone)) errors.phone = "That phone number looks short.";
  if (body.length < 10) errors.body = "Tell us a little more.";
  if (body.length > 2000) errors.body = "Please keep the message under 2,000 characters.";
  if (Object.keys(errors).length) return { errors };
  insertMessage({ name, email, phone, body });
  redirect("/contact?sent=1");
}
