import { brand } from "@/config/brand";
import { suburbFromKey, suburbs, type Suburb } from "@/config/suburbs";
import { formatLongDate } from "@/lib/format";

export type { Suburb };
export { suburbFromKey, suburbs };

export function addDays(ymd: string, days: number) {
  const [year, month, day] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function perthNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: brand.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = Number(read("hour"));
  const minute = Number(read("minute"));
  return {
    ymd: `${read("year")}-${read("month")}-${read("day")}`,
    minutes: hour * 60 + minute,
  };
}

export function isClosedDay(ymd: string) {
  const monthDay = ymd.slice(5);
  return brand.closedMonthDays.some((day) => day === monthDay);
}

export function cutoffMinutes() {
  return brand.sameDayCutoffHour * 60;
}

export function earliestDate(
  suburb: Pick<Suburb, "sameDay">,
  todayYmd: string,
  minutes: number,
  cutoff = cutoffMinutes(),
) {
  let ymd = !suburb.sameDay || minutes >= cutoff ? addDays(todayYmd, 1) : todayYmd;
  while (isClosedDay(ymd)) ymd = addDays(ymd, 1);
  return ymd;
}

export function latestDate(todayYmd: string) {
  return addDays(todayYmd, 21);
}

export function deliveryDateError(ymd: string, suburb: Suburb, todayYmd: string, minutes: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "Choose a delivery date.";
  if (isClosedDay(ymd)) return "We are closed on Christmas Day. Please choose another date.";
  const earliest = earliestDate(suburb, todayYmd, minutes);
  if (ymd < earliest) {
    return `The earliest we can deliver to ${suburb.suburb} is ${formatLongDate(earliest)}.`;
  }
  if (ymd > latestDate(todayYmd)) return "Please choose a date within the next three weeks.";
  return null;
}

export function deliveryWindowNote(suburb: Suburb, todayYmd: string, minutes: number) {
  const earliest = earliestDate(suburb, todayYmd, minutes);
  const when = formatLongDate(earliest);
  if (!suburb.sameDay) {
    return `${suburb.suburb} is on our next-day run. The earliest delivery is ${when}.`;
  }
  if (isClosedDay(todayYmd)) {
    return `The studio is closed today. The earliest delivery is ${when}.`;
  }
  if (minutes >= cutoffMinutes()) {
    return `Same-day ordering closed at ${brand.sameDayCutoffLabel}. The earliest delivery is ${when}.`;
  }
  return `Same-day delivery is open until ${brand.sameDayCutoffLabel}. The earliest delivery is ${when}.`;
}
