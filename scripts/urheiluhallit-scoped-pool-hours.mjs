import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const operator = "https://www.urheiluhallit.fi/";
const tariff = operator + "hinnasto/uinti/";
const from = "2026-12-11";
const clock = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const fail = scope => { throw new Error("Urheiluhallit Siltamäki/Vuosaari: " + scope + " differs; re-review"); };
const priceProof = [2893, "UIMAHALLI HINNASTO", "8b5ae6508efd5bffa49a819d3c42b99fd302a90f4b551143a66dc6c144245b6e"];

export function urheiluhallitExtraProof(url, html, [node, title]) {
  const $ = load(html ?? "");
  $("br").replaceWith(" ");
  const area = $(".elementor-" + node);
  const hidden = element => element.is("[hidden],[inert],[aria-hidden=true i]") ||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(element.attr("style") ?? "");
  const canonical = $('link[rel="canonical"]');
  if (area.length !== 1 || canonical.length !== 1 || canonical.attr("href") !== url ||
      !area.parent().is("body") || area.parents().add(area).toArray().some(element => hidden($(element))) ||
      area.find("h1").length !== 1 || normalize(area.find("h1").text()) !== title) fail("editorial identity");
  function visit(item, chunks) {
    if (item.type === "text") {
      const t = normalize(item.data);
      if (t) chunks.push(t);
      return;
    }
    const el = $(item);
    if (el.is("script,style,noscript,template,iframe") || hidden(el)) return;
    for (const child of item.children ?? []) visit(child, chunks);
  }
  const boundary = ".elementor-location-header,.elementor-location-footer,header,footer";
  const header = area.prevAll("header.elementor-location-header").first();
  const footer = area.nextAll("footer.elementor-location-footer").first();
  if (header.length !== 1 || footer.length !== 1) fail("editorial placement");
  const chunks = [];
  visit(area.get(0), chunks);
  for (const adjacent of area.prevUntil(boundary).add(area.nextUntil(boundary)).toArray()) visit(adjacent, chunks);
  // Bind visible notices anywhere outside the two exact, opaque footer
  // chrome blocks. Terse text after a date heading need not name this hall.
  const chrome = [".elementor-element-6a3b4eb", ".elementor-element-73f4dbd"].map(selector => footer.children(selector));
  if (chrome.some(block => block.length !== 1) ||
      !chrome[1].prevAll(".elementor-element-6a3b4eb").is(chrome[0])) fail("footer structure");
  if (!hidden(footer)) for (const child of footer.contents().toArray()) {
    if (!chrome.some(block => block.get(0) === child)) visit(child, chunks);
  }
  // Shared site navigation/footer need not have identical text. A visible
  // operational notice there, however, can invalidate this edition too.
  const operational = /(?:suljettu|suljetaan|pois käytöstä|kiinni|ei (?:ole )?avoinna|poikkeusaukiolo|poikkeava[t]? aukiolo|uintiaika päättyy)/iu;
  const pool = /(?:uimahalli|allasalue|allashissi|siltamäki|vuosaari|uinti|\bhalli(?:t|n|ssa)?\b)/iu;
  const candidates = "p,li,aside,[role=alert],[role=status],.notice,.alert";
  for (const sitePart of header.add(footer).toArray()) {
    const alerts = $(sitePart).find(candidates).toArray();
    const direct = (sitePart.children ?? []).filter(node => node.type === "text").map(node => node.data).join(" ");
    if (!hidden($(sitePart)) && operational.test(direct) && pool.test(direct)) fail("site-wide operational notice");
    // Generic wrapper text can carry a terse notice with no alert semantics.
    for (const el of $(sitePart).find("div,section").toArray()) {
      if ($(el).children().length <= 3 && !$(el).find(candidates + ",nav,div,section").length) alerts.push(el);
    }
    for (const alert of alerts) {
      if ($(alert).parents().toArray().some(element => hidden($(element)))) continue;
      const notice = [];
      visit(alert, notice);
      const text = notice.join(" ");
      if (operational.test(text) && pool.test(text)) fail("site-wide operational notice");
    }
  }
  return createHash("sha256").update(JSON.stringify(chunks)).digest("hex");
}
function check(url, html, proof) {
  if (urheiluhallitExtraProof(url, html, proof) !== proof[2]) fail(url);
}

const row = (...bounds) => bounds.map(([start,end]) => ({start,end}));
const siltEarly = [row([780,1230]),row([390,510],[780,1230]),row([780,1230]),row([390,510],[750,1230]),
  row([390,720],[810,1230]),row([720,1110]),row([780,1230])];
// The Monday baby-swim block remains independently published. At its overlap
// with the holiday general-hours line, only the unambiguous public pieces survive.
const siltLate = [row([390,510],[780,1230]),siltEarly[1],row([390,1230]),row([390,660],[750,1230]),
  siltEarly[4],siltEarly[5],siltEarly[6]];
// Coordinator seed's Siltamäki joululoma week: Monday continuous, unlike the
// collector's baby-swim split above. Pinned only for exact-seed migration.
const siltSeedLate = [row([390,1230]),siltEarly[1],row([390,1230]),row([390,660],[750,1230]),
  siltEarly[4],siltEarly[5],siltEarly[6]];
const vuoEarly = [...Array(5).fill(row([375,1230])),...Array(2).fill(row([600,1230]))];
const vuoLate = [...vuoEarly.slice(0,5),...Array(2).fill(row([480,1230]))];
const d = n => "2026-12-" + n;
const j = n => "2027-01-" + n;
const commonDates = [[d(24),[]],[d(25),[]],[j("01"),[]]];
const offers = [
  { id:"fi-siltamaen-uimahalli", slug:"siltamaki", name:"Siltamäen uimahalli",
    address:"Jousimiehentie 3, 00740 Helsinki", location:[60.274672404622116,24.98955800354539], lipas:505965,
    regularProof:[4506,"SILTAMÄEN AUKIOLOAJAT","12c6fb065ea8705ecff3222753b59817499735eacf652a383e82d0a0f4fb0b8f"],
    hallProof:[4024,"URHEILUHALLIT SILTAMÄKI","c7ded0393ce13ba2fdfb0a12f7c24a22743c1d8cbf07442b611560d86b29df57"],
    // Swim programme ends 10.1.2027: from 11.1 the operator publishes
    // only gym hours, so 11.–31.1 swim is unconfirmed, never a copied
    // pre-Christmas week. editionEnd bounds this hash-pinned edition.
    firstEnd:d(20), secondEnd:j(10), editionEnd:j(31), weeks:[siltEarly,siltLate], seedThrough:d(20),
    labels:["Yleisöuinti","Yleisöuinti (joululoma)"],
    extraNotes:[[],["Joululomalla 21.12.2026–6.1.2027 ei koululaisuinteja.",
      "Aukiolo 11.1.2027 alkaen ei ole erikseen julkaistu (jouluohjelma 10.1. saakka) — tarkista tammikuussa."]],
    // Exact coordinator seeds for migration; see ownsPrevious. First is
    // the current catalogue seed (no guessed 11.–31.1 programme, that
    // range unconfirmed); second is the superseded seed that still
    // carried the copied January week, accepted only verbatim so a
    // refresh migrates it to the corrected programme.
    seeds:[
      { stamp:"2026-12-12T05:06:00.000Z",
        hours:[
          {label:"Yleisöuinti",week:siltEarly,validFrom:d("07"),validTo:d(20),notes:[],checkedAt:"2026-12-07T18:34:10.479Z"},
          {label:"Yleisöuinti (joululoma)",week:siltSeedLate,validFrom:d(21),validTo:j(10),
            notes:["Joululomalla 21.12.2026–6.1.2027 ei koululaisuinteja.","Uintiaika päättyy 30 min ennen sulkemista."],
            checkedAt:"2026-12-12T04:49:00.000Z"}],
        exceptions:[[d(23),d(23),row([390,1230])],[d(26),d(26),row([780,1230])],[d(31),d(31),row([390,990])],
          [j("01"),j("01"),[]],[j("06"),j("06"),row([780,1230])],[j("07"),j("07"),row([390,510],[750,1230])],
          [j(11),j(31),null],[d(24),d(24),[]],[d(25),d(25),[]]] },
      { stamp:"2026-12-12T05:06:00.000Z",
        hours:[
          {label:"Yleisöuinti",week:siltEarly,validFrom:d("07"),validTo:d(20),notes:[],checkedAt:"2026-12-07T18:34:10.479Z"},
          {label:"Yleisöuinti (joululoma)",week:siltSeedLate,validFrom:d(21),validTo:j(10),
            notes:["Joululomalla 21.12.2026–6.1.2027 ei koululaisuinteja.","Uintiaika päättyy 30 min ennen sulkemista."],
            checkedAt:"2026-12-12T04:49:00.000Z"},
          {label:"Yleisöuinti",week:siltEarly,validFrom:j(11),validTo:j(31),
            notes:["Aukiolo 11.1.2027 alkaen ei ole erikseen julkaistu (jouluohjelma 10.1. saakka) — tarkista tammikuussa.",
              "Uintiaika päättyy 30 min ennen sulkemista."],checkedAt:"2026-12-12T05:06:00.000Z"}],
        exceptions:[[d(24),d(25),[]],[d(26),d(26),row([780,1110])],[d(31),d(31),row([390,990])],
          [j("01"),j("01"),[]],[j("06"),j("06"),row([780,1230])]],
        // Correct 7.1 row (school swims resume): migration output always
        // has it; the superseded seed may or may not carry it yet.
        seedFix:[j("07"),j("07"),row([390,510],[750,1230])] }],
    // 26.12 hall 13.00-21.00 (Uimahalli section + holiday block), swim ends
    // 30 min before close: 13:00-20:30, not the normal Saturday 18:30.
    // 23.12 is the confirmed holiday-week Wednesday; 11.–31.1 unconfirmed.
    dates:[[d(23),row([390,1230])],...commonDates,[d(26),row([780,1230])],[d(31),row([390,990])],
      [j("06"),row([780,1230])],[j("07"),siltEarly[3]],[j(11),j(31),null]],
    notes:[
      "Urheiluhallien 11.12.2026 tarkistetun tiedon mukaan allashissi on toistaiseksi pois käytöstä. Hallin yleinen allaskuvaus kertoo hissistä; varmista sen käyttötilanne ennen käyntiä.",
      "Uimahallin allasalue, pukuhuoneet ja suihkut ovat katutasossa samassa kerroksessa. Kuntosaliin ei pääse esteettä: sinne ei ole hissiä.",
      "Maanantain vauvauintien klo 8.30–13.00 aikana uimahalli on suljettu muilta asiakkailta. Yleisuintiin on merkitty vain ristiriidattomat ajat. Koululaisuinnit vaikuttavat jälleen 7.1. alkaen.",
    ],
    swimNote:"Uintiaika päättyy 30 minuuttia ennen hallin sulkemista. Yleistä viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
    adult:"6,00", reduced:"3,40" },
  { id:"fi-vuosaaren-uimahalli", slug:"vuosaari", name:"Vuosaaren uimahalli",
    address:"Vuosaarentie 5, 00980 Helsinki", location:[60.2088488869123,25.1410266042504], lipas:506029,
    regularProof:[4531,"VUOSAAREN AUKIOLOAJAT","0e33eba1a3613f9fa598b613c9919ec0a8a4ab5cfc16c1f370ed6c670f884d69"],
    hallProof:[4069,"URHEILUHALLIT VUOSAARI","b7815ccde0b6abeb893773839f6a0ec729fe6d71089f8a52e3af47c9af9b2a2c"],
    // Second programme runs to Easter Monday 29.3.2027, the seed's
    // validity: the page's "25.1. alkaen" week is undated and its Easter
    // list names Vuosaari (26.3 closed, 27.3 Saturday hours, 28.–29.3
    // Sunday hours). Feb/Mar page items are partial-pool reservations,
    // not closures. All three page hashes fail closed on any operator
    // change, so the longer edition cannot absorb a silent change.
    firstEnd:j(24), secondEnd:"2027-03-29", weeks:[vuoEarly,vuoLate], seedThrough:d(23),
    labels:["Yleisöuinti (allasalue 2)","Yleisöuinti (allasalue 1 ja 2)"],
    extraNotes:[["La–su klo 8–10 uimahalli varattu uimakouluille ja uimaseuralle; muille asiakkaille klo 10 alkaen.",
        "Remontista johtuen Vuosaaressa ei järjestetä joulusaunaa 24.12.2026."],
      ["Allasalue 1 aukeaa 25.1.2027; hyppytorni ja virtuaalivesijumppa avataan.",
        "20.2.2027 alkaen la–su monitoimiallas varattu Folkhälsan vauvauinneille klo 8–10.30; 3.3.2027 alkaen ke ja pe allasalue 1 koululaisuintien käytössä osan päivää, allasalue 2 avoinna normaalisti."]],
    // 23.12 is the confirmed normal Wednesday (catalogue integration
    // removed a spurious 00:15–00:20 interval there). Easter per date.
    dates:[[d(23),row([375,1230])],...commonDates,[d(26),row([480,1230])],[d(27),row([480,1230])],[d(31),row([375,990])],
      [j("06"),row([600,1230])],["2027-03-26",[]],["2027-03-27",row([480,1230])],
      ["2027-03-28",row([480,1230])],["2027-03-29",row([480,1230])]],
    // Exact coordinator seeds: current first (23.12 normal Wednesday with
    // no exception row, Easter 28./29.3 split, Folkhälsan note), then the
    // superseded seed with 23.12 unconfirmed, verbatim only.
    seeds:[0,1].map(legacy => ({ stamp:"2026-12-12T04:50:30.000Z",
      hours:[
        {label:"Yleisöuinti (allasalue 2)",week:vuoEarly,validFrom:d("07"),validTo:j(24),
          notes:["Uintiaika päättyy 30 min ennen sulkemista.",
            "La–su klo 8–10 uimahalli varattu uimakouluille ja uimaseuralle; muille asiakkaille klo 10 alkaen.",
            "Remontista johtuen Vuosaaressa ei järjestetä joulusaunaa 24.12.2026."],
          checkedAt:"2026-12-12T04:50:30.000Z"},
        {label:"Yleisöuinti (allasalue 1 ja 2)",week:vuoLate,validFrom:j(25),validTo:"2027-03-29",
          notes:["Allasalue 1 aukeaa 25.1.2027; hyppytorni ja virtuaalivesijumppa avataan.",
            "Uintiaika päättyy 30 min ennen sulkemista.",
            ...(legacy ? [] : ["20.2.2027 alkaen la–su monitoimiallas varattu Folkhälsan vauvauinneille klo 8–10.30; 3.3.2027 alkaen ke ja pe allasalue 1 koululaisuintien käytössä osan päivää, allasalue 2 avoinna normaalisti."])],
          checkedAt:"2026-12-12T04:50:30.000Z"}],
      exceptions:[...(legacy ? [[d(23),d(23),null]] : []),[d(24),d(24),[]],[d(25),d(25),[]],
        [d(26),d(26),row([480,1230])],[d(27),d(27),row([480,1230])],[d(31),d(31),row([375,990])],
        [j("01"),j("01"),[]],[j("06"),j("06"),row([600,1230])],["2027-03-26","2027-03-26",[]],
        ["2027-03-27","2027-03-27",row([480,1230])],
        ...(legacy ? [["2027-03-28","2027-03-29",row([480,1230])]]
          : [["2027-03-28","2027-03-28",row([480,1230])],["2027-03-29","2027-03-29",row([480,1230])]])] })),
    notes:[
      "Allasalue 2 on avoinna 24.1.2027 asti; tavallinen viikonlopun yleisuinti alkaa klo 10, koska klo 8–10 on varattu uimakouluille ja uimaseuralle. Poikkeuksena 26.–27.12.2026 yleisöaika alkaa klo 8.",
      "Urheiluhallien suunnitelman mukaan allasalue 1 avataan uudelleen 25.1.2027; hyppytorni ja virtuaalivesijumppa on ilmoitettu alkaviksi samana päivänä. Tämä ei takaa yksittäisen altaan tai radan vapautta.",
      "Hallin allaskuvauksen mukaan allasalueilla on allashissit. Tarkista käyttötilanne ja avoinna oleva allasalue ennen käyntiä. Uimataidoton lapsi laskee vesiliukumäkeä vain vanhemman sylissä.",
    ],
    swimNote:"Uimahallikohtainen sivu ilmoittaa uintiajan päättyvän 30 min ennen sulkua, yleinen poikkeuspäiväohje 15 min ennen. Tähän on merkitty aikaisempi 30 min raja; viimeistä sisäänpääsyä ei ole vahvistettu.",
    adult:"6,50", reduced:"3,70" },
];
// These two editions are distinct. Only the 30 December Uimahalli
// block (not Kuntosali) confirms Siltamäki from 11 January. Bind each
// edition to its own opening-hours, venue and tariff pages.
function edition(spec, local) {
  if (local < d(30)) return spec;
  if (spec.slug === "siltamaki") return {
    ...spec,
    regularProof:[4506, "SILTAMÄEN AUKIOLOAJAT", local>=d(31)
      ? "ad40be2af4e82b069e4c38d22ad4feb10d8d5cb9240460592022900b9b8ae797"
      : "5fb0c34ac5baa8cabc7227fe7edf3a8ee05ed83f633c8ec07fa993063c025e27"],
    hallProof:[4024, "URHEILUHALLIT SILTAMÄKI", "f65a9e2c66e908f5380743153e3cbca17e4be16549ec9eb8a3b8f08e0e38714c"],
    weeks:[siltEarly, siltLate, siltEarly],
    labels:[...spec.labels, "Yleisöuinti"],
    extraNotes:[[], [spec.extraNotes[1][0]], ["Koululaisuintien aikana uimahalli ja yläkerran pukuhuoneet on suljettu muilta asiakkailta."]],
    // Tuesday 5.1 is still in the school break. The 7.1 school
    // restriction resumes on Thursday, before the next regular week.
    dates:[...spec.dates.filter(([day]) => day < j(11)), [j("05"), row([390,690], [780,1230])]],
  };
  return {
    ...spec,
    regularProof:[4531, "VUOSAAREN AUKIOLOAJAT", "48b37f1c54cea1509cf569d64271a4b5e34dc3c23d61d148780cee07f66d70d9"],
    extraNotes:[spec.extraNotes[0], [spec.extraNotes[1][0],
      "Hyppytorni on 25.1.2027 alkaen avoinna noin 20 min kerrallaan: ma klo 16.20 ja 19, ti ja to klo 17.45, ke klo 17 ja 19.30, pe klo 19, la ja su klo 12, 16.30 ja 19.",
      "Monitoimiallas on varattu 20.2.2027 alkaen la–su klo 8–10.30 Folkhälsanin vauvauinteihin.",
      "Allasalue 1 on 3.3.2027 alkaen koululaisuintien käytössä ke klo 14 asti ja pe klo 8.30–14. Allasalue 2 on avoinna normaalisti.",
      "Torstaisin 3.3.2027 alkaen allasalueet avataan klo 6.15, mutta allasalueen 2 puku- ja pesutilat sekä höyrysauna vasta klo 8.",
    ]],
  };
}
function programme(spec, source) {
  const starts = spec.slug === "siltamaki" ? [from, d(21), j(11)] : [from, j(25)];
  const ends = [spec.firstEnd, spec.secondEnd, spec.editionEnd];
  const groups = spec.weeks.flatMap((week,i) => {
    const base = { source, validFrom:starts[i], validTo:ends[i] };
    return [
      { ...base,label:spec.labels[i],kind:"swim",facilityOnly:true,week,notes:[spec.swimNote,...spec.extraNotes[i]] },
      { ...base,label:"Sisäänpääsy",kind:"entry",week:Array(7).fill(null),notes:[] },
    ];
  });
  // Swim exceptions carry no label: programme labels differ per period
  // (allasalue/joululoma), and a labelled exception only applies to the
  // programme with that exact label. Unlabelled applies to swim as such.
  // A date row is [day, intervals] or [firstDay, lastDay, intervals];
  // null intervals mean unconfirmed for the whole row.
  const exceptions = spec.dates.flatMap(([day,second,third]) => {
    const last = third === undefined ? day : second;
    const intervals = third === undefined ? second : third;
    return [
      intervals === null
        ? { from:day,to:last,kind:"swim",unconfirmed:true }
        : { from:day,to:last,kind:"swim",intervals },
      { from:day,to:last,label:"Sisäänpääsy",kind:"entry",...(intervals?.length || intervals === null ? {unconfirmed:true} : {intervals:[]}) },
    ];
  });
  return { hours:groups, exceptions };
}
// Programme builder exported for offline tests; parse() remains the only
// production path and hash-pins all three pages before returning it.
export function urheiluhallitScopedProgramme(id, source) {
  const spec = offers.find(offer => offer.id === id);
  if (!spec) fail("programme id");
  return programme(edition(spec, clock.format(new Date(source.checkedAt))), source);
}
function visitor(spec, section, source) {
  const fields = {}, sources = {};
  const old = section.sources.visit, seen = section.visit ?? {notes:[], links:[]};
  if (!old || old.url === source.url && Date.parse(old.checkedAt) <= Date.parse(source.checkedAt)) {
    const links = [[spec.hall,"Hallin altaat, kuvat ja esteettömyys"],[tariff,"Uinnin hinnasto"]].filter(([url]) => !seen.links.some(link => link.url === url));
    fields.visit = {...seen, notes:[...new Set([...seen.notes.filter(note => spec.slug !== "siltamaki" || !note.startsWith("12.12.2026 kuutamouinti klo 18.30–20.00 ")),...spec.notes])], links:[...seen.links,...links.map(([url,title]) => ({url,title}))]};
    sources.visit = source;
  }
  const admission = {url:tariff,checkedAt:source.checkedAt,title:"Uinnin kertaliput",scope:"Tavallinen yleisuinti",
    prices:["Aikuinen: "+spec.adult+" €","Alennusryhmä: "+spec.reduced+" €"],
    terms:["Alle 7-vuotiaat lapset pääsevät maksutta. Lapsen alennushinta koskee 7–16-vuotiaita."]};
  const existing = section.admission ?? [];
  if (!existing.length || existing.length === 1 && same({...existing[0],checkedAt:source.checkedAt},admission) &&
      Date.parse(existing[0].checkedAt) <= Date.parse(source.checkedAt)) fields.admission = [admission];
  return { fields, sources };
}

export const scopedUrheiluhallitPools = offers.map(spec => {
  const url = operator + "aukioloajat/" + spec.slug + "/";
  spec.hall = operator + "hallit/" + spec.slug + "/";
  return {
    id:spec.id,url,
    matches(f,s) {
      return f.id === spec.id && f.name === spec.name && f.operator === "Helsinki" && f.municipality === "Helsinki" &&
        f.municipalityCode === "091" && !f.upcoming && f.sections.length === 1 && s.id === spec.id &&
        s.name === spec.name && s.website === spec.hall && s.environment === "indoor" && s.address === spec.address &&
        s.location?.length === 2 && s.location.every(Number.isFinite) &&
        Math.abs(s.location[0] - spec.location[0]) <= 0.00025 && Math.abs(s.location[1] - spec.location[1]) <= 0.0005 &&
        s.sources.facts?.url === "https://api.lipas.fi/v1/sports-places/" + spec.lipas && s.sources.hours?.url === url;
    },
    extra({fetchImpl}) { return Promise.all([spec.hall,tariff].map(page => fetchNordicSource(page,{fetchImpl}))); },
    parse(html,source,id,extra) {
      const at = new Date(source?.checkedAt ?? "");
      const local = Number.isFinite(at.getTime()) ? clock.format(at) : "";
      if (id !== spec.id || source?.url !== url || local < from || local > (spec.editionEnd ?? spec.secondEnd)) fail("edition");
      const current = edition(spec, local);
      check(url,html,current.regularProof);
      check(spec.hall,extra?.[0],current.hallProof);
      check(tariff,extra?.[1],priceProof);
      return programme(current,source);
    },
    ownsPrevious(section,current,now) {
      const proof = section.sources.hours, stamp = "2026-12-07T18:34:10.479Z";
      if (section.holidays.length || section.sources.hoursSupplement || Date.parse(proof.checkedAt) > now.getTime()) return false;
      const legacy = { label:"Yleisöuinti",kind:"swim",week:spec.weeks[0],validFrom:d("07"),validTo:spec.seedThrough,
        notes:[],source:{url,checkedAt:stamp} };
      if (proof.checkedAt === stamp && same(section.hours,[legacy]) && !section.exceptions.length) return true;
      // Exact coordinator seeds (pinned stamps, labels, notes, validity,
      // exceptions): the current catalogue seed and the superseded one
      // it replaced. The superseded Siltamäki seed is accepted with or
      // without the correct 7.1 seed-fix row appended and with either
      // 26.12 swim end, so those fixes and this migration can land in
      // either order. Anything else stays frozen fail-closed.
      const seedRow = ([start,end,intervals]) => ({ from:start,to:end,kind:"swim",
        ...(intervals === null ? {unconfirmed:true} : {intervals}) });
      for (const seed of spec.seeds) {
        const seedHours = seed.hours.map(h => ({ label:h.label,kind:"swim",week:h.week,
          validFrom:h.validFrom,validTo:h.validTo,notes:h.notes,source:{url,checkedAt:h.checkedAt} }));
        const seedExceptions = [seed.exceptions.map(seedRow)];
        if (seed.seedFix) seedExceptions.push([...seedExceptions[0],seedRow(seed.seedFix)]);
        if (seed.seedFix) for (let i = 0, n = seedExceptions.length; i < n; i++)
          seedExceptions.push(seedExceptions[i].map(e => e.from === d(26) ? {...e,intervals:row([780,1230])} : e));
        if (proof.checkedAt === seed.stamp && same(section.hours,seedHours) &&
            seedExceptions.some(rows => same(section.exceptions,rows))) return true;
      }
      // Current collector output and the previous collector output (plain
      // "Yleisuinti" label, swim note only; Vuosaari validity to 19.2.2027
      // with no 23.12/Easter rows; Siltamäki still carrying the copied
      // 11.–31.1 programme and no 23.12/unconfirmed-January rows).
      // Compared stamp-blind; every row must carry the proof stamp.
      // Keep older migrations anchored to the pre-January edition.
      // Compare current output independently to retain any unowned edits.
      const parsed = programme(spec, proof);
      const comparison = rows => rows.map(h => ({...h,source:{...h.source,checkedAt:""}}));
      const previous = {
        hours:parsed.hours.map(h => h.kind === "swim"
          ? {...h,label:"Yleisuinti",notes:[spec.swimNote],
             ...(spec.slug === "vuosaari" && h.validFrom === j(25) ? {validTo:"2027-02-19"} : {})}
          : h),
        exceptions:parsed.exceptions.filter(e => e.from !== d(23) && e.from < "2027-03-26")
          .map(e => e.kind === "swim" ? {...e,label:"Yleisuinti"} : e),
      };
      // The immediately preceding labelled edition split the notes differently.
      const priorHours = parsed.hours.map((h,i) => i === 2 ? {...h,notes:h.notes.slice(0,2)} : h);
      const labelled = spec.slug === "siltamaki" ? {
        hours:[...priorHours,
          {...priorHours[0],validFrom:j(11),validTo:j(31),notes:[spec.swimNote,spec.extraNotes[1][1]]},
          {...priorHours[1],validFrom:j(11),validTo:j(31)}],
        exceptions:parsed.exceptions.filter(e => e.from !== d(23) && e.from < j(11)),
      } : {
        hours:priorHours,
        exceptions:parsed.exceptions.map(e => e.from === d(23) && e.kind === "swim"
          ? {from:d(23),to:d(23),kind:"swim",unconfirmed:true} : e),
      };
      const candidates = [current,parsed,previous,labelled];
      // The deployed plain-label edition ended both entry and swim on 19 February.
      if (spec.slug === "vuosaari") candidates.push({...previous,
        hours:previous.hours.map(h => h.kind === "entry" && h.validFrom === j(25)
          ? {...h,validTo:"2027-02-19"} : h)});
      if (spec.slug === "siltamaki") candidates.push({
        hours:[...previous.hours,
          {...previous.hours[0],validFrom:j(11),validTo:j(31)},
          {...previous.hours[1],validFrom:j(11),validTo:j(31)}],
        exceptions:previous.exceptions.filter(e => e.from < j(11))});
      return section.hours.every(h => h.source.checkedAt === proof.checkedAt) &&
        candidates.some(want => same(comparison(section.hours),comparison(want.hours)) &&
          same(section.exceptions,want.exceptions));
    },
    visitor(section,source) { return visitor(spec,section,source); },
  };
});
