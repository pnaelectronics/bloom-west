import assert from "node:assert/strict";
import { addDays, deliveryDateError, earliestDate, isClosedDay, perthNow } from "../src/lib/delivery";
import { suburbs } from "../src/config/suburbs";
import { allocateDiscount, discountCents, sizePrice, summarise } from "../src/lib/pricing";
import { buildStripeLineItems, stripeItemsTotal } from "../src/lib/stripe-lines";
import type { Order } from "../src/lib/types";

const cutoff = 13 * 60;
const perth = suburbs.find((item) => item.suburb === "Perth");
const mandurah = suburbs.find((item) => item.suburb === "Mandurah");
assert.ok(perth && mandurah);

assert.equal(earliestDate(perth, "2026-12-10", 12 * 60, cutoff), "2026-12-10");
assert.equal(earliestDate(perth, "2026-12-10", 13 * 60, cutoff), "2026-12-11");
assert.equal(earliestDate(mandurah, "2026-12-10", 10 * 60, cutoff), "2026-12-11");
assert.equal(earliestDate(perth, "2026-12-25", 10 * 60, cutoff), "2026-12-26");
assert.equal(earliestDate(perth, "2026-12-24", 15 * 60, cutoff), "2026-12-26");
assert.equal(earliestDate(mandurah, "2026-12-24", 10 * 60, cutoff), "2026-12-26");
assert.equal(isClosedDay("2026-12-25"), true);
assert.equal(addDays("2026-12-31", 1), "2027-01-01");

const noonPerth = new Date("2026-12-10T04:00:00.000Z");
const onePmPerth = new Date("2026-12-10T05:00:00.000Z");
assert.equal(perthNow(noonPerth).ymd, "2026-12-10");
assert.equal(perthNow(noonPerth).minutes, 12 * 60);
assert.equal(perthNow(onePmPerth).minutes, 13 * 60);

assert.equal(deliveryDateError("2026-12-25", perth, "2026-12-20", 10 * 60), "We are closed on Christmas Day. Please choose another date.");
assert.equal(deliveryDateError("2026-12-10", mandurah, "2026-12-10", 9 * 60)?.includes("Mandurah"), true);

assert.equal(sizePrice(7900, "standard", 9600).priceCents, 7900);
assert.equal(sizePrice(7900, "deluxe", 9600).priceCents, 11100);
assert.equal(sizePrice(7900, "premium", null).priceCents, 14600);
assert.equal(sizePrice(7950, "standard", null).priceCents, 7950);

assert.equal(discountCents(10000, 10), 1000);
const totals = summarise(10000, 1000, 995);
assert.equal(totals.totalCents, 9995);
assert.equal(totals.gstCents, 909);

const shares = allocateDiscount([5000, 3000, 2000], 1000);
assert.equal(shares.reduce((sum, value) => sum + value, 0), 1000);
assert.ok(shares.every((share, index) => share <= [5000, 3000, 2000][index]));

const order = {
  lines: [
    { name: "A", sizeLabel: "Standard", quantity: 1, lineTotalCents: 5000, addons: [], slug: "a" },
    { name: "B", sizeLabel: "Deluxe", quantity: 2, lineTotalCents: 4000, addons: [{ name: "Vase", priceCents: 1800 }], slug: "b" },
  ],
  discountCents: 900,
  deliveryCents: 995,
  totalCents: 5000 + 4000 - 900 + 995,
  recipient: { suburb: "Perth" },
} as Order;
assert.equal(stripeItemsTotal(order), order.totalCents);
assert.equal(buildStripeLineItems(order).length, 3);

console.log("logic tests passed");
