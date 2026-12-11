const parkSlugs = new Map([
  ["dk-landal-sohojlandet", "sohojlandet"],
  ["dk-landal-ronbjerg", "ronbjerg"],
  ["dk-landal-seawest", "seawest"],
]);

const receptionNote = "Dagsbilletter sælges i receptionen. Tjek Landal-appen for dagsgæsters badetider og adgang; ved høj belægning kan badelandet være lukket for dagsgæster.";

// These three visitor-information pages do not sell tickets. Leave any
// genuine booking links or later evidence alone, and don't infer access.
export function retireLandalBookingPlaceholder(market, facility, section, reviewed, checkedAt) {
  const slug = parkSlugs.get(facility.id);
  if (market !== "dk" || !slug || facility.operator !== "Landal" || section.id !== facility.id || reviewed?.id !== section.id) return false;
  const url = "https://www.landal.dk/park/" + slug + "/dagsgaester";
  const evidence = reviewed.sources?.booking;
  const evidenceAt = Date.parse(evidence?.checkedAt ?? "");
  const publishedAt = Date.parse(checkedAt);
  const oldAt = Date.parse(section.sources?.booking?.checkedAt ?? "");
  if (evidence?.url !== url || reviewed.sources?.visit?.url !== url || reviewed.sources.visit.checkedAt !== evidence.checkedAt ||
    !reviewed.visit?.notes?.includes(receptionNote) || !Array.isArray(reviewed.booking) ||
    !Number.isFinite(evidenceAt) || !Number.isFinite(publishedAt) || evidenceAt > publishedAt ||
    (Number.isFinite(oldAt) && oldAt >= evidenceAt)) return false;
  const isPlaceholder = item => item.url === url && item.title === "Book billetter";
  if (reviewed.booking.some(isPlaceholder) || !section.booking?.some(isPlaceholder)) return false;
  section.booking = section.booking.filter(item => !isPlaceholder(item));
  section.sources = { ...section.sources, booking: evidence };
  return true;
}
