const id = "dk-lalandia-sondervig";
const venue = "https://www.lalandia.dk/da-dk/sondervig/ga-pa-opdagelse/aquadome";
const info = "https://lsticket.lalandia.dk/pages/priser-og-information";
const product = "https://lsticket.lalandia.dk/products/ls-aq-billet";
const title = "Book billetter";

export function correctSondervigBookingLink(market, facility, section, reviewed, checkedAt) {
  if (market !== "dk" || facility.id !== id || facility.operator !== "Lalandia" ||
      section.id !== id || section.website !== venue || reviewed?.id !== id) return false;
  const evidence = reviewed.sources?.booking;
  const evidenceAt = Date.parse(evidence?.checkedAt ?? "");
  const refreshingAt = Date.parse(checkedAt);
  const oldAt = Date.parse(section.sources?.booking?.checkedAt ?? "");
  if (evidence?.url !== product || !Number.isFinite(evidenceAt) || !Number.isFinite(refreshingAt) ||
      evidenceAt > refreshingAt || Number.isFinite(oldAt) && oldAt >= evidenceAt) return false;
  const direct = reviewed.booking?.find(link => link.url === product && link.title === title);
  const information = reviewed.visit?.links?.find(link => link.url === info && link.title === "Priser og information om Aquadome");
  const isPlaceholder = link => link.url === info && link.title === title;
  if (!direct || !information || !section.booking?.some(isPlaceholder)) return false;

  // Replace only the exact old label/target. Preserve any genuine existing
  // booking or visitor links and do not touch reservation or time data.
  const hadDirect = section.booking.some(link => link.url === product);
  let replaced = false;
  section.booking = section.booking.flatMap(link => {
    if (!isPlaceholder(link)) return [link];
    if (hadDirect || replaced) return [];
    replaced = true;
    return [direct];
  });
  const links = section.visit?.links ?? [];
  if (!links.some(link => link.url === info)) section.visit = { ...section.visit, links: [...links, information] };
  section.sources = { ...section.sources, booking: evidence };
  return true;
}
