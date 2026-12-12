export const sensePricePage = "https://sensespa.se/";
const prefix = "Publicerad entré för externa gäster: ";
const passes = [
  ["Spa-entré för externgäster, onsdag, torsdag & söndag", "onsdag, torsdag och söndag"],
  ["Spa-entré för externgäster, fredag & lördag", "fredag och lördag"],
];

export function sensePriceNote($) {
  if (!$ || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== sensePricePage) return;
  const businesses = $('script[type="application/ld+json"]').toArray().flatMap(node => {
    try {
      const row = JSON.parse($(node).text());
      return row?.["@type"] === "HealthAndBeautyBusiness" ? [row] : [];
    } catch { return []; }
  });
  const [b] = businesses;
  if (businesses.length !== 1 || b.name !== "Sense Spa" || b.url !== "https://sensespa.se" ||
      b.address?.streetAddress !== "Skeppsbrogatan 34" || b.address.addressLocality !== "Luleå" ||
      b.containedInPlace?.name !== "Clarion Hotel Sense" || !Array.isArray(b.offers)) return;
  const values = passes.map(([title, days]) => {
    const exact = b.offers.filter(o => o?.name === title);
    const [offer] = exact;
    if (exact.length !== 1 || offer.priceCurrency !== "SEK" || !/^[1-9]\d{2,3}$/u.test(offer.price) ||
        typeof offer.description !== "string" || !offer.description.startsWith("2 timmars spa-upplevelse")) return;
    return days + " " + offer.price + " kr";
  });
  if (values.every(Boolean)) return prefix + values.join("; ") + ".";
}

export function senseSpaVisit(venue, previous, calendar) {
  const prior = previous?.visit?.notes?.find(note => note.startsWith(prefix));
  const price = sensePriceNote(calendar) ?? (!calendar ? prior : undefined);
  const info = venue.visit ?? {};
  return price ? { ...info, notes: [...(info.notes ?? []), price] } : info;
}
