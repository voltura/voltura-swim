import { normal } from "./stockholm.mjs";

const panelVenues = new Set(["tinnerbacksbadet", "lidingo-simhall"]);
const proseVenues = new Set(["solna-simhall", "safiren"]);

export const hasNamedTemperatureSource = id => panelVenues.has(id) || proseVenues.has(id);

const namedPools = [
  ["Undervisningsbassäng", "teaching", /undervisningsbassäng/iu],
  ["Multibassäng", "teaching", /multibassäng/iu],
  ["Varmbassäng", "leisure", /varmbassäng|varmpool/iu],
  ["Barnbassäng", "leisure", /barnbassäng|barnpool/iu],
];

function basin(label) {
  const length = label.match(/\b(25|50)[- ]*(?:m\s+|meters?\s*)bassäng/iu);
  const matches = namedPools.filter(([, , pattern]) => pattern.test(label));
  if (length || /motionsbassäng/iu.test(label)) {
    if (matches.length) return;
    const metres = length && Number(length[1]);
    return { name: metres ? metres + "-metersbassäng" : "Motionsbassäng", kind: "lap", ...(metres && { length: metres }) };
  }
  if (matches.length === 1) return { name: matches[0][0], kind: matches[0][1] };
}

export function waterTemperature(line) {
  if (/just nu|för tillfället|idag|i dag|(?:är|håller) nu|under .*veckor|tidigare|(?:vid|under) babysim|stängd|utomhus|lufttemperatur/iu.test(line)) return;
  const match = line.match(/\b(\d{1,2}(?:[.,]\d+)?)(?:\s*(?:[-–]|till)\s*\+?(\d{1,2}(?:[.,]\d+)?))?\s*(?:graders?\b|(?:[º°]|gr)\s*C\b)/iu);
  if (!match) return;
  const min = Number(match[1].replace(",", ".")), max = Number((match[2] ?? match[1]).replace(",", "."));
  if (min > 0 && max >= min && max <= 45) return [min, max];
}

function panelObservations($) {
  const rows = $("main h3").filter((_, node) => normal($(node).text()) === "Bassänger").first().next().find("p");
  return rows.toArray().flatMap(node => {
    const row = $(node).clone();
    row.find("br").replaceWith("\n");
    return row.text().split("\n").map(line => normal(line).replace(/^Vi har \d+ bassänger\.\s*/iu, ""));
  }).map(line => {
    const label = line.split(/[.(]/u)[0];
    const pool = basin(label);
    if (!pool || !/\bTemperatur\s*:?\s*\d/iu.test(line)) return;
    const degrees = waterTemperature(line);
    const lanes = label.match(/\bmed (\d{1,2}) banor\b/iu);
    return degrees && { ...pool, temperature: degrees, ...(lanes && { lanes: Number(lanes[1]) }) };
  }).filter(Boolean);
}

function proseObservations($, venue) {
  const introduction = venue.id === "safiren" ? /^Familjevänliga Safiren\b/iu : /^Nya Solna simhall\b/iu;
  const description = $("main article > p").toArray().map(node => normal($(node).text())).find(line => introduction.test(line));
  const sentences = description?.split(/(?<=[.!?])\s+/u) ?? [];
  const lapSentence = sentences.find(line => /\b(?:25|50)[- ]*meters?bassäng/iu.test(line));
  return sentences.flatMap((sentence, index) => {
    let candidate = basin(sentence);
    if (!candidate) return [];
    if (!candidate.length && candidate.kind === "lap" && lapSentence) candidate = basin(lapSentence);
    const following = sentences[index + 1] ?? "";
    const passage = /^Den är \d/iu.test(following) ? sentence + " " + following : sentence;
    const degrees = waterTemperature(passage);
    if (!degrees) return [];
    const lanes = candidate.kind === "lap" && lapSentence?.match(/\bmed (fyra|\d{1,2}) banor\b/iu);
    return [{ ...candidate, temperature: degrees, ...(lanes && { lanes: lanes[1] === "fyra" ? 4 : Number(lanes[1]) }) }];
  });
}

function refreshChildrensPool($, pools) {
  const panel = $("main h3").filter((_, node) => normal($(node).text()) === "Barnplask").first().next();
  const values = panel.find("p").toArray().map(node => normal($(node).text()))
    .filter(text => /(?:leklandskap med|[Tt]emperatur(?:en)?|[Vv]attentemperatur)\s+/u.test(text))
    .map(waterTemperature).filter(Boolean);
  if (!values.length || values.some(range => range[0] !== values[0][0] || range[1] !== values[0][1])) return;
  const matches = pools.filter(pool => /^(?:[Bb]arnbassäng(?:en)?|[Bb]arnpool(?:en)?|[Bb]arnplask|[Pp]laskbassäng(?:en)?)$/u.test(pool.name));
  if (matches.length === 1) matches[0].temperature = values[0];
  else if (!matches.length) pools.push({ name: "Barnplask", kind: "leisure", temperature: values[0] });
}

export function refreshMedleyPoolTemperatures(venue, $, details) {
  if ($("link[rel=canonical]").attr("href") !== venue.url + "bad/") return;
  if (!hasNamedTemperatureSource(venue.id)) {
    refreshChildrensPool($, details.pools);
    return;
  }
  const readings = panelVenues.has(venue.id) ? panelObservations($) : proseObservations($, venue);
  // These pages also print facility-wide ranges. Only the named basin's own description establishes its temperature.
  for (const pool of details.pools) delete pool.temperature;
  for (const reading of readings) {
    const current = details.pools.find(pool => reading.kind === "lap" ? pool.kind === "lap" && pool.length === reading.length
      : basin(pool.name)?.name === reading.name);
    if (current) Object.assign(current, reading);
    else details.pools.push(reading);
  }
  refreshChildrensPool($, details.pools);
}
