import assert from "node:assert/strict";
import { test } from "node:test";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { tampere2027IndoorTickets,tampere2027OutdoorTicket } from "../scripts/fi-tampere-2027-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { finnishBrowserFallback, fetchFinnishPage } from "../scripts/fi-browser-source.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { admissionVisible } from "../src/model.ts";

const first = "2026-12-01T10:00:00.000Z";
const newYear = new Date("2026-12-31T23:00:00+01:00"); // Stockholm, midnight in Helsinki
const at = (date, delta = 0) => new Date(+date + delta).toISOString();
const table = id => finnishTicketTables.find(x => x.section === id);

function fixture(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    reservationOnly: item.reservationOnly,
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.previousUrl ?? item.url, checkedAt: first })),
  };
  const facility = { id: item.facility ?? item.section, name: item.owner, operator: item.operator,
    municipalityCode: item.code, sections: [section] };
  return { section, facility, catalogue: { market: "fi", facilities: [facility] } };
}

test("Finnish table checks use exact offers, venue and municipality, with two checks per day per URL", () => {
  const seen = new Map();
  for (const item of [...finnishTicketTables,...tampere2027IndoorTickets,tampere2027OutdoorTicket]) {
    const { facility, section } = fixture(item);
    const begin = Math.max(Date.parse(item.checkedAt) + 1, item.from ? Date.parse(item.from) : 0);
    const successor=finnishTicketTables.includes(item)?tampere2027IndoorTickets.find(next=>next.section===item.section):undefined;
    const end = Math.min(item.through ? Date.parse(item.through) - 86_400_000 : Infinity, successor?Date.parse(successor.checkedAt)-1:Infinity);
    const when = at(begin);
    const planned = (f, stamp) => finnishTicketPages("fi", f, stamp, true).some(x => x.item === item);
    if (item.section === "fi-mallassauna-oulu") {
      // The exact venue subsection is verified by its dedicated scoped verifier,
      // not a digest of rotating unrelated regional content.
      assert.equal(typeof item.verify, "function");
      assert.throws(() => applyFinnishTicketPage({item, url: item.url, sectionId: section.id}, section, "<main>Changed</main>", when));
    } else {
      assert.ok(item.evidence.length && item.evidence.every(v => v.trim()), section.id);
      assert.match(item.digest, /^[0-9a-f]{64}$/u);
    }
    if (item.section === "fi-kaupunkisillan-maauimala") {
      // Explicit municipal free entry resolves the exact previously unknown
      // tariff; there was no verified ordinary offer to seed this fixture.
      assert.deepEqual(item.offers, []);
      assert.deepEqual(item.initialAdmission[0].prices, []);
      assert.equal(item.initialAdmission[0].title,"Kaupunkisillan maauimala");
      assert.deepEqual(item.updated[0].prices,["Maksuton sisäänpääsy"]);
      assert.equal(item.updated[0].scope,"Yleisöuinti kesäkaudella uimalan ollessa avoinna.");
    } else assert.ok(item.offers.length);
    if (item.section === "fi-lenkkisauna-asikkala") {
      // This precise municipal source establishes that the former free-price
      // inference applied to courts, not the sauna. Withdraw it; never
      // substitute a numeric price or count the unresolved fee as confirmed.
      assert.equal(item.updated.length, 1);
      assert.deepEqual(item.updated[0].prices, []);
      assert.equal(item.updated[0].title, "Lenkkisaunan hinta ei ole vahvistettu");
      assert.ok(item.updated[0].terms.some(text => text.includes("tenniskenttiä ja padelkenttää")));
    } else assert.ok((item.updated ?? item.offers).every(x => x.prices.length));
    assert.equal(planned(facility, when), true, section.id);
    assert.equal(planned({ ...facility, operator: "Other owner" }, when), false);
    assert.equal(planned({ ...facility, municipalityCode: "changed" }, when), false);
    assert.equal(planned({ ...facility, sections: [{ ...section, address: "new site" }] }, when), false);
    if (item.through) assert.equal(planned(facility, at(Date.parse(item.through))), false);
    if (item.from) assert.equal(planned(facility, at(Date.parse(item.from), -86400000)), false);
    if (end < begin + 86400000) continue;
    const times = Array.from({ length: 48 }, (_, n) => begin + n * 1800000)
      .filter(time => finnishTicketPages("fi", facility, at(time)).some(x => x.item === item));
    assert.equal(times.length, 2, section.id);
    assert.equal(times[1] - times[0], 43200000);
    const slot = Math.floor(times[0] / 1800000) % 24;
    if (seen.has(item.url)) assert.equal(slot, seen.get(item.url), item.url);
    seen.set(item.url, slot);
  }
  assert.ok(seen.size > 0);
});

test("Helsinki's announced rates require a new check and the old tariff cannot straddle New Year", () => {
  const [old, next] = finnishTicketTables.filter(i => i.section === "fi-itakeskuksen-uimahalli");
  const { facility, section, catalogue } = fixture(old);
  const plan = ms => finnishTicketPages("fi", facility, at(newYear, ms), true).filter(x => x.item === old || x.item === next).map(x => x.item);
  assert.deepEqual(plan(-86400001), [old]);
  assert.deepEqual(plan(-86400000), []);
  assert.deepEqual(plan(-1), []);
  assert.deepEqual(plan(0), [next]);
  assert.equal(applyReviewedFinnishTickets(catalogue, old.checkedAt), true);
  assert.equal(section.admission[0].checkedAt, old.checkedAt);
  assert.equal(applyReviewedFinnishTickets(catalogue, at(newYear)), false);
  assert.equal(admissionVisible(section.admission[0], newYear), false);

  const page = finnishTicketPages("fi", facility, at(newYear), true).find(x => x.item === next);
  assert.ok(page);
  const payload = {
    locale: "fi", isFallback: false, gsp: true, query: { slug: ["hinnasto"] }, page: "/pages/[...slug]",
    props: { pageProps: { locale: "fi", page: {
      __typename: "Page", id: "cG9zdDoxMjU4Mg==", language: { locale: "fi" },
      title: "Helsingin liikuntapalveluiden hinnasto", uri: "/fi/pages/hinnasto/", modules: [],
      content: "<h2>Liikuntapaikkojen hinnat 1.1.2027 alkaen</h2><p>Ui ja liiku -tuotekategoria</p><p>"+next.evidence.join(" ")+"</p>" +
        "<table><tr><td>Kertakäynti ***</td><td>6,60 €</td><td>3,30 €</td></tr></table>",
    } } },
  };
  const html = '<html lang="fi"><body><script id="__NEXT_DATA__" type="application/json">' + JSON.stringify(payload) + "</script>";
  const reviewed = { ...page, item: { ...next, digest: finnishTicketArticle(html, page.url).digest } };
  const check = (doc, ms) => applyFinnishTicketPage(reviewed, section, doc, at(newYear, ms));
  assert.throws(() => check(html, -1), /date/u);
  assert.throws(() => check(html.replace("6,60 €", "6,80 €"), 0), /changed/u);
  assert.throws(() => check(html.replace("cG9zdDoxMjU4Mg==", "other"), 0), /Helsinki/u);
  assert.equal(section.admission[0].checkedAt, old.checkedAt);
  check(html, 0);
  assert.equal(section.admission[0].url, next.url);
  assert.equal(section.admission[0].checkedAt, at(newYear));
  assert.match(section.admission[0].prices[0], /6,60 €/u);
  check(html, 43200000);
  assert.equal(section.admission[0].checkedAt, at(newYear, 43200000));
});

test("Finnish recurring checks keep separate services and never refresh a changed or newer price", () => {
  const item = table("fi-vesaniemen-avantosauna-kangasala");
  const { facility, section, catalogue } = fixture(item);
  const other = { title: "Other service", prices: ["30 €"], terms: [], checkedAt: first, url: "https://example.org/" };
  section.admission.push(structuredClone(other));
  const html = "<title>Vesaniemen sauna</title><main>" + item.evidence.join(" ") + "</main>";
  const next = at(newYear);
  const [page] = finnishTicketPages("fi", facility, next, true);
  const reviewed = { ...page, item: { ...item, digest: finnishTicketArticle(html, item.url).digest } };
  const apply = (source = html, stamp = next) => applyFinnishTicketPage(reviewed, section, source, stamp);
  const before = structuredClone(section);
  assert.throws(() => apply(html.replace("<main>", "<main>Vain jäsenille ")), /conditions changed/u);
  assert.deepEqual(section, before);
  assert.equal(applyReviewedFinnishTickets(catalogue, at(Date.parse(item.checkedAt) + 86400001)), false);
  assert.deepEqual(section, before);
  apply();
  assert.equal(section.admission.length, 3);
  assert.equal(section.admission[0].checkedAt, next);
  assert.equal(section.admission[1].checkedAt, next);
  assert.deepEqual(section.admission[2], other);
  apply(html, at(newYear, 43200000));
  assert.equal(section.admission[0].checkedAt, at(newYear, 43200000));
  assert.deepEqual(section.admission[2], other);
  const valid = structuredClone(section);
  apply();
  assert.deepEqual(section, valid);
  section.admission[0].terms.push("Different conditions");
  const edited = structuredClone(section);
  apply(html, at(newYear, 86400000));
  assert.deepEqual(section, edited);
});

test("Rovaniemi updates the reviewed tariff URL once and rejects ambiguous replacement offers", () => {
  const item = table("fi-uimahalli-vesihiisi");
  const { section, catalogue } = fixture(item);
  const conflict = structuredClone(catalogue);
  conflict.facilities[0].sections[0].admission.push({ ...section.admission[0], url: item.url });
  assert.equal(applyReviewedFinnishTickets(conflict, item.checkedAt), false);
  assert.equal(applyReviewedFinnishTickets(catalogue, item.checkedAt), true);
  assert.equal(section.admission.length, 1);
  assert.equal(section.admission[0].url, item.url);
  assert.equal(section.admission[0].checkedAt, item.checkedAt);
  assert.deepEqual(section.admission[0].terms, item.updated[0].terms);
  assert.equal(applyReviewedFinnishTickets(catalogue, at(Date.parse(item.checkedAt) + 1000)), false);
});

test("Finnish tickets require the exact activated panel and reject unrelated amounts in hidden markup", () => {
  const padasjoki = table("fi-padasjoen-uimahalli-jokihelmi").url;
  const panel = (id, amount) => '<div class="accordion-item"><h3><button class="accordion-trigger" aria-expanded="false"' +
    ' id="accordion-' + id + '" aria-controls="' + id + '">' + id + '</button></h3><div id="' + id + '" role="region"' +
    ' aria-labelledby="accordion-' + id + '" class="accordion-panel" hidden>Kertamaksu ' + amount + "</div></div>";
  const html = "<title>Jokihelmi</title><main>" + panel("aikuiset", "5,00 €") +
    panel("lapset-4-17v-ja-padasjokelaiset-elakelaiset", "2,00 €") + panel("kuntosali", "4,00 €") + "</main>";
  const result = finnishTicketArticle(html, padasjoki);
  assert.match(result.text, /5,00 €.*2,00 €/u);
  assert.doesNotMatch(result.text, /4,00 €/u);
  assert.throws(() => finnishTicketArticle(html.replace('aria-controls="aikuiset"', 'aria-controls="kuntosali"'), padasjoki));
  assert.throws(() => finnishTicketArticle(html.replace("<button ", "<button disabled "), padasjoki));
  assert.doesNotMatch(finnishTicketArticle(html, "https://example.org").text, /5,00 €/u);

  const haikko = table("fi-haikon-kylpyla").url;
  const boundary = '<title>Haikko Spa</title><link rel="canonical" href="' + haikko +
    '"><body><template id="B:0"></template><div id="S:0" hidden><main>21 €<span hidden> 8 €</span></main></div>' +
    '<script>$RC("B:0","S:0")</script></body>';
  assert.equal(finnishTicketArticle(boundary, haikko).text, "21 €");
  assert.throws(() => finnishTicketArticle(boundary.replace('("B:0"', '("B:1"'), haikko));
});

test("calendar movement never validates a changed Valvatti price or an added condition", () => {
  const item = table("fi-valvatin-sauna-perho");
  const get = body => finnishTicketArticle("<title>Valvatti</title><main>" + body + "</main>", item.url);
  const firstDay = "Sauna 12,00 € Valitse lupien määrä Henkilö tammikuu 2027 Viikko 53 ke 30.12. to 31.12.";
  const later = firstDay.replace("ke 30.12. ", "");
  assert.equal(get(firstDay).digest, get(later).digest);
  assert.notEqual(get(firstDay).digest, get(later.replace("12,00", "13,00")).digest);
  assert.throws(() => get(later + " Lisämaksu 3 €"));
  assert.throws(() => get(later + " Vain ryhmille"));
});

test("Hannukuru exact permit calendar movement preserves tariff and current annual scope", () => {
  const item = table("fi-hannukuru-sauna-enontekio");
  const get = body => finnishTicketArticle("<title>Hannukuru</title><main>" + body + "</main>", item.url);
  const a = "Sauna 12,00 € Vaativa erämainen kohde Valitse lupien määrä Henkilö tammikuu 2027 Viikko 53 pe 1.1. la 2.1.";
  const b = a.replace("pe 1.1. ", "");
  assert.equal(get(a).digest, get(b).digest);
  assert.notEqual(get(b.replace("12,00", "13,00")).digest, get(a).digest);
  assert.notEqual(get(b.replace("erämainen", "esteetön")).digest, get(a).digest);
  assert.throws(() => get(b + " Lisämaksu 3 €"));
  assert.throws(() => get(b + " Vain ryhmille"));
  assert.equal(item.through,"2027-12-31");
  assert.equal(item.currentProof.digest,"c601b09a073ca130904612d32f8b09a0a7640166b83ce8213f47ced4dd2e7513");
  assert.deepEqual(item.currentProof.evidence,item.evidence);
});

test("only reviewed price URLs use the observed certificate and HTTP fallbacks", async () => {
  const vesihiisi = table("fi-uimahalli-vesihiisi").url;
  const turku = table("fi-kupittaan-uimala").url;
  const issuer = { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } };
  const timeout = { name: "TimeoutError" };
  const read = url => url;
  assert.equal(finnishBrowserFallback(vesihiisi, issuer, read), vesihiisi);
  assert.equal(finnishBrowserFallback(vesihiisi, timeout, read), undefined);
  assert.equal(finnishBrowserFallback(turku, timeout, read), turku);
  assert.equal(finnishBrowserFallback(turku + "/other", timeout, read), undefined);
  const url = table("fi-kuusamon-uimahalli").url;
  const run = async (target, status) => fetchFinnishPage(target, { retries: 0, fetchImpl: async (u, init) => {
    const headers = new Headers(init.headers);
    if (!headers.get("accept-language")) return new Response(null, { status });
    const response = new Response("<main>Uimahalli</main>", { headers: { "content-type": "text/html" } });
    Object.defineProperty(response, "url", { value: u });
    return response;
  } });
  assert.match(await run(url, 500), /Uimahalli/u);
  await assert.rejects(run(url, 403), /HTTP 403/u);
  await assert.rejects(run(url + "other", 500), /HTTP 500/u);
});

test("Finnish pool panel rejects a detour to gym fees and a changed admission", () => {
  const item = table("fi-valkeakosken-uimahalli");
  const html = '<title>Uimahalli</title><link rel="canonical" href="' + item.url + '"><main>' +
    '<div class="js-accordion__item"><h2><button class="js-accordion__button" id="accordion__button-0"' +
    ' aria-controls="accordion__content-0" aria-expanded="false">Uimahallimaksut 1.8.2026 alkaen</button></h2>' +
    '<div class="js-accordion__content" id="accordion__content-0" aria-hidden="true" aria-labelledby="accordion__button-0">' +
    'Lapset 5-17 v: kertamaksu 2,80 € Aikuiset: kertamaksu 7,20 € Eläkeläiset: kertamaksu 4,00 €</div>' +
    '<div class="js-accordion__content" id="accordion__content-1" aria-hidden="true">Kuntosali 5,50 €</div></div></main>';
  const proof = finnishTicketArticle(html, item.url);
  assert.match(proof.text, /7,20 €/u);
  assert.doesNotMatch(proof.text, /5,50 €/u);
  assert.throws(() => finnishTicketArticle(html.replace('aria-controls="accordion__content-0"',
    'aria-controls="accordion__content-1"'), item.url));
  assert.throws(() => finnishTicketArticle(html.replace("Uimahallimaksut", "Kuntosali"), item.url));
  const { section, facility } = fixture(item);
  const old = structuredClone(section);
  const [page] = finnishTicketPages("fi", facility, item.checkedAt, true);
  const reviewed = { ...page, item: { ...item, digest: proof.digest } };
  assert.throws(() => applyFinnishTicketPage(reviewed, section, html.replace("7,20", "6,80"), item.checkedAt));
  assert.deepEqual(section, old);
  applyFinnishTicketPage(reviewed, section, html, item.checkedAt);
  assert.equal(section.admission[0].url, item.url);
  assert.deepEqual(section.admission[0].prices, item.updated[0].prices);
});

test("Kuusamo allows its two matching page titles while preserving every admission condition", () => {
  const url = table("fi-kuusamon-uimahalli").url;
  const first = '<title>Liikuntakeskuksen hinnasto - Kuusamo</title><link rel="canonical" href="' + url + '">';
  const second = "<title>Liikuntakeskuksen hinnasto – Kuusamo</title>";
  const body = '<body class="page-id-1830 wp-theme-kuusamo"><main>Uinti 6 €</main></body>';
  const digest = html => finnishTicketArticle(html, url).digest;
  assert.equal(digest(first + body), digest(second + body));
  assert.notEqual(digest(first + body), digest(second + body.replace("Uinti", "Vain jäsenille")));
  assert.throws(() => digest(first.replace(url, url + "other") + body));
  assert.throws(() => digest(second + body.replace("1830", "1831")));
});

test("JukuPark contact labels can vary independently of the exact ticket article", () => {
  const url = table("fi-turun-jukupark").url;
  const form = (n, id, label) => '<form id="gform_' + n + '"><div class="gform_validation_container" id="field_' + id +
    '"><label for="input_' + id + '">' + label + '</label><input id="input_' + id + '"><div id="gfield_description_' + id +
    '">Kenttä on validointitarkoituksiin ja tulee jättää koskemattomaksi.</div></div></form>';
  const html = "<title>JukuPark</title><main>Päivälippu 25 €" + form(3, "3_22", "Nimi") + form(4, "4_21", "URL") + "</main>";
  const digest = source => finnishTicketArticle(source, url).digest;
  assert.equal(digest(html), digest(html.replace("Nimi", "Puhelin").replace("URL", "Company")));
  assert.notEqual(digest(html), digest(html.replace("25 €", "29 €")));
  assert.throws(() => digest(html.replace("Nimi", "Lisämaksu 4 €")));
  assert.throws(() => digest(html.replace("URL", "<span>Vain jäsenille</span>")));
  assert.throws(() => digest(html.replace('for="input_3_22"', 'for="input_3_21"')));
});

test("Lapland spa checks respect an explicit Retry-After and reject unreviewed URLs", async () => {
  for (const id of ["fi-ametistikylpyla", "fi-lapland-hotels-saagan-kylpyla"]) {
    const { url } = table(id);
    const read = value => value;
    const failure = { status: 429 };
    assert.equal(finnishBrowserFallback(url, failure, read), url);
    assert.equal(finnishBrowserFallback(url + "/other", failure, read), undefined);
    assert.equal(finnishBrowserFallback(url, { status: 403 }, read), undefined);
    for (const cooldown of ["60", "0", "Wed, 30 Dec 2026 11:15:00 GMT"]) {
      const fetchImpl = async () => new Response(null, { status: 429, headers: { "Retry-After": cooldown } });
      await assert.rejects(fetchNordicSource(url, { retries: 0, fetchImpl }), error => {
        assert.equal(error.retryAfter, cooldown);
        assert.equal(finnishBrowserFallback(url, error, read), undefined);
        return true;
      });
    }
  }
});

test("Klipunkari removes only the superseded price sentence when its tariff is confirmed", () => {
  const item = table("fi-klipunkarin-sauna-kustavi");
  const { catalogue, facility, section } = fixture(item);
  const old = item.retiredPriceNote;
  section.visit = { notes: ["Talviuinti", old] };
  const edited = structuredClone(catalogue);
  edited.facilities[0].sections[0].visit.notes[1] = old + " Lisätietoja.";
  const newer = structuredClone(catalogue);
  newer.facilities[0].sections[0].sources = { visit: { checkedAt: at(Date.parse(item.checkedAt) + 1) } };
  const before = structuredClone(section);
  const [page] = finnishTicketPages("fi", facility, item.checkedAt, true);
  assert.throws(() => applyFinnishTicketPage(page, section, "<title>Muutos</title><main>Hinnasto</main>", item.checkedAt));
  assert.deepEqual(section, before);
  for (const candidate of [catalogue, edited, newer]) assert.equal(applyReviewedFinnishTickets(candidate, item.checkedAt), true);
  assert.match(section.admission[0].prices[0], /Kertamaksu 5 €/u);
  assert.deepEqual(section.visit.notes, ["Talviuinti", item.remainingNote]);
  assert.match(section.visit.notes[1], /^Aukioloajat/u);
  assert.doesNotMatch(section.visit.notes[1], /Kertamaksua/u);
  assert.deepEqual(edited.facilities[0].sections[0].visit.notes, ["Talviuinti", old + " Lisätietoja."]);
  assert.deepEqual(newer.facilities[0].sections[0].visit.notes, ["Talviuinti", old]);
});

test("Merimasku holiday source renewal preserves the public cold-swim tariff and excludes the separate marina", () => {
  const item = table("fi-merimaskun-rantamakasiini-naantali");
  const { facility, section, catalogue } = fixture(item);
  const stamp = "2026-12-31T19:24:54.978Z";
  assert.equal(item.checkedAt, stamp);
  assert.equal(item.digest, "98e647ca4573966eaa281c3af49bdcfb883cbc94d5c49030e4d19b0f896c9e22");
  assert.equal(item.through, "2027-01-09");
  assert.deepEqual(item.offers, [{title:"Kylmäuinti ja sauna, kausi 2026–2027",
    prices:["Kertalippu 10 €","5 kertaa 45 €","10 kertaa 80 €"],
    terms:["Kylmäuinti ti klo 18–21 ja la klo 12–20 kaudella 2026–2027.","Liikuntaedut käyvät maksuvälineenä."]}]);
  const page = finnishTicketPages("fi", facility, stamp, true).find(p => p.item === item);
  const before = structuredClone(section);
  // Synthetic changed document has both required price phrases but a different
  // fingerprint and unrelated harbour tariff. Never accept based on phrases alone.
  const changed = `<title>Merimaskun Rantamakasiini</title><link rel="canonical" href="${item.url}"><main><h1>Merimaskun Rantamakasiini</h1><p>${item.evidence.join(" ")}</p><p>Satamamaksu 35,00 €/vene.</p></main>`;
  assert.throws(() => applyFinnishTicketPage(page, section, changed, stamp), /changed/u);
  assert.deepEqual(section, before);
  assert.equal(applyReviewedFinnishTickets(catalogue, stamp), true);
  assert.deepEqual(section.admission, item.offers.map(row => ({...row,url:item.url,checkedAt:stamp})));
  assert.equal(applyReviewedFinnishTickets(catalogue, "2026-12-31T19:30:00Z"), false);
});

test("Tampere's reviewed municipal tariff is renewed for exactly four halls without an early new child pass", () => {
  const ids = ["fi-hervannan-uimahalli", "fi-pyynikin-uimahalli", "fi-tampereen-uintikeskus", "fi-tesoman-uimahalli"];
  const stamp = "2026-12-31T19:54:43.478Z";
  for (const id of ids) {
    const item = table(id), { facility, section, catalogue } = fixture(item);
    assert.equal(item.checkedAt, stamp);
    assert.equal(item.digest, "cf466282f2b8dd937992c8793cfb1d4f717b27e2c25ef28aa76309a8ead27831");
    assert.equal(finnishTicketPages("fi", facility, "2026-12-31T21:59:59Z", true).filter(p => p.keys.includes("admission")).length, 1);
    assert.equal(finnishTicketPages("fi", facility, "2026-12-31T22:00:00Z", true).filter(p => p.keys.includes("admission")).length, 2);
    assert.equal(applyReviewedFinnishTickets(catalogue, stamp), true);
    assert.deepEqual(section.admission, (item.updated ?? item.offers).map(row => ({...row,url:item.url,checkedAt:stamp})));
    const page = finnishTicketPages("fi", facility, stamp, true).find(p => p.item === item);
    const before = structuredClone(section);
    const altered = '<title>Wrong edition</title><main><p>' + item.evidence.join(" ") + '</p><p>New rates</p></main>';
    assert.throws(() => applyFinnishTicketPage(page, section, altered, stamp), /changed/u);
    assert.deepEqual(section,before);
  }
});

test("Tahmela's tariff reuses strict full social-feed normalization without ignoring price or caption changes", () => {
  const item = table("fi-tahmelan-huvilan-sauna-tampere");
  assert.equal(item.digest,"29f5bab5b5bf388687928b5a4beb561f3447bd695c4de64f55e2209289897368");
  const posts = Array.from({length:5}, (_, i) =>
    '<div class="cff-item author-tahmelan-huvilan-sauna" id="cff_100680352254729_151351679763817' + i +
    '" data-page-id="100680352254729" data-cff-from="100680352254729" data-cff-timestamp="179864280' + i +
    '"><div class="cff-date">14 hours ago</div><p>Synthetic public notice.</p>' +
    '<span class="cff-likes"><span class="cff-count">1</span></span>' +
    '<span class="cff-shares"><span class="cff-count">2</span></span>' +
    '<span class="cff-comments"><span class="cff-count">3</span></span></div>').join("");
  const html = '<title>Sauna | Tahmelan Huvilan Sauna Pyhäjärven Rannalla.</title><link rel="canonical" href="' + item.url +
    '"><main><h1>Sauna</h1><p>' + item.evidence.join(" ") + '</p><h1>Seuraa meitä somessa</h1><div class="cff-posts-wrap">' + posts + "</div></main>";
  const digest = finnishTicketArticle(html,item.url).digest;
  assert.equal(finnishTicketArticle(html.replaceAll("14 hours ago","1 day ago").replaceAll(">1<",">101<"),item.url).digest,digest);
  assert.notEqual(finnishTicketArticle(html.replace("10/8","20/8"),item.url).digest,digest);
  assert.notEqual(finnishTicketArticle(html.replace("Synthetic public notice.","Synthetic changed notice."),item.url).digest,digest);
  assert.throws(() => finnishTicketArticle(html.replace("1798642800","invalid"),item.url));
  assert.throws(() => finnishTicketArticle(html.replace("Seuraa meitä somessa","Another heading"),item.url),/identity/u);
  const { facility,section } = fixture(item);
  const page = finnishTicketPages("fi",facility,item.checkedAt,true).find(p=>p.item===item);
  const prior = structuredClone(section);
  assert.throws(() => applyFinnishTicketPage(page,section,html,item.checkedAt),/changed/u);
  assert.deepEqual(section,prior);
  // Only test mechanics on a synthetic reviewed edition, never publish its digest.
  const testPage = {...page,item:{...item,digest}};
  assert.equal(applyFinnishTicketPage(testPage,section,html,item.checkedAt),true);
  assert.throws(() => applyFinnishTicketPage(testPage,section,html.replace("10/8","20/8"),item.checkedAt),/changed/u);
});
