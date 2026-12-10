export type Suburb = {
  suburb: string;
  postcode: string;
  feeCents: number;
  sameDay: boolean;
};

/**
 * Sample delivery fees for Greater Perth. Fees are in cents and include GST.
 * Same-day suburbs can be delivered today when the order is in before the cutoff.
 * Edit this list to match the real run.
 */
export const suburbs: Suburb[] = [
  { suburb: "Applecross", postcode: "6153", feeCents: 1495, sameDay: true },
  { suburb: "Armadale", postcode: "6112", feeCents: 1995, sameDay: false },
  { suburb: "Bayswater", postcode: "6053", feeCents: 1395, sameDay: true },
  { suburb: "Canning Vale", postcode: "6155", feeCents: 1695, sameDay: true },
  { suburb: "Cannington", postcode: "6107", feeCents: 1495, sameDay: true },
  { suburb: "Claremont", postcode: "6010", feeCents: 1495, sameDay: true },
  { suburb: "Como", postcode: "6152", feeCents: 1395, sameDay: true },
  { suburb: "Cottesloe", postcode: "6011", feeCents: 1595, sameDay: true },
  { suburb: "Crawley", postcode: "6009", feeCents: 1295, sameDay: true },
  { suburb: "East Perth", postcode: "6004", feeCents: 995, sameDay: true },
  { suburb: "Fremantle", postcode: "6160", feeCents: 1695, sameDay: true },
  { suburb: "Highgate", postcode: "6003", feeCents: 995, sameDay: true },
  { suburb: "Innaloo", postcode: "6018", feeCents: 1495, sameDay: true },
  { suburb: "Joondalup", postcode: "6027", feeCents: 1995, sameDay: false },
  { suburb: "Leederville", postcode: "6007", feeCents: 1195, sameDay: true },
  { suburb: "Mandurah", postcode: "6210", feeCents: 2495, sameDay: false },
  { suburb: "Maylands", postcode: "6051", feeCents: 1295, sameDay: true },
  { suburb: "Midland", postcode: "6056", feeCents: 1795, sameDay: false },
  { suburb: "Morley", postcode: "6062", feeCents: 1495, sameDay: true },
  { suburb: "Mount Lawley", postcode: "6050", feeCents: 1195, sameDay: true },
  { suburb: "Nedlands", postcode: "6009", feeCents: 1395, sameDay: true },
  { suburb: "North Perth", postcode: "6006", feeCents: 1095, sameDay: true },
  { suburb: "Northbridge", postcode: "6003", feeCents: 995, sameDay: true },
  { suburb: "Perth", postcode: "6000", feeCents: 995, sameDay: true },
  { suburb: "Rockingham", postcode: "6168", feeCents: 2295, sameDay: false },
  { suburb: "Scarborough", postcode: "6019", feeCents: 1695, sameDay: true },
  { suburb: "South Perth", postcode: "6151", feeCents: 1295, sameDay: true },
  { suburb: "Subiaco", postcode: "6008", feeCents: 1295, sameDay: true },
  { suburb: "Victoria Park", postcode: "6100", feeCents: 1195, sameDay: true },
  { suburb: "West Perth", postcode: "6005", feeCents: 1095, sameDay: true },
];

export function suburbsSorted() {
  return [...suburbs].sort((a, b) => a.suburb.localeCompare(b.suburb, "en-AU"));
}

export function suburbFromKey(key: string) {
  const [suburb, postcode] = key.split("|");
  if (!suburb || !postcode) return undefined;
  return suburbs.find((item) => item.suburb === suburb && item.postcode === postcode);
}

export function suburbKey(suburb: Suburb) {
  return `${suburb.suburb}|${suburb.postcode}`;
}
