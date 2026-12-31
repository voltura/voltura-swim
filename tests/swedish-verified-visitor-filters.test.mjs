import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { sectionAmenity } from "../src/model.ts";
import { importRegistered } from "../scripts/registered.mjs";
import catalog from "../public/data/catalog.v1.json" with { type: "json" };

const base = "https://www.almhult.se/haganasbadet/";
const children = base + "kurserochtraning.2986.html";
const access = base + "oppettiderochvarabassanger.2985.html";
const vadstena = "https://www.vadstena.se/kultur-fritid/sportanlaggningar/simhall/";
const trelleborg = "https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/babysim-minisim-och-simskola/";
const ulricehamn = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/simskola-och-aktiviteter";
const vellinge = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/simskola-babysim-och-minisim";
const oldTime = "2026-12-20T14:00:00Z", newTime = "2026-12-20T14:30:00Z";
const panel = (url,title,body) => '<link rel="canonical" href="'+url+'"><main><h1>'+title+'</h1>'+body+'</main>';
const pages = new Map([
  [children,panel(children,"Kurser och träning",'<h2>Babysim</h2><p>På kursen i babysim får ni och ert barn tillsammans utforska vatten.</p>'+
    '<ul><li>Måndagar 13.15–13.45, Babysim Nybörjare 3–7 månader.</li></ul>'+
    '<a href="https://almhult.entryevent.se/membersapp/sv/courses">Boka</a>')],
  [access,panel(access,"Öppettider och våra bassänger",'<h2>Multibassängen</h2><p>Multibassängen är vår varmvattenbassäng.</p>'+
    '<p>Bassängen är utrustad med ett hissplan så att personer med funktionsnedsättning kan ta sig ner i bassängen. Dessutom finns ett tillgänglighetsanpassat omklädningsrum.</p>')],
  [vadstena,panel(vadstena,"Simhallen",'<h2>Information från verksamheten</h2><p>Måndagen den 18 januari 2027 släpper vi vårens barngrupper, med kursstart under vecka 9.</p>'+
    '<li>Babysim (från 3 månader) – måndagar</li><p>Anmälan sker genom besök i kassan eller via telefon: 010-234 7110</p>')],
  [trelleborg,panel(trelleborg,"Babysim, minisim och simskola",'<p>Badhuset har babysim, minisim och simskola i kommunal regi.</p>'+
    '<p>Babysimkurser finns endast dagtid på tisdagar, onsdagar och torsdagar.</p><a href="https://trelleborg.actorsmartbook.se/">Boka</a>')],
  [ulricehamn,panel(ulricehamn,"Simskola och aktiviteter",'<h2>Babysimskola 4 till 24 månader</h2><p>På babysimmet i simhallen i Ulricehamn får barn yngre än 24 månader bada tillsammans med vuxna under ledning av en instruktör.</p>'+
    '<a href="https://ulricehamn.actorsmartbook.se//default.aspx?category=9">Boka</a>')],
  [vellinge,panel(new URL(vellinge).pathname,"Simskola, babysim och minisim",'<h2>Babysim – för barn 3–24 månader</h2>'+
    '<p>I babysim badar du tillsammans med ditt barn i en trygg miljö. Genom lek och handledning av utbildade instruktörer övas vattenvana och vattensäkerhet.</p>'+
    '<a href="https://www.vnsk.se/start/?ID=343691">Boka</a>')],
]);
const expected = new Map([
  ["haganasbadet",{accessible:access,babysim:children}],["vadstena-simhall",{babysim:vadstena}],
  ["trelleborgs-badhus",{babysim:trelleborg}],["ulricehamns-simhall",{babysim:ulricehamn}],["vanningen",{babysim:vellinge}],
]);
const read = async url => { if (!pages.has(url)) throw new Error("Unreachable"); return pages.get(url); };
const safe = async (_,fn) => { try { return await fn(); } catch { return undefined; } };
const verify = (id, value, stamp) => {
  for (const [key,url] of Object.entries(expected.get(id))) {
    assert.deepEqual(value.amenities[key],{available:true,source:{url,checkedAt:stamp}});
  }
};
const stub = id => ({id,sections:[{id,amenities:{gym:{available:null}},hours:[{label:"Simhall"}]}]});

test("Independently reviewed baby courses and the Haganäs teaching-pool lift apply only at the named facilities", async () => {
  for (const id of expected.keys()) {
    const original = stub(id);
    const updated = await collectVerifiedSwedishFilters(original,undefined,newTime,read,safe);
    verify(id,updated.sections[0],newTime);
    assert.deepEqual(original,stub(id));
    assert.deepEqual(updated.sections[0].hours,original.sections[0].hours);
    if (id === "haganasbadet") {
      assert.match(updated.sections[0].visit.notes[0],/^Multibassängen har hissplan/u);
      assert.equal(updated.sections[0].visit.links[0].url,access);
    }
  }
  const different = stub("skonviks-varmbad");
  assert.equal(await collectVerifiedSwedishFilters(different,undefined,newTime,read,safe),different);
});

test("Partial, foreign, inaccessible and failed source responses preserve exact last-good proof", async () => {
  const clean = stub("haganasbadet");
  const prior = (await collectVerifiedSwedishFilters(clean,undefined,oldTime,read,safe)).sections[0];
  const errors = [];
  const fallback = async (label,fn)=>{ try { return await fn(); } catch { errors.push(label); } };
  for (const bad of [() => { throw Error("Source unavailable"); },
    u=>pages.get(u).replace("<p>","<p hidden>"),
    u=>pages.get(u).replace('rel="canonical" href="','rel="canonical" href="https://example.com/'),
    u=>pages.get(u).replace("Babysim Nybörjare","Babysim, ej aktuellt").replace("ett hissplan","stängt")]) {
    const result = await collectVerifiedSwedishFilters(clean,prior,newTime,bad,fallback);
    verify("haganasbadet",result.sections[0],oldTime);
    assert.deepEqual(result.sections[0].visit,prior.visit);
    const neverPublished = await collectVerifiedSwedishFilters(clean,undefined,newTime,bad,fallback);
    assert.equal(neverPublished,clean);
  }
  assert.ok(errors.includes(access)&&errors.includes(children));
});

test("A broken primary timetable cannot block verified filter refresh or erase previous hours", async () => {
  const old = { facilities: catalog.facilities.filter(f=>["haganasbadet","ulricehamns-simhall"].includes(f.id)) };
  const labels = [];
  const updated = await importRegistered(read, async (label,fn) => {
    if (label === "Haganäsbadet" || pages.has(label)) {
      labels.push(label);
      return safe(label,fn);
    }
  },old,newTime,"2026-12-20");
  for (const f of old.facilities) {
    const previous = f.sections[0];
    const section = updated.find(v=>v.id===f.id).sections[0];
    verify(f.id,section,newTime);
    assert.deepEqual(section.hours,previous.hours);
    assert.deepEqual(section.sources.hours,previous.sources.hours);
  }
  assert.ok(labels.includes("Haganäsbadet"));
});

const kungalv = "https://www.kungalv.se/kultur--fritid/idrottsanlaggningar/oasen-sim-och-ishall/infor-ditt-besok/";
const varvet = "https://www.hotellvarvet.se/restaurang/";
const oasenPage = '<title>Inför ditt besök på Oasen sim- och ishall - kungalv.se</title>'+
  '<section id="maincontent"><h1>Inför ditt besök på Oasen sim- och ishall</h1><h2>Lagunen (varmbassängen)</h2>'+
  '<p>Lagunen har begränsade öppettider och är i första hand till för sjukgymnastik, babysim och omsorgsverksamheter.</p></section>';
const varvetPage = '<title>Restaurang | Hotellvarvet</title><link rel="canonical" href="https://hotellvarvet.se/restaurang/">'+
  '<h1>Hotellets Restaurang</h1><div><p>Lunchmeny vecka 51</p>'+
  '<p>Vi vill informera alla våra gäster om att restaurangen kommer att vara stängd från och med måndag den 21 december.</p>'+
  '<p>Vi öppnar återigen måndag den 4 januari.</p><p>Måndag-fredag 11:30-14:30 Lunchbuffe (även a&#39; la carte)</p></div>';

test("Oasen’s municipal Lagunen section confirms babysim only at Kungälv without touching accessibility", async () => {
  const local = stub("oasen-sim-och-ishall"), other = stub("oasen-bad-motion-kungsholmen");
  const source = async url => { assert.equal(url,kungalv); return oasenPage; };
  const old = (await collectVerifiedSwedishFilters(local,undefined,oldTime,source,safe)).sections[0];
  assert.deepEqual(old.amenities.babysim,{available:true,source:{url:kungalv,checkedAt:oldTime}});
  assert.equal(old.amenities.accessible,undefined);
  assert.deepEqual(old.hours,local.sections[0].hours);
  for (const bad of [oasenPage.replace("Lagunen (varmbassängen)", "Ishallen"),
    oasenPage.replace("<p>", "<p hidden>"), oasenPage.replace("<title>", '<link rel="canonical" href="https://example.test/"><title>')]) {
    const retained = (await collectVerifiedSwedishFilters(local,old,newTime,async()=>bad,safe)).sections[0];
    assert.deepEqual(retained,old);
    assert.deepEqual(await collectVerifiedSwedishFilters(local,undefined,newTime,async()=>bad,safe),local);
  }
  assert.equal(await collectVerifiedSwedishFilters(other,undefined,newTime,source,safe),other);
});

test("Varvet’s dated restaurant closure hides only the food filter, survives partial reads and expires", async () => {
  const facility=stub("varvets-bad-ellos");
  facility.sections[0].notices=[{text:"Pool notice",url:"https://www.hotellvarvet.se/bad"}];
  facility.sections[0].amenities.sauna={available:true};
  const source = async url => { assert.equal(url,varvet); return varvetPage; };
  const verified=await collectVerifiedSwedishFilters(facility,undefined,oldTime,source,safe);
  const old=verified.sections[0];
  assert.deepEqual(old.amenities.cafe,{available:true,source:{url:varvet,checkedAt:oldTime}});
  assert.equal(old.notices.length,2);
  assert.deepEqual(old.notices[1].unavailableAmenities,["cafe"]);
  assert.equal(old.closure,undefined);
  assert.deepEqual(old.hours,facility.sections[0].hours);
  assert.equal(sectionAmenity(old,"cafe","2026-12-20").available,true);
  assert.equal(sectionAmenity(old,"cafe","2026-12-21").available,false);
  assert.equal(sectionAmenity(old,"cafe","2027-01-03").available,false);
  assert.equal(sectionAmenity(old,"cafe","2027-01-04").available,true);
  assert.equal(sectionAmenity(old,"sauna","2026-12-21").available,true);
  const unavailable = () => { throw Error("Source unavailable"); };
  const retained=await collectVerifiedSwedishFilters(facility,old,newTime,unavailable,safe,"2026-12-22");
  assert.deepEqual(retained,verified);
  const partial=await collectVerifiedSwedishFilters(facility,old,newTime,
    async()=>varvetPage.replace("Vi öppnar återigen måndag den 4 januari.",""),safe,"2026-12-22");
  assert.deepEqual(partial.sections[0].notices,old.notices);
  const after=await collectVerifiedSwedishFilters(verified,old,newTime,source,safe,"2027-01-04");
  assert.deepEqual(after.sections[0].notices,facility.sections[0].notices);
  assert.equal(after.sections[0].amenities.cafe.available,true);
  assert.deepEqual(after.sections[0].hours,facility.sections[0].hours);
});

test("Scandic's two named wellness facilities exclude infants only with their own visible full minimum-age rules", async () => {
  const sources = [
    ["scandic-karlskrona-wellness", "https://www.scandichotels.com/sv/hotels/scandic-karlskrona/wellness",
      "Åldersgräns: 10 år i sällskap med en vuxen och endast slottiderna: mån-tors 15:00, fredag-söndag 11:00 och 13:00. Resterande tider har 16 års-gräns."],
    ["scandic-sodra-kajen-wellness", "https://www.scandichotels.com/sv/hotell/scandic-sodra-kajen/wellness",
      "I priset ingår tillgång till hela wellnessområdet med relaxbad, fotbad, bastu och relaxrum samt lån av badrock, handduk och tofflor. Åldersgräns 10 år. Barn 10–17 år i sällskap med vuxen."],
  ];
  for (const [id, url, proof] of sources) {
    const facility = stub(id);
    const html = '<title>Wellness | Scandic Hotels</title>' + panel(url, "Wellness", '<p>' + proof + '</p>');
    const supported = await collectVerifiedSwedishFilters(facility, undefined, newTime, async requested => {
      assert.equal(requested, url);
      return html;
    }, safe);
    assert.deepEqual(supported.sections[0].amenities.babysim, { available: false, source: { url, checkedAt: newTime } });
    for (const changed of [html.replace("<p>", "<p hidden>"), html.replace("10 år", "0 år"),
      html.replace(url, sources.find(([other]) => other !== id)[1])]) {
      assert.equal(await collectVerifiedSwedishFilters(facility, undefined, newTime, async () => changed, safe), facility);
    }
    const retained = await collectVerifiedSwedishFilters(facility, supported.sections[0], "2026-12-31T10:00:00Z",
      async () => { throw Error("offline"); }, safe);
    assert.deepEqual(retained.sections[0].amenities.babysim, supported.sections[0].amenities.babysim);
  }
});

test("Himmelsby confirms its minimum family and ordinary spa ages only on the exact published FamilyMYS pass", async () => {
  const id = "himmelsby-spa", url = "https://boka.himmelsbyspa.se/sv/extras/afe8ef60-daf4-46d7-aab3-1e8cc5353828";
  const html = '<link rel="canonical" href="' + url + '"><main><div><h1>FamiljeMYS | SPA med barn | Söndagar &amp; utvalda lov</h1>' +
    '<p>På FamiljeMYS är även barn 6–15 år välkomna, trots att vår ordinarie åldersgräns är 16 år.</p>' +
    '<p>Barn 6–15 år. Max 2 barn per betalande vuxen.</p></div></main>';
  const facility = stub(id);
  const updated = await collectVerifiedSwedishFilters(facility, undefined, newTime, async () => html, safe);
  assert.deepEqual(updated.sections[0].amenities.babysim, { available: false, source: { url, checkedAt: newTime } });
  for (const bad of [html.replace(url, url + "-other"), html.replace("FamiljeMYS | SPA med barn", "Annat erbjudande"),
    html.replace("barn 6–15 år välkomna", "barn 0–15 år välkomna"), html.replace("<p>Barn 6–15 år", "<p hidden>Barn 6–15 år")]) {
    assert.equal(await collectVerifiedSwedishFilters(facility, undefined, newTime, async () => bad, safe), facility);
  }
});
