import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { admissionVisible } from "../src/model.ts";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTariffArticle, readFinnishTicketDocument } from "../scripts/fi-ticket-documents-proof.mjs";
import {
  applyFinnishTicketDocument, applyReviewedFinnishTicketDocuments, finnishTicketDocuments,
} from "../scripts/fi-ticket-documents.mjs";

const hash = data => createHash("sha256").update(data).digest("hex");
const shift = (at, delta) => new Date(Date.parse(at) + delta).toISOString();
const when = "2026-12-30T10:00:00Z";
const image = reviews.find(r => r.market === "ax");
const pdf = reviews.find(r => r.type === "application/pdf" && !r.from);
const summer = reviews.find(r => r.publishedLink);

function site(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    reservationOnly: item.reservationOnly,
    admission: [{ ...structuredClone(item.offer), url: item.url, checkedAt: "2026-12-01T10:00:00Z" }],
  };
  // Hold a second unrelated rate so the rental fixture exercises only
  // its own review. The paired public migration has a separate test.
  if (reviews.some(r => r.separate && r.formerUrl === item.url)) {
    section.admission.push({ ...section.admission[0], url: "https://example.invalid/unrelated-price" });
  }
  const facility = { id: item.facility ?? item.section, name: item.owner, operator: item.operator,
    municipalityCode: item.code, sections: [section] };
  return { section, facility, catalogue: { market: item.market, facilities: [facility] } };
}

function fakeResponse(url, body, type, status = 200, headers = {}) {
  const res = new Response(body, { status, headers: { "content-type": type, ...headers } });
  Object.defineProperty(res, "url", { value: String(url) });
  return res;
}

function example(item) {
  const bytes = Buffer.from("Reviewed price sheet");
  const content = item.type.startsWith("image/") ? '<img src="' + item.url + '">' : '<a href="' + item.url + '">Hinnasto</a>';
  const html = "<title>Uimahalli</title><main><h1>Uimahalli</h1><p>Kertamaksu</p>" + content + "</main>";
  const { digest } = finnishTariffArticle(html, item);
  const page = { sectionId: item.section, url: item.url, item: { ...item, sha256: hash(bytes), evidence: ["Kertamaksu"], digest } };
  return { bytes, html, page };
}

test("Finnish document reviews retain their actual observation and never extend its 24-hour lifetime", () => {
  for (const item of reviews) {
    const { catalogue, section } = site(item);
    const at = delta => shift(item.checkedAt, delta);
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(-1)), false);
    if (item.verifiedAt) {
      assert.equal(applyReviewedFinnishTicketDocuments(catalogue, shift(item.verifiedAt, -1)), false);
    }
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(86_400_001)), false);
    if (item.decisions) {
      assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(1_800_000)), false);
      continue;
    }
    const day = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Helsinki" });
    const later = item.from && item.from > day.format(new Date(item.checkedAt));
    if (later) {
      assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(1_800_000)), false);
      assert.equal(applyReviewedFinnishTicketDocuments(catalogue, item.from + "T12:00:00Z"), false);
      continue;
    }
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(1_800_000)), true, item.section);
    assert.equal(section.admission[0].checkedAt, item.checkedAt);
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(3_600_000)), false);
    assert.equal(admissionVisible(section.admission[0], new Date(at(86_400_001))), false);
    section.admission[0].checkedAt = at(60000);
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue, at(3_600_000)), false);
    assert.equal(section.admission[0].checkedAt, at(60000));
  }
});

test("each approved document or municipal tariff is scheduled twice daily with one slot per URL", () => {
  const firstSlot = new Map(), urls = new Set(reviews.map(item => item.url));
  for (const item of reviews) {
    const { facility } = site(item);
    const requested = item.decisions ? "2026-12-31T00:00:00Z" : item.from ? item.from + "T00:00:00Z" : when;
    // A subsequently reviewed document is not eligible before actual
    // verification. Test a complete aligned 12-hour slot cycle after it.
    const start = new Date(Math.ceil(Math.max(Date.parse(requested),Date.parse(item.verifiedAt ?? item.checkedAt))/1_800_000)*1_800_000).toISOString();
    const times = Array.from({ length: 24 }, (_, i) => shift(start, i * 1_800_000))
      .filter(at => finnishTicketDocuments(item.market, facility, at).length);
    assert.equal(times.length, 1, item.section);
    const at = times[0], slot = Math.floor(Date.parse(at) / 1_800_000) % 24;
    if (firstSlot.has(item.url)) assert.equal(firstSlot.get(item.url), slot);
    firstSlot.set(item.url, slot);
    if (item.through !== "2026-12-31") {
      assert.equal(finnishTicketDocuments(item.market, facility, shift(at, 43_200_000)).length, 1);
    }
    const [page] = finnishTicketDocuments(item.market, facility, start, true);
    assert.equal(page.url, item.url);
    assert.equal(Boolean(page.readDocument), Boolean(item.listing));
    assert.deepEqual(page.keys, ["admission"]);
  }
  assert.equal(firstSlot.size, urls.size);
  // Multiple historical editions may share one slot, but only when the
  // real planner excludes their disjoint date-active windows. Test the
  // instant before and at every transition, including local midnight and
  // the complete 24-hour display cutoff (also across DST changes).
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Helsinki" });
  const localMidnight = date => {
    const midnight = Date.parse(date + "T00:00:00Z");
    return [midnight-10_800_000,midnight-7_200_000].find(value=>day.format(new Date(value))===date);
  };
  const transition = new Set();
  const boundary = ms=>{assert.ok(Number.isFinite(ms));transition.add(ms-1);transition.add(ms);};
  for (const item of reviews) {
    boundary(Date.parse(item.verifiedAt ?? item.checkedAt));
    if (item.from) boundary(localMidnight(item.from));
    if (item.through) {
      const next = shift(item.through + "T00:00:00Z",86_400_000).slice(0,10);
      boundary(localMidnight(next)-86_400_000);
    }
  }
  const sites=reviews.map(item=>[item,site(item).facility]);
  for(const ms of transition) {
    const active = new Map();
    for(const [item,facility] of sites) {
      if(finnishTicketDocuments(item.market,facility,new Date(ms).toISOString(),true).some(p=>p.item===item)){
        const slot=firstSlot.get(item.url);
        if(!active.has(slot))active.set(slot,new Set());
        active.get(slot).add(item.url);
      }
    }
    for(const [slot,group] of active)assert.ok(group.size<=2,new Date(ms).toISOString()+" slot "+slot+" active URLs: "+group.size);
  }
});

test("Finnish and Åland date limits cover the entire 24-hour display in Helsinki time", () => {
  const planned = (item, at) => finnishTicketDocuments(item.market, site(item).facility, at, true).length;
  assert.equal(planned(image, "2026-12-30T21:59:59Z"), 1);
  assert.equal(planned(image, "2026-12-30T22:00:00Z"), 0);
  assert.equal(planned(summer, "2027-05-30T20:59:59Z"), 0);
  assert.equal(planned(summer, "2027-05-30T21:00:00Z"), 1);
  assert.equal(planned(summer, "2027-08-14T20:59:59Z"), 1);
  assert.equal(planned(summer, "2027-08-14T21:00:00Z"), 0);
  // The Ylivieska cover specifies a start date only. Unlike an annual
  // pass it can be rechecked while the city still links that edition.
  const ylivieska = reviews.find(r => r.url.includes("ylivieska.fi/"));
  assert.equal(planned(ylivieska, "2027-01-01T10:00:00Z"), 1);
  const january = reviews.find(item => item.from === "2027-01-01");
  assert.equal(planned(january, "2026-12-31T21:59:59Z"), 0);
  assert.equal(planned(january, "2026-12-31T22:00:00Z"), 1);
});

test("a document is scoped to the precise venue, service and known old offer", () => {
  const { section, facility } = site(pdf);
  const planned = () => finnishTicketDocuments(pdf.market, facility, when, true).length;
  assert.equal(planned(), 1);
  assert.equal(finnishTicketDocuments("ax", facility, when, true).length, 0);
  for (const [object, key] of [[facility, "id"], [facility, "municipalityCode"], [section, "website"],
    [section, "address"], [section, "name"], [section, "environment"], [section, "id"], [section.admission[0], "url"]]) {
    const old = object[key];
    object[key] = "changed";
    assert.equal(planned(), 0, key);
    object[key] = old;
  }
  section.reservationOnly = !pdf.reservationOnly;
  assert.equal(planned(), 0);
  section.reservationOnly = pdf.reservationOnly;
  section.admission.push(structuredClone(section.admission[0]));
  assert.equal(planned(), 0);
  section.admission.pop();
  section.admission[0].prices.push("Another price");
  assert.equal(planned(), 0);
});

test("Finnish PDFs and Åland posters require both the original visible listing and exact downloaded bytes", async () => {
  for (const item of [pdf, image]) {
    const { bytes, html, page } = example(item);
    const { section } = site(item);
    const untouched = structuredClone(section);
    const requests = [];
    const result = await readFinnishTicketDocument(item, item.url, async (url, init) => {
      requests.push(String(url));
      assert.equal(init.redirect, "manual");
      return String(url) === item.listing
        ? fakeResponse(url, html, "text/html; charset=utf-8") : fakeResponse(url, bytes, item.type);
    });
    assert.deepEqual(requests, [item.listing, item.url]);
    const apply = data => applyFinnishTicketDocument(page, section, data, when);
    assert.throws(() => apply(html), /document changed/);
    assert.throws(() => apply({ html, bytes: Buffer.from("Different price") }), /document changed/);
    assert.throws(() => apply({ html: html.replace(item.url, "/new.pdf"), bytes }), /no longer linked/);
    assert.throws(() => apply({ html: html.replace("Kertamaksu", "Kertamaksu 2030"), bytes }), /listing changed/);
    if (item === image) {
      const responsive = html.replace("<img", '<img srcset="/different.png 2x"');
      assert.throws(() => apply({ html: responsive, bytes }), /listing changed/);
      const picture = html.replace("<img", '<picture><source srcset="/new.png"><img').replace("</main>", "</picture></main>");
      assert.throws(() => apply({ html: picture, bytes }), /listing changed/);
    }
    assert.throws(() => apply({ html: '<meta http-equiv="refresh" content="0">' + html, bytes }), /refresh/);
    for (const attr of ["hidden", "aria-hidden=true", 'style="text-decoration:line-through"']) {
      const invisible = html.replace(/<(a|img) /u, "<$1 " + attr + " ");
      assert.throws(() => apply({ html: invisible, bytes }), /Hidden/);
    }
    assert.throws(() => applyFinnishTicketDocument({ ...page, sectionId: "other" }, section, result, when), /destination/);
    assert.deepEqual(section, untouched);
    assert.equal(apply(result), true);
    assert.equal(section.admission[0].checkedAt, when);
    assert.equal(apply(result), false);
    assert.equal(applyFinnishTicketDocument(page, section, result, shift(when, -1)), false);
    assert.equal(section.admission[0].checkedAt, when);
  }
});

test("ticket readers reject replaced, oversized, redirected or mistyped downloads", async () => {
  const receive = (item, send) => readFinnishTicketDocument(item, item.url, async url =>
    String(url) === item.listing ? fakeResponse(url, "Page", "text/html") : send(url));
  await assert.rejects(readFinnishTicketDocument(pdf, image.url, () => assert.fail()), /tariff URL/);
  await assert.rejects(readFinnishTicketDocument(image, image.url, async url =>
    fakeResponse(url, "Error", "text/html", 500)), /HTTP 500/);
  await assert.rejects(receive(image, url => fakeResponse(url, "Missing", "text/html")), /tariff response/);
  await assert.rejects(receive(image, url => fakeResponse(url + "?new", "img", image.type)), /tariff response/);
  await assert.rejects(receive(image, url => fakeResponse(url, "img", image.type, 200, { refresh: "0" })), /tariff response/);
  await assert.rejects(receive(pdf, url => fakeResponse(url, "Access denied", "text/html")), /visitor document/);
  await assert.rejects(receive(pdf, url => fakeResponse(url, Buffer.alloc(10_000_001), pdf.type)), /size limit/);
});

test("Kuninkaanlähde requires the published menu link and same explicitly reviewed redirect", async () => {
  const menu = '<nav class="ksk-menu"><li id="menu_li7"><a id="menulink80" href="' +
    summer.publishedLink + '">Hinnasto 1.1.27 --&gt;</a></li></nav>';
  const html = "<title>Kuninkaanlähde</title><body>" + menu.repeat(2) + "</body>";
  const article = finnishTariffArticle(html, summer);
  assert.ok(article.text.includes("Hinnasto 1.1.27 -->"));
  assert.throws(() => finnishTariffArticle(html.replace(summer.publishedLink, "old"), summer), /listing/);
  assert.throws(() => finnishTariffArticle(html.replace("<nav", "<nav hidden"), summer), /listing/);
  const requests = [];
  const load = destination => readFinnishTicketDocument(summer, summer.url, async (url, init) => {
    requests.push(String(url));
    if (String(url) === summer.listing) return fakeResponse(url, html, "text/html");
    if (String(url) === summer.publishedLink) {
      assert.equal(init.redirect, "manual");
      return fakeResponse(url, "", "text/plain", 301, { location: destination });
    }
    return fakeResponse(url, "Document", summer.type);
  });
  await assert.rejects(load(summer.url + "?other"), /moved/);
  assert.deepEqual(requests, [summer.listing, summer.publishedLink]);
  requests.length = 0;
  assert.equal((await load(summer.url)).html, html);
  assert.deepEqual(requests, [summer.listing, summer.publishedLink, summer.url]);
});

test("Vantaa pairs the current swimming tariff with its real control despite per-request IDs", () => {
  const item = reviews.find(r => r.url.includes("www.vantaa.fi/"));
  const body = '<title>Hinnasto</title><main><div class="toggle-expand">' +
    '<button aria-expanded="false" id="toggle-expand__trigger--144" data-toggle-target="#toggle-expand__target--144">Kertamaksu</button>' +
    '<div class="toggle-expand__target" id="toggle-expand__target--144" aria-hidden="true">Aikuiset 6,50</div></div></main>';
  const inspect = html => finnishTariffArticle(html, item);
  const baseline = inspect(body);
  assert.match(baseline.text, /Aikuiset 6,50/);
  assert.equal(inspect(body.replaceAll("144", "277")).digest, baseline.digest);
  assert.notEqual(inspect(body.replace("6,50", "7,50")).digest, baseline.digest);
  assert.throws(() => inspect(body.replace("144", "155")), /panel/);
  assert.throws(() => inspect(body + '<span id="toggle-expand__trigger--144"></span>'), /panel/);
  assert.throws(() => inspect(body.replace("<button", "<button hidden")), /Hidden/);
  assert.throws(() => inspect(body.replace("<button", "<button disabled")), /control/);
  assert.throws(() => inspect(body.replace('class="toggle-expand"', 'class="other"')), /panel/);
});

test("Tammisaari rates for lane rental and public swimming renew independently in either order", () => {
  const item = reviews.find(r => r.separate && r.section === "fi-tammisaaren-uimahalli");
  const { section, catalogue } = site(item);
  const rental = {
    url: item.formerUrl, checkedAt: "2026-12-12T05:13:00.000Z",
    title: "Uimahallin altaiden vuokraus 1.1.2026 alkaen",
    prices: [
      "Uimarata tai 1/2 terapia-/lasten altaasta 28,50 € / tunti (hintaluokka A: yritykset, toispaikkakuntalaiset yhdistykset, yksityishenkilöt)",
      "Raaseporilaiset aikuisten yhdistykset 14,25 € / tunti (hintaluokka B)",
    ],
    terms: [
      "Altaat varattavissa vain urheilu- tai liikuntatoimintaan; käyttö veloitetaan täydeltä tai puolelta tunnilta.",
      "Yleisöuinnin kertamaksua ei ole julkaistu kaupungin sivuilla — tarkista hinta uimahallilta.",
    ],
  };
  const hire = reviews.find(r => r.url === item.formerUrl);
  const updated = { ...structuredClone(hire.offer), url: hire.url, checkedAt: hire.checkedAt };
  section.admission = [structuredClone(rental), { ...rental, url: item.website }];
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, when), true);
  assert.deepEqual(section.admission, [updated, { ...rental, url: item.website }]);
  section.admission = [structuredClone(rental)];
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, when), true);
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, when), false);
  assert.equal(section.admission.length, 2);
  assert.equal(section.admission[0].scope, "Yleisöuinti");
  assert.deepEqual(section.admission[1], updated);

  // The rental may already have been rechecked at a newer observation.
  const newer = { ...updated, checkedAt: shift(when, -1000) };
  section.admission = [structuredClone(newer)];
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, when), true);
  assert.equal(section.admission[0].checkedAt, item.checkedAt);
  assert.deepEqual(section.admission[1], newer);
  section.admission = [{ ...newer, scope: "Changed service" }];
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, when), false);

  // A public check cannot advance or edit the rental record.
  section.admission = [structuredClone(rental)];
  const html = "<title>Uimahalli</title><main>Uimahallin maksut</main>";
  const { digest } = finnishTariffArticle(html, item);
  const page = { sectionId: item.section, url: item.url, item: { ...item, digest, evidence: ["Uimahallin maksut"] } };
  assert.equal(applyFinnishTicketDocument(page, section, html, when), true);
  assert.deepEqual(section.admission[1], rental);
  assert.equal(admissionVisible(section.admission[1], new Date(when)), false);
});

test("municipal navigation changes never mask a missing document link or changed fee notice", () => {
  const town = reviews.find(r => r.listing?.includes("ylojarvi.fi/"));
  const link = '<a href="' + town.url + '">Hinnasto 2027</a>';
  const menu = '<div class="desktop-nav"><div class="menu-paavalikko-container">Asuminen</div></div>';
  const html = '<title>Hinnasto</title><div id="sidebar">' + menu + '<div class="sivupalkki">' + link + "</div></div>";
  const check = s => finnishTariffArticle(s, town);
  assert.equal(check(html).digest, check(html.replace("Asuminen", "Koulut")).digest);
  assert.notEqual(check(html).digest, check(html.replace("2027</a>", "vanhentunut</a>")).digest);
  assert.throws(() => check(html.replace(link, "").replace("Asuminen", link)), /no longer linked/);
  const city = reviews.find(r => r.url.includes("jyvaskyla.fi/"));
  const announcement = '<title>Hinnasto</title><main><div class="infobox">Uusi hinta</div>Uinti 7 €</main>';
  assert.notEqual(finnishTariffArticle(announcement, city).digest,
    finnishTariffArticle(announcement.replace("Uusi hinta", "Hinta muuttuu"), city).digest);
});

const tornio = reviews.find(item => item.section === "fi-tornion-uimahalli-kylpyla");
const tornioAt = "2026-12-30T14:30:00Z";

function tornioProof() {
  const bytes = Buffer.from("Tornio approved swimming fees");
  const decisions = tornio.decisions.map((row, i) =>
    "<title>Elämänlaatulautakunta</title><h1>§ " + (i ? "7" : "127") + "</h1><p>" + row.evidence.join(" ") + "</p>");
  const row = (date, title, url) => '<tr><td>' + date + '</td><td class="filetitle"><a href="' + url + '">' +
    title + "</a></td></tr>";
  const earlier = row("21.05.2025", "Previous tariff", "earlier");
  const html = "<title>Haun tulos [1-3/3] | Tornion kaupunki</title><h1>Haun tulos [1-3/3]</h1>" +
    '<table class="data-part-table">' + row("20.01.2026", tornio.evidence[1], tornio.decisions[1].url) +
    row("16.12.2025", tornio.evidence[0], tornio.decisions[0].url) + earlier + "</table>";
  const item = { ...tornio, sha256: hash(bytes), decisions: tornio.decisions.map((decision, i) => ({
    ...decision, digest: nordicPageFingerprint(decisions[i], decision.url).digest,
  })) };
  item.digest = finnishTariffArticle(html, item, decisions).digest;
  return { bytes, html, decisions, earlier, page: { url: item.url, sectionId: item.section, item } };
}

test("Tornio checks the council index, both decisions and the final city PDF before migrating the proposal", async () => {
  const { bytes, html, decisions, page } = tornioProof();
  const { facility, section, catalogue } = site(tornio);
  const old = {
    url: tornio.formerUrl, checkedAt: "2026-12-12T03:54:00.000Z",
    title: "Uimahallin kertamaksut (hinnasto 1.1.2026 alkaen)",
    prices: [
      "Aikuiset kertamaksu 7,00 €",
      "Lapset 5–17 v., eläkeläiset, opiskelijat, työttömät, varusmiehet kertamaksu 5,00 €",
      "Lapset alle 5 v. kertamaksu 3,00 €",
      "Perhelippu (2 aikuista + 3 lasta) 20,00 €",
      "Sarjaliput 10 kpl: aikuiset 52,00 €, alennusryhmät 37,00 €; 20 kpl: aikuiset 100,00 €, alennusryhmät 72,00 €",
      "Sotiemme veteraanit maksutta",
    ],
    terms: ["Hinnasto voimassa 1.1.2026 alkaen.", "Rannekemaksu (kertaluontoinen) 5,00 €."],
  };
  section.admission = [structuredClone(old)];
  const planned = () => finnishTicketDocuments("fi", facility, tornioAt, true);
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue, tornioAt), false);
  assert.deepEqual(section.admission, [old]);
  facility.operator = "Other";
  assert.deepEqual(planned(), []);
  facility.operator = tornio.operator;
  section.admission[0].prices.push("Edited");
  assert.deepEqual(planned(), []);
  section.admission = [structuredClone(old)];
  const [route] = planned();
  const requests = [];
  const sources = [tornio.listing, ...tornio.decisions.map(d => d.url), tornio.url];
  const result = await route.readDocument(route.url, async (url, init) => {
    requests.push(String(url));
    assert.equal(init.redirect, "manual");
    return fakeResponse(url, [html, ...decisions, bytes][sources.indexOf(String(url))],
      String(url) === tornio.url ? tornio.type : "text/html");
  });
  assert.deepEqual(requests, sources);
  assert.equal(applyFinnishTicketDocument(page, section, result, tornioAt), true);
  const [entry] = section.admission;
  assert.equal(entry.url, tornio.url);
  assert.equal(entry.checkedAt, tornioAt);
  assert.doesNotMatch(JSON.stringify(entry), /alle 5|\b[23],00 €/iu);
  assert.match(entry.prices.join(" "), /7,00 €.*5–17.*5,00 €.*20,00 €.*52,00 €.*37,00 €.*100,00 €.*72,00 €/u);
  assert.match(entry.terms.join(" "), /rannekemaksu.*5,00 €.*opiskeluviikkojen arkipäivinä klo 12–16.*opiskelijakortti.*rintama/u);
  const tomorrow = shift(tornioAt, 86_400_000);
  assert.equal(planned().length, 1);
  assert.equal(applyFinnishTicketDocument(page, section, result, tomorrow), true);
  assert.equal(applyFinnishTicketDocument(page, section, result, tornioAt), false);
  assert.equal(section.admission[0].checkedAt, tomorrow);
});

test("Tornio stops on newer decisions, amendments or missing evidence, even when rates are unchanged", async () => {
  const { bytes, html, decisions, earlier, page } = tornioProof();
  const { section } = site(tornio);
  const initial = structuredClone(section);
  const apply = patch => applyFinnishTicketDocument(page, section, { bytes, html, decisions, ...patch }, tornioAt);
  for (const patch of [
    { bytes: Buffer.from("Edited") }, { decisions: undefined }, { decisions: [decisions[0]] },
    { decisions: [decisions[0], decisions[1].replace("12-16", "12-15")] },
    { decisions: [decisions[0].replace("hyväksyttiin", "hylättiin"), decisions[1]] },
    { html: html.replace("21.05.2025", "21.05.2027") },
    { html: html.replace("2025851-9", "2026851-9") },
    { html: html.replace("<a ", "<a hidden ") },
    { html: html.replaceAll("1-3/3", "1-3/4") },
  ]) assert.throws(() => apply(patch));
  for (const decision of tornio.decisions) {
    await assert.rejects(readFinnishTicketDocument(tornio, tornio.url, async url =>
      fakeResponse(url, html, "text/html", String(url) === decision.url ? 503 : 200)), /503/);
  }
  assert.deepEqual(section, initial);
  // Expiry of a decision from before the effective tariff is immaterial.
  assert.equal(apply({ html: html.replace(earlier, "").replaceAll("1-3/3", "1-2/2") }), true);
});
