import test from "node:test";
import assert from "node:assert/strict";
import { spaAdditions, sunbornWeekPage } from "../scripts/fi-spa-additions.mjs";
import { spaFilterSources, applySpaFilters } from "../scripts/fi-spa-filters.mjs";

const checkedAt = "2026-12-11T12:00:00Z";
const html = ({ title, url }, body) => '<title>' + title + '</title><link rel="canonical" href="' + url + '"><main>' + body + '</main>';
const read = (a, body, extra) => a.parse(html(a, body), { url: a.url, checkedAt }, a.id, extra);
const venue = name => spaAdditions.find(a => a.id.includes(name));
function facility(a) {
  return { id: a.id, sections: [a.id, ...(a.additionalHours ?? [])].map(id =>
    ({ id, sources: { hours: { url: a.url, checkedAt } }, amenities: {}, hours: [] })) };
}

test("XO uses public hours and separately dated spa exceptions, never keycard access", () => {
  const a = venue("xo-center");
  const body = "Spa on avoinna asiakaspalvelun ollessa auki. Spa osasto K-18 Asiakaspalvelu sekä spa palvelee: ma-pe: 7:30-22:00 la: 10:00-19:00 su: 10:00-21:00 Kulkuoikeus ma-su 5-23";
  const article = html({ title: "POIKKEAVAT AUKIOLOAJAT joulukuussa | ASIAKASPALVELU & SPA - XO Center", url: a.extraUrl },
    "02/12/2026 POIKKEAVAT AUKIOLOAJAT joulukuussa Joulun aikaan: 23.12. klo 7.30–18 24.–26.12. Suljettu 27.12. klo 10–15 28.–30.12. normaalisti 31.12. klo 7.30–17 Hyvät uutiset");
  const result = read(a, body, article);
  assert.equal(result.hours[0].week[0][0].start, 450);
  assert.equal(result.hoursSupplement.url, a.extraUrl);
  assert.equal(result.exceptions[1].to, "2026-12-26");
  assert.deepEqual(result.exceptions[1].intervals, []);
  assert.equal(a.ownsPrevious({ exceptions: [{ from: "2026-12-19", to: "2026-12-19", intervals: [] }] }, result), false);
  assert.throws(() => read(a, body, article.replace("2026", "2025")));
  assert.throws(() => read(a, "<div hidden>" + body + "</div>", article));
});

test("Flamingo requires both panels, applies last swim to each and preserves different closing times", () => {
  const a = venue("flamingo");
  const panel = (name, value) => '<h3 role="button" class="js-accordion-toggle">' + name +
    '</h3><div aria-hidden="true" class="js-accordion-content">' + value + '</div>';
  const body = "uinti-ja saunomisaika päättyy 30 min ennen sulkemista. Spa & saunamaailma: 24.12.2026-6.1.2027" +
    panel("Vesipuisto", "ma-su klo 9.00-21.00 Poikkeukset: 24.12. klo 10.00-16.00 🤫 Arkiaamuisin Kaikki altaat ovat normaalisti avoinna") +
    panel("Spa & saunamaailma", "ma-to, su klo 9.00-21.00 pe-la klo 9.00-22.00 Poikkeukset: 24.12. klo 10.00-16.00 Katso hinnat ja osta lippu Varaa aika hoitoon");
  const parsed = read(a, body);
  const f = facility(a);
  a.applyDetails(f, f.sections[0], parsed);
  assert.equal(parsed.hours[0].week[4][0].end, 1290);
  assert.equal(f.sections[1].hours[0].week[4][0].end, 1230);
  assert.equal(f.sections[1].exceptions[0].intervals[0].end, 930);
  assert.deepEqual(parsed.exceptions.filter(e => e.unconfirmed).map(e => e.from), ["2027-01-01", "2027-01-06"]);
  assert.equal(parsed.hours[0].validTo, "2027-01-31");
  assert.throws(() => read(a, body.replace("30 min", "20 min")));
  assert.throws(() => read(a, body.replace("Vesipuisto", "Spa")));
  f.sections[1].sources.hours.url = "https://example.org/";
  assert.equal(a.matches(f, f.sections[0]), false);
});

test("Turku Caribia uses pool exit, not reception, and keeps holiday uncertainty", () => {
  const a = venue("caribia");
  const body = "Kylpylän aukioloajat Aukioloajat Kylpylä on avoinna joka päivä klo 9–20. Allasosasto suljetaan klo 19.30 Kylpylän vastaanotto: ma-to suljettu Kylpylän vastaanoton ollessa suljettuna kylpylän liput ja kulku hotellin vastaanotosta.";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 540, end: 1170 }]);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body.replace("19.30", "20.30")));
});

test("Korpilampi and Majvik never infer reopening after closure", () => {
  const k = venue("korpilampi");
  const pool = "Sauna-ja allasosastoamme remontoidaan 15.12.2026-20.1.2027. Tänä aikana saunat, uima-allas sekä ulkouimapaikka ovat suljettuna. Aukioloajat Ma-Pe-15:00-22:00 La-Su-7:00-11:00 & 15:00-22:00 Sauna Et yövy meillä? Ei ongelmaa, voit tulla saunomaan ja uimaan hotellille!";
  const hotel = read(k, pool);
  assert.equal(hotel.hours[0].week[6].length, 2);
  assert.equal(hotel.exceptions[0].to, hotel.hours[0].validTo);
  assert.throws(() => read(k, pool.replace("20.1.", "22.1.")));
  const m = venue("majvik");
  const majvik = read(m, "Majvik Pools & Sauna: * Monday 30.11. open 16-21 December: * Monday-Friday open 4-9 pm * Saturday 5.12. Family Spa Day 13-17; Spa for adults continues 17-21 * Saturday 12.12. open 3-9 pm * Sundays closed Spa wristband 13.12.-10.1. Spa and hotel are closed. Welcome again 11.1.2027!");
  assert.equal(majvik.exceptions[0].intervals[0].start, 900);
  assert.equal(majvik.exceptions[1].to, majvik.hours[0].validTo);
});

test("Rokua includes both December closures, holiday exits and January maintenance", () => {
  const a = venue("rokua");
  const body = "Kylpylä MA-TO 16.00-20.00 PE 16.00-21.00 LA 14.00-20.00 SU 10.00-18.00 Huomioithan, että uintiaika päättyy 30 minuuttia ennen sulkemisaikaa. Kylpylän poikkeusaukioloajat 18.12.2026-17.1.2027: 18.12. avoinna klo 15-20 19.-22.12. suljettu 23.12. avoinna klo 16-21 24.12. avoinna klo 9-16 25.12. avoinna klo 10-18 26.12. avoinna klo 9-16 27.-30.12. suljettu 31.12. avoinna klo 16-21 1.-17.1.2027 suljettu huoltotauon vuoksi Kuntosali";
  const { hours, exceptions } = read(a, body);
  // Standing week resumes after the 1.-17.1. maintenance closure and is
  // claimed only through 2027-01-31 (18.1. Mon / 31.1. Sun swim, -30 min).
  assert.equal(hours[0].validTo, "2027-01-31");
  assert.deepEqual(hours[0].week[0], [{ start: 960, end: 1170 }]);
  assert.deepEqual(hours[0].week[6], [{ start: 600, end: 1050 }]);
  assert.deepEqual(exceptions.filter(e => !e.intervals.length).map(e => e.to), ["2026-12-22", "2026-12-30", "2027-01-17"]);
  assert.deepEqual(exceptions[3].intervals, [{ start: 540, end: 930 }]);
  assert.throws(() => read(a, body.replace("19.-22.", "20.-22.")));
  assert.throws(() => a.parse(html(a, body), { url: a.url, checkedAt: "2027-01-31T22:00:00Z" }, a.id));
});

test("Finnish spa evidence is section-specific, explicit for negatives and keeps earlier proofs", () => {
  const f = facility(venue("flamingo"));
  const [adult, water] = f.sections;
  const rule = spaFilterSources("fi", f).find(r => r.sectionId === water.id && r.keys.includes("sauna"));
  const content = "Myös Vesipuiston sauna, altaat sekä vesiliukumäet ovat käytettävissä.";
  assert.throws(() => applySpaFilters(rule, adult, html(rule, content), checkedAt));
  applySpaFilters(rule, water, html(rule, "<div hidden>" + content + "</div>"), checkedAt);
  assert.deepEqual(water.amenities, {});
  applySpaFilters(rule, water, html(rule, content), checkedAt);
  applySpaFilters(rule, water, html(rule, content), "2026-12-12T12:00:00Z");
  assert.equal(water.amenities.sauna.source.checkedAt, checkedAt);
  const c = facility(venue("caribia"));
  const [pool, activities] = spaFilterSources("fi", c);
  const s = c.sections[0];
  s.amenities.gym = { available: false };
  applySpaFilters(pool, s, html(pool, "Kylpyläosastolla ei ole liuskoja tai allashissiä. Kaikkiin altaisiin sekä kylpyläosaston eri kerroksiin kulku portaita pitkin."), checkedAt);
  assert.equal(s.amenities.accessible.available, false);
  applySpaFilters(activities, s, html(activities, "Turun Caribian monipuolisesti varustellulla kuntosalilla treenaat. Vesijumpasta lisäpuhtia päivään."), checkedAt);
  assert.equal(s.amenities.gym.available, false);
  assert.equal(s.amenities.classes.available, true);
});

test("Sunborn weekly pages carry their stated validity; holidays unconfirmed", () => {
  const n = venue("naantalin");
  const extra = html({ title: "Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel",
    url: n.extraUrl }, "Altaat ja saunat huoltotöitä 7.-21.12.2026.");
  const body = "7.-13.12.2026 (vko 50) Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To 8-21.15 Pe-La 8-22.15 Su 8-21.15 " +
    "Kassa ja info: Spa & Wellness Center Ma-To 8-19.45 Pe-La 8-20.45 Su 8-19.45";
  const parsed = n.parse(html(n, body), { url: n.url, checkedAt: "2026-12-12T12:00:00Z" }, n.id, extra);
  assert.equal(parsed.hours[0].validFrom, "2026-12-07");
  assert.equal(parsed.hours[0].validTo, "2026-12-13");
  assert.equal(parsed.hours[0].week[0][0].end, 1275);
  assert.deepEqual(parsed.exceptions, []);
  // Stale week throws; Christmas week keeps holidays unconfirmed.
  assert.throws(() => n.parse(html(n, body), { url: n.url, checkedAt: "2026-12-14T12:00:00Z" }, n.id, extra), /Stale/);
  const xmas = body.replace("7.-13.12.2026 (vko 50)", "21. - 27.12.2026 (vko 52)");
  const x = n.parse(html(n, xmas), { url: n.url, checkedAt: "2026-12-24T12:00:00Z" }, n.id, extra);
  assert.deepEqual(x.exceptions.map(e => e.from), ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26"]);
  assert.ok(x.exceptions.every(e => e.unconfirmed));
  // Past unconfirmed exceptions do not block the next weekly roll.
  assert.equal(n.ownsPrevious({ exceptions: x.exceptions }, parsed, "2026-12-28T12:00:00Z"), true);
  assert.equal(n.ownsPrevious({ exceptions: [{ from: "2027-01-01", to: "2027-01-01", intervals: [] }] }, parsed, "2026-12-28T12:00:00Z"), false);
});

test("Sunborn selects the explicit current ISO week across the New Year", async () => {
  const r=venue("ruissalon"),n=venue("naantalin");
  const source={url:r.url,checkedAt:"2027-01-02T05:30:00Z"};
  const next={url:r.url,checkedAt:"2027-01-04T05:30:00Z"};
  assert.equal(sunbornWeekPage(r.url,source),r.url+"?week=2026-53");
  assert.equal(sunbornWeekPage(r.url,next),r.url+"?week=2027-01");
  const main=html(r,"28.12.2026-3.1.2027 (vko 53) Kylpylän altaat ja saunat Ma-La 8-21 Su 9-21");
  const visited=[];
  const opts={source,priorPage:async address=>{visited.push(address);return main;},canStartSource:()=>true};
  const pages=await r.readPages(opts);
  assert.deepEqual(visited,[r.url+"?week=2026-53"]);
  const result=r.parse(pages[0],source,r.id,pages[1]);
  assert.equal(result.hours[0].validTo,"2027-01-03");
  assert.equal(result.hoursSupplement.url,visited[0]);
  assert.throws(()=>r.parse(main.replace("28.12.2026-3.1.2027 (vko 53)","3.-9.1.2028 (vko 1)"),source,r.id));
  visited.length=0;
  await n.readPages({...opts,source:{...source,url:n.url}});
  assert.deepEqual(visited,[n.url+"?week=2026-53",n.extraUrl]);
  const nSource={...source,url:n.url};
  const rows="Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To 8-20.45 Pe-La 8-21.45 Su 8-20.45 Kassa ja info: Spa & Wellness Center Ma-To 8-19.45 Pe-La 8-20.45 Su 8-19.45";
  const nPage=html(n,"28.12.2026-3.1.2027 (vko 53) "+rows);
  const extra=html({url:n.extraUrl,title:"Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel"},rows);
  const priorSource={url:n.url,checkedAt:"2026-12-12T23:35:00.000Z"};
  const previous={sources:{hours:priorSource},hours:[{kind:"swim",source:priorSource}],exceptions:[
    {from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[{start:480,end:1320}],source:priorSource}]};
  const now=n.parse(nPage,nSource,n.id,extra);
  assert.ok(n.ownsPrevious(previous,now,new Date(nSource.checkedAt)));
  assert.deepEqual(now.exceptions.find(e=>e.from==="2027-01-01"&&e.kind==="swim"),previous.exceptions[0]);
});
test("Naantali dated Christmas seeds cannot be overwritten in weeks 52/53", () => {
  // Current catalogue seed exceptions (C 1017 r2, verified programme
  // pages): confirmed dated rows + 6.1 unconfirmed. The collector only
  // emits current-week hours + holiday-unconfirmed, so ownsPrevious
  // must stay false while any dated row is future: refresh preserves
  // the seed (fail-closed) instead of downgrading it to unconfirmed.
  const n = venue("naantalin");
  const extra = html({ title: "Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel",
    url: n.extraUrl }, "Altaat ja saunat huoltotöitä 7.-21.12.2026.");
  const body = "Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To 8-20.45 Pe-La 8-21.45 Su 8-20.45 " +
    "Kassa ja info: Spa & Wellness Center Ma-To 8-19.45 Pe-La 8-20.45 Su 8-19.45";
  const row = (from, start, end) => ({ from, to: from, kind: "swim", intervals: [{ start, end }] });
  const seed = [row("2026-12-23",480,1260), row("2026-12-24",480,1080),
    row("2026-12-25",480,1260), row("2026-12-26",480,1320),
    row("2026-12-31",480,1260), row("2027-01-01",480,1320),
    { from: "2027-01-06", to: "2027-01-06", kind: "swim", unconfirmed: true }];
  for (const [week, at] of [["21. - 27.12.2026 (vko 52)", "2026-12-24T12:00:00Z"],
                            ["28.12.2026 - 3.1.2027 (vko 53)", "2026-12-31T12:00:00Z"]]) {
    const parsed = n.parse(html(n, week + " " + body),
      { url: n.url, checkedAt: at }, n.id, extra);
    assert.ok(parsed.exceptions.every(e => e.unconfirmed));
    assert.equal(n.ownsPrevious({ exceptions: seed }, parsed, at), false, week);
  }
  // Once every dated row is past, the weekly roll owns again.
  const jan = n.parse(html(n, "4. - 10.1.2027 (vko 1) " + body),
    { url: n.url, checkedAt: "2027-01-07T12:00:00Z" }, n.id, extra);
  assert.equal(n.ownsPrevious({ exceptions: seed }, jan, "2027-01-07T12:00:00Z"), true);
});

test("Ruissalo weekly roll cannot overwrite the seed Christmas unconfirmed ranges", () => {
  const r = venue("ruissalon");
  const body = "7.-13.12.2026 (vko 50) Kylpylän altaat ja saunat Ma-La 8-21 Su 9-21";
  const parsed = r.parse(html(r, body), { url: r.url, checkedAt: "2026-12-12T12:00:00Z" }, r.id);
  assert.equal(parsed.hours[0].validTo, "2026-12-13");
  assert.deepEqual(parsed.exceptions, []);
  const seedExceptions = [
    { from: "2026-12-27", to: "2026-12-30", kind: "swim", unconfirmed: true },
    { from: "2027-01-02", to: "2027-01-05", kind: "swim", unconfirmed: true }];
  assert.equal(r.ownsPrevious({ exceptions: seedExceptions }, parsed, "2026-12-12T12:00:00Z"), false);
  // Even a Christmas-week roll only confirms that week's holidays as
  // unconfirmed; the 27-30.12 seed range still blocks the overwrite.
  const xmas = body.replace("7.-13.12.2026 (vko 50)", "21. - 27.12.2026 (vko 52)");
  const x = r.parse(html(r, xmas), { url: r.url, checkedAt: "2026-12-24T12:00:00Z" }, r.id);
  assert.deepEqual(x.exceptions.map(e => e.from),
    ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26"]);
  assert.ok(x.exceptions.every(e => e.unconfirmed));
  assert.equal(r.ownsPrevious({ exceptions: seedExceptions }, x, "2026-12-24T12:00:00Z"), false);
  // Seed cap 13.12 vs adapter cap 31.1 (worker-c-1117-r1 flag): the
  // 31.1 "through" is only an edition ceiling. Emitted validity is
  // the printed Mon-Sun week containing today — week 51 rolls to
  // 20.12, never to 31.1; a future week, a stale week and a
  // multi-week header all throw fail-closed.
  const at = (week, stamp) => r.parse(html(r, body.replace("7.-13.12.2026 (vko 50)", week)),
    { url: r.url, checkedAt: stamp }, r.id);
  assert.equal(at("14. - 20.12.2026 (vko 51)", "2026-12-14T12:00:00Z").hours[0].validTo,
    "2026-12-20");
  assert.throws(() => at("14. - 20.12.2026 (vko 51)", "2026-12-12T12:00:00Z"), /Stale/);
  assert.throws(() => at("7.-13.12.2026 (vko 50)", "2026-12-14T12:00:00Z"), /Stale/);
  assert.throws(() => at("7.12.2026 - 31.1.2027 (vko 50)", "2026-12-12T12:00:00Z"), /Stale/);
  // Even the last week inside the edition only emits its own
  // Sunday; the following February week is past "through".
  assert.equal(at("25. - 31.1.2027 (vko 4)", "2027-01-27T12:00:00Z").hours[0].validTo,
    "2027-01-31");
  assert.throws(() => at("1. - 7.2.2027 (vko 5)", "2027-02-01T12:00:00Z"));
});

test("Kasnäs closure binds without canonical; wrong title throws", () => {
  const k = venue("kasnas");
  const body = "JOULUTAUKO 7.12-27.12 Maanantai-Lauantai 8-21 Sunnuntai 8-18 Uimisaika päättyy 30 min. ennen sulkemisaikaa. " +
    "Joulutauko 7.12-27.12.2026 Hotelli, kylpylä ja caravan-alue suljetaan maanantaina 7.12 ja avataan jälleen maanantaina 28.12. " +
    "Suljemme sunnuntaina 6.12. klo 12.00 ja avaamme jälleen maanantaina 28.12. klo 9.00. " +
    "Ravintola Suljemme sunnuntaina 6.12. klo 11.00. info@kasnas.com";
  const page = "<title>Kasnäs</title><main>" + body + "</main>";
  const parsed = k.parse(page, { url: k.url, checkedAt }, k.id);
  assert.equal(parsed.hours[0].validTo, "2027-01-31");
  assert.equal(parsed.hours[0].week[0][0].end, 1230);
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-07", to: "2026-12-27", kind: "swim", intervals: [] });
  assert.deepEqual(parsed.exceptions[1].intervals, [{ start: 540, end: 1230 }]);
  assert.throws(() => k.parse(page.replace("Kasnäs", "Other"), { url: k.url, checkedAt }, k.id));
  assert.throws(() => k.parse(page.replace("klo 9.00", "klo 10.00"), { url: k.url, checkedAt }, k.id));
  assert.throws(() => k.parse(page.replace("info@kasnas.com",
    "Kylpylä suljettu 12.1.2027 huollon vuoksi. info@kasnas.com"), { url: k.url, checkedAt }, k.id));
});

test("Aulanko seeds day-visitor hours only and pins the 2027 maintenance notice", () => {
  const a = venue("aulangon");
  const body = "30.3.–16.4.2027 kylpylässä on vuosihuolto, jolloin kylpyläosasto, kuntohuone, keilahalli ja kahvila ovat suljettu. Suljemme 30.3. klo 11 ja avaamme jälleen 16.4. klo 14. Hotelli palvelee normaalisti. Hotellivieraat Päiväkävijät maanantai–torstai 8–20 10–20 perjantai–lauantai 8–21 10–21 sunnuntai 8–19 10–19 Allasosastolta ja saunatiloista tulee poistua aukioloajan päätyttyä.";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 600, end: 1200 }]);
  assert.deepEqual(result.hours[0].week[4], [{ start: 600, end: 1260 }]);
  assert.deepEqual(result.hours[0].week[6], [{ start: 600, end: 1140 }]);
  assert.equal(result.hours[0].validTo, "2027-01-31");
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body.replace("8–20 10–20", "10–20 8–20")));
  assert.throws(() => read(a, body.replace("30.3.–16.4.2027", "1.4.–16.4.2027")));
  assert.throws(() => read(a, body + " Kylpyläosasto on suljettu 24.12."));
});

test("Kunnonlähde public pool hours keep Christmas unconfirmed", () => {
  const a = venue("kunnonlahde");
  const body = "Allas ja saunat Porealtaassa, hieronta-altaassa ja hierovien suihkujen alla voi rentoutua. Virtuaalivesijumppari Ison altaan reunalla on näyttö. Allasosasto on avoinna yleisölle seuraavasti: ma–to 16–20.45 pe–su 16–20.00 Poikkeukset aukioloissa ilmoitetaan ajankohtaisissa uutisissa. Kuntosali on avoinna yleisölle joka päivä. Kuntosali, sauna ja uinti nyt pakettina";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 960, end: 1245 }]);
  assert.deepEqual(result.hours[0].week[6], [{ start: 960, end: 1200 }]);
  assert.equal(result.exceptions.length, 7);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body.replace("yleisölle seuraavasti", "hotellivieraille seuraavasti")));
  assert.throws(() => read(a, body + " Allasosasto suljettu 24.12."));
});

test("Naantali/Ruissalo/Kasnäs spa filter pages fill only unknown amenities", () => {
  const noCanon = ({ title }, body) => "<title>" + title + "</title><main>" + body + "</main>";
  const n = facility(venue("naantalin"));
  const [naantali] = spaFilterSources("fi", n);
  applySpaFilters(naantali, n.sections[0], html(naantali,
    "viisi elämyksellistä teemasaunaa Uudistettu roomalainen allas poreineen " +
    "Hinta sisältää OLOfitness-kuntosalin käytön omatoiminen Hydrohex-virtuaalivesiliikunta " +
    "allasbaari, joka tarjoaa niin juomaa kuin purtavaakin Altaisiin hyppiminen on kielletty."), checkedAt);
  assert.equal(n.sections[0].amenities.divingTower.available, false);
  assert.equal(n.sections[0].amenities.cafe.available, true);

  const r = facility(venue("ruissalon"));
  const [ruissalo] = spaFilterSources("fi", r);
  applySpaFilters(ruissalo, r.sections[0], html(ruissalo,
    "Kylpylän kahvila ja lobbybaari Piipahda kahvilla tai levähdä ulkoilun ja pulikoinnin lomassa viihtyisässä kylpyläkahvilassamme."), checkedAt);
  assert.equal(r.sections[0].amenities.cafe.available, true);

  const k = facility(venue("kasnas"));
  const rules = spaFilterSources("fi", k);
  assert.equal(rules.length, 3);
  const bodies = [
    "Allasosastolla lastenallas, terapia-allas, poreallas, kylmäallas sekä kaksi 25m rataa kuntouimareille.",
    "Kuntosali on avoin kaikille. Ikäraja 15 vuotta.",
    "Kylpylän kahvilassa voit uinnin jälkeen nauttia kahvista tai virkistävästä juomasta."];
  rules.forEach((rule, i) => applySpaFilters(rule, k.sections[0], noCanon(rule, bodies[i]), checkedAt));
  assert.deepEqual(["hotTub", "gym", "cafe"].map(key => k.sections[0].amenities[key].available),
    [true, true, true]);
  // Opt-in tolerates only an absent canonical: a mismatched one still throws,
  // and a non-opted-in rule without canonical throws.
  assert.throws(() => applySpaFilters(rules[0], k.sections[0],
    html({ title: "Kasnäs", url: "https://example.org/" }, bodies[0]), checkedAt));
  assert.throws(() => applySpaFilters(ruissalo, r.sections[0], noCanon(ruissalo, "Café"), checkedAt));
});

test("Kehräämö public day-visit hours keep Christmas unconfirmed, no borrowed cutoff", () => {
  const a = venue("kehraamon");
  const body = "Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa. Aukioloajat Ma-to klo 14–21 Pe klo 12–21 La klo 10–21 Su klo 10–19 Katso virtuaalikierros Perinteinen suomalainen sauna ja höyrysauna suihkutilojen yhteydessä osallistu vesijumppaan rentoudu porealtaassa Kylpylässä järjestetään vauvauintia Pääaltaaseen on esteetön pääsy luiskaa pitkin ilman allashissiä Uimahypyt eivät ole sallittuja";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 840, end: 1260 }]);
  assert.deepEqual(result.hours[0].week[4], [{ start: 720, end: 1260 }]);
  assert.deepEqual(result.hours[0].week[6], [{ start: 600, end: 1140 }]);
  assert.equal(result.hours[0].validTo, "2027-01-31");
  assert.equal(result.exceptions.length, 7);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body.replace("päiväkäynnille", "vierailulle")));
  assert.throws(() => read(a, body + " Kylpylä suljettu 24.12."));
  const f = facility(a);
  const rules = spaFilterSources("fi", f);
  assert.equal(rules.length, 3);
  applySpaFilters(rules[0], f.sections[0], html(a, body), checkedAt);
  assert.equal(f.sections[0].amenities.classes.available, true);
  assert.equal(f.sections[0].amenities.babysim.available, true);
  assert.equal(f.sections[0].amenities.divingTower.available, false);
});

test("Rauhalahti public spa hours keep Christmas unconfirmed", () => {
  const a = venue("rauhalahti");
  const body = "Kylpylä avoinna ma-to klo 9-20, pe-la klo 9-21, su 9-20. Kylpylän avaimet ma-pe klo 9-12 hotellin vastaanotosta. Kaikille kylpylän asiakkaille avoin vesijumppa tiistai- ja torstai-aamuisin.";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 540, end: 1200 }]);
  assert.deepEqual(result.hours[0].week[4], [{ start: 540, end: 1260 }]);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body + " Kylpylä suljettu 24.12."));
  assert.throws(() => read(a, body.replace("Kaikille kylpylän asiakkaille avoin vesijumppa", "Vesijumppa")));
});

test("Keurusselkä dated tables pin Christmas week, edition to 17.1", () => {
  const a = venue("keurusselan");
  const body = "Ma 14.12. 7.30-21-16-21 16-20 14-20 Ti-to 15.-17.12. 7.30-21 6.30-10 14-21 16-20 14-20 Pe 18.12. 7.30-01 6.30-10 14-01 14-20.30 14-20 La 19.12. 7.30-01 8-11 12-01 12-20.30 9-20 Su 20.12. 7.30-13 8-11 Suljettu Suljettu Suljettu " +
    "Ke 23.12. 7.30-22.30 6.30-10 12-22.30 Buffet 17-20 14-22 To 24.12. 7.30-22.30 8-11 12-22.30 14-21 9-20 Pe 25.12. 7.30-01 8-12 Brunssi 12-01 14-21 9-20 La 26.12. 7.30-20 8-12 Brunssi 12-20 14-19 9-20 Su 27.12. 7.30-13 8-11 Suljettu Suljettu Suljettu " +
    "To 31.12. 7.30-01 6.30-10 12-01 12-20.30 14-20 Pe 1.1. 7.30-21 8-11 12-21 12-20 9-20 La 2.1. 7.30-13 8-11 Suljettu Suljettu Suljettu Su 3.1. Suljettu Suljettu Suljettu Suljettu Suljettu" +
    " Ma-ti 4.-5.1. 8-18 Suljettu Suljettu 12-18 Ke 6.1. Suljettu Suljettu Suljettu Suljettu To-pe 7.-8.1. 8-18 Suljettu Suljettu 12-18 La-su 9.-10.1. Suljettu Suljettu Suljettu Suljettu Suljettu" +
    " Ma-to 11.-14.1. 8-18 Suljettu Suljettu 12-18 Pe 15.1. 8-01 14-01 14-20.30 14-20 La 16.1. 7.30-01 8-11 12-01 12-20.30 14-20 Su 17.1. 7.30-13 8-11 Suljettu Suljettu Suljettu";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 840, end: 1200 }]);
  assert.deepEqual(result.hours[0].week[5], [{ start: 540, end: 1200 }]);
  assert.deepEqual(result.hours[0].week[6], []);
  assert.equal(result.hours[0].validTo, "2027-01-17");
  const exc = d => result.exceptions.find(e => e.from === d)?.intervals;
  assert.deepEqual(exc("2027-01-04"), [{ start: 720, end: 1080 }]);
  assert.deepEqual(exc("2027-01-06"), []);
  assert.deepEqual(exc("2027-01-16"), [{ start: 840, end: 1200 }]);
  assert.throws(() => read(a, body.replace("Buffet 17-20 14-22", "Buffet 17-20 suljettu")));
});

test("Imatra day-visitor spa ends swim at pool close, Christmas unconfirmed", () => {
  const a = venue("imatran-kylpyla");
  const body = "HUOM! Allasosastolla suoritetaan altaiden laatoitustöitä, joiden vuoksi osa altaista joudutaan sulkemaan 30.11.-3.12.2026. Työn ajaksi suljettavat alueet: Koko Taikajoen alue (myös liukumäki). Terapia-allas: Kuntouintialtaan yhteydessä oleva pienempi allas. Huoltotöiden ajan 30.11.-3.12. kylpyläliput päiväkävijöille-50 % Pahoittelemme huoltotöistä aiheutuvaa haittaa ja kiitämme ymmärryksestä. Kylpyläosasto on avoinna klo 9-21 päivittäin. Sisäänpääsy päättyy tuntia ennen sulkemisaikaa eli klo 20 Altaat, liukumäet ja höyrysaunat sulkeutuvat klo 20.30 Saunat ja pesutilat sulkeutuvat 20:45 Pukuhuoneet sulkeutuvat klo 21";
  const faq = html({ title: "Usein kysytyt kysymykset - Imatran Kylpylä", url: a.extraUrl },
    "Voiko kylpylään tulla päiväkävijänä ilman majoitusta? Voi. Kylpylä Taikametsään pääsee myös ilman majoitusta ostamalla päivälipun kylpylän kassalta tai verkkokaupasta.");
  const result = read(a, body, faq);
  assert.deepEqual(result.hours[0].week[0], [{ start: 540, end: 1230 }]);
  assert.deepEqual(result.hours[0].week[6], [{ start: 540, end: 1230 }]);
  assert.equal(result.exceptions.length, 7);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body, faq.replace("päiväkävijänä", "hotellivieraana")));
  assert.throws(() => read(a, body + " Kylpylä suljettu 24.12.", faq));
  assert.throws(() => read(a, body.replace("20.30", "21.30"), faq));
});

test("Hotelli Lähde exact Christmas with 30-minute pool exit, capped New Year", () => {
  const a = venue("hotelli-lahteen");
  const body = "Kylpylä on avoinna ma-to klo 10-20, pe-la 10-23, su 10-20. Joulun poikkeusaukioloajat: to 24.12. suljettu, pe-la 25.-26.12. 10-20. Uudenvuoden aatto to 31.12. 10-01, pe 1.1. 10-23 Aikuisten kylpylälippu 29 €/ hlö suorittaa maksun kylpylän kassalle saapuessasi. allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 600, end: 1170 }]);
  assert.deepEqual(result.hours[0].week[4], [{ start: 600, end: 1350 }]);
  assert.deepEqual(result.exceptions[1].intervals, []);
  assert.deepEqual(result.exceptions[2].intervals, [{ start: 600, end: 1170 }]);
  assert.deepEqual(result.exceptions[3].intervals, [{ start: 600, end: 1440 }]);
  assert.deepEqual(result.exceptions[4].intervals, [{ start: 600, end: 1350 }]);
  assert.ok(result.exceptions[0].unconfirmed && result.exceptions[5].unconfirmed);
  assert.throws(() => read(a, body.replace("24.12. suljettu", "24.12. 10-20")));
  assert.throws(() => read(a, body.replace("puoli tuntia", "tunti")));
  assert.throws(() => read(a, body.replace("10-01", "10-02")));
});

test("Kruunupuisto, Runni and Tahko public spa programmes", () => {
  const k = venue("kruunupuiston");
  const kBody = "Aukioloajat Ma-pe: 15-20 La: 12-20 Su: 12-19 Huomioithan poikkeuksen: Kylpylä on pe 18.12. klo 17.30-19.30 yksityiskäytössä eikä ole tänä aikana muiden asiakkaiden käytettävissä. HUOM. Kylpylässä on huoltotauko 4.-10.1.2027. Kylpylä on tällöin kokonaan suljettu! Pääsyliput Aikuinen 19 €";
  const kr = read(k, kBody);
  assert.deepEqual(kr.hours[0].week[0], [{ start: 900, end: 1200 }]);
  assert.deepEqual(kr.exceptions[0].intervals, [{ start: 900, end: 1050 }, { start: 1170, end: 1200 }]);
  assert.throws(() => read(k, kBody.replace("19 €", "21 €")));
  const r = venue("runnin");
  const rBody = "Kylpylä savusauna Nauti aidon suomalaisen savusaunan pehmeistä ja tunnelmallisista löylyistä. Torstai klo 16-22 Perjantai-lauantai klo 14-22 Huomioithan, että yksityistilaisuudet voivat vaikuttaa aukioloaikoihin. Päivälippu 20 € / henkilö, sisältää pääsyn spa-osastolle. Altaat ovat hotellivieraiden käytettävissä päivittäin vastaanoton aukioloaikojen mukaisesti.";
  const rr = read(r, rBody);
  assert.deepEqual(rr.hours[0].week[3], [{ start: 960, end: 1320 }]);
  assert.deepEqual(rr.hours[0].week[0], []);
  const t = venue("tahko-spa");
  const tBody = "Aukioloajat (23.12. asti) Vastaanotto, keilaus, kuntosali, kahvio, Shop, hohtominigolf. Allasosastolla erilliset aukioloajat. Ma-La Klo 9-20 Su Klo 9-15 Allasosasto Ma-La 12-20 Su 10-15 Huom! Allasosasto tyhjennetään puoli tuntia ennen sulkemista. Saunat pysyvät auki. Tulevat aukioloajat: 24.12.-3.1. 24.12. Tahko Spa Hotel Klo 9-15 Allasosasto Klo 10-15 25.12.-3.1. Tahko Spa Hotel Klo 9-20 Allasosasto Klo 12-20 4.1. eteenpäin Tahko Spa Hotel Ma-La 9-20 Su 9-20 Allasosaston aukioloajat Ma-La 12-20 Su 12-20 Pidätämme oikeuden muutoksiin";
  const tr = read(t, tBody);
  assert.deepEqual(tr.hours[0].week[0], [{ start: 720, end: 1170 }]);
  assert.deepEqual(tr.hours[0].week[6], [{ start: 600, end: 870 }]);
  assert.throws(() => read(t, tBody.replace("25.12.-3.1.", "25.12.-2.1.")));
});

test("Aisti booking-only and Simpukka Sunday sauna programmes", () => {
  const a = venue("aisti");
  const aBody = "Aukioloajat 30.10.2026-30.4.2027 Perjantaisin klo 15-21 Lauantaisin klo 12-21 Varaathan spa-aikasi ennakkoon Poikkeukset aukioloissa: Spa on suljettuna pe 25.12. pe 1.1., pe 8.1., pe 15.1. ja la 16.1. Spa on auki ke 30.12. ja to 31.12. Hinnasto Spa-lippu päivä 39 € Spa-lippu ilta 49 €";
  const ar = read(a, aBody);
  assert.deepEqual(ar.hours[0].week[4], [{ start: 900, end: 1260 }]);
  assert.throws(() => read(a, aBody.replace("39 €", "41 €")));
  const s = venue("simpukka");
  const sBody = "Yleiset saunavuorot talvikaudella joka sunnuntai 20.12 lähtien! Sauna lämpimänä klo 18:00-21:00, vastaanotto auki klo 20:00 saakka. Saunavuoro on 2 tuntia ja sen hinta on 9 euroa, alle 3-vuotiaat maksutta. Avantokausi päättyy 07.03.2027.";
  const sr = read(s, sBody);
  assert.deepEqual(sr.hours[0].week[6], [{ start: 1080, end: 1260 }]);
  assert.deepEqual(sr.exceptions[0].intervals, []);
});

test("Saaga/Luosto/Pohjanranta Lapland spas use printed daily hours, holidays unconfirmed", () => {
  const s = read(venue("saagan"),
    "Kylpylän aukioloajat - 25.11.2026–30.4.2027 Avoinna päivittäin 13–21 - Altaasta poistuminen viimeistään 20.30 " +
    "Kertaliput (sis. pääsyn kuntosalille ajanvarauksella) - 18 €/aikuinen");
  assert.deepEqual(s.hours[0].week[0], [{ start: 780, end: 1230 }]); // pool exit, not 21:00 close
  assert.ok(s.exceptions.every(e => e.unconfirmed));
  const a = read(venue("ametistikylpyla"),
    "Kylpylän aukioloajat ja hinnasto Kylpylä avoinna päivittäin klo 10–21. Ametistikylpyläkäynnin hinnat klo 15–21: - Aikuiset 18 €");
  assert.deepEqual(a.hours[0].week[6], [{ start: 600, end: 1260 }]);
  const p = read(venue("pohjanrannan"),
    "Kylpylämme on avoinna kaikille. Polskimaan pääset kertamaksulla, sinun ei siis tarvitse majoittua hotellissamme. Kylpylä on avoinna klo 8.30-20.00 joka päivä.");
  assert.deepEqual(p.hours[0].week[0], [{ start: 510, end: 1200 }]);
  assert.throws(() => read(venue("pohjanrannan"),
    "Kylpylämme on avoinna kaikille. Polskimaan pääset kertamaksulla, sinun ei siis tarvitse majoittua hotellissamme. Kylpylä on avoinna klo 8.30-20.00 joka päivä. Kylpylä suljettu 24.12."));
});

test("Härmä FI week, arkipyhät normal, 23/24/31.12 unconfirmed", () => {
  const body = "Härmän Kylpylän allasosasto palvelee kaikkia, niin hotellin asukkaita kuin päiväkävijöitäkin! " +
    "Kylpylän aukioloajat Maanantai-torstai 7.00-21.00 Perjantai 7.00-22.00 Lauantai 8.00-22.00 Sunnuntai 8.00-20.00 " +
    "Arkipyhät arki-aukioloaikojen mukaan. Pukuhuoneet suljetaan 30 min kylpylän sulkeutumisen jälkeen " +
    "Kylpylän vuosihuolto:-14.-20.12.2026 huollamme 25m altaan ja lastenaltaan. Muut altaat käytössä." +
    "-16.12.2026 kylpylän höyrysayna (poissa käytöstä yhden päivän)" +
    "-4.-10.1.2027 huollamme keidasaltaan ja sen lastenaltaan. Muut altaat käytössä." +
    "-18.-24.1.2027 huollamme 16m altaan. Muut altaat käytössä. " +
    "Arkipyhät kylpylässä normaalien aukioloaikojen mukaisesti.";
  const r = read(venue("harman"), body);
  assert.deepEqual(r.hours[0].week[6], [{ start: 480, end: 1200 }]); // FI Sun, not EN 8-18
  assert.deepEqual(r.exceptions.find(e => e.from === "2026-12-25").intervals, [{ start: 420, end: 1320 }]);
  assert.ok(r.exceptions.find(e => e.from === "2026-12-24").unconfirmed);
  assert.throws(() => read(venue("harman"), body.replace("8.00-20.00", "8.00-18.00").replace("Arkipyhät kylpylässä", "Suljettu 24.12. Arkipyhät kylpylässä")));
});

test("standalone spa filter pages resolve without a spaAdditions adapter", () => {
  // SaniFani/Saana/Lohja Spa/Kulttuurisauna hours live elsewhere; their
  // explicit filter pages must still be fetched (r108/r116 regression).
  for (const [id, count] of [["fi-kylpyla-sanifani", 3], ["fi-kuopion-saana", 1],
      ["fi-lohja-spa", 4], ["fi-kulttuurisauna-helsinki", 1]]) {
    const f = { id, sections: [{ id, sources: { hours: { url: "https://example.invalid/" } }, amenities: {} }] };
    const rules = spaFilterSources("fi", f);
    assert.equal(rules.length, count, id);
    assert.ok(rules.every(r => r.url && r.title && r.sectionId === id), id);
  }
});

test("Järvisydän relaxArea is anchored on the Finnish spa page, earlier proof kept", () => {
  const id = "fi-jarvisydamen-jarvikylpyla";
  const section = { id, amenities: {} };
  const [rule] = spaFilterSources("fi", { id, sections: [section] });
  assert.ok(rule.keys.includes("relaxArea"));
  const body = "Kylpylästämme löytyy lounge-tiloja, joita voi vuokrata oman seurueen tai ryhmän käyttöön.";
  applySpaFilters(rule, section, html(rule, body), checkedAt);
  assert.deepEqual(section.amenities.relaxArea,
    { available: true, source: { url: "https://www.jarvisydan.com/jarvikylpyla/", checkedAt } });
  // An existing proof (e.g. the DE seespa seed source) is never overwritten.
  applySpaFilters(rule, section, html(rule, body), "2026-12-12T12:00:00Z");
  assert.equal(section.amenities.relaxArea.source.checkedAt, checkedAt);
});

test("Vierumäki public swim excludes guest-only weekend hour",()=>{
  const body = "Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa. Aukioloajat Kylpylä on avoinna joka päivä klo 10–21. Lauantaisin ja sunnuntaisin kylpylä on majoittuville vieraille sekä omistajille auki myös klo 9–10. Lauantaisin kylpylässä on yleensä vilkkainta klo 12–16. Allasosasto suljetaan 30 minuuttia ennen kylpylän sulkeutumisaikaa. Jouluna ja välipäivinä kylpylä on auki normaalien aukioloaikojen mukaan, paitsi 25.12.2026 majoittujille klo 9-21 ja muille vierailijoille klo 10-21.";
  const route = spaAdditions.find(v=>v.id==="fi-holiday-club-vierumaen-kylpyla");
  const html = '<title>Vierumäki kylpylä ja hoidot | Vierumäki | Holiday Club | Holiday Club</title><link rel="canonical" href="'+route.url+'"><main>'+body+'</main>';
  const parsed = route.parse(html,{url:route.url,checkedAt:"2026-12-12T12:00:00Z"},route.id);
  assert.deepEqual(parsed.hours[0].week,Array(7).fill([{start:600,end:1230}]));
  assert.deepEqual(parsed.exceptions.map(e=>e.from),["2026-12-23","2027-01-01","2027-01-06"]);
  assert.ok(parsed.exceptions.every(e=>e.unconfirmed));
  assert.throws(()=>route.parse(html.replace("klo 9–10","klo 8–10"),{url:route.url,checkedAt:"2026-12-12T12:00:00Z"},route.id),/guest-only|Changed/);
  assert.throws(()=>route.parse(html.replace("Jouluna ja välipäivinä","Jouluna"),{url:route.url,checkedAt:"2026-12-12T12:00:00Z"},route.id),/Changed/);
});

test("Ametisti verified ordinary day tickets do not resurrect prior inferred holiday hours",async()=>{
  const {default:seed}=await import("../public/pilots/fi/catalog.v1.json",{with:{type:"json"}});
  const {applyDecemberReview}=await import("../scripts/fi-december-review.mjs");
  const a=venue("ametistikylpyla"),f=structuredClone(seed.facilities.find(f=>f.id===a.id)),s=f.sections[0];
  const stamp="2026-12-31T16:48:00Z",source={url:a.url,checkedAt:stamp};
  const p=a.parse(html(a,"Kylpylän aukioloajat ja hinnasto Kylpylä avoinna päivittäin klo 10-21. Ametistikylpyläkäynnin hinnat klo 15-21: Aikuiset 18 € Happy hour-hinta klo 10-15: Aikuiset 15 € Lapset 4-12 v. 9 € Perhelippu 41 €"),source,a.id);
  Object.assign(s,structuredClone(p));s.sources.hours=source;
  const c={market:"fi",facilities:[f]};
  applyDecemberReview(c,seed,stamp);
  assert.ok(s.exceptions.every(e=>e.unconfirmed));
  const mutated=structuredClone(s);
  mutated.exceptions=mutated.exceptions.map(e=>({from:e.from,to:e.to,kind:e.kind,intervals:[{start:600,end:1260}]}));
  assert.ok(a.ownsPrevious(mutated,p,new Date(stamp)));
  mutated.exceptions[0].intervals[0].end=1200;
  assert.equal(a.ownsPrevious(mutated,p,new Date(stamp)),false);
});

test("Vierumäki current verified lift outage displaces only the old lift instructions",async()=>{
  const {default:seed}=await import("../public/pilots/fi/catalog.v1.json",{with:{type:"json"}});
  const {applyDecemberReview}=await import("../scripts/fi-december-review.mjs");
  const a=venue("vierumaen"),f=structuredClone(seed.facilities.find(f=>f.id===a.id)),s=f.sections[0];
  const stamp="2027-01-01T21:46:38.637Z",source={url:a.url,checkedAt:stamp};
  s.sources.hours=source;
  s.hours=[{kind:"swim",label:"Kylpylä",validFrom:"2026-12-12",validTo:"2027-01-31",source,notes:["Allasnostin on tilapäisesti poissa käytöstä teknisen vian vuoksi."]}];
  const before=structuredClone(s), c={market:"fi",facilities:[f]};
  const unverified=structuredClone(c);unverified.facilities[0].sections[0].hours[0].notes=[];
  const old=unverified.facilities[0].sections[0].amenities.accessible.note;
  applyDecemberReview(unverified,seed,"2027-01-02T00:30:00Z");
  assert.equal(unverified.facilities[0].sections[0].amenities.accessible.note,old);
  const recent=structuredClone(c);recent.facilities[0].sections[0].amenities.accessible.source.checkedAt="2027-01-01T22:00:00Z";
  applyDecemberReview(recent,seed,"2027-01-02T00:30:00Z");
  assert.equal(recent.facilities[0].sections[0].amenities.accessible.note,old);
  assert.equal(applyDecemberReview(c,seed,"2027-01-02T00:30:00Z"),true);
  assert.match(s.amenities.accessible.note,/poissa käytöstä teknisen vian vuoksi/);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.amenities.accessible.source,before.amenities.accessible.source);
  assert.match(s.visit.notes[2],/Varmista nostimen tämänhetkinen käyttötilanne/);
  assert.deepEqual(s.visit.notes.filter((_,i)=>i!==2),before.visit.notes.filter((_,i)=>i!==2));
  assert.deepEqual(s.sources.visit,before.sources.visit);
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.pools,before.pools);
  const after=structuredClone(c);
  applyDecemberReview(c,seed,"2027-01-02T00:30:00Z");
  assert.deepEqual(c,after);
});
