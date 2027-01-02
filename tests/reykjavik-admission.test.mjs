import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  parseReykjavikAdmission, refreshReykjavikAdmission, retireReykjavikPredecessor, reykjavikAdmissionUrl, reykjavikTariffNotice,
} from "../scripts/reykjavik-admission.mjs";

const stamp = "2026-12-11T14:37:00.000Z";
const seed = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const select = data => data.facilities.find(facility => facility.id === "is-laugardalslaug");
const withoutNetwork = async () => { throw new Error("Unverified destination must not request tariff pages"); };
test("Reykjavík tariff collection does not cover other markets or a remapped venue", async () => {
  const full = { ...seed, facilities: [structuredClone(select(seed))] };
  assert.equal(await refreshReykjavikAdmission({ ...full, market:"fi" }, seed, stamp, withoutNetwork), false);
  for (const change of [
    f => { f.operator = "Other operator"; },
    f => { f.sections[0].address = "Different address"; },
    f => { f.sections[0].reservationOnly = true; },
  ]) {
    const moved = structuredClone(full);
    change(moved.facilities[0]);
    const incumbent = structuredClone(moved);
    assert.equal(await refreshReykjavikAdmission(moved, seed, stamp, withoutNetwork), false);
    assert.deepEqual(moved, incumbent);
  }
  assert.throws(() => parseReykjavikAdmission("", "", "2026-12-07T23:59:59Z"), /not yet effective/u);
});
test("Reykjavík live tariff preserves independent scopes and rejects conflicting or hidden evidence", {
  skip: process.env.REYKJAVIK_ADMISSION_LIVE !== "1",
}, async t => {
  const root = "https://voltura.se/swim/data/is/";
  const p = await (await fetch(root + "current.v1.json", {cache:"no-store"})).json();
  assert.match(p.release, /^\d{8}T\d{9}Z$/u);
  const immutable = await fetch(root + "releases/" + p.release + "/catalog.v1.json");
  assert.equal(immutable.status, 200);
  assert.match(immutable.headers.get("cache-control"), /immutable/u);
  const live = await immutable.json();
  t.diagnostic("Immutable IS " + p.release);
  const pages = new Map(await Promise.all([reykjavikAdmissionUrl, reykjavikTariffNotice].map(async url => {
    const r = await fetch(url, {headers:{accept:"text/html"}, redirect:"error"});
    assert.equal(r.status, 200);
    assert.equal(r.url, url);
    assert.match(r.headers.get("content-type"), /^text\/html\b/iu);
    return [url,await r.text()];
  })));
  const download = urls => async url => urls.get(url);
  // The actual official 2027 table was published before its effective date.
  // Inject the future boundary only to test scheduling; do not publish early.
  const boundary = "2027-01-01T00:00:00Z";
  const oldStamp = "2026-12-31T23:59:59Z";
  const livePages = [pages.get(reykjavikAdmissionUrl), pages.get(reykjavikTariffNotice)];
  assert.throws(() => parseReykjavikAdmission(...livePages, oldStamp), /Changed Reykjavík tariff evidence/u);
  const verified = parseReykjavikAdmission(...livePages, boundary);
  assert.deepEqual(verified.prices,["Fullorðnir 2.100 ISK", "Börn 0–9 ára í fylgd fá frítt", "Börn 10–17 ára 410 ISK"]);
  assert.equal(verified.scope,"Stakt gjald í sund frá 1. janúar 2027");
  const baseline = structuredClone(seed);
  const out = structuredClone(baseline);
  await assert.rejects(refreshReykjavikAdmission(out,seed,oldStamp,download(pages)), /Changed Reykjavík tariff evidence/u);
  assert.deepEqual(out,baseline);
  assert.equal(await refreshReykjavikAdmission(out, seed, boundary, download(pages)),true);
  const changes = out.facilities.filter((f,i) => JSON.stringify(f)!==JSON.stringify(baseline.facilities[i]));
  assert.equal(changes.length,8);
  assert.ok(changes.every(f => live.facilities.some(l => l.id===f.id)));
  for (const facility of changes) {
    const {admission, ...rest} = facility.sections[0];
    const {admission:previous, ...original} = baseline.facilities.find(f=>f.id===facility.id).sections[0];
    assert.deepEqual(rest,original);
    assert.deepEqual(admission,previous.map(a=>a.url===reykjavikAdmissionUrl&&a.scope==="Stakt gjald í sund frá 8. desember 2026" ? verified : a));
  }
  const exact = ({...out,facilities:[structuredClone(select(out))]});
  const section = select(exact).sections[0];
  const annual = { ...verified, scope:"Adult annual swim", prices:["34.000 ISK"] };
  const newer = { ...verified, checkedAt:"2027-01-01T00:01:00Z", prices:["2.200 ISK"] };
  section.admission = [annual, newer];
  assert.equal(await refreshReykjavikAdmission(exact, seed, boundary, download(pages)),false);
  assert.deepEqual(section.admission,[annual,newer]);
  const older = { ...verified, scope:"Stakt gjald í sund frá 8. desember 2026", checkedAt:oldStamp, prices:["2.100 ISK","400 ISK"] };
  section.admission = [annual,older];
  assert.equal(await refreshReykjavikAdmission(exact, seed, boundary, download(pages)),true);
  assert.deepEqual(section.admission,[annual,verified]);
  const alert = '<aside role="alert">Tilkynning 11. desember 2026: Stakt sundgjald fullorðinna er 2.200 kr. frá og með deginum í dag.</aside>';
  const poster = '<aside role="alert"><img src="/tariff-update.png" alt="Ný gjaldskrá frá 11. desember"></aside>';
  const probes = [
    [reykjavikAdmissionUrl,html=>html.replace(/<\/body>/iu,"</body>"+alert)],
    [reykjavikTariffNotice,html=>html.replace(/<\/body>/iu,"</body>"+poster)],
    [reykjavikAdmissionUrl,html=>html.replace(/<table\b/iu,"<table hidden")],
    [reykjavikAdmissionUrl,html=>html.replace(/<body\b/iu,'<body style="display:none"')],
    [reykjavikAdmissionUrl,html=>html.replace(/<\/head>/iu,'<link rel="stylesheet" href="/tariff-alt.css"></head>')],
    [reykjavikTariffNotice,html=>html.replace(/<article\b/iu,"<article inert")],
  ];
  for (const [url, mutate] of probes) {
    const changed = mutate(pages.get(url));
    assert.notEqual(changed,pages.get(url));
    const probe = new Map(pages).set(url,changed);
    const previous = structuredClone(exact);
    await assert.rejects(refreshReykjavikAdmission(exact,seed,"2027-01-01T00:01:00Z",download(probe)),/Changed Reykjavík tariff evidence/u);
    assert.deepEqual(exact,previous);
  }
});

test("Reykjavík decision's empty Drupal wrapper ID can rotate without certifying altered content", async () => {
  const page = await readFile(new URL("./fixtures/reykjavik-tariff.current.html", import.meta.url), "utf8");
  const decision = await readFile(new URL("./fixtures/reykjavik-notice.current.html", import.meta.url), "utf8");
  const rotating = decision.replace(/js-view-dom-id-[a-f0-9]{64}/gu, "js-view-dom-id-" + "7".repeat(64));
  const parsed = parseReykjavikAdmission(page, rotating, "2026-12-31T04:50:00Z");
  assert.deepEqual(parsed.prices, ["Fullorðnir 2.100 ISK", "Börn 0–9 ára í fylgd fá frítt", "Börn 10–17 ára 400 ISK"]);
  assert.throws(() => parseReykjavikAdmission(page, rotating, "2027-01-01T00:00:00Z"), /Changed Reykjavík tariff evidence/u);
  assert.throws(() => parseReykjavikAdmission(page, rotating.replace(/(<div class="js-view-dom-id-[a-f0-9]{64}">)/u, "$1<aside role='alert'>Nýtt gjald</aside>"), "2026-12-31T04:50:00Z"), /Changed Reykjavík tariff evidence/u);
  assert.throws(() => parseReykjavikAdmission(page, rotating.replace("hækkar úr 1.500 kr. í 2.100 kr.","hækkar úr 1.500 kr. í 2.200 kr."), "2026-12-31T04:50:00Z"), /Changed Reykjavík tariff evidence/u);
});


test("Reykjavík exact 2027 successor retires only the reasserted old owned receipt",()=>{
  const baseline={...seed,facilities:[structuredClone(select(seed))]},section=baseline.facilities[0].sections[0];
  const old=section.admission.find(a=>a.url===reykjavikAdmissionUrl&&a.scope==="Stakt gjald í sund frá 8. desember 2026");
  assert.ok(old);
  const successor={...old,checkedAt:"2027-01-01T00:15:15.132Z",scope:"Stakt gjald í sund frá 1. janúar 2027",
    prices:["Fullorðnir 2.100 ISK","Börn 0–9 ára í fylgd fá frítt","Börn 10–17 ára 410 ISK"]};
  const independent={...successor,scope:"Independent family offer",prices:["1000 ISK"]};
  section.admission=[successor,independent,old];
  const now="2027-01-02T03:30:00Z",expected=structuredClone(baseline);
  expected.facilities[0].sections[0].admission=[successor,independent];
  assert.equal(retireReykjavikPredecessor(baseline,seed,now),true);
  assert.deepEqual(baseline,expected);
  assert.equal(retireReykjavikPredecessor(baseline,seed,now),false);
  for(const mutate of [
    c=>c.facilities[0].sections[0].admission[0].prices=["2.200 ISK"],
    c=>c.facilities[0].sections[0].admission[2].prices=["399 ISK"],
    c=>c.facilities[0].sections[0].admission.unshift(structuredClone(successor)),
    c=>c.facilities[0].sections[0].admission[0].checkedAt="2027-01-03T00:00:00Z",
    c=>c.facilities[0].sections[0].address="Wrong site",
  ]){
    const c=structuredClone(baseline);c.facilities[0].sections[0].admission=[structuredClone(successor),structuredClone(independent),structuredClone(old)];
    mutate(c);const before=structuredClone(c);assert.equal(retireReykjavikPredecessor(c,seed,now),false);assert.deepEqual(c,before);
  }
  const historical=structuredClone(baseline);
  historical.facilities[0].sections[0].admission=[successor,old];
  assert.equal(retireReykjavikPredecessor(historical,seed,"2026-12-31T23:59:59Z"),false);
});
