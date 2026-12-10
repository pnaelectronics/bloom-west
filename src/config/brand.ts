/**
 * Studio settings live here so a rename, a new phone number, or a new colour
 * does not mean hunting through the templates.
 * Banner wording and the live promo code are edited in the admin after launch.
 */
export const brand = {
  name: "Perth Petals",
  owner: "Phong Bui",
  tagline: "Fresh flowers, gathered for Perth doorsteps",
  description:
    "Perth Petals is a small flower studio in Perth, Western Australia. We hand-tie bouquets, plants and gift hampers and deliver them across Greater Perth.",
  phone: "08 6189 2740",
  phoneHref: "tel:+61861892740",
  email: "hello@perthpetals.example",
  street: "Murray Street",
  suburb: "Perth",
  state: "WA",
  postcode: "6000",
  addressNote: "Studio visits by appointment",
  deliveryArea: "Greater Perth",
  deliveryRegion: "Western Australia",
  country: "Australia",
  timezone: "Australia/Perth",
  currency: "AUD",
  gstPercent: 10,
  sameDayCutoffHour: 13,
  sameDayCutoffLabel: "1 pm AWST",
  /** Month-day pairs when the studio does not deliver. */
  closedMonthDays: ["12-25"],
  studioHours: "8 am – 5 pm AWST, seven days",
  colours: {
    paper: "#F3EEE4",
    paperDeep: "#E4DCCE",
    card: "#FBF8F2",
    ink: "#1C1915",
    pine: "#1B3A2F",
    pineSoft: "#2C5646",
    clay: "#7A3329",
    sand: "#B08968",
    line: "#DDD4C6",
    muted: "#5E584E",
    white: "#FFFFFF",
  },
  sizes: [
    { id: "standard", label: "Standard", multiplier: 1 },
    { id: "deluxe", label: "Deluxe", multiplier: 1.4 },
    { id: "premium", label: "Premium", multiplier: 1.85 },
  ],
  addons: [
    {
      id: "vase",
      name: "Glass vase",
      priceCents: 1800,
      description: "A clear cylinder, ready for water.",
    },
    {
      id: "chocolates",
      name: "Chocolates",
      priceCents: 2200,
      description: "A small box of milk chocolates.",
    },
    {
      id: "teddy",
      name: "Teddy bear",
      priceCents: 2500,
      description: "A soft honey-coloured bear, about 20 cm.",
    },
    {
      id: "card",
      name: "Greeting card",
      priceCents: 600,
      description: "Your message printed on a folded card. The gift tag is free.",
    },
  ],
  occasions: [
    { id: "birthday", label: "Birthday", blurb: "Bright bunches for another year around the sun." },
    { id: "love", label: "Love & Romance", blurb: "Roses and soft colour, sent because you mean it." },
    { id: "anniversary", label: "Anniversary", blurb: "A little ceremony for the years you have kept." },
    { id: "get-well", label: "Get Well", blurb: "Cheerful stems for someone on the mend." },
    { id: "sympathy", label: "Sympathy", blurb: "Quiet flowers, chosen with care." },
    { id: "thank-you", label: "Thank You", blurb: "A proper thank-you, not just a text." },
    { id: "new-baby", label: "New Baby", blurb: "Gentle colour for a brand-new household." },
    { id: "christmas", label: "Christmas", blurb: "Festive bunches and hampers for December tables." },
  ],
  flowers: [
    { id: "roses", label: "Roses" },
    { id: "lilies", label: "Lilies" },
    { id: "orchids", label: "Orchids" },
    { id: "sunflowers", label: "Sunflowers" },
    { id: "mixed", label: "Mixed" },
  ],
  categories: [
    { id: "bouquet", label: "Bouquets" },
    { id: "plant", label: "Plants" },
    { id: "hamper", label: "Gift hampers" },
  ],
  priceBands: [
    { id: "under-50", label: "Under $50", lede: "Posies, pots and small kindnesses." },
    { id: "50-80", label: "$50 – $80", lede: "The size most people send." },
    { id: "80-plus", label: "$80 and over", lede: "Statement bunches and hampers." },
  ],
  defaultPromo: {
    code: "FESTIVE10",
    percent: 10,
    active: true,
  },
} as const;

export type SizeId = (typeof brand.sizes)[number]["id"];
export type CategoryId = (typeof brand.categories)[number]["id"];
export type FlowerId = (typeof brand.flowers)[number]["id"];

const sizeCopy: Record<string, Record<SizeId, string>> = {
  plant: {
    standard: "A compact pot for a table or desk",
    deluxe: "A fuller plant in a larger pot",
    premium: "A statement plant",
  },
  hamper: {
    standard: "A thoughtful box",
    deluxe: "Extra treats beside the flowers",
    premium: "The full hamper",
  },
  bouquet: {
    standard: "A generous hand-tied size",
    deluxe: "More stems and a fuller face",
    premium: "Our largest arrangement",
  },
};

export function sizeDetail(category: string, sizeId: SizeId) {
  return (sizeCopy[category] ?? sizeCopy.bouquet)[sizeId];
}

export function isSizeId(value: string): value is SizeId {
  return brand.sizes.some((size) => size.id === value);
}

export function occasionById(id: string) {
  return brand.occasions.find((item) => item.id === id);
}

export function flowerById(id: string) {
  return brand.flowers.find((item) => item.id === id);
}

export function categoryById(id: string) {
  return brand.categories.find((item) => item.id === id);
}

export function priceBandById(id: string) {
  return brand.priceBands.find((item) => item.id === id);
}
