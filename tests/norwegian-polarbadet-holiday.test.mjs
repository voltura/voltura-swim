import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { applyPolarHoliday, polarId as id, polarUrl as url } from "../scripts/norwegian-polarbadet-holiday.mjs";
import { polarHoursUrl,polarApiUrl } from "../scripts/norwegian-polarbadet-current.mjs";

const html=await readFile(new URL("./fixtures/polarbadet-holiday.html",import.meta.url),"utf8");
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T09:00:00Z");
const next=new Date("2026-12-11T09:10:00Z");
const seed=()=>{const x=structuredClone(catalogue);x.facilities=x.facilities.filter(f=>f.id===id);delete x.cardThumbnails;return x;};
const s=x=>x.facilities[0].sections[0];
const replay=(x,body=html,now=at,status=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async input=>{
  if (String(input) !== url) return new Response("No amenity evidence", {status:404});
  return new Response(body,{status,headers:{"content-type":"text/html"}});
}});
const append=markup=>html.replace(/<\/main>/u,markup+"</main>");
const prepend=markup=>html.replace(/<main>/u,markup+"<main>");

test("Polarbadet publishes only the exact dated holiday opening and closures with unknown admission",async()=>{
  const base=seed(), result=await replay(base), section=s(result),[water,entry]=section.hours;
  assert.equal(section.sources.hours.checkedAt,at.toISOString());
  for(const g of [water,entry]) assert.deepEqual(g.week,Array(7).fill(null));
  assert.equal(water.facilityOnly,true);
  for(const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"])for(const g of section.hours)
    assert.deepEqual(hoursFor(section,g,date),[],date);
  for(const date of ["2026-12-27","2026-12-28","2026-12-29","2026-12-30"]) {
    assert.deepEqual(hoursFor(section,water,date),[{start:600,end:900,note:"Siste innslipp er ikke bekreftet."}]);
    assert.equal(hoursFor(section,entry,date),null);
    const plan={date,minute:630,duration:20};
    assert.deepEqual(plannedSwimWindows(section,water,at,plan),[]);
    assert.equal(availability(result.facilities[0],at,true,[section],plan).kind,"unconfirmed");
  }
  for(const date of ["2026-12-22","2027-01-02"])for(const g of section.hours)assert.equal(hoursFor(section,g,date),null);
  for(const k of ["amenities","photos","admission","booking","visit","holidays","pools","schedules","notices","contact","closure"])assert.deepEqual(section[k],s(base)[k],k);
});

test("Polarbadet fails closed on moved edition, dated conflicts or unknown identity",async()=>{
  const old=await replay(seed());
  const changes=[
    append("<p>Polarbadet er stengt inntil videre på grunn av en teknisk feil.</p>"),
    append("<section><div><h2>27.12.</h2></div><div><p>Stengt hele dagen.</p></div></section>"),
    html.replace("</main>","</main><section><div><h2>27.12.</h2></div><div><p>Stengt hele dagen.</p></div></section>"),

    html.replace("</section>","<div role=alert>27. desember: Stengt hele dagen.</div></section>"),
    html.replace("</main>","</main><div role=alert>27. desember: Stengt hele dagen.</div>"),
    html.replace("julen 2026","julen 2027"),
    html.replace("2. januar 2027","2. januar 2028"),
    html.replace("10–15:00","10–16:00"),
    html.replace("Ole Reistads vei 35","Ole Reistads vei 45"),
    append("<section><div><h2>27. desember</h2></div><div><p>Ingen publikumsbading.</p></div></section>"),
    prepend("<div role=alert><div><h3>27. desember</h3></div><div><p>Siste innslipp er 13:00.</p></div></div>"),
    append("<aside><h3>Polarbadet 27. desember</h3><div><p>Alle må opp av bassengene kl. 12.</p></div></aside>"),
  ];
  for(const [i,body] of changes.entries()) {
    assert.notEqual(body,html);
    assert.throws(()=>applyPolarHoliday(body,structuredClone(s(old)),{url,checkedAt:next.toISOString()}),/Polarbadet .*changed/u,String(i));
    assert.deepEqual(await replay(old,body,next),old);
  }
  const benign=append("<section><h2>Kafé 27. desember</h2><p>Stengt hele dagen.</p></section><aside hidden><h3>27. desember</h3><p>Stengt hele dagen.</p></aside>");
  const benignAdjacent = benign.replace("</main>","</main><div role=alert>Kafé 27.12.: Stengt hele dagen.</div>").replace("</section>","<div role=alert hidden>27. desember: Stengt hele dagen.</div></section>").replace("</footer>","<div role=alert>27. desember: Stengt hele dagen.</div></footer>");
  assert.equal(s(await replay(old,benignAdjacent,next)).sources.hours.checkedAt,next.toISOString());
  assert.deepEqual(await replay(old,"gone",next,404),old);
  const wrong=seed();s(wrong).address="Bardufoss";
  const calls = [];
  assert.deepEqual(await refreshNordicCatalogue(wrong,{now:at,report(){},fetchImpl:async input=>calls.push(input)}),wrong);
  assert.deepEqual(calls, []);
});

test("Polarbadet holiday import does not overwrite independently reviewed conflicting hours or exceptions",async()=>{
  const x=seed(), section=s(x);
  section.hours=[{kind:"swim",label:"Prior review",week:Array(7).fill(null),notes:[],source:{url,checkedAt:at.toISOString()}}];
  assert.deepEqual(await replay(x),x);
  section.hours=[];
  section.exceptions=[{kind:"swim",from:"2026-12-29",to:"2026-12-29",intervals:[]}];
  assert.deepEqual(await replay(x),x);
  section.exceptions=[{kind:"swim",from:"2027-01-02",to:"2027-01-02",intervals:[]}];
  const next=await replay(x);
  assert.deepEqual(s(next).exceptions[0],section.exceptions[0]);
});

test("Polarbadet shares its verified homepage while independent filters outlast holiday hours", async () => {
  const cafe = url + "kafe/", courses = url + "kurs-og-aktiviteter/";
  const pages = new Map([
    [url, html.replace("<main>", "<title>Polarbadet - Bardufoss Badeland | Norges Mest Moderne Badeland</title><main>" +
      "<p>tyrkisk dampbadstue og tradisjonell badstue</p><p>boblebad både inne og ute</p>" +
      "<p>universelt utformet, med både HC-garderobe</p><p>stupetårn, idrettsbasseng, terapibasseng</p>")],
    [cafe, "<title>Bølgen Kafé | Polarbadet</title><main><h1>Mat og drikke i koselige omgivelser</h1><p>Kafeens åpningstider</p></main>"],
    [courses, "<title>Kurs og aktiviteter | Polarbadet</title><main><h1>Lær å svømme trygt med profesjonelle instruktører</h1>" +
      "<p>Svømmekurs for alle aldre</p><h2>Babysvømming</h2><p>Gi babyen din en fantastisk start</p></main>"],
  ]);
  const measurements = url + "badelandet";
  const facility = seed().facilities[0];
  const first = Date.parse("2027-01-01T23:00:00Z");
  const dates = Array.from({ length: 336 }, (_, i) => new Date(first + i * 1_800_000));
  const scheduled = dates.filter(now => nordicReviewedArticles("no", facility, now.toISOString())
    .some(page => page.url === measurements));
  assert.equal(scheduled.length, 1);
  // The replacement pool article now supplies both amenities and the
  // weekly measurement check. Its incomplete measurements must keep their
  // prior evidence even when its visible amenities can be confirmed.
  const current = new Map([
    [measurements, "<title>Badelandet | Polarbadet</title><main><h1>Opplev badelandet</h1>" +
      "<p>Svøm i 25-metersbassenget eller prøv stupetårnet.</p><p>boblebad inne og ute, tyrkisk dampbad og tradisjonell badstue</p>" +
      "<p>universelt utformet, med HC-garderobe</p></main>"],
    [url + "kafe", "<title>Bølgen Kafé | Polarbadet</title><main><h1>Bølgen Kafé</h1><p>Ta en pause i kafeen ved resepsjonen</p></main>"],
    [url + "kurs-og-aktiviteter", "<title>Kurs og aktiviteter | Polarbadet</title><main><h1>Kurs og aktiviteter</h1>" +
      "<p>Bli trygg i vannVoksne · 7 kursdager</p><p>Babysvømming0–6 måneder · 10 kursdager</p></main>"],
  ]);
  for (const now of [at, new Date(scheduled[0].getTime() + 1_800_000), scheduled[0]]) {
    const expired = now !== at;
    const articles = expired ? current : pages;
    const [pool, food, training] = articles.keys();
    const base = seed(), calls = [], plan = [];
    await refreshNordicCatalogue(base, { now, plan: (...args) => plan.push(args) });
    assert.equal(plan.filter(([, , a]) => a === "polar").length, 1);
    const filters = [
      [id, "filters", "amenityPage", pool, ["sauna", "hotTub", "accessible", "divingTower"]],
      [id, "filters", "amenityPage", food, ["cafe"]],
      [id, "filters", "amenityPage", training, ["classes", "babysim"]],
    ];
    if (expired) filters.push([id, "filters", "nordicReviewedArticle", measurements, ["temperature", "dimensions"]]);
    assert.deepEqual(plan.filter(([, field]) => field === "filters"), filters);
    const result = await refreshNordicCatalogue(base, { now, report() {}, fetchImpl: async input => {
      calls.push(input);
      return new Response(articles.get(input));
    } });
    const expected = [...articles.keys(), ...(expired ? [polarHoursUrl,polarApiUrl] : [])];
    assert.deepEqual(calls.sort(), expected.sort());
    assert.deepEqual(s(result).pools, s(base).pools);
    for (const [source, keys] of [[pool, ["sauna","hotTub","accessible","divingTower"]], [food, ["cafe"]], [training, ["classes","babysim"]]]) {
      for (const key of keys) assert.deepEqual(s(result).amenities[key],
        { available:true, source:{ url:source, checkedAt:now.toISOString() } }, key);
    }
    if (expired) {
      assert.deepEqual(s(result).hours, s(base).hours);
      assert.deepEqual(s(result).sources.hours, s(base).sources.hours);
    } else assert.equal(s(result).sources.hours.checkedAt, now.toISOString());
  }
});

test("Polarbadet retries failed filter evidence for hours and respects the venue budget", async () => {
  const base = seed(), original = structuredClone(base);
  let downloads = 0;
  const result = await refreshNordicCatalogue(base, { now:at, report() {}, fetchImpl:async input => {
    if (input === url && ++downloads === 2) return new Response(html);
    return new Response("", {status:404});
  } });
  assert.equal(downloads, 2);
  assert.deepEqual(s(result).amenities, s(base).amenities);
  assert.equal(s(result).sources.hours.checkedAt, at.toISOString());
  const stopped = [], requests = [];
  const limited = await refreshNordicCatalogue(base, { now:at, report() {}, canStartSource:()=>false,
    onBudgetReached:venue=>stopped.push(venue), fetchImpl:async input=>requests.push(input) });
  assert.deepEqual(stopped, [id]);
  assert.deepEqual(requests, []);
  assert.deepEqual(limited, original);
  assert.deepEqual(base, original);
});
