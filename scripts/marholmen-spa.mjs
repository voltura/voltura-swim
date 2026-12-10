import { normal } from "./stockholm.mjs";

// Marholmen Spa publishes a single sentence: "Vi har öppet alla dagar kl.
// 09-21, utom tisdagar då vi öppnar kl. 12." The Tuesday opening is a lone
// hour, not a clock range, so spaDayHours cannot express it.
export function parseMarholmenSpa($, venue, source) {
  const text = normal($("body").text());
  const match = /Vi har öppet alla dagar kl\.\s*(\d{1,2})\s*[–-]\s*(\d{1,2}),\s*utom tisdagar då vi öppnar kl\.\s*(\d{1,2})/iu.exec(text);
  if (!match) throw new Error("Missing Marholmen spa hours");
  const open = Number(match[1]), close = Number(match[2]), tuesdayOpen = Number(match[3]);
  const windows = start => [{ start: start * 60, end: close * 60 }];
  const week = [windows(open), windows(tuesdayOpen), windows(open), windows(open), windows(open), windows(open), windows(open)];
  const spec = venue.groups?.[0] ?? { label: "Spa", kind: "swim" };
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}
