import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const panelVenues = new Set(["tinnerbacksbadet", "lidingo-simhall"]);
const proseVenues = new Set(["solna-simhall", "safiren"]);
const splashPoolVenues = new Set(["taby-simhall", "sora-simhall", "nacka-simhall", "myrsjo-badhus", "kungsbacka-badhus", "tyreso-aquarena"]);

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

function tinnerbacksbadetDistinctPools($, pools) {
  const paragraph = (label, condition) => {
    const heading = $("main h3").filter((_, node) => normal($(node).text()) === label);
    if (heading.length !== 1) return;
    return heading.next().find("p").toArray().map(node => normal($(node).text())).find(text => condition.test(text));
  };
  const diving = paragraph("Hopptorn & svikter", /Hopptorn finns på [\d, ]+(?:och \d{1,2})? meter[.] Djup \d{1,2}:\d{2}[.] Temperatur:/iu);
  const depth = diving?.match(/\bDjup (\d{1,2}):(\d{2})[.]/iu);
  const divingTemperature = diving && waterTemperature(diving + " grader");
  if (depth && divingTemperature && Number(depth[1]) > 0) {
    const metres = Number(depth[1]) + Number(depth[2]) / 100;
    apply({ name: "Hoppbassängen", kind: "diving", depth: [metres, metres], temperature: divingTemperature },
      pool => /^hoppbassäng(?:en)?$/iu.test(pool.name));
  }
  const whirlpool = paragraph("Bubbelpool", /^En bubbelpool i upplevelsebadet \+ fler i relaxen[.] Temperatur \d/iu);
  const whirlpoolTemperature = whirlpool && waterTemperature(whirlpool + " grader");
  if (whirlpoolTemperature) {
    apply({ name: "Bubbelpool i upplevelsebadet", kind: "leisure", temperature: whirlpoolTemperature },
      pool => /^bubbelpool (?:i|vid) upplevelsebadet$/iu.test(pool.name));
  }
  const leisure = paragraph("Upplevelsebad", /^Vågbassäng, strömkanal, splash, bubbelpool samt en avdelning för mindre barn[.]/iu);
  const areas = leisure?.match(/Temperatur (\d{1,2}) grader på delen för större barn\/vuxna och (\d{1,2}) grader på delen för mindre barn/iu);
  if (areas && areas.slice(1).every(degrees => Number(degrees) > 0 && Number(degrees) <= 45)) {
    apply({ name: "Upplevelsebad", kind: "leisure", temperature: areas.slice(1).map(Number).sort((a, b) => a - b) },
      pool => /^upplevelsebad(?:et)?$/iu.test(pool.name));
  }

  function apply(reading, isSamePool) {
    const current = pools.find(isSamePool);
    if (current) Object.assign(current, reading);
    else pools.push(reading);
  }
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

function refreshChildrensPool($, pools, reviewed) {
  const heading = $("main h3").filter((_, node) => {
    const text = normal($(node).text());
    return text === "Barnplask" || reviewed && text === "Barnbassäng";
  }).first();
  const name = normal(heading.text()) || "Barnplask";
  const descriptions = heading.next().find("p").toArray().map(node => normal($(node).text()));
  const values = descriptions
    .filter(text => /(?:leklandskap med|[Tt]emperatur(?:en)?|[Vv]attentemperatur)\s+/u.test(text))
    .map(waterTemperature).filter(Boolean);
  const consistent = values.every(range => range[0] === values[0][0] && range[1] === values[0][1]);
  const temperature = consistent && values[0];
  const childPool = /^(?:barnbassäng(?:en)?|barnpool(?:en)?|barnplask|plaskbassäng(?:en)?|plaskpool(?:en)?)$/iu;
  const matches = pools.filter(pool => childPool.test(pool.name));
  if (matches.length === 1 && temperature) matches[0].temperature = temperature;
  if (matches.length) return;
  const inventory = $("main h3").filter((_, node) => normal($(node).text()) === "Bassänger").first().next().text();
  const named = reviewed && heading.length && [...descriptions, inventory].some(text =>
    /\b(?:barn|plask)(?:bassäng|pool)(?:en)?\b/iu.test(text) && !/\b(?:ingen|inget|saknar)\b/iu.test(text));
  if (temperature || named) pools.push({ name, kind: "leisure", ...(temperature && { temperature }) });
}

export function refreshMedleyPoolTemperatures(venue, $, details) {
  if ($("link[rel=canonical]").attr("href") !== venue.url + "bad/") return;
  if (!hasNamedTemperatureSource(venue.id)) {
    refreshChildrensPool($, details.pools, splashPoolVenues.has(venue.id));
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
  if (venue.id === "tinnerbacksbadet") tinnerbacksbadetDistinctPools($, details.pools);
}

const soraProfile = "https://www.farledare.se/arrangor/arrangorer-a-o/profile/camilla-vallberg-medley-se%2C626";
const soraLapStatement = /^Vår stora bassäng är 25 meter och vi har \d+ banor med \d+(?:[.,]\d+)? grader i vattnet\.$/iu;
const soraTeachingStatement = /^Vår undervisningsbassäng är ca \d+ cm och där är det \d+(?:[.,]\d+)? grader i vattn[ea]t\.$/iu;

export async function collectSoraPoolTemperatures(venue, section, prior, fetchOfficial, trySource, checkedAt) {
  const sentences = await trySource(soraProfile, async () => {
    const $ = load(await fetchOfficial(soraProfile));
    if (normal($("h2.profile_name").text()) !== "Medley Söra simhall"
      || !$(".profile_data .profile_row_value a").toArray().some(link => $(link).attr("href") === venue.url)) {
      throw new Error("Unrecognized Medley Söra simhall organizer profile");
    }
    return normal($(".profile_data .row_arrangrsinformation > .profile_row_value").text()).split(/(?<=[.!?])\s+/u);
  });
  const source = { url: soraProfile, checkedAt };
  section.pools = section.pools.map(pool => {
    const statement = pool.kind === "lap" && pool.length === 25 ? soraLapStatement
      : pool.kind === "teaching" && /^undervisningsbassäng(?:en)?$/iu.test(pool.name) ? soraTeachingStatement : undefined;
    if (!statement || pool.temperature && pool.temperatureSource?.url !== soraProfile) return pool;
    if (sentences === undefined) {
      const last = prior?.pools?.find(previous => previous.name === pool.name && previous.kind === pool.kind
        && previous.temperatureSource?.url === soraProfile);
      return last ? { ...pool, temperature: last.temperature, temperatureSource: last.temperatureSource } : pool;
    }
    const readings = sentences.filter(line => statement.test(line)).map(waterTemperature).filter(Boolean);
    if (readings.length === 1) return { ...pool, temperature: readings[0], temperatureSource: source };
    const { temperature: _temperature, temperatureSource: _source, ...rest } = pool;
    return rest;
  });
}
