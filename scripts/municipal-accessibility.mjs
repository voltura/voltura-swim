import { facilityPageText } from "./visitor-amenities.mjs";

export function applyAccessibilityGuide(section, prior, url, checkedAt, guide) {
  const old = prior?.amenities.accessible;
  const prefix = "Tillgänglighet – ";
  const oldNote = prior?.visit?.notes?.find(note => note.startsWith(prefix));
  const evidence = guide?.description ? { available: guide.available === undefined ? true : guide.available, source: { url, checkedAt } } :
    !guide && old?.source?.url === url ? old : undefined;
  if (evidence) section.amenities.accessible = evidence;
  else if (section.amenities.accessible?.source?.url === url) delete section.amenities.accessible;

  const note = guide?.description ? prefix + guide.description : !guide && evidence ? oldNote : undefined;
  const visit = section.visit ?? { links: [], notes: [] };
  const notes = (visit.notes ?? []).filter(line => !line.startsWith(prefix));
  if (note) notes.push(note);
  const title = "Tillgänglighet på anläggningen";
  const links = (visit.links ?? []).filter(link => !(link.title === title && link.url === url));
  if (evidence && !links.some(link => link.url === url)) links.push({ title, url });
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}

// Luleå and Skellefteå publish the facilities' physical access details beneath an accessibility heading.
export function sitevisionAccessibility($, name) {
  const title = $("title").text().split(" - ")[0].trim();
  if (title.toLocaleLowerCase("sv") !== name.toLocaleLowerCase("sv")) return undefined;
  const lines = [...facilityPageText($, "Tillgänglighet"), ...facilityPageText($, "Tillgänglighet på " + name)];
  const recognized = lines.filter(line =>
    !/\b(?:inte|ingen|inget|inga|saknar|saknas|ej|avstängd|trasig|ur funktion)\b/iu.test(line) &&
    /^(?:Taklift till stora bassängen|Lift vid bassäng\b|Lift finns även för att ta sig ner i alla bassänger|Mobil lift för sittande i rullstol finns i badet|Handikapptoalett i anslutning till|Handikapptoaletter (?:med godkända mått )?finns|En handikapptoalett med dusch och portabel duschstol)/iu.test(line));
  const barrier = lines.find(line => /^(?:Ramp finns vid entré .*Ramp saknas vid entré|Ramp saknas men ingången är på markplan)/iu.test(line));
  const accessible = recognized.find(line => /^(?:taklift|lift|mobil lift)\b/iu.test(line)) ?? recognized[0];
  return { description: accessible ? [barrier, accessible].filter(Boolean).join(" ") : "" };
}
