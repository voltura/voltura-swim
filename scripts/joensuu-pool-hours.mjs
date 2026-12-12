import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { swimmingLength } from "../src/model.ts";

const hub = "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/";
// Edition through 2027-01-31 (extended 2026-12-12, worker D r11): both
// official pages publish an undated standing week, exception lists ending
// 1.1 (Vesikko; 6.1 unlisted, stays unconfirmed) / 6.1 (Rantakylä), and
// generic early-close rules for spring eves — no season end. That is the
// same evidence the catalogue seed's 31.1 cap rests on; 7.–31.1 has no FI
// holiday, so every date is the standing week. The whole-page hash pin
// fails closed if the city publishes a January exception meanwhile.
// February is NOT claimed: re-review in late January.
const from = "2026-12-07", to = "2027-01-31";
const previousCheck = "2026-12-07T19:48:57.954Z";
const clock = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const plain = text => text.replace(/[\u00ad\u200b]/gu, "").replace(/\s+/gu, " ").trim();
const fail = what => { throw new Error("Joensuu " + what + " changed; re-review"); };

export function joensuuPageProof(url, html, heading) {
  const $ = load(html ?? ""), main = $("main"), canonical = $('link[rel="canonical"]');
  const invisible = tag => tag.is("script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i]") ||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(tag.attr("style") ?? "");
  const app = $("body > #app"), footer = app.children("footer.site-footer");
  const footerFrame = footer.children("div.container"), footerChrome = footerFrame.children("div.flex");
  if (main.length !== 1 || app.length !== 1 || !app.children("main").is(main) ||
      main.parents().add(main).toArray().some(node => invisible($(node)) || $(node).hasClass("hidden")) ||
      footer.length !== 1 || footerFrame.length !== 1 || footerChrome.length !== 1 ||
      canonical.length !== 1 || canonical.attr("href") !== url ||
      main.find("h1").length !== 1 || plain(main.find("h1").text()) !== heading) fail("municipal identity");
  const bits = [];
  function read(node) {
    if (node.type === "text") { const text = plain(node.data); if (text) bits.push(text); return; }
    const tag = $(node);
    if (invisible(tag)) return;
    for (const child of node.children ?? []) read(child);
  }
  read(main.get(0));
  for (const adjacent of main.prevUntil("header").add(main.nextUntil("footer")).toArray()) read(adjacent);
  // Bind operator notices before the generic footer's links, not the city's
  // unrelated footer content. Include direct text as well as inserted wrappers.
  for (const [prefix, stop] of [[footer,footerFrame],[footerFrame,footerChrome]]) {
    if (invisible(prefix)) continue;
    for (const node of prefix.contents().toArray()) {
      if (node === stop.get(0)) break;
      read(node);
    }
  }
  return createHash("sha256").update(JSON.stringify(bits)).digest("hex");
}

const december = n => "2026-12-" + n;
const january = n => "2027-01-" + n;
const closed = days => days.map(day => [day, null]);
const commonNotes = [
  "Kokonaiskäyntiaika on kaksi tuntia. Lipunmyynti päättyy 60 minuuttia ja uintiaika 20 minuuttia ennen hallin sulkemista. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
];
const specs = [
  {
    id: "fi-rantakylan-uimahalli", slug: "rantakylan-uimahalli", name: "Rantakylän uimahalli",
    seedStamp: "2026-12-12T04:53:31.000Z",
    seedNote: "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa.",
    hash: "d2ef8f002fcec9d9eb486c3d755711000164073dd8533713346f67322072b174",
    lipas: 505954, address: ["Pataluodonkatu 2, 80160 Joensuu"], point: [62.614287253367, 29.8199249101607],
    week: [[720,1200],[390,1230],[720,1200],[390,1230],[720,1200],[540,1020],[540,960]],
    dates: [...closed([23,24,25,26,27,28,29,30,31].map(december)), ...closed([january("01")]),
      [january("05"), [390,1080]], [january("06"),null]],
    poolShape: [["Pääallas",25,"lap"],["Allas 2",9]],
    general: ["Saunoihin pääsee suihkutuolilla. Naisten ja miesten pukuhuoneissa on erilliset pukeutumishuoneet ja esteettömät WC:t."],
    physical: [
      "Kaupungin mukaan 25 metrin uintialtaan syvyys on 1,2–1,8 m ja veden lämpötila 26 °C; sinne pääsee luiskaa pitkin tai tikkailla.",
      "Kaupungin mukaan lastenallas on 0,30–0,70 m syvä ja 26 °C; altaaseen pääsee luiskaa pitkin tai reunan yli.",
    ],
    prices: ["Aikuisten kertalippu arkiaamuna klo 6.30–14, 5,50 €", "Aikuisten kertalippu iltaisin ja viikonloppuna 6,20 €",
      "Alennettu kertalippu arkiaamuna klo 6.30–14, 3,30 €; iltaisin ja viikonloppuna 4,10 €",
      "5–15-vuotiaan kertalippu arkiaamuna klo 6.30–14, 2,00 €; iltaisin ja viikonloppuna 2,20 €"],
    // Exact prices emitted before the 2026-12-12 widening (guard migration).
    legacyPrices: ["Aikuisten kertalippu arkiaamuna klo 6.30–14, 5,50 €", "Aikuisten kertalippu iltaisin ja viikonloppuna 6,20 €",
      "5–15-vuotiaan kertalippu arkiaamuna klo 6.30–14, 2,00 €; iltaisin ja viikonloppuna 2,20 €"],
  },
  {
    id: "fi-virkistysuimala-vesikko", slug: "vesikko", name: "Virkistysuimala Vesikko",
    seedStamp: "2026-12-12T04:56:30.000Z",
    seedNote: "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa. Jouluaaton aattona, uuden vuoden aattona, kiirastorstaina, vapun aattona, juhannusaaton ja itsenäisyyspäivän aattona suljetaan klo 15.00.",
    hash: "f0ef82f2dec269960b1f24fd929445818f22ae4e83948512fc9cd57a49412eb4",
    lipas: 506027, address: ["Uimarintie 1, 80100 Joensuu","Uimarintie 1, 80110 Joensuu"], point: [62.6029849187667,29.7433332522219],
    week: [[390,1230],[720,1200],[390,1200],[720,1200],[390,1200],[600,1020],[660,1020]],
    dates: [[december(12),null],[december(23),[390,900]],...closed([24,25,26].map(december)),
      [december(31),[720,900]],[january("01"),null],[january("06"),undefined]],
    poolShape: [["Pääallas",25,"lap"],["Allas 2",13],["Allas 3",11]],
    general: ["Saunoihin, myös höyrysaunaan, pääsee suihkutuolilla. Sekä naisten että miesten pukuhuoneissa on erilliset, verhoilla suojatut pukeutumistilat ja esteettömät WC:t."],
    physical: [
      "Kaupungin mukaan 25 metrin uintiallas on 1,2–1,8 m syvä ja 26 °C. Matka-altaassa on tasohissi, jonka käytössä uimavalvojat avustavat.",
      "Virkistysaltaaseen on loiva luiska; vesiliukumäen lähtöpaikalle johtavat jyrkähköt ja kapeat portaat. Monitoimiallas on 0–1,6 m syvä ja 28 °C.",
      "Lastenallas on kaupungin mukaan 0,80 m syvä ja 28 °C. Hyppyallas (3,8 m, 26 °C) ei ole esteetön; ponnistuslaudat ovat 1 ja 3 m, hyppyalusta 5 m.",
    ],
    prices: ["Aikuisten kertalippu arkiaamuna klo 6.30–14, 6,80 €", "Aikuisten kertalippu iltaisin ja viikonloppuna 8,20 €",
      "5–15-vuotiaan kertalippu arkiaamuna klo 6.30–14, 3,00 €; iltaisin ja viikonloppuna 3,20 €"],
  },
];

const intervals = ([start,end], offset) => [{start,end:end-offset}];
function schedule(spec, source, legacy = false) {
  const build = kind => {
    const swim = kind === "swim";
    const offset = swim ? 20 : 60;
    const label = swim ? "Yleisöuinti" : legacy ? "Lipunmyynti" : "Sisäänpääsy";
    const unknownEntry = !legacy && !swim;
    const hours = {kind,label,week:spec.week.map(slot => unknownEntry ? null : intervals(slot,offset)),
      validFrom:from, validTo:to, notes:legacy ? [] : swim ? [...commonNotes,spec.seedNote] : [],source,
      ...(!legacy && swim && {facilityOnly:true})};
    const exceptions = spec.dates.map(([day,slot]) => {
      const row = {from:day,to:day,kind};
      return slot===null ? {...row,intervals:[]} :
        slot===undefined || unknownEntry ? {...row,unconfirmed:true} : {...row,intervals:intervals(slot,offset)};
    });
    return {hours,exceptions};
  };
  const entry=build("entry"), swim=build("swim");
  return {hours:[entry.hours,swim.hours],exceptions:[...entry.exceptions,...swim.exceptions]};
}
const compatible = (spec, section) => section.pools.length === spec.poolShape.length &&
  spec.poolShape.every(([name,len,kind]) => {
    const rows = section.pools.filter(p => p.name === name);
    return rows.length === 1 && rows[0].length === len && swimmingLength(rows[0]) === len &&
      rows[0].kind === kind && (rows[0].quantity ?? 1) === 1 && !rows[0].restricted;
  });
function visitor(spec, section, source) {
  const fields = {}, sources = {}, old = section.sources.visit, visit = section.visit ?? {notes:[],links:[]};
  const owned = old?.url===source.url && old.checkedAt===section.sources.hours.checkedAt && old.checkedAt!==previousCheck;
  if ((!old || owned) && compatible(spec,section)) {
    fields.visit = {...visit, notes:[...new Set([...visit.notes,...commonNotes,...spec.general,...spec.physical])]};
    sources.visit = source;
  } else if (owned && !compatible(spec,section)) {
    fields.visit = {...visit,notes:visit.notes.filter(note=>!spec.physical.includes(note))};
    sources.visit = source;
  }
  const offer = {...source,title:"Uinnin kertaliput",scope:"Yleisöuinti",prices:spec.prices,
    terms:["Aamuhinta ei koske viikonloppua.","Viiden euron korttipantti koskee sarjalippua, ei kertalippua."]};
  const prior = section.admission ?? [];
  const ownedOffers = spec.legacyPrices ? [offer,{...offer,prices:spec.legacyPrices}] : [offer];
  if (!prior.length || prior.length===1 && ownedOffers.some(candidate=>isDeepStrictEqual({...prior[0],checkedAt:source.checkedAt},candidate)) &&
      Date.parse(prior[0].checkedAt)<=Date.parse(source.checkedAt)) fields.admission=[offer];
  const sauna = section.amenities.sauna;
  if (sauna?.available==null || sauna.available && sauna.source?.url===source.url &&
      Date.parse(sauna.source.checkedAt)<=Date.parse(source.checkedAt)) {
    fields.amenities={...section.amenities,sauna:{available:true,source}};
  }
  return {fields,sources};
}
export const joensuuPools = specs.map(spec => {
  const url = hub + spec.slug + "/", lipas = "https://api.lipas.fi/v1/sports-places/" + spec.lipas;
  return {
    id:spec.id,url,
    matches(f,s) {
      return f.id===spec.id && f.name===spec.name && f.operator==="Joensuu" && f.municipality==="Joensuu" &&
        f.municipalityCode==="167" && !f.upcoming && f.sections.length===1 && s.id===spec.id && s.environment==="indoor" &&
        s.website===url && [url,lipas].includes(s.sources.hours?.url) && s.sources.facts?.url===lipas &&
        spec.address.some(address=>address.toLowerCase()===plain(s.address??"").toLowerCase()) &&
        s.location?.length===2 && s.location.every(Number.isFinite) &&
        spec.point.every((coordinate,i)=>Math.abs(coordinate-s.location[i])<=0.00025);
    },
    parse(html,source,id) {
      const instant=new Date(source?.checkedAt??""), checked=Number.isFinite(instant.getTime())?clock.format(instant):"";
      if(id!==spec.id || source?.url!==url || checked<"2026-12-11" || checked>to) fail("edition");
      if(joensuuPageProof(url,html,spec.name)!==spec.hash) fail("public text");
      return schedule(spec,source);
    },
    ownsPrevious(section,parsed,now) {
      if(section.closure || section.sources.hoursSupplement) return false;
      if(!section.hours.length && !section.exceptions.length && !section.sources.hours.checkedAt) return true;
      const source=section.sources.hours;
      if(source.url!==url || !Number.isFinite(Date.parse(source.checkedAt)) || Date.parse(source.checkedAt)>now.getTime() ||
          !parsed.hours.every(row=>row.source.url===url)) return false;
      // Exact shapes this collector (or the coordinator seed derived from
      // it) may have published; anything else stays frozen fail-closed.
      const candidates=[];
      if(section.hours.every(row=>isDeepStrictEqual(row.source,source))) {
        const current=schedule(spec,source);
        candidates.push(current);
        // Previous collector output: edition ended 2027-01-06 and the swim
        // programme did not yet carry the seed's season-end note.
        candidates.push({
          hours:current.hours.map(row=>({...row,validTo:"2027-01-06",
            notes:row.kind==="swim" ? commonNotes : row.notes})),
          exceptions:current.exceptions});
      }
      if(source.checkedAt===previousCheck || source.checkedAt===spec.seedStamp) {
        // Legacy programme (concrete ticket-sale entry) as published before
        // 2026-12-11, and the coordinator seed of 2026-12-12: same rows,
        // validTo extended to the seed cap, seed note on both programmes,
        // programme source still the 2026-12-07 check.
        const legacy=schedule(spec,{url,checkedAt:previousCheck},true);
        for(const [validTo,notes] of [["2027-01-06",[]],[to,[spec.seedNote]]])
          candidates.push({hours:legacy.hours.map(row=>({...row,validTo,notes})),
            exceptions:legacy.exceptions});
      }
      return candidates.some(want=>isDeepStrictEqual(section.hours,want.hours) &&
        isDeepStrictEqual(section.exceptions,want.exceptions));
    },
    visitor(section,source) {return visitor(spec,section,source);},
  };
});
