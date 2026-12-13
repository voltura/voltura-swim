export const sensePricePage = "https://sensespa.se/";
const externalPrefix = "Publicerad entré för externa gäster: ";
const hotelPrefix = "Publicerad entré för hotellgäster: ";
const externalPasses = [
  ["Spa-entré för externgäster, onsdag, torsdag & söndag", "onsdag, torsdag och söndag"],
  ["Spa-entré för externgäster, fredag & lördag", "fredag och lördag"],
];
const hotelPasses = [
  ["Spa-entré för hotellgäster, onsdag, torsdag & söndag", "onsdag, torsdag och söndag"],
  ["Spa-entré för hotellgäster, fredag & lördag", "fredag och lördag"],
];

function senseBusiness($) {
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
  return b;
}

function priceNote(business, passes, prefix) {
  if (!business) return;
  const values = passes.map(([title, days]) => {
    const exact = business.offers.filter(o => o?.name === title);
    const [offer] = exact;
    if (exact.length !== 1 || offer.priceCurrency !== "SEK" || !/^[1-9]\d{2,3}$/u.test(offer.price) ||
        typeof offer.description !== "string" || !offer.description.startsWith("2 timmars spa-upplevelse")) return;
    return days + " " + offer.price + " kr";
  });
  if (values.every(Boolean)) return prefix + values.join("; ") + ".";
}

export function sensePriceNote($) {
  return priceNote(senseBusiness($), externalPasses, externalPrefix);
}

export function senseSpaVisit(venue, previous, calendar) {
  const page = senseBusiness(calendar);
  const notes = [[externalPasses, externalPrefix], [hotelPasses, hotelPrefix]].flatMap(([passes, prefix]) => {
    const prior = previous?.visit?.notes?.find(note => note.startsWith(prefix));
    const price = priceNote(page, passes, prefix) ?? (!calendar ? prior : undefined);
    return price ? [price] : [];
  });
  const info = venue.visit ?? {};
  return notes.length ? { ...info, notes: [...(info.notes ?? []), ...notes] } : info;
}
