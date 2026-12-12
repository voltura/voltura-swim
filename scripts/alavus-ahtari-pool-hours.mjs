import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { swimmingLength } from "../src/model.ts";

const alavus = "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/uimahalli.html";
const alavusAccess = "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/esteettomyys-ja-apuvalineet.html";
const loiske = "https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske";
const signatures = new Map([
  [alavus,"d6b363f90947ce8d2be811af3f7f623dbe236efce0ce40ec18437792fd196b58"], [alavusAccess,"8edf9e1bc6f5d50d2e490147fa3662294eb3cf89fec0f3f9825b278973dbfd9e"], [loiske,"ddd3d2d2978b00cb4a5244982c5444deec158161f8db880f460ce9ac8b29b054"],
]);
const edition = {from:"2026-12-11",to:"2027-01-31"};
const clock = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const plain = text => text.replace(/\s+/gu," ").trim();
const fail = part => { throw new Error("Alavus / Ähtäri: "+part+" changed; re-review"); };

export function southInlandVisibleProof(url,html) {
  const $=load(html??"");
  const area=$("main");
  const canonical=$('link[rel="canonical"]'), title=plain($("title").text());
  if (!signatures.has(url) || area.length!==1) fail("source identity");
  if (url===loiske) {
    // The municipal Joomla page has no canonical. Bind the exact reviewed
    // article with its own H2, article body, address and the full visible proof.
    const article=area.find(".item-page [itemprop=articleBody]");
    if (canonical.length>0 || title!=="Uimahalli Loiske" || article.length!==1 ||
      article.find("h2").filter((_,h)=>plain($(h).text())==="LOISKE ÄHTÄRI").length!==1 ||
      $("body.uimahalli-loiske .moduletable .custom p").filter((_,p)=>plain($(p).text()).includes("Karhunkierros 147, Ähtäri")).length!==1) fail("Loiske municipal article identity");
  } else if (canonical.length!==1 || canonical.attr("href")!==url) fail("Alavus canonical identity");

  const excluded="script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i]";
  // Main and nearby overlays may carry a terse dated closure. Hash the entire
  // visible editorial region, including plain text without extra DOM markers,
  // not whole response bytes, global footer/header, or inert markup.
  const chunks=[];
  function read(node) {
    if (node.type==="text") {
      const t=plain(node.data);
      if (t) chunks.push(t);
      return;
    }
    const el=$(node);
    if (el.is(excluded) || /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(el.attr("style")??"")) return;
    for(const child of node.children??[]) read(child);
  }
  const boundary=url===loiske?area.parent("#content60"):area;
  if(boundary.length!==1) fail("article boundary");
  read(boundary.get(0));
  const preceding=url===loiske?"#left":"header", following=url===loiske?"#footer":"footer";
  for (const adjacent of boundary.prevUntil(preceding).add(boundary.nextUntil(following)).toArray()) read(adjacent);
  return createHash("sha256").update(JSON.stringify(chunks)).digest("hex");
}
function requireProof(url,html) {
  if (southInlandVisibleProof(url,html)!==signatures.get(url)) fail(url);
}

const weekdayAlavus=["08:00-20:30","08:00-20:30","08:00-20:30","06:00-20:30","12:00-20:30","12:00-18:00","12:00-18:00"];
const weekdayLoiske=[null,"15:00-20:00","07:00-10:00/15:00-20:00","15:00-20:00","07:00-10:00/14:00-20:00","12:00-19:00","15:00-18:00"];
const d=n=>"2026-12-"+n;
const j=n=>"2027-01-"+n;
const pairs=(dates,value)=>dates.map(date=>[date,value]);
const alavusDays=[...pairs([d(23),d(31),j("05")],{cap:930}),...pairs([d(24),d(25),d(26),j("01"),j("06")],null)];
const loiskeDays=[
  ...pairs([d(21),d(22),d(23),d(24),d(25),d(31),j("01"),j("06")],null),
  ...pairs([d(26),d(27)],"14:00-18:00"), ...pairs([d(28),d(29)],"14:00-20:00"),
  [d(30),"07:00-20:00"], ...pairs([j("02"),j("03")],"12:00-18:00"),
];
const minute=value=>{const [hour,min]=value.split(":").map(Number);return hour*60+min;};
const water=slot=>{const [start,end]=slot.split("-").map(minute);return {start,end:end-30};};
const group=(label,kind,week,source)=>({label,kind,week,notes:[],source,validFrom:edition.from,validTo:edition.to});
function checkedTimetable(spec,source) {
  const swim={...group("Yleisöuinti","swim",spec.week.map(slot=>slot?slot.split("/").map(water):[]),source),facilityOnly:true};
  const entry=group("Sisäänpääsy","entry",spec.week.map(slot=>slot?null:[]),source);
  const exceptions=spec.dates.flatMap(([day,value])=>[swim,entry].map(({label,kind})=>{
    const row={label,kind,from:day,to:day};
    if (!value) return {...row,intervals:[]};
    if (kind==="entry") return {...row,unconfirmed:true};
    return typeof value==="string" ? {...row,intervals:[water(value)]} : {...row,cap:value.cap};
  }));
  return {hours:[swim,entry],exceptions,
    ...(spec.extraUrl&&{hoursSupplement:{url:spec.extraUrl,checkedAt:source.checkedAt}})};
}

const facts=[
  {id:"fi-alavuden-uimahalli",name:"Alavuden uimahalli",city:"Alavus",code:"010",lipas:514168,url:alavus,extraUrl:alavusAccess,
   addresses:["Kautunkuja 5, 63300 Alavus","Kirkkotie 12 B, 63300 Alavus"], point:[62.59199234820827,23.615173568115274],
   topology:[["Pääallas",25,"lap"],["Allas 2",8],["Allas 3",6],["Allas 4",6]],week:weekdayAlavus,dates:alavusDays,visitUrl:alavusAccess,
   general:[
    "Palvelupiste sulkeutuu tuntia ennen hallin sulkemista. Altaalta on poistuttava 30 minuuttia ennen hallin sulkemista. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
    "Höyrysaunat ovat päällä arkisin klo 15–20 ja viikonloppuna klo 12–17. Alle 9-vuotias tarvitsee uimataitoisen, vähintään 16-vuotiaan huoltajan.",
    "Avustaja pääsee avustamaan maksutta. Asiakkaan ja avustajan käyttöön voi varata tilaussaunan puku- ja suihkutilan palvelupisteeltä etukäteen; tilassa on hoitopöytä.",
   ],
   physical:[
    "25 m pääaltaassa on neljä fyysistä rataa (syvyys 1,25–1,85 m, 27 °C). Terapia-allas on 1,20 m syvä (32 °C); kylmäallas 12 °C. Alueella on myös lastenallas, liukumäki ja poreallas.",
    "Nostimella pääsee terapia-altaaseen ja ison altaan vesijumppakaareen. Kerro tarpeesta palvelupisteellä tullessasi; uinninvalvoja asettaa nostimen paikalleen. Terapia-altaan vuorot kannattaa tarkistaa tilavarauskalenterista.",
   ],
   links:[["Altaat, esteettömyys ja avustaminen",alavusAccess],["Uimahallin aukioloajat ja hinnat",alavus]],
   amenities:{sauna:alavus,hotTub:alavusAccess,gym:alavus,cafe:alavusAccess,accessible:alavusAccess},
   prices:["Aikuisten kertalippu 7,40 €","Lapset 6–15 v., kertalippu 4,00 €"],
   priceTerms:["Uimalippuun sisältyy enintään 3 tunnin kuntosalikäynti.","9,00 € rannekemaksu koskee sarja- ja kausilippuja, ei kertalippua."],
  },
  {id:"fi-loiske-ahtari",name:"Loiske Ähtäri",city:"Ähtäri",code:"989",lipas:613252,url:loiske,
   addresses:["Karhunkierros 147, 63920 Inha","Karhunkierros 147, 63920 Ähtäri"],point:[62.53463301617198,24.183429641695103],
   // Cold pool has no published length; undefined length is its topology.
   topology:[["Pääallas",25,"lap"],["Allas 2",7],["Allas 3",4.4],["Kylmävesiallas",undefined]],week:weekdayLoiske,dates:loiskeDays,visitUrl:loiske,
   general:[
    "Aamu-uinti keskiviikkoisin ja perjantaisin: kassan ollessa kiinni käy sarja- tai vuosilippu, tai aulan MobilePaylla maksettava kertalippu.",
    "Tavanomainen lipunmyynti sulkeutuu tuntia ja allastilat 30 minuuttia ennen hallin sulkemista. Uintikäynti pukeutumisineen kestää enintään kaksi tuntia. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
    "Miedon lämpöiseen, järvelle avautuvaan yhteiseen maisemasaunaan mennään uima-asussa. Naisten ja miesten pesutiloissa on omat saunat.",
    "Vauvalle käytetään uima-asua, ei uimavaippaa.",
    "Naisten ja miesten pukutilojen yhteydessä on esteettömät wc:t. Ryhmäpukutilan käyttöä voi kysyä kassalta; siinä on suihku, mutta ei esteetöntä wc:tä eikä saunaa.",
   ],
   physical:[
    "25 m kuntoallas: kolme fyysistä rataa, syvyys 1,2–2,0 m, 27 °C. Terapia-allas: syvyys 1,3–1,4 m, 32 °C, henkilönostin. Lastenallas: syvyys 60–90 cm, 32 °C. Lisäksi erillinen 32 °C poreallas ja +8 °C kylmäallas (1,10 m).",
   ],
   links:[["Loiskeen altaat, kuvat, säännöt, hinnat ja aukioloajat",loiske]],
   amenities:{sauna:loiske,hotTub:loiske,accessible:loiske},
   prices:["Aikuisten kertalippu 7,00 € normaalihinnastossa","Aikuisten kertalippu 11,00 € sesonkiviikoilla 8–10, 26–34 ja 42"],
   priceTerms:["10 € kulkuranneke koskee sarja- ja vuosilippuja, ei kertalippua."],
  },
];
const sameAddress=(spec,section)=>spec.addresses.some(value=>value.toLowerCase()===plain(section.address??"").toLowerCase());
function hasReviewedBasins(spec,section) {
  return section.pools.length===spec.topology.length && spec.topology.every(([name,len,kind])=>{
    const matches=section.pools.filter(pool=>pool.name===name);
    return matches.length===1 && matches[0].length===len && swimmingLength(matches[0])===len &&
      matches[0].kind===kind && (matches[0].quantity??1)===1 && !matches[0].restricted;
  });
}
function overlays(spec,section,source) {
  const {checkedAt}=source;
  const fields={}, sources={};
  const prior=section.sources.visit, ownPrior=prior?.url===spec.visitUrl&&prior.checkedAt===section.sources.hours.checkedAt;
  const newer=prior&&(prior.url!==spec.visitUrl||Date.parse(prior.checkedAt)>Date.parse(checkedAt));
  const compatible=hasReviewedBasins(spec,section);
  const visit=section.visit??{notes:[],links:[]};
  const amenityClaims={...section.amenities};
  if (compatible&&!newer) {
    fields.visit={...visit,notes:[...new Set([...visit.notes,...spec.general,...spec.physical])],
      links:[...visit.links,...spec.links.filter(([,url])=>!visit.links.some(link=>link.url===url)).map(([title,url])=>({title,url}))]};
    sources.visit={url:spec.visitUrl,checkedAt};
  } else if (!compatible&&ownPrior) {
    const notes=visit.notes.filter(note=>!spec.physical.includes(note));
    if(notes.length!==visit.notes.length) {
      fields.visit={...visit,notes};
      const current=amenityClaims.accessible;
      if (isDeepStrictEqual(current,{available:true,source:prior})) delete amenityClaims.accessible;
      fields.amenities=amenityClaims;
    }
  }
  if (compatible) {
    for(const [key,url] of Object.entries(spec.amenities)) {
      const old=amenityClaims[key];
      if (old?.available!=null&&(old.available!==true||old.source?.url!==url||Date.parse(old.source.checkedAt)>Date.parse(checkedAt))) continue;
      amenityClaims[key]={available:true,source:{url,checkedAt}};
    }
    fields.amenities=amenityClaims;
  }
  const offer={...source,title:"Uinnin kertaliput",scope:"Yleisöuinti",prices:spec.prices,terms:spec.priceTerms};
  const existing=section.admission??[];
  if (!existing.length||existing.length===1&&isDeepStrictEqual({...existing[0],checkedAt},offer)&&Date.parse(existing[0].checkedAt)<=Date.parse(checkedAt)) fields.admission=[offer];
  return {fields,sources};
}

export const southInlandPools=facts.map(spec=>({
  id:spec.id,url:spec.url,extraUrl:spec.extraUrl,
  matches(venue,section) {
    const lipas="https://api.lipas.fi/v1/sports-places/"+spec.lipas;
    return venue.id===spec.id&&venue.name===spec.name&&venue.municipality===spec.city&&venue.operator===spec.city&&venue.municipalityCode===spec.code&&
      !venue.upcoming&&venue.sections.length===1&&section.id===spec.id&&section.environment==="indoor"&&sameAddress(spec,section)&&
      section.location?.length===2&&section.location.every(Number.isFinite)&&Math.abs(section.location[0]-spec.point[0])<=0.00025&&
      Math.abs(section.location[1]-spec.point[1])<=0.0005&&section.sources.facts?.url===lipas&&
      [lipas,spec.url].includes(section.website)&&[lipas,spec.url].includes(section.sources.hours?.url);
  },
  parse(html,source,id,extra) {
    const when=new Date(source?.checkedAt??""), checked=Number.isFinite(when.getTime())?clock.format(when):"";
    if(id!==spec.id||source?.url!==spec.url||checked<edition.from||checked>edition.to) fail("edition");
    requireProof(spec.url,html);
    if (spec.extraUrl) requireProof(spec.extraUrl,extra);
    return checkedTimetable(spec,source);
  },
  ownsPrevious(section,parsed,now) {
    if (!section.hours.length&&!section.exceptions.length&&!section.sources.hours.checkedAt&&!section.sources.hoursSupplement) return true;
    const proofs=[section.sources.hours,section.sources.hoursSupplement,...section.hours.map(h=>h.source)];
    const semanticHours=hours=>hours.map(h=>({...h,source:{...h.source,checkedAt:""}}));
    return !proofs.some(proof=>Date.parse(proof?.checkedAt)>now.getTime())&&section.sources.hours.url===spec.url&&
      section.sources.hoursSupplement?.url===parsed.hoursSupplement?.url&&isDeepStrictEqual(semanticHours(section.hours),semanticHours(parsed.hours))&&
      isDeepStrictEqual(section.exceptions,parsed.exceptions);
  },
  visitor(section,source) {return overlays(spec,section,source);},
}));
