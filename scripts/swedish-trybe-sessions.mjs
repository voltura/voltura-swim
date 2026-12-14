import { addDays, localClock } from "../src/availability.ts";

const sites = new Map([
  ["qualityhotelthebox.try.be", "9a336301-9c30-404a-9750-a8b14a29e383"],
  ["frosoparkhotel.try.be", "9b75f06e-7a06-4c22-9b4f-c9e5f940dde9"],
  ["stenungsbaden.try.be", "9b9b9931-3221-4db5-a04c-95d58b44e0ba"],
]);
const validDate = date => /^20\d{2}-\d{2}-\d{2}$/u.test(date) && Number.isFinite(Date.parse(date)) &&
  new Date(date).toISOString().slice(0,10) === date;

export async function readSwedishTrybeSessions(url) {
  const target = new URL(url);
  const site = sites.get(target.hostname);
  const first = target.searchParams.get("date_from"), last = target.searchParams.get("date_to");
  if (!site || !new RegExp(`^/shop/item-availability/sessions/${site}/[0-9a-f]{24}$`, "u").test(target.pathname) ||
      target.protocol !== "https:" || target.port || target.username || target.password || target.hash ||
      target.searchParams.size !== 3 || target.searchParams.get("quantity") !== "1" ||
      !validDate(first) || !validDate(last) || last < first || last > addDays(first,13)) {
    throw Error("Unexpected Swedish spa sessions URL");
  }
  const response = await fetch(url,{ method:"GET",headers:{Accept:"application/json"},redirect:"error",credentials:"omit",
    signal:AbortSignal.timeout(8000) });
  if (response.status !== 200 || response.url !== url || response.redirected ||
    !/^application\/json(?:;|$)/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Unexpected Swedish spa sessions response");
  }
  const reader = response.body?.getReader();
  if (!reader) throw Error("Missing Swedish spa sessions body");
  let total=0;
  const parts=[];
  try {
    for (let next; !(next=await reader.read()).done;) {
      total+=next.value.byteLength;
      if (total>120_000) {
        await reader.cancel();
        throw Error("Swedish spa sessions response exceeds size limit");
      }
      parts.push(next.value);
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(Buffer.concat(parts,total).toString("utf8"));
}

function stockholmTime(value) {
  const match = typeof value === "string" && value.match(/^(20\d{2}-\d{2}-\d{2})T(\d{2}):(\d{2}):00\+0[12]:00$/u);
  if (!match || Number(match[2]) > 23 || Number(match[3]) > 59 || !Number.isFinite(Date.parse(value))) {
    throw Error("Invalid Swedish spa time");
  }
  const expected = Number(match[2])*60 + Number(match[3]);
  const clock = localClock(new Date(value));
  if (clock.date !== match[1] || clock.minute !== expected) throw Error("Swedish spa time is not Stockholm local");
  return clock;
}

export function parseSwedishTrybeSessions(payload, first, to, { room, duration, roomId }) {
  if (!Array.isArray(payload?.data) || payload.data.length > 120) throw Error("Unexpected Swedish spa sessions edition");
  const accepted = [];
  for (const row of payload.data) {
    const start = stockholmTime(row?.start_time), end = stockholmTime(row?.end_time);
    if (start.date < first || start.date > to || end.date !== start.date || end.minute - start.minute !== duration ||
        Date.parse(row.end_time) - Date.parse(row.start_time) !== duration * 60_000 || row.duration !== duration ||
        row.room?.name !== room || roomId && row.room?.id !== roomId ||
        row.currency !== "SEK" || !Number.isSafeInteger(row.price) || row.price < 1 ||
        typeof row.is_valid !== "boolean" || typeof row.is_bookable !== "boolean" ||
        !Number.isSafeInteger(row.quantity_available) || row.quantity_available < 0 ||
        (row.is_valid && row.is_bookable && !row.quantity_available)) throw Error("Unexpected Swedish spa session");
    if (row.is_valid && row.is_bookable && row.quantity_available > 0) {
      accepted.push({date:start.date,start:start.minute,end:end.minute});
    }
  }
  return accepted;
}
