import { brand } from "@/config/brand";
import type { Banner } from "@/lib/types";

export function defaultBanner(): Banner {
  return {
    eyebrow: "Christmas delivery",
    title: "Something beautiful for the table this Christmas.",
    subtitle: `Hand-tied flowers from a small Perth studio. Order before ${brand.sameDayCutoffLabel} for same-day delivery across ${brand.deliveryArea}.`,
    ctaLabel: "Shop Christmas flowers",
    ctaHref: "/shop?occasion=christmas",
    secondaryCtaLabel: "Browse the shop",
    secondaryCtaHref: "/shop",
    image: "/images/hero.jpg",
    imageAlt: "A peach and white bouquet in a glass vase on a wooden table",
    promoCode: brand.defaultPromo.code,
    promoPercent: brand.defaultPromo.percent,
    promoActive: brand.defaultPromo.active,
  };
}

export const bestSellerSlugs = ["swan-river-reds", "december-hearth", "stargazer-lane", "freo-gold"];

export const occasionArt: Record<string, { src: string; alt: string }> = {
  birthday: { src: "/images/mixed-bright.jpg", alt: "A bright mixed bouquet" },
  love: { src: "/images/roses-red.jpg", alt: "A bunch of red roses" },
  anniversary: { src: "/images/orchids.jpg", alt: "Pink orchid flowers" },
  "get-well": { src: "/images/yellow.jpg", alt: "A yellow bouquet" },
  sympathy: { src: "/images/sympathy.jpg", alt: "A soft peach and cream bouquet" },
  "thank-you": { src: "/images/sunflowers.jpg", alt: "Sunflowers in a bunch" },
  "new-baby": { src: "/images/baby.jpg", alt: "A soft pink bouquet" },
  christmas: { src: "/images/christmas.jpg", alt: "A festive flower arrangement" },
};

export const flowerArt: Record<string, { src: string; alt: string }> = {
  roses: { src: "/images/roses-pink.jpg", alt: "Pink roses" },
  lilies: { src: "/images/lilies-pink.jpg", alt: "Pink lilies" },
  orchids: { src: "/images/orchids-white.jpg", alt: "White orchids" },
  sunflowers: { src: "/images/sunflowers-close.jpg", alt: "A close view of sunflowers" },
  mixed: { src: "/images/mixed.jpg", alt: "A mixed bouquet" },
};

export const reviews = [
  {
    quote: "I ordered the lilies at lunchtime and they were on the table before tea. They still looked proud three days later.",
    name: "Amira K.",
    place: "Mount Lawley",
  },
  {
    quote: "The card was written neatly and the bunch matched the picture. It saved Christmas Eve.",
    name: "Joel P.",
    place: "Fremantle",
  },
  {
    quote: "Deluxe was properly bigger, not just a taller wrap. Mum noticed.",
    name: "Priya S.",
    place: "Subiaco",
  },
  {
    quote: "The sympathy flowers were calm and lovely. The driver was kind at the door.",
    name: "Helen R.",
    place: "Victoria Park",
  },
];

export const trustPoints = [
  {
    title: "Same-day delivery",
    body: `Order before ${brand.sameDayCutoffLabel} and we deliver across inner ${brand.deliveryArea} today. Outer suburbs go on the next-day run.`,
  },
  {
    title: "Freshness guarantee",
    body: "Stems are cut the morning they travel. If a bunch arrives tired, we replace it.",
  },
  {
    title: "Secure checkout",
    body: "Card payments are taken by Stripe, and we never store your card number. If Stripe is not connected, checkout says it is a demo and does not charge a card.",
  },
];
