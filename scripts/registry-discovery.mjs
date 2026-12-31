// Private discovery leads only. Never feed unreviewed facts into the catalogue.
import { readFile, mkdir, rename, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { parseArgs } from "node:util";
import { crc32, inflateRawSync } from "node:zlib";
import { load } from "cheerio";

const norwegian = "https://www.anleggsregisteret.no/finn-anlegg/";
const mapSearch = "https://backoffice.anleggsregisteret.no/map-search";
const overpass = "https://overpass-api.de/api/interpreter";
const category = "Svømme- og stupeanlegg";
const markets = ["no", "se", "fi", "ax", "is", "dk"];
const day = 86_400_000;
const maxBytes = 8_000_000;
const clean = v => typeof v === "string" ? v.replace(/\s+/gu, " ").trim().slice(0, 240) : "";
const coords = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon)
  && lat >= 53 && lat <= 82 && lon >= -26 && lon <= 36 ? [lat, lon] : null;

async function bounded(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maxBytes) throw Error("Oversized register response");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// Read only this export's deflated sheet. No general workbook handling or file extraction.
export function sheetXml(zip) {
  const end = zip.length - 22;
  if (end < 0 || zip.readUInt32LE(end) !== 0x06054b50 || zip.length > maxBytes) throw Error("Unexpected XLSX archive");
  let offset = zip.readUInt32LE(end + 16);
  for (let i = 0; i < Math.min(64, zip.readUInt16LE(end + 10)); i++) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) throw Error("Invalid XLSX index");
    const start = offset + 46, stop = start + zip.readUInt16LE(offset + 28);
    if (zip.toString("utf8", start, stop) === "xl/worksheets/sheet1.xml") {
      const header = zip.readUInt32LE(offset + 42);
      if (zip.readUInt16LE(offset + 10) !== 8 || zip.readUInt32LE(header) !== 0x04034b50) throw Error("Unsupported XLSX sheet");
      const data = header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28);
      const xml = inflateRawSync(zip.subarray(data, data + zip.readUInt32LE(offset + 20)), {maxOutputLength: maxBytes});
      if (crc32(xml) !== zip.readUInt32LE(offset + 16)) throw Error("Corrupt XLSX sheet");
      return xml.toString();
    }
    offset = stop + zip.readUInt16LE(offset + 30) + zip.readUInt16LE(offset + 32);
  }
  throw Error("Missing XLSX sheet");
}

export function parseRegister(xml) {
  const $ = load(xml, { xml: true });
  const rows = $("sheetData > row").toArray();
  const cells = row => Object.fromEntries($(row).children("c").toArray().map(c =>
    [$(c).attr("r").replace(/\d+$/u, ""), clean($(c).text())]));
  if (rows.length < 2 || rows.length > 5001) throw Error("Unexpected register size");
  const header = cells(rows.shift());
  const required = { A:"Navn", B:"Anleggsnummer", C:"Anleggsstatus", F:"Drifter", I:"Anleggskategori", J:"Anleggstype", M:"Lengdegrad", N:"Breddegrad", O:"Kommune" };
  if (Object.keys(required).some(k => header[k] !== required[k])) throw Error("Unexpected register columns");
  // The public export may include inactive rows even when the status filter is selected.
  // Never treat an unrecognized or missing status as an existing facility.
  const records = [];
  for (const row of rows) {
    const c = cells(row);
    if (c.I !== category) throw Error("Unexpected register record");
    if (c.C !== "Eksisterende") continue;
    if (!c.A || !/^\d+(?:\.0)?$/u.test(c.B)) throw Error("Unexpected register record");
    records.push({ source:"anlegg", id:"anlegg-" + Number(c.B), name:c.A, url:norwegian, operator:c.F,
      municipality:c.O, type:c.J, location:coords(Number(c.N),Number(c.M)) });
  }
  if (!records.length) throw Error("Unexpected register record: no existing facilities");
  return records;
}

async function register() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({channel:process.platform === "win32" ? "chrome" : undefined, timeout:15000});
  try {
    const page = await browser.newPage({serviceWorkers:"block"});
    page.setDefaultTimeout(15000);
    await page.route("**/*", route => new URL(route.request().url()).origin === new URL(mapSearch).origin
      ? route.continue() : route.abort());
    await page.goto(mapSearch, {waitUntil:"domcontentloaded"});
    await page.getByText("Liste", {exact:true}).click();
    for (const [label, value] of [["Kategori",category],["Status","Eksisterende"]]) {
      const section = page.locator("vaadin-details-summary").filter({hasText:label});
      await section.click();
      await page.locator("vaadin-checkbox").filter({hasText:value}).click();
      await section.click();
    }
    await page.getByText("Søk", {exact:true}).click();
    const [download] = await Promise.all([page.waitForEvent("download", {timeout:30000}),
      page.getByText("Last ned", {exact:true}).click({timeout:30000})]);
    return parseRegister(sheetXml(await bounded(await download.createReadStream())));
  } finally { await browser.close(); }
}

export function query(market) {
  if (!markets.includes(market)) throw Error("Unsupported market");
  // Finland's boundary includes Åland. Remove AX using the same feature filters.
  const pools = area => ['["leisure"="swimming_pool"]["name"]','["amenity"="public_bath"]',
    '["leisure"="water_park"]','["leisure"="sports_centre"]["sport"~"swimming"]']
    .map(filter => "nwr" + filter + "(area." + area + ");").join("");
  return '[out:json][timeout:60][maxsize:268435456];area["ISO3166-1"="' + market.toUpperCase() + '"]->.market;'
    + (market === "fi" ? 'area["ISO3166-1"="AX"]->.ax;((' + pools("market") + ');-(' + pools("ax") + '););'
      : '(' + pools("market") + ');') + "out center 3001;";
}

export function parseOverpass(data) {
  if (data.remark || !Array.isArray(data.elements) || !data.elements.length || data.elements.length > 3000)
    throw Error("Empty, partial or truncated Overpass response");
  return data.elements.map(({type,id,tags,center,lat,lon}) => {
    if (!["node","way","relation"].includes(type) || !Number.isSafeInteger(id) || !tags) throw Error("Invalid OSM element");
    const name = clean(tags.name) || clean(tags["name:en"]) || clean(tags.operator) || "Unnamed " + type + " " + id;
    const clues = {};
    for (const key of ["access","lanes","length","indoor","sauna","wheelchair","swimming_pool","opening_hours"])
      if (clean(tags[key])) clues[key] = clean(tags[key]);
    return {source:"osm", id:"osm-" + type + "-" + id, name, url:"https://www.openstreetmap.org/" + type + "/" + id,
      location:coords(center?.lat ?? lat, center?.lon ?? lon), municipality:clean(tags["addr:city"]),
      operator:clean(tags.operator), type:clean(tags.leisure ?? tags.amenity), clues};
  });
}

async function osm(market) {
  const r = await fetch(overpass, {method:"POST",signal:AbortSignal.timeout(100000),redirect:"error",
    headers:{"User-Agent":"VolturaSwim/1.0 (+https://github.com/voltura/voltura-swim)"},
    body:new URLSearchParams({data:query(market)})});
  if (!r.ok) throw Error("HTTP " + r.status);
  return parseOverpass(JSON.parse((await bounded(r.body)).toString()));
}

const key = name => clean(name).toLowerCase().replaceAll("ø","o").replaceAll("æ","ae").normalize("NFD")
  .replace(/\p{M}/gu,"").replace(/[^\p{L}\d]+/gu," ").trim();

export function reconcile(records, facilities) {
  const local = facilities.flatMap(f => f.sections.map(s => ({
    id:f.id, names:[key(f.name),key(s.name)].filter(n => n.length >= 4), municipality:key(f.municipality),
    location:coords(...(s.location ?? []))
  })));
  return records.map(r => {
    const name = key(r.name), municipality = key(r.municipality);
    const matches = new Map();
    for (const f of local) {
      let distanceM;
      if (f.location && r.location) {
        const [lat,lon] = r.location;
        if (Math.abs(lat - f.location[0]) > 0.01) continue;
        distanceM = Math.round(111195 * Math.hypot(lat - f.location[0],
          (lon - f.location[1]) * Math.cos(lat * Math.PI / 180)));
        if (distanceM > 650) continue;
      }
      const similar = f.names.some(n => name === n || (" " + name + " ").includes(" " + n + " "));
      const sameArea = municipality && municipality === f.municipality;
      if (!(distanceM <= 150 || (similar && (distanceM <= 650 || sameArea)))) continue;
      const score = (similar ? 1000 : 0) - (distanceM ?? 700);
      if (!matches.has(f.id) || matches.get(f.id).score < score) matches.set(f.id,{score, distanceM, similar, id:f.id});
    }
    const best = [...matches.values()].sort((a,b) => b.score - a.score)[0];
    if (best) return {...r, classification:matches.size === 1 && best.distanceM <= 150 && best.similar
      ? "likely-listed" : "possible-duplicate", matchedFacility:best.id, distanceM:best.distanceM,
      ...(matches.size > 1 ? {nearby:[...matches.keys()]} : {})};
    const uncertain = !r.location || /skole|skule|skola|koulu|hotell|unnamed|privat/u.test(name)
      || ["private","customers","no","members","permit"].includes(r.clues?.access);
    return {...r, classification:uncertain ? "investigate-access" : "potential-new"};
  });
}

async function save(path, data) {
  const temp = path + "." + process.pid + ".tmp";
  await writeFile(temp, JSON.stringify(data) + "\n", {mode:0o600});
  await rename(temp, path);
}

export async function scan({market, out, catalogue, now = Date.now(), loaders = {register, osm}}) {
  if (!markets.includes(market)) throw Error("Use --market=" + markets.join("|"));
  const file = catalogue || (market === "se" ? "public/data/catalog.v1.json" : "public/pilots/" + market + "/catalog.v1.json");
  const data = JSON.parse(await readFile(file, "utf8"));
  if ((data.market ?? "se") !== market || !data.facilities?.length) throw Error("Wrong catalogue market or empty facilities");
  const generatedAt = new Date(now).toISOString();
  const sources = [], candidates = [];
  const feeds = [
    ...(market === "no" ? [{id:"anlegg",url:norwegian,credit:"Kultur- og likestillingsdepartementet, Anleggsregisteret (NLOD 2.0)",
      license:"https://data.norge.no/en/datasets/e493b1c8-57ea-33c2-a7ee-7094b47d78e4/anleggsregisteret", get:loaders.register}] : []),
    {id:"osm",url:overpass,credit:"© OpenStreetMap contributors (ODbL)",license:"https://www.openstreetmap.org/copyright",get:loaders.osm}
  ];
  const cacheDir = join(out,"registry-cache");
  await mkdir(cacheDir,{recursive:true});
  for (const {get,...source} of feeds) {
    const path = join(cacheDir,market + "-" + source.id + ".json");
    let cache = {};
    try { cache = JSON.parse(await readFile(path,"utf8")); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    if (!cache.attemptedAt || now - Date.parse(cache.attemptedAt) >= (cache.error ? 1 : 7) * day) {
      try {
        const records = await get(market);
        if (!records?.length || new Set(records.map(r => r.id)).size !== records.length) throw Error("Empty or duplicate register records");
        cache = {attemptedAt:generatedAt,checkedAt:generatedAt,records};
      } catch (error) {
        cache = {...cache,attemptedAt:generatedAt,error:clean(error.message?.split("\n")[0]) || "Register unavailable"};
      }
      await save(path, cache);
    }
    const {records = [],...status} = cache;
    sources.push({...source,...status,count:records.length});
    candidates.push(...reconcile(records,data.facilities));
  }
  const report = {market,generatedAt,sources,candidates};
  await save(join(out,"registry-" + market + ".json"), report);
  return report;
}

if (import.meta.main) {
  const {values} = parseArgs({options:{market:{type:"string"},out:{type:"string",default:"reports"},catalogue:{type:"string"}}});
  const result = await scan({...values,out:resolve(values.out)});
  console.log(JSON.stringify({market:result.market,sources:result.sources,counts:Object.fromEntries(
    Object.entries(Object.groupBy(result.candidates, c => c.classification)).map(([k,v])=>[k,v.length]))},null,2));
  if (result.sources.some(s => s.error)) process.exitCode = 1;
}
