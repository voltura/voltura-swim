// Public AOF cards are research leads, not verified evidence or availability.
// Fetch only declared search pages, discard raw responses and never write a fixture.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const endpoint = "https://aof.dk/api/Search/NewSearch";
const searches = [
  { name: "water", filters: "computed_category:Motion og bevægelse_Motion i vand", hideOngoing: "true", maximum: 12 },
  { name: "baby", query: "babysvømning", hideOngoing: "false", maximum: 2 },
];
const normal = value => String(value ?? "").normalize("NFC").toLocaleLowerCase("da-DK")
  .replace(/allé/gu, "alle").replace(/\s+/gu, " ").trim();
function address(value, catalogue = false) {
  const match = /^(.+\d[\p{L}]?)\s*,\s*(.+)$/u.exec(normal(value));
  if (!match) return null;
  const city = catalogue ? match[2].replace(/^\d{4}\s+/u, "") : match[2];
  return city ? `${match[1]}, ${city}` : null;
}
function startDate(value) {
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) 12:00:00 AM$/u.exec(value);
  if (!parts) return null;
  const date = `${parts[3]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date ? date : null;
}
function detailUrl(value) {
  if (typeof value !== "string" || !/^\/(?:motion-og-bevaegelse|sundhed-og-livsstil)\/[a-z0-9-]+\/[a-z0-9-]+-\d+\/?$/u.test(value)) return null;
  return new URL(value, endpoint).href;
}
async function boundedJSON(response) {
  const maxBytes = 2_000_000;
  if (!response.ok || !response.body || !/^application\/json\b/iu.test(response.headers.get("content-type") ?? "")) throw new Error("AOF search response unavailable");
  const reader = response.body.getReader(), chunks = [];
  let length = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) throw new Error("AOF response exceeds byte limit");
      chunks.push(value);
    }
  } finally { await reader.cancel(); }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function discoverAofCourseLeads(catalogue, queue, { today, fetcher = fetch } = {}) {
  if (catalogue.market !== "dk" || !/^\d{4}-\d{2}-\d{2}$/u.test(today ?? "")) throw new Error("A DK catalogue and local ISO date are required");
  const index = new Map(), gaps = new Map(), leads = new Map(), metrics = [];
  for (const facility of catalogue.facilities) for (const section of facility.sections) {
    const key = address(section.address, true);
    if (!key) continue;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push({ facility, section });
  }
  for (const row of queue) if (row.market === "dk" && ["classes", "babysim"].includes(row.field) && ["research", "missing-field"].includes(row.action) && /^[a-f0-9]{24}$/u.test(row.id)) {
    gaps.set(`${row.facility}|${row.section}|${row.field}`, row.id);
  }
  for (const search of searches) {
    const seen = new Set(), matched = new Set();
    let total, requests = 0;
    for (let page = 0; page < search.maximum; page++) {
      const url = new URL(endpoint);
      if (search.filters) url.searchParams.set("filters", search.filters);
      if (search.query) url.searchParams.set("query", search.query);
      url.searchParams.set("page", String(page));
      url.searchParams.set("hideOngoing", search.hideOngoing);
      requests++;
      const response = await fetcher(url.href, { redirect: "error", signal: AbortSignal.timeout(15000), headers: { accept: "application/json" } });
      const data = await boundedJSON(response);
      if (data.page !== page || data.pageSize !== 24 || !Number.isInteger(data.totalCount) || data.totalCount < 0 || !Array.isArray(data.cards) || data.cards.length !== Math.max(0, Math.min(24, data.totalCount - page * 24)) || (total !== undefined && total !== data.totalCount)) throw new Error("AOF search pagination changed");
      total = data.totalCount;
      for (const card of data.cards) {
        if (typeof card.id !== "string" || !/^\d+$/u.test(card.id) || seen.has(card.id)) throw new Error("AOF search card identity changed");
        seen.add(card.id);
        const date = startDate(card.date), url = detailUrl(card.url), title = normal(card.title);
        const field = /babysvømning/u.test(title) ? "babysim" : /svøm|vandgym|varmtvand|varmt vand|motion i vand|bevægelse i vand|træning i vand|aqua/u.test(title) ? "classes" : null;
        if (!date || date < today || !url || !field || (search.name === "baby" && field !== "babysim")) continue;
        const pair = index.get(address(card.location));
        if (pair?.length !== 1) continue;
        const { facility, section } = pair[0];
        if (section.environment !== "indoor" || section.reservationOnly || !section.pools?.length) continue;
        matched.add(section.id);
        const id = gaps.get(`${facility.id}|${section.id}|${field}`);
        if (id) leads.set(`${id}|${card.id}`, { id, facilityId: facility.id, sectionId: section.id, field, courseId: card.id, url, startDate: date });
      }
      if (seen.size === total) break;
    }
    metrics.push({ search: search.name, requests, cards: seen.size, total, bounded: seen.size < total, exactAddressSections: matched.size });
  }
  return { metrics, uniqueQuestionLeads: new Set([...leads.values()].map(lead => lead.id)).size, leads: [...leads.values()] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , catalogue, queue, today] = process.argv;
  if (!catalogue || !queue || !today) throw new Error("Usage: node scripts/danish-aof-course-discovery.mjs DK_CATALOGUE QUEUE YYYY-MM-DD");
  console.log(JSON.stringify(await discoverAofCourseLeads(JSON.parse(await readFile(catalogue, "utf8")), JSON.parse(await readFile(queue, "utf8")), { today }), null, 2));
}
