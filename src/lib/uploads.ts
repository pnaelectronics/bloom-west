import "server-only";

import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { listAllProducts } from "@/lib/catalog";
import { getBanner } from "@/lib/settings";

const types: Record<string, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function looksLike(buffer: Buffer, ext: string) {
  if (ext === "jpg") return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (ext === "png") return buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (ext === "webp") {
    return buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

export function safeImagePath(src: string) {
  if (!src.startsWith("/images/") && !src.startsWith("/uploads/")) return null;
  if (src.includes("..") || src.includes("\\")) return null;
  return src;
}

export function uploadDiskPath(src: string) {
  if (!src.startsWith("/uploads/")) return null;
  const base = path.basename(src);
  if (`/uploads/${base}` !== src || !/^[\w.-]+$/.test(base)) return null;
  return path.join(process.cwd(), "public", "uploads", base);
}

export async function saveUploads(files: File[]) {
  const saved: string[] = [];
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  for (const file of files) {
    if (!file || file.size === 0) continue;
    if (file.size > 4 * 1024 * 1024) throw new Error("Each photo must be under 4 MB.");
    const ext = types[file.type];
    if (!ext) throw new Error("Use a JPG, PNG or WebP photo.");
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!looksLike(buffer, ext)) throw new Error("That file does not look like a photo.");
    const filename = `${randomBytes(16).toString("hex")}.${ext}`;
    await writeFile(path.join(dir, filename), buffer);
    saved.push(`/uploads/${filename}`);
  }
  return saved;
}

export function imageInUse(src: string, exceptProductId?: number) {
  if (!src.startsWith("/uploads/")) return true;
  if (getBanner().image === src) return true;
  return listAllProducts().some(
    (product) => product.id !== exceptProductId && product.images.some((image) => image.src === src),
  );
}

export async function removeUploadIfUnused(src: string, exceptProductId?: number) {
  const disk = uploadDiskPath(src);
  if (!disk || imageInUse(src, exceptProductId)) return;
  await unlink(disk).catch(() => undefined);
}
