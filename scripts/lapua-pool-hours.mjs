import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";

const lapua = "https://lapua.fi/kulttuuri-vapaa-aika-ja-matkailu/liikuntapalvelut/virkistysuimala-sateenkaari/";
const lipas = "https://api.lipas.fi/v1/sports-places/505883";
const from = "2026-12-11";
const through = "2027-01-31";
const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const norm = t => t.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const fail = detail => { throw new Error("Lapua evidence changed: "+detail); };
const verify = (ok,detail) => {if(!ok) fail(detail);};
const htmlDoc = h => { const $ = load(h ?? "");
  $("[hidden],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none']").remove();
  return $;
};
const lines = ($,e) => $(e).clone().find("br").replaceWith("\n").end().text().split("\n").map(norm).filter(Boolean);
const dated = /(?:\b(?:1[1-9]|2[0-9]|3[01])\.12\.|\b(?:[1-9]|[12][0-9]|3[01])\.1\.|\b(?:1[1-9]|2[0-9]|3[01])\.\s+joulukuuta\b|\b(?:[1-9]|[12][0-9]|3[01])\.\s+tammikuuta\b|\b(?:jouluaatto|joulupäivä|tapaninpäivä|uudenvuodenaatto|uudenvuodenpäivä|loppiainen)\b)/iu;
const operation = /sulje|kiinni|\bauki\b|avoinna|avaamme|avautu|sulkeutu|kertalip|lipunmyynt|lippukass|kassapalvel|sisäänpääsy|sisään\s+klo|allastiloista|uintiaika|klo\s*\d|ei\s+yleisuintia/iu;
const urgent = /^(?:Virkistysuimala Sateenkaari|Uimahalli(?:-Urheilutalo)?|Yleisuinti) (?:on |ovat )?(?:suljettu|kiinni)|suljettu toistaiseksi|poikkeuksellisesti suljettu|ei\s+yleisuintia|yleisuinti\p{L}*\s+(?:peruttu|keskeytetty)|(?:toistaiseksi|teknisen vian vuoksi)\s+(?:kiinni|suljettu)/iu;
const hallSubject = /(?:\buimahall\p{L}*|\buimal\p{L}*|\buimahalli-urheilutal\p{L}*|\bvirkistysuimal\p{L}*|\byleisuint\p{L}*)/iu;
const otherUse = /^Yksittäiset allas-\/ tilavaraukset|^Uppopallomaajoukkue|^Vauvauinti|^Uimakoulu|^(?:Kuntosali|Hyppyallas|Hyppytorni|Vesiliukumäki|Opetusallas|Monitoimiallas|Kahvio|Puhelinpalvelu|Puhelin|Toimisto)\b/iu;
function competing($,scope,ignored) {
  const block = "h2,h3,h4,h5,p,li,[role=alert],aside,div";
  for (const root of scope.toArray()) {
    let datedHeading = false;
    for (const e of $(root).find(block).toArray()) {
      if (ignored.includes(e) || $(e).parents().toArray().some(x=>ignored.includes(x))) {
        if (/^h[2-5]$/u.test(e.name)) datedHeading = false;
        continue;
      }
      const node=$(e);
      // Read visible direct content in wrappers; their headings and paragraphs
      // are scanned separately in document order so side-by-side components
      // don't create one synthetic aggregate alert.
      const content=node.clone();
      content.find(block).remove();
      const txt=lines($,content).join(" ");
      if (/^h[2-5]$/u.test(e.name)) datedHeading = dated.test(txt);
      if (!txt || (otherUse.test(txt) && !hallSubject.test(txt))) continue;
      if (urgent.test(txt) || ((datedHeading || dated.test(txt)) && operation.test(txt))) return true;
    }
  }
  return false;
}
function identity(source,id,expected,url){
  const at=new Date(source?.checkedAt ?? "");
  const day=Number.isFinite(at.getTime()) ? helsinki.format(at) : "";
  verify(id===expected && source?.url===url && day>=from && day<=through,"venue or edition");
}
const swim = "Yleisuinti";
const gate = "Sisäänpääsy";
const closures = ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"];
const shortDays = [["2026-12-22",360,1080],["2026-12-27",600,1080],["2026-12-30",480,1080],["2027-01-05",360,1080]];
const laWeek = [[480,1260],[360,1260],[480,1260],[480,1260],[480,1260],[720,1080],[720,1080]];
const window = (start,end) => [{start,end}];
const hours = (source,kind,label,week,notes=[]) => ({kind,label,week,notes,source,validFrom:from,validTo:through,
  ...(kind==="swim" && {facilityOnly:true})});
const over = (date,kind,label,intervals) => ({from:date,to:date,kind,label,intervals});
const exceptionRows = [
  ["Virkistysuimala Sateenkaari",""],
  ["Ti 22.12.","Avoinna klo 6.00 - 18.00"],
  ["Ke 23.12. (Joulunaika)","Suljettu"],
  ["To 24.12. (Joulu)","Suljettu"],
  ["Pe 25.12. (Joulupäivä)","Suljettu"],
  ["La 26.12. (Tapaninpäivä)","Suljettu"],
  ["Su 27.12.","Avoinna klo 10.00 - 18.00"],
  ["Ke 30.12.","Avoinna 8.00 - 18.00"],
  ["To 31.12. (Uudenvuodenaatto)","Suljettu"],
  ["Pe 1.1. (Uudenvuodenpäivä)","Suljettu"],
  ["Ti 5.1. (Loppiaisaatto)","Avoinna 6.00 - 18.00"],
  ["Ke 6.1. (Loppiainen)","Suljettu"],
];
const regularRows = [
  ["Uimahalli avoinna:",""],
  ["Ma","klo 08.00 - 21.00"],
  ["Ti","klo 06.00 - 21.00"],
  ["Ke - Pe","klo 08.00 - 21.00"],
  ["La","klo 12.00 - 18.00"],
  ["Su","klo 12.00 - 18.00"],
  ["Palvelupiste suljetaan tuntia aikaisemmin.",""],
  ["Tarkista poikkeusaikataulut sivun yläosasta!",""],
];
const facilityText = [
  "Hinnasto 1.1.2026 alkaen tästä linkistä",
  "Aikuiset 6,50 €","Työttömät 4,00 €","Eläk.,inval. 4,00 €",
  "Opisk.,varusm. 4,00 €","Lapset 6-16 v. 4,00 €",
  "Alle 6-v. lapset veloituksetta maksavan aikuisen seurassa.",
  "Maksuvälineenä käyvät myös Epassi ja Edenred",
  "Altaat ja saunat",
  "Virkistysuimala SATEENKAARESSA on suomalaiset saunat, yhteinen höyrysauna, poreallas, kylmäallas, lasten leikkiallas, opetusallas ja iso allas (25m) sekä virtuaalinen vesijumppanäyttö. Isosta altaasta löytyy myös ponnahduslauta (1m), sekä torni (3m).",
  "Sunnuntaisin 6.9.2026 alkaen lasten opetusaltaan veden lämpötila normaalia lämpimämpi, + 30 astetta.",
  "Virkistysuimala Sateenkaaren ja Urheilutalon",
  "Liikuntaryhmien lukujärjestys avaa tästä",
  "Kuntosalin varaukset nähtävillä tilavarausjärjestelmästä:",
  "https://lapua.tilamisu.fi/fi/locations/50",
  "Meillä on käytössä Kaikukortti! Lue lisää tästä.",
];
const rows = ($,table) => table.find("tr").toArray().map(tr =>
  $(tr).children("th,td").toArray().map(c => lines($,c).join(" ")));

const la = {
  id:"fi-lapuan-virkistysuimala-sateenkaari",url:lapua,
  matches(f,s){
    return f.id===la.id && f.name==="Lapuan Virkistysuimala Sateenkaari" &&
      f.municipalityCode==="408" && f.municipality==="Lapua" && f.operator==="Lapua" &&
      f.sections.length===1 && !f.upcoming && s.id===la.id && s.environment==="indoor" &&
      s.sources.facts?.url===lipas && [lapua,lipas].includes(s.website) &&
      [lapua,lipas].includes(s.sources.hours?.url) &&
      norm(s.address ?? "")==="Urheilukatu 6, 62100 Lapua" &&
      s.location?.length===2 && s.location.every(Number.isFinite) &&
      Math.abs(s.location[0]-62.9669642759393)<=0.00025 &&
      Math.abs(s.location[1]-23.0109490128543)<=0.0005;
  },
  parse(html,source,id){
    identity(source,id,la.id,lapua);
    const $=htmlDoc(html), scope=$(".reader-column");
    const canonical=$('link[rel="canonical"]');
    verify(canonical.length===1 && canonical.attr("href")===lapua &&
      $("h1").length===1 && norm($("h1").text())==="Virkistysuimala Sateenkaari" &&
      scope.length===1,"Lapua identity");
    verify(same(scope.find("h2").toArray().map(e=>norm($(e).text())),
      ["Poikkeukset aukioloaikoihin ja toimintoihin","Virkistysuimala Sateenkaari ja kuntosali",
       "Virkiän kilpauimareiden harjoitusvuorot:"]),"Lapua headings");
    const cols=scope.find(".col-content");
    const tables=scope.find("table");
    verify(tables.length===3 && same(rows($,tables.eq(0)),exceptionRows) &&
      same(rows($,tables.eq(1)),regularRows),"Lapua timetable");
    // The bound columns are exempt from the competing-notice scan only
    // because every paragraph in them is bound verbatim below: an added or
    // changed notice inside them fails closed instead of being scanned.
    const bound=cols.filter((_i,e)=>$(e).find("table").length>0).toArray();
    verify(bound.length===3,"Lapua bound columns");
    verify(same($(bound[0]).find("p").toArray().flatMap(e=>lines($,e)),
      ["TIEDOTE: Virkistysuimala Sateenkaaren uimahallin ja kuntosalin lippujen käyttöoikeus uudessa uimahallissa. Lisätietoja tästä linkistä"]),
      "Lapua ticket-transfer notice");
    verify(same($(bound[1]).find("p").toArray().flatMap(e=>lines($,e)),facilityText),
      "Lapua prices and amenities");
    const cashier=scope.find("p").toArray().flatMap(e=>lines($,e))
      .filter(t=>/kassa ja palvelupiste suljetaan/iu.test(t));
    verify(same(cashier,["Kassa ja palvelupiste suljetaan aina tunti ennen sulkemisaikaa."]),
      "Lapua cashier rule");
    verify($("main p").toArray().some(e=>norm($(e).text())==="Urheilukatu 6, 62100 Lapua"),
      "Lapua address");
    verify(!competing($,scope,bound),"Lapua competing notice");
    // No swim-end offset is published: the swim window runs to facility
    // close as facilityOnly, never as a confirmed swim-until time. Only
    // the cashier/entry end (close - 60) is stated, twice.
    return {
      hours:[hours(source,"swim",swim,laWeek.map(([a,b])=>window(a,b)),
        ["Uintiajan päättymistä ei ole ilmoitettu; kassa suljetaan tunti ennen sulkemista."]),
        hours(source,"entry",gate,laWeek.map(([a,b])=>window(a,b-60)))],
      exceptions:[...closures.flatMap(d=>[over(d,"swim",swim,[]),over(d,"entry",gate,[])]),
        ...shortDays.flatMap(([d,a,b])=>[over(d,"swim",swim,window(a,b)),over(d,"entry",gate,window(a,b-60))])],
    };
  },
  ownsPrevious(section,parsed,now){
    if(!section.hours.length && !section.exceptions.length && !section.sources.hours.checkedAt && !section.sources.hoursSupplement) return true;
    const proofs=[section.sources.hours,section.sources.hoursSupplement,...section.hours.map(h=>h.source)];
    const semantic=hours=>hours.map(h=>({...h,source:{...h.source,checkedAt:""}}));
    // Exception order carries no meaning: the seed stores them
    // chronologically (entry before swim), the parser emits closures then
    // short days. Require the exact multiset so a reordered seed does not
    // freeze refresh, while any added/removed/changed row still fails.
    const exceptionSet=entries=>entries.map(entry=>JSON.stringify(entry)).sort();
    return !proofs.some(proof=>Date.parse(proof?.checkedAt)>now.getTime()) &&
      section.sources.hours.url===lapua &&
      section.sources.hoursSupplement?.url===parsed.hoursSupplement?.url &&
      isDeepStrictEqual(semantic(section.hours),semantic(parsed.hours)) &&
      isDeepStrictEqual(exceptionSet(section.exceptions),exceptionSet(parsed.exceptions));
  },
  // parse() has already bound the amenity/price paragraphs verbatim when
  // the collector calls visitor(), so the overlay cannot outlive its proof.
  visitor(section,source){
    const {checkedAt}=source, fields={}, sources={};
    const amenities={...section.amenities};
    for(const key of ["sauna","hotTub","gym","classes","divingTower"]){
      const prior=amenities[key];
      if(prior?.available!=null && (prior.available!==true || prior.source?.url!==lapua ||
        Date.parse(prior.source.checkedAt)>Date.parse(checkedAt))) continue;
      amenities[key]={available:true,source:{url:lapua,checkedAt}};
    }
    fields.amenities=amenities;
    const offer={url:lapua,checkedAt,title:"Uinnin kertaliput",scope:"Yleisöuinti",
      prices:["Aikuiset 6,50 €","Lapset 6-16 v. 4,00 €","Työttömät, eläkeläiset, invalidit, opiskelijat ja varusmiehet 4,00 €"],
      terms:["Alle 6-vuotiaat lapset veloituksetta maksavan aikuisen seurassa.","Hinnasto 1.1.2026 alkaen."]};
    const prior=section.admission ?? [];
    if(!prior.length || prior.length===1 && isDeepStrictEqual({...prior[0],checkedAt},offer) &&
      Date.parse(prior[0].checkedAt)<=Date.parse(checkedAt)) fields.admission=[offer];
    return {fields,sources};
  },
};
export const lapuaPools = [la];

