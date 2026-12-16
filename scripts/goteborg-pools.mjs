import { load } from "cheerio";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { facilityPageText } from "./visitor-amenities.mjs";
import { normal, parseContact } from "./stockholm.mjs";

function cityPage(html, venueName) {
  const $ = load(html);
  if (!normal($("title").text()).split(" - ").includes(venueName)) throw new Error("Unexpected Göteborg facility page");
  return $;
}

export function goteborgContact(html, name, url) {
  const $ = cityPage(html, name);
  return parseContact($, $("main"), url);
}

const numeric = value => Number(value.replace(",", "."));
const swedishNumber = value => value.replace(".", ",");

function basinWidth(lines) {
  return lines.find(line => line.startsWith("Bredd:"))?.match(/^Bredd:\s*(\d{1,2}(?:[.,]\d+)?) meter[.]?$/iu)?.[1];
}

function basinLines($, node) {
  const paragraph = $(node).clone();
  paragraph.find("br").replaceWith("\n");
  return paragraph.text().split("\n").map(normal);
}

function basinDimensions($, node, name, length) {
  const lines = basinLines($, node);
  const widthLine = lines.find(line => line.startsWith("Bredd:"));
  const depthLine = lines.find(line => line.startsWith("Djup:"));
  const width = basinWidth(lines);
  const depth = depthLine?.match(
    /^Djup:\s*(\d{1,3}(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d{1,3}(?:[.,]\d+)?))? (meter|centimeter)(?: \((djupaste delen|höj[-–—] och sänkbar botten)\))?\.?$/iu);
  const size = length && width && `${swedishNumber(length)} × ${swedishNumber(width)} m`;
  const qualifier = depth?.[4];
  const depthLabel = qualifier === "djupaste delen" ? "maxdjup" : qualifier ? "justerbart djup" : "djup";
  const reading = depth && [depth[1], depth[2]].filter(Boolean).map(swedishNumber).join("–");
  const measure = depth && `${depthLabel} ${reading} ${depth[3].toLowerCase() === "meter" ? "m" : "cm"}`;
  const dimensions = [size, measure].filter(Boolean).join(", ");
  if (dimensions) return `${name} – ${dimensions}.`;

  // The Lilla Amundön basin is wider at the shallow end. Keep the two ends distinct.
  const ends = widthLine?.match(/^Bredd: (\d{1,2}) meter bred på det grunda och (\d{1,2}) meter på det djupa\.$/u);
  const depths = depthLine?.match(/^Djup: Cirka (\d{1,3}) centimeter djup på det grunda och (\d{1,3}) centimeter på det djupa\.$/u);
  if (ends && depths) return `${name} – ${ends[1]} m bred och cirka ${depths[1]} cm djup vid grunda änden, ${ends[2]} m bred och ${depths[2]} cm djup vid djupa änden.`;
}

export function goteborgPoolDetails(section, html, source) {
  const $ = cityPage(html, section.name);
  const pools = [], amenities = new Set(), notes = [];
  let heading = "";
  for (const node of $("main h2, main h3, main h4, main p")) {
    const text = normal($(node).text());
    if (node.name !== "p") {
      heading = text;
      continue;
    }
    if (heading === "Relaxavdelningen") {
      for (const match of text.matchAll(/\b(bubbelpool|kallvattenpool) som är (\d{1,2}) grader/giu)) {
        const temperature = Number(match[2]);
        if (temperature < 1 || temperature > 45) continue;
        const name = match[1][0].toUpperCase() + match[1].slice(1);
        pools.push({ name, kind: "leisure", temperature: [temperature, temperature], ...(source && { temperatureSource: source }) });
        amenities.add("relaxArea");
        if (name === "Bubbelpool") amenities.add("hotTub");
      }
      continue;
    }
    if (heading === "Varmbassängen" &&
        /\bVi tillhandahåller en mobil lift invid varmbassängen\. Du som ledsagare ansvarar för att hantera liften\b/iu.test(text)) {
      notes.push("Varmbassängen – mobil lift finns. Ledsagaren ansvarar för att använda liften.");
    }
    if (/en hoppbassäng med hopptorn/iu.test(text)) amenities.add("divingTower");
    if (/^Plaskbassäng för de minsta$/iu.test(heading) && /^Det finns en plaskbassäng/iu.test(text)) {
      pools.push({ name: heading, kind: "leisure" });
      continue;
    }
    if (!/bassäng|aktivitetsbad/iu.test(heading) || !/^Temperatur:/iu.test(text)) continue;
    const value = text.match(/^Temperatur:\s*(?:cirka\s+)?(\d{1,2}(?:[.,]\d+)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]\d+)?))?\s*grader/iu);
    const length = text.match(/Längd:\s*(\d{1,2}(?:[.,]\d+)?)\s*meter/iu);
    const width = basinWidth(basinLines($, node));
    const lanes = text.match(/Antal banor:\s*(\d{1,2})(?!\d)/iu);
    const name = heading.replace(/^Om Hammarbadets bassäng$/u, "Bassäng");
    const kind = /^\d+[- ]metersbassäng/iu.test(name) ? "lap" : /undervisning|rehab/iu.test(name) ? "teaching"
      : /hoppbassäng/iu.test(name) ? "diving" : /plask|barn|aktivitetsbad/iu.test(name) ? "leisure"
      : length ? section.pools.find(pool => pool.length === numeric(length[1]))?.kind : undefined;
    const min = value && numeric(value[1]), max = value && numeric(value[2] ?? value[1]);
    const approximate = /^Temperatur:\s*cirka\s/iu.test(text) && min === max;
    pools.push({ name, ...(kind && { kind }), ...(length && { length: numeric(length[1]) }),
      ...(width && numeric(width) > 0 && { width: numeric(width) }),
      ...(lanes && Number(lanes[1]) > 0 && { lanes: Number(lanes[1]) }),
      ...(min > 0 && max >= min && max <= 45 && {
        ...(approximate ? { temperatureApproximate: min } : { temperature: [min, max] }),
        ...(source && { temperatureSource: source }),
      }) });
    const dimensions = basinDimensions($, node, name, length?.[1]);
    if (dimensions) notes.push(dimensions);
  }
  if (!pools.length) throw new Error("No Göteborg pool descriptions found");
  return { pools, amenities: [...amenities], notes };
}

function accessibilityGuide(html, name) {
  const $ = cityPage(html, name);
  const scope = [...facilityPageText($, "Tillgänglighet"), ...facilityPageText($, "Byta om")];
  const positive = scope.filter(line => {
    if (/\b(?:inte|ingen|inget|inga|saknar|avstängd|trasig|ur funktion)\b/iu.test(line)) return false;
    return /^Toaletter anpassade för personer med funktionsnedsättning finns (?:i|vid)\b/iu.test(line) ||
      /^(?:En lift i simhallen|Det finns en lift på anläggningen).*upp och ner i vattnet/iu.test(line) ||
      /^Det finns en ramp ned i [\d-]+metersbassängen/iu.test(line) ||
      /^Det finns taklift på en toalett och i ett duschrum/iu.test(line) ||
      /^I duschrummen finns duschstolar\.$/iu.test(line);
  });
  const changingRoom = scope.flatMap(line => {
    if (/^Två flexomklädningsrum\. Dessa är till för personer med funktionsnedsättning och deras ledsagare\b/iu.test(line)) {
      return ["Två flexomklädningsrum finns för personer med funktionsnedsättning och deras ledsagare."];
    }
    return line.match(/^Det finns ett separat omklädningsrum som två personer med funktionsnedsättning kan använda tillsammans med sina assistenter\. Säg till i receptionen om du vill använda detta omklädningsrum\./iu) ?? [];
  })[0];
  if (!positive.length && !changingRoom) return "";
  const noRamp = scope.find(line => /^Det finns ingen ramp(?: eller lift)? ner i vattnet\./iu.test(line));
  const noChangingRoom = scope.find(line => /^Det finns inget eget omklädningsrum för personer med funktionsnedsättning\.$/iu.test(line));
  const poolEntry = positive.find(line => /\b(?:lift|ramp|taklift)\b/iu.test(line));
  const changing = changingRoom ? [changingRoom] : [
    positive.find(line => /^Toaletter anpassade för/iu.test(line)),
    positive.find(line => /^I duschrummen finns duschstolar\.$/iu.test(line)),
    noChangingRoom,
  ];
  return [noRamp, poolEntry, ...changing].filter(Boolean).join(" ");
}

export async function collectGoteborgAccessibility(section, prior, venue, fetchOfficial, trySource, checkedAt) {
  const url = new URL("infor-ditt-besok/sa-funkar-det-hos-oss", venue.contactUrl).href;
  const guide = await trySource(url, async () => ({ description: accessibilityGuide(await fetchOfficial(url), venue.name) }));
  applyAccessibilityGuide(section, prior, url, checkedAt, guide);
  if (section.id !== "lundbybadet") return;

  // Keep the separately sourced changing-room adaptations alongside the reviewed
  // warm-pool/combi-room guide. Its generic note is otherwise replaced later.
  const verified = "Toaletter anpassade för personer med funktionsnedsättning finns i varje omklädningsrum. I duschrummen finns duschstolar.";
  const note = "Tillgänglighet i omklädningsrummen – " + verified;
  const title = "Tillgänglighet i omklädningsrummen";
  const had = prior?.visit?.notes?.includes(note) && prior.visit.links?.some(link => link.url === url);
  const keep = guide?.description === verified || (!guide && had);
  if (!section.visit && !keep) return;
  const visit = section.visit ?? { notes: [], links: [] };
  const notes = visit.notes.filter(line => line !== note);
  const links = visit.links.filter(link => link.url !== url || link.title !== title);
  if (keep) {
    notes.push(note);
    if (!links.some(link => link.url === url)) links.push({ title, url });

  }
  section.visit = { notes, links };
}
