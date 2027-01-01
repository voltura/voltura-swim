// Official adjusted Samhällsbyggnadsnämnden minutes, reviewed 1 January 2027:
// 2026-03-26 §22 SBN/2026:109 (PDF page 9), 2026-06-23 §46 SBN/2026:4 (PDF page 34).
// These dated decisions describe a previously impaired function and stopped
// replacement investment. They do not prove the pool is unusable today.
export const flenBubbleFunctionNote = "Kommunens samhällsbyggnadsnämnd uppgav den 26 mars 2026 att bubbelpoolens bubbelfunktion var otillfredsställande. Planerad investering i en ersättningspool stoppades den 23 juni 2026. Aktuell funktion är inte bekräftad; kontrollera med simhallen. Protokollen granskades 1 januari 2027.";
export const flenBubbleFunctionLinks = [
  { title: "Samhällsbyggnadsnämnden 26 mars 2026 § 22", url: "https://flen.se/download/18.39483a381a0862d2b163166/1789048094007/Protokoll%202026-03-26%20%C2%A7%C2%A7%2019-30.pdf#page=9" },
  { title: "Samhällsbyggnadsnämnden 23 juni 2026 § 46", url: "https://flen.se/download/18.39483a381a0862d2b163167/1789048094058/Protokoll%202026-06-23%20%C2%A7%C2%A7%2040-50.pdf#page=34" }
];
export function applyFlenReviewedBubbleFunction(facility, section, today) {
  if (facility?.id !== "flens-simhall" || facility.name !== "Flens simhall" ||
    facility.operator !== "Flens kommun" || facility.municipalityCode !== "0482" ||
    section?.id !== facility.id || section.name !== "Flens simhall" || section.environment !== "indoor" ||
    section.address !== "Hammarvallen 1–9" || section.website !== "https://flen.se/uppleva--gora/simhall") return;
  const visit = section.visit ?? { notes: [], links: [] };
  const notes = visit.notes.filter(note => note !== flenBubbleFunctionNote);
  const links = visit.links.filter(link => !flenBubbleFunctionLinks.some(known => link.title === known.title && link.url === known.url));
  if (today >= "2027-01-01" && section.amenities?.hotTub?.available !== false) {
    notes.push(flenBubbleFunctionNote);
    links.push(...flenBubbleFunctionLinks);
  }
  if (section.visit || notes.length) section.visit = { ...visit, notes, links };
}
