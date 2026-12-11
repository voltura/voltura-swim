import assert from "node:assert/strict";
import { get } from "node:https";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "cheerio";
import test from "node:test";
import { applyGladsaxeVisitorFacts } from "../scripts/gladsaxe-visitor-facts.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const gladsaxe = "dk-gladsaxe-svoemmehal", bagsvaerd = "dk-bagsvaerd-svoemmehal", unrelated = "dk-vadum-svoemmehal";
const ids = [gladsaxe, bagsvaerd, unrelated];
const now = new Date("2026-12-11T10:30:00Z");
const beforeReview = new Date("2026-12-11T09:28:59Z");
const venue = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const section = (snapshot, id) => venue(snapshot,id).sections[0];
const fixture = raw => ({ ...raw, cardThumbnails: undefined, facilities: raw.facilities.filter(f => ids.includes(f.id)) });
const seed = fixture(JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url), "utf8")));

function checkChanges(before, after) {
  validateMarketCatalogue("dk",after);
  for (const id of [gladsaxe,bagsvaerd]) {
    const prior = section(before,id), next = section(after,id);
    assert.deepEqual({ ...venue(after,id), sections:[] }, { ...venue(before,id), sections:[] });
    for (const key of Object.keys(prior).filter(k => !["amenities","visit","sources"].includes(k))) {
      assert.deepEqual(next[key],prior[key],`${id}.${key}`);
    }
    assert.deepEqual({...next.sources,visit:undefined},{...prior.sources,visit:undefined});
    assert.equal(next.pools.length,0);
    assert.equal(next.amenities.sauna.available,true);
    assert.match(next.visit.notes.join(" "),/fra 16 år: 52 kr\..*ikke et særskilt armbåndsgebyr/u);
    assert.equal(next.visit.links.filter(l=>l.title.includes("bassiner og billeder")).length,1);
  }
  const g=section(after,gladsaxe), b=section(after,bagsvaerd);
  assert.match(g.visit.notes[0],/Ét fysisk 50-meterbassin.*normalt delt til 25-meterbaner/u);
  assert.equal(g.amenities.classes.available,true);
  assert.notEqual(g.amenities.divingTower?.available,true);
  assert.match(g.visit.notes[2],/springvipper på 1 og 3 m/u);
  assert.equal(g.amenities.accessible,undefined);
  assert.match(b.visit.notes[1],/Strandbredden.*separate varmvandsbassin/u);
  assert.match(b.visit.notes[2],/stolslift.*ikke hvilket bassin eller hvem der betjener/u);
  assert.equal(b.amenities.accessible.available,true);
  assert.equal(b.amenities.cafe.available,true);
  assert.equal(b.amenities.classes.available,null);
  assert.deepEqual(venue(before,gladsaxe).sections[1],venue(after,gladsaxe).sections[1]);
  assert.deepEqual(venue(before,unrelated),venue(after,unrelated));
}

test("Gladsaxe and Bagsværd get indoor visitor facts only, with unchanged water access and sibling records", async () => {
  assert.equal(seed.facilities.length,3);
  const direct = structuredClone(seed);
  assert.equal(applyGladsaxeVisitorFacts(direct,beforeReview),false);
  assert.deepEqual(seed,direct);
  assert.equal(applyGladsaxeVisitorFacts(direct,now),true);
  checkChanges(seed,direct);
  const first = structuredClone(direct);
  assert.equal(applyGladsaxeVisitorFacts(direct,now),false);
  assert.deepEqual(direct,first);
  const collected = await refreshNordicCatalogue(seed,{ now,report() {},fetchImpl:async()=>new Response("unavailable",{status:503}) });
  checkChanges(seed,collected);
});

test("newer, explicitly absent or ambiguous destination evidence is preserved", () => {
  const d=structuredClone(seed), g=section(d,gladsaxe), b=section(d,bagsvaerd);
  b.address="Different address";
  g.amenities.sauna={available:false,source:{url:g.website,checkedAt:now.toISOString()}};
  g.visit={notes:["Newer reviewed facts"],links:[]};
  g.sources.visit={url:g.website,checkedAt:now.toISOString()};
  const before=structuredClone(d);
  applyGladsaxeVisitorFacts(d,now);
  assert.deepEqual(section(d,bagsvaerd),section(before,bagsvaerd));
  assert.deepEqual(g.amenities.sauna,section(before,gladsaxe).amenities.sauna);
  assert.deepEqual(g.visit,section(before,gladsaxe).visit);
  assert.deepEqual(g.sources.visit,section(before,gladsaxe).sources.visit);
});

// Fetch the same public municipal HTML as the normal import, without following
// redirects in this transport callback. Node's Undici sometimes receives an
// HTTP 403 here on Windows even when the ordinary HTTPS endpoint returns 200.
function municipalResponse(url, { signal, headers } = {}) {
  return new Promise((resolve, reject) => {
    const request = get(url, { signal, headers }, response => {
      const chunks = [];
      response.on("data", chunk => chunks.push(chunk));
      response.on("error", reject);
      response.on("end", () => {
        const result = new Response(Buffer.concat(chunks), { status: response.statusCode, headers: response.headers });
        Object.defineProperty(result, "url", { value: String(url) });
        resolve(result);
      });
    });
    request.on("error", reject);
    request.setTimeout(8000, () => request.destroy(new Error("Public municipal request timed out")));
  });
}

test("official visitor evidence and exact #97 hours replay commute over the immutable baseline", {
  skip:!process.env.GLADSAXE_97_WORKTREE,
},async()=>{
  const mark=process.env.GLADSAXE_REPLAY_RELEASE ?? "20261211T094635032Z";
  const live=await fetch(`https://voltura.se/swim/data/dk/releases/${mark}/catalog.v1.json`);
  assert.equal(live.status,200,mark);
  const full=fixture(await live.json()), d=structuredClone(full);
  const inputs = new Map();
  const fetchImpl = async (url,options) => {
    const key=String(url);
    if (!inputs.has(key)) inputs.set(key,new URL(key).hostname.endsWith("gladsaxe.dk") ? municipalResponse(url,options) : fetch(url,options));
    return (await inputs.get(key)).clone();
  };
  assert.ok(applyGladsaxeVisitorFacts(d,now));
  checkChanges(full,d);
  for (const id of [gladsaxe,bagsvaerd]) {
    const before = section(full,id), s=section(d,id);
    const links=s.visit.links.filter(l=>!before.visit.links.some(p=>p.url===l.url));
    for (const {title,url} of links) {
      const response=await fetchImpl(url);
      assert.equal(response.status,200,url);
      const $=load(await response.text());
      $("script,style").remove();
      const body=$("body").text().replace(/\s+/gu," ");
      if(title.includes("bassiner og billeder")) assert.match(body,id===gladsaxe ? /50 meter bassin.*26,5 til 27 grader/u : /25 meter bassin.*120 centimeter til 140 centimeter.*28 grader/u);
      if(title.includes("Varmtvandsbassin")) assert.match(body,/33 grader/u);
      if(title.includes("Dagsbillet")) assert.match(body,/Dagsbillet Voksen \(fra 16 år\) 52 kr\./u);
      if(title.includes("Regler")) assert.match(body,/Børn under 7 år.*betalende person over 16 år/u);
      if(title.includes("stolslift")) assert.match(body,/lift med en stol til nedsænkning direkte i bassin/u);
    }
  }
  const preparer = pathToFileURL(resolve(process.env.GLADSAXE_97_WORKTREE,"scripts/prepare-nordic-catalogue.mjs"));
  const {refreshNordicCatalogue:hours97}=await import(preparer);
  const opts={now,fetchImpl,report() {}};
  const factsThenHours=await hours97(d,opts);
  const hoursThenFacts=await hours97(full,opts);
  assert.ok(applyGladsaxeVisitorFacts(hoursThenFacts,now));
  assert.deepEqual(factsThenHours,hoursThenFacts);
  assert.deepEqual(await refreshNordicCatalogue(full,opts),hoursThenFacts);
  assert.deepEqual(venue(factsThenHours,gladsaxe).sections[1],venue(full,gladsaxe).sections[1]);
  for (const id of [gladsaxe,bagsvaerd]) {
    assert.equal(section(factsThenHours,id).sources.hours.checkedAt,now.toISOString(),id);
    assert.equal(section(factsThenHours,id).pools.length,0);
  }
});
