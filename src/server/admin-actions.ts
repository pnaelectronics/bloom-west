"use server";

import { redirect } from "next/navigation";
import { brand } from "@/config/brand";
import { clearAdminCookie, passwordMatches, requireAdmin, setAdminCookie } from "@/lib/auth";
import { getProductById, uniqueSlug } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { sendOrderEmail } from "@/lib/email";
import { getOrder, saveOrder, updateOrderStatus } from "@/lib/orders";
import { getBanner, saveBanner } from "@/lib/settings";
import { removeUploadIfUnused, safeImagePath, saveUploads } from "@/lib/uploads";
import { dollarsToCents } from "@/lib/format";
import type { Banner, FormState, OrderStatus, ProductImage } from "@/lib/types";
import { orderStatuses } from "@/lib/types";

function field(formData: FormData, name: string) {
  return String(formData.get(name) || "").trim();
}

export async function login(formData: FormData) {
  if (!process.env.ADMIN_PASSWORD || !(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16)) {
    redirect("/admin/login?error=config");
  }
  if (!passwordMatches(field(formData, "password"))) redirect("/admin/login?error=1");
  await setAdminCookie();
  redirect("/admin");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/admin/login");
}

function filesFrom(formData: FormData) {
  return formData.getAll("photos").filter((item): item is File => item instanceof File && item.size > 0);
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const existing = id ? getProductById(id) : null;
  if (id && !existing) return { errors: { form: "That product has already been removed." } };
  const name = field(formData, "name");
  const summary = field(formData, "summary");
  const description = field(formData, "description");
  const care = field(formData, "care");
  const slugInput = field(formData, "slug") || name;
  const category = field(formData, "category");
  const flower = field(formData, "flower");
  const price = dollarsToCents(field(formData, "price"));
  const compareRaw = field(formData, "compareAt");
  const compare = compareRaw ? dollarsToCents(compareRaw) : null;
  const selectedOccasions = new Set(
    formData.getAll("occasions").map(String).filter((item) => brand.occasions.some((occasion) => occasion.id === item)),
  );
  const previousOccasions = existing?.occasions ?? [];
  const occasions = [
    ...previousOccasions.filter((id) => selectedOccasions.has(id)),
    ...brand.occasions.map((occasion) => occasion.id).filter((id) => selectedOccasions.has(id) && !previousOccasions.includes(id)),
  ];
  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) errors.name = "Enter a name under 80 characters.";
  if (summary.length < 10 || summary.length > 180) errors.summary = "Write a short summary, between 10 and 180 characters.";
  if (description.length < 20 || description.length > 2000) errors.description = "Write a description between 20 and 2,000 characters.";
  if (care.length > 800) errors.care = "Keep the care notes under 800 characters.";
  if (!brand.categories.some((item) => item.id === category)) errors.category = "Choose a category.";
  if (!brand.flowers.some((item) => item.id === flower)) errors.flower = "Choose a flower type.";
  if (price == null || price < 1000 || price > 50000) errors.price = "Enter a Standard price between $10 and $500.";
  if (compareRaw && (compare == null || compare <= (price ?? 0))) errors.compareAt = "The was-price must be higher than the selling price.";
  if (selectedOccasions.size === 0) errors.occasions = "Choose at least one occasion.";

  const kept = new Set(formData.getAll("keep").map(String));
  const images: ProductImage[] = (existing?.images ?? []).filter((image) => kept.has(image.src));
  const extra = safeImagePath(field(formData, "extraImage"));
  if (field(formData, "extraImage") && !extra) errors.extraImage = "Image paths must start with /images/ or /uploads/.";
  if (extra) images.push({ src: extra, alt: `${name} photograph` });

  let uploaded: string[] = [];
  try {
    uploaded = await saveUploads(filesFrom(formData));
  } catch (error) {
    errors.photos = error instanceof Error ? error.message : "The photo could not be saved.";
  }
  for (const src of uploaded) images.push({ src, alt: `${name} photograph` });
  if (images.length === 0) errors.photos = errors.photos || "Add at least one photo.";
  if (Object.keys(errors).length) {
    for (const src of uploaded) await removeUploadIfUnused(src, existing?.id);
    return { errors };
  }

  const slug = uniqueSlug(slugInput, existing?.id);
  const now = new Date().toISOString();
  const db = getDb();
  const values = [
    slug,
    name,
    summary,
    description,
    care,
    price,
    compare,
    category,
    flower,
    JSON.stringify(occasions),
    JSON.stringify(images),
    formData.get("featured") ? 1 : 0,
    formData.get("active") ? 1 : 0,
    now,
  ];
  if (existing) {
    db.prepare(
      `UPDATE products SET slug=?, name=?, summary=?, description=?, care=?, price_cents=?, compare_at_cents=?,
        category=?, flower=?, occasions=?, images=?, featured=?, active=?, updated_at=? WHERE id=?`,
    ).run(...values, existing.id);
    const removed = existing.images.filter((image) => !images.some((keptImage) => keptImage.src === image.src));
    for (const image of removed) await removeUploadIfUnused(image.src, existing.id);
    redirect(`/admin/products/${existing.id}?saved=1`);
  }
  const result = db
    .prepare(
      `INSERT INTO products (slug, name, summary, description, care, price_cents, compare_at_cents, category, flower, occasions, images, featured, active, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(...values);
  redirect(`/admin/products/${Number(result.lastInsertRowid)}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const product = getProductById(id);
  if (!product) redirect("/admin/products");
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  for (const image of product.images) await removeUploadIfUnused(image.src, id);
  redirect("/admin/products?removed=1");
}

export async function saveBannerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const current = getBanner();
  const errors: Record<string, string> = {};
  const percent = Number(formData.get("promoPercent"));
  const banner: Banner = {
    eyebrow: field(formData, "eyebrow").slice(0, 60),
    title: field(formData, "title"),
    subtitle: field(formData, "subtitle"),
    ctaLabel: field(formData, "ctaLabel").slice(0, 40),
    ctaHref: field(formData, "ctaHref"),
    secondaryCtaLabel: field(formData, "secondaryCtaLabel").slice(0, 40),
    secondaryCtaHref: field(formData, "secondaryCtaHref"),
    image: current.image,
    imageAlt: field(formData, "imageAlt").slice(0, 180),
    promoCode: field(formData, "promoCode").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20),
    promoPercent: Number.isFinite(percent) ? Math.round(percent) : current.promoPercent,
    promoActive: Boolean(formData.get("promoActive")),
  };
  if (banner.title.length < 4 || banner.title.length > 120) errors.title = "Enter a title under 120 characters.";
  if (banner.subtitle.length < 10 || banner.subtitle.length > 400) errors.subtitle = "Enter a subtitle under 400 characters.";
  if (!banner.ctaLabel || !banner.ctaHref.startsWith("/")) errors.ctaHref = "The main button needs a label and a path starting with /.";
  if (!banner.secondaryCtaHref.startsWith("/")) errors.secondaryCtaHref = "The second link must start with /.";
  if (banner.promoPercent < 0 || banner.promoPercent > 80) errors.promoPercent = "Use a discount from 0 to 80 percent.";
  if (banner.promoActive && banner.promoCode.length < 3) errors.promoCode = "An active code needs at least 3 letters or numbers.";
  const uploaded = filesFrom(formData);
  const typed = field(formData, "image");
  try {
    const saved = await saveUploads(uploaded);
    if (saved[0]) banner.image = saved[0];
    else if (typed) {
      const safe = safeImagePath(typed);
      if (!safe) errors.image = "The image path must start with /images/ or /uploads/.";
      else banner.image = safe;
    }
  } catch (error) {
    errors.image = error instanceof Error ? error.message : "The photo could not be saved.";
  }
  if (!banner.imageAlt) banner.imageAlt = banner.title;
  if (Object.keys(errors).length) return { errors };
  if (current.image !== banner.image) await removeUploadIfUnused(current.image);
  saveBanner(banner);
  redirect("/admin/banner?saved=1");
}

export async function updateStatus(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  const status = field(formData, "status");
  if (!orderStatuses.some((item) => item.id === status)) redirect(`/admin/orders/${id}`);
  updateOrderStatus(id, status as OrderStatus);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function resendConfirmation(formData: FormData) {
  await requireAdmin();
  const order = getOrder(field(formData, "id"));
  if (!order) redirect("/admin/orders");
  order.email = await sendOrderEmail(order);
  saveOrder(order);
  redirect(`/admin/orders/${order.id}?sent=1`);
}
