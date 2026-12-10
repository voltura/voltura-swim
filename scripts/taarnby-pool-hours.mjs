import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const base = "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/";
const vest = { id: "dk-vestamager-svoemmehal", stem: "vestamager-svommehal/", name: "Vestamager Svømmehal" };
const kas = { id: "dk-kastrup-svoemmehal", stem: "kastrup-svommehal/", name: "Kastrup Svømmehal" };
const vestHours = "adgang-til-bassiner/";
const first = "2026-12-10", through = "2027-01-17";
const day = date => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(date);
const norm = s => s.replace(/\s+/gu, " ").trim();
const decode = s => load(s ?? "", {}, false);
const comparable = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fail = label => { throw new Error(`Tårnby ${label} changed or could not be verified; re-review`); };
const minute = s => {
  const [h, m = 0] = s.split(".").map(Number);
  return h * 60 + m;
};
const spans = s => s ? [...s.matchAll(/(\d{1,2}(?:\.\d{2})?)\s*-\s*(\d{1,2}(?:\.\d{2})?)/gu)]
  .map(([, from, to]) => ({ start: minute(from), end: minute(to) })) : [];
const urls = (venue, ...paths) => paths.map(path => base + venue.stem + path);
const published = (html, venue, suffix, heading) => {
  const $ = load(html);
  const component = $("main .js-gridcontentpage[data-model], .js-gridcontentpage[data-model]");
  if (component.length !== 1) fail("page structure");
  const model = JSON.parse(component.attr("data-model"));
  const path = new URL(urls(venue, suffix)[0]).pathname;
  if (model.Headline !== heading || model.Breadcrumb?.at(-1)?.Url !== path ||
      !model.Breadcrumb.some(item => item.Name === venue.name && item.Url === new URL(urls(venue, "")[0]).pathname) ||
      typeof model.MainContent !== "string") fail("venue/page identity");
  return model;
};
const pLines = ($, node) => $(node).html()?.split(/<br\s*\/?>/iu).map(part => norm(decode(part).root().text())) ?? [];
const siblings = ($, query, label, element) => {
  const head = $(query).filter((_, node) => norm($(node).text()) === label);
  if (head.length !== 1 || !head.next().is(element)) fail(label);
  return head.next();
};
const holidayRows = ["24. december: Juleaftensdag", "25. december: 1. juledag", "26. december: 2. juledag", "31. december: Nytårsaftensdag"];
const holidayDays = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
const closed = date => ({ from: date, to: date, kind: "swim", intervals: [] });
function closures(html, venue) {
  const $ = decode(published(html, venue, "lukkedage/", "Lukkedage i 2026").MainContent);
  if (!norm($("p").first().text()).startsWith("Svømmehallen er lukket på helligdage og i sommerferien") ||
      !comparable(pLines($, siblings($, "h3", "December", "p")), holidayRows) ||
      !comparable(pLines($, siblings($, "h3", "Januar 2027", "p")), ["1. januar: Nytårsdag"])) fail("holiday edition");
  return holidayDays.map(closed);
}
const names = ["Mandage", "Tirsdage", "Onsdage", "Torsdage", "Fredage", "Lørdage", "Søndage"];
const rows = [
  ["25 meter bassin", "lap", 25, ["6.00-9.00 og 13.00-20.30", "6.00-10 og 12-20.30", "6.00-9.00 og 13.30-20.30", "6.00-8.00 og 15.30-20.30", "6.00-8.00 og 14.00-20.30", "8.00-15.30", "8.00-15.30"]],
  ["50 meter bassin", "lap", 50, ["8.00-15.00, 1 bane er åben klokken 6.00-8.00", "8.00-10.00 og 12.00-20.30, 1 bane er åben klokken 6.00-8.00", "6.00-15.00", "8.00-15.00, 1 bane er åben klokken 6.00-8.00", "6.00-15.00, 1 bane er åben klokken 6.00-8.00", "08.00-09.30", "08.00 - 09.30"]],
  ["Morskabsbassin", "leisure", undefined, ["6.00-20.30", "6.00-20.30", "6.00-20.30", "6.00-08.00 og 09.00-20.30", "6.00-20.30", "8.00-15.30", "8.00-15.30"]],
  ["Varmtvandsbassin", "leisure", undefined, ["6.00-10.00, 12.00-14.00 og 16.00-20.30", "6.00-18.00", "6.00-10.00, 12.00-14.00 og 16.00-20.30", "6.00-9.00 og 10.00-20.30", "6.00-10.00, 12.10-14.00 og 16.00-20.30", "8.00-15.30", "8.00-15.30"]],
];
const afterSale = "Det almindelige billetsalg er slut. Bassinet er fortsat åbent i det viste tidsrum; sidste adgang med billet eller kort er ikke bekræftet.";
// Raw swimming continues after ordinary sales stop. Keep the displayed water
// interval and a labeled restricted tail, rather than invent a universal
// entry gate. The default walk-up planner excludes arrivals in that tail.
function withTicketSaleScope(week, closingTimes) {
  return week.map((intervals, index) => {
    const stop = closingTimes[index] - 60;
    return intervals.flatMap(interval => interval.end <= stop ? [interval] : [
      ...(interval.start < stop ? [{ ...interval, end: stop }] : []),
      { ...interval, start: Math.max(interval.start, stop), restricted: true, ticketSalesClosed: true, note: afterSale },
    ]);
  });
}
const oneLane = "På 50 m er én offentlig bane angivet kl. 06.00–08.00 mandag, tirsdag, torsdag og fredag. Der er ikke bekræftet et offentligt banetal for de øvrige tider.";
const combine = intervals => {
  const out = [];
  for (const interval of intervals.toSorted((a, b) => a.start - b.start)) {
    if (out.at(-1)?.end >= interval.start) out.at(-1).end = Math.max(out.at(-1).end, interval.end);
    else out.push({ ...interval });
  }
  return out;
};
const group = (source, label, week, more = {}) => ({ kind: "swim", label, source, week, validFrom: first, validTo: through, notes: [], ...more });
function verifySource(source, venue, suffix, id) {
  if (!source || id !== venue.id || source.url !== urls(venue, suffix)[0] || !Number.isFinite(Date.parse(source.checkedAt))) fail("source");
  const date = day(new Date(source.checkedAt));
  if (date < first || date > through) fail("ordinary edition");
  return date;
}
export function parseVestamager(html, source, id, extra) {
  verifySource(source, vest, vestHours, id);
  const $ = decode(published(html, vest, vestHours, "Offentlig adgang til bassiner").MainContent);
  const titles = $("h3").toArray().map(node => norm($(node).text()));
  const hubModel = published(extra.hub, vest, "", vest.name);
  const hub = decode(hubModel.MainContent);
  const contacts = hubModel.RightBlocks?.filter(block => block.Alias === "BlockContact" && block.BlockHeadline === vest.name);
  const contact = decode(contacts?.[0]?.BlockContactText);
  if (contacts?.length !== 1 || !comparable(contact.root().children("h4,p").toArray().slice(2).map(node => norm(contact(node).text())), [
    "Åbningstid", "Mandag til fredag: klokken 6.00-21.00", "Lørdag til søndag: klokken 8.00-16.00",
    "OBS!", "Vær opmærksom på lukkedage.",
  ])) fail("Vestamager hall timetable");
  if (!comparable(titles, rows.map(row => row[0])) ||
      !norm($("p").first().text()).includes("svømmehallens bassiner åbne for alle") ||
      !$("p").toArray().some(node => norm($(node).text()) === "I skoleferier kan der forekomme ændrede åbningstider for de enkelte bassiner.") ||
      !hub("p").toArray().some(node => norm(hub(node).text()) === "Billetsalget stopper en time før lukketid.")) fail("public basin scope");
  const hours = rows.map(([label, poolKind, poolLength, bands]) => {
    const expected = bands.map((band, i) => names[i] + (label === "50 meter bassin" && i >= 5 ? "" : ":") + " klokken " + band);
    const list = siblings($, "h3", label, "ul");
    if (!comparable(list.children("li").toArray().map(node => norm($(node).text())), expected)) fail(label);
    return group(source, label, withTicketSaleScope(bands.map(band => combine(spans(band))), [1260, 1260, 1260, 1260, 1260, 960, 960]), {
      poolName: label, poolKind, ...(poolLength && { poolLength }), ...(poolLength === 50 && { notes: [oneLane] }),
    });
  });
  const holiday = closures(extra.holiday, vest);
  // Operator warns school-break basin hours can differ. This is a conservative
  // unknown window, not a closure or an assertion of the school's exact dates.
  const unknown = Array.from({ length: 16 }, (_, i) => new Date(Date.UTC(2026, 11, 19 + i)).toISOString().slice(0, 10))
    .filter(date => !holidayDays.includes(date)).map(date => ({ from: date, to: date, kind: "swim", unconfirmed: true }));
  return { hours, exceptions: [...holiday, ...unknown], hoursSupplement: { url: urls(vest, "lukkedage/")[0], checkedAt: source.checkedAt } };
}

const competition = ["Fredag den 11.12.2026", "Lørdag den 12.12.2026", "Søndag den 13.12.2026"];
const competitionDays = ["2026-12-11", "2026-12-12", "2026-12-13"];
const contactRows = [
  "Åbningstider alle bassiner", "Tirsdag: klokken 18.00-22.00", "Torsdag: klokken 19.00-22.00", "Lørdag: klokken 8.00-15.00", "Søndag: klokken 8.00-13.00",
  "Bassinerne lukker en halv time før lukketid.", "Lørdag og søndag åbner vipperne klokken 9.00.",
  "Åbningstider for morgensvømning i 25m bassin", "Tirsdag: klokken 6.00-8.00", "Torsdag: klokken 6.00-8.00",
  "Åbningstid i varmtvandsbassinet for småbørnsfamilier", "Onsdag: klokken 9.00-12.00", "Fredag: klokken 14.00-17.00",
  "Åbningstid i varmtvandsbassinet for pensionister og ældre", "Mandag: klokken 9.00-12.00", "Torsdag: klokken 9.00-12.00",
];
export function parseKastrup(html, source, id, extra) {
  const date = verifySource(source, kas, "", id);
  const model = published(html, kas, "", kas.name);
  const contacts = model.RightBlocks?.filter(block => block.Alias === "BlockContact" && block.BlockHeadline === kas.name);
  const contact = decode(contacts?.[0]?.BlockContactText);
  if (contacts?.length !== 1 || !comparable(contact.root().children("h4,p").toArray().slice(2).map(node => norm(contact(node).text())), contactRows)) fail("Kastrup public and restricted timetables");
  const $ = decode(model.MainContent);
  const closureHead = $("p").filter((_, node) => norm($(node).text()) === "På grund af stævneaktivitet holder svømmehallen lukket:");
  if ((date <= competitionDays.at(-1) || closureHead.length) &&
      (closureHead.length !== 1 || !comparable(pLines($, closureHead.next("p")), competition))) fail("Kastrup competition dates");
  if ($("p").toArray().some(node => /stævne|lukket/iu.test($(node).text()) && $(node).get(0) !== closureHead.get(0))) fail("Kastrup unexpected disruptions");
  const price = decode(published(extra.prices, kas, "priser/", "Priser").MainContent);
  if (!norm(price("p").first().text()).endsWith("Køb din billet senest 1 time før lukketid.")) fail("Kastrup ticket-sale policy");

  const daySlots = (byDay, delta = 0, note = "") => Array.from({ length: 7 }, (_, index) =>
    spans(byDay[index]).map(({ start, end }) => ({ start, end: end - delta, ...(note && { restricted: true, note }) })));
  const ordinary = withTicketSaleScope(daySlots({ 1: "18-22", 3: "19-22", 5: "8-15", 6: "8-13" }, 30),
    [0, 1320, 0, 1320, 0, 900, 780]);
  const hours = [
    group(source, "Alle bassiner", ordinary,
      { facilityOnly: true, notes: ["Billetsalget slutter 60 minutter før hallen lukker; bassinerne lukker 30 minutter før hallen. En sidste adgangstid for allerede købte billetter er ikke bekræftet."] }),
    // The operator explicitly says all basins. Keep a distinct 25 m result,
    // while not converting the warm-pool 30-minute cap into a general match.
    group(source, "25 meter bassin i almindelig åbningstid", ordinary, { poolName: "25 meter bassin", poolKind: "lap", poolLength: 25 }),
    group(source, "Morgensvømning i 25 m bassin", daySlots({ 1: "6-8", 3: "6-8" }), { poolName: "25 meter bassin", poolKind: "lap", poolLength: 25 }),
    group(source, "Varmtvandsbassin for småbørnsfamilier", daySlots({ 2: "9-12", 4: "14-17" }, 0, "Kun småbørnsfamilier"),
      { poolName: "Varmtvandsbassin", poolKind: "leisure", notes: ["Kun småbørnsfamilier. Et besøg i varmtvandsbassinet må vare op til 30 minutter."] }),
    group(source, "Varmtvandsbassin for pensionister og ældre", daySlots({ 0: "9-12", 3: "9-12" }, 0, "Kun pensionister og ældre"),
      { poolName: "Varmtvandsbassin", poolKind: "leisure", notes: ["Kun pensionister og ældre. Et besøg i varmtvandsbassinet må vare op til 30 minutter."] }),
  ];
  return { hours, exceptions: [...competitionDays.map(closed), ...closures(extra.holiday, kas)],
    hoursSupplement: { url: urls(kas, "lukkedage/")[0], checkedAt: source.checkedAt } };
}
const extra = (venue, fields) => async ({ fetchImpl }) => Object.fromEntries(await Promise.all(
  Object.entries(fields).map(async ([name, path]) => [name, await fetchNordicSource(urls(venue, path)[0], { fetchImpl })])));
export const taarnbyPools = [
  { id: vest.id, url: urls(vest, vestHours)[0], parse: parseVestamager, extra: extra(vest, { hub: "", holiday: "lukkedage/" }) },
  { id: kas.id, url: urls(kas, "")[0], parse: parseKastrup, extra: extra(kas, { prices: "priser/", holiday: "lukkedage/" }) },
];
