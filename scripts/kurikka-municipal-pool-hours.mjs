import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { swimmingLength } from "../src/model.ts";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const hub="https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/";
const molskis=hub+"kurikan-uimahalli-molskis/";
const molskisHours=molskis+"molskiksen-aukioloajat-ja-hinnasto/";
const molskisRules=molskis+"molskiksen-jarjestyssaannot/";
const polskis=hub+"jalasjarven-uimahalli-polskis/";
const reviewed=new Map([[polskis,"e10a64213a056f3ffb44021be156bc22f0b410ba9fcc6d9a05777917fe89bdf1"],[molskis,"4ea0ece23826e6f51be89046e9618d98bb253b204d4445adc6aa2362c28334e6"],[molskisHours,"aa565151e69e3f53457e3d2b51b91a4b01e86e8bda44c027393481d25d4b0905"],[molskisRules,"26bb00cfd4a03ae1e15bf07546b300176da34084b46bfc21d671aa3a3184ea9d"]]);
const plain=t=>t.replace(/[\u00ad\u200b]/gu,"").replace(/\s+/gu," ").trim();
const fail=what=>{throw new Error("Molskis / Polskis: "+what+" changed; re-review");};

export function kurikkaVisibleProof(url,html){
  const $=load(html??"");
  const article=$("main"), canonical=$('link[rel="canonical"]');
  if(!reviewed.has(url)||article.length!==1||canonical.length!==1||canonical.attr("href")!==url||
    article.find("h1").length!==1)fail("municipal article identity");
  const bits=[];
  function read(n){
    if(n.type==="text"){const t=plain(n.data);if(t)bits.push(t);return;}
    const tag=$(n);
    if(tag.is("script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i]")||
      /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(tag.attr("style")??""))return;
    for(const child of n.children??[])read(child);
  }
  read(article.get(0));
  for(const adjacent of article.prevUntil("header").add(article.nextUntil("footer")).toArray())read(adjacent);
  return createHash("sha256").update(JSON.stringify(bits)).digest("hex");
}
function bind(url,html){if(kurikkaVisibleProof(url,html)!==reviewed.get(url))fail(url);}

const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const start="2026-12-11";
const d=day=>"2026-12-"+day,j=day=>"2027-01-"+day;
const dates=(days,value)=>days.map(day=>[day,value]);
const minute=value=>{const [hour,min]=value.split(":").map(Number);return hour*60+min;};
const windowOf=(value,offset)=>{const [start,end]=value.split("-").map(minute);return {start,end:end-offset};};
const molWeek=["14:00-21:00","07:00-21:00","12:00-21:00","07:00-09:00/12:00-21:00","12:00-21:00","12:00-18:00","12:00-18:00"];
const molDays=[
 ...dates([d(23),d(27)],"12:00-18:00"),
 ...dates([d(24),d(25),d(26),j("01"),j("06")],null),
 [d(28),"14:00-21:00"],[d(29),"07:00-21:00"],[d(30),"10:00-21:00"],...dates([d(31),j("05")],"07:00-18:00"),
];
const polDays=[
 ...dates([d(11),d(14),d(15),d(16),d(17),d(18),d(21),d(22)],"14:00-20:30"),
 ...dates([d(12),d(19)],"10:00-15:30"),[d(23),"14:00-18:00"],...dates([d(24),d(25),d(26)],null),
];
function schedule(spec,source){
  const base={source,notes:[],validFrom:start,validTo:spec.through};
  const swim={...base,kind:"swim",label:"Yleisöuinti",facilityOnly:true,
    week:spec.week?.map(slot=>slot.split("/").map(value=>windowOf(value,30)))??Array(7).fill(null)};
  const entry={...base,kind:"entry",label:"Sisäänpääsy",week:Array(7).fill(null)};
  const exceptions=spec.dates.flatMap(([day,slot])=>[swim,entry].map(({label,kind})=>{
    const row={label,kind,from:day,to:day};
    if(!slot)return {...row,intervals:[]};
    return kind==="entry"?{...row,unconfirmed:true}:{...row,intervals:[windowOf(slot,spec.week?30:0)]};
  }));
  return {hours:[swim,entry],exceptions,
    ...(spec.extra.length&&{hoursSupplement:{url:spec.extra[0],checkedAt:source.checkedAt}})};
}

const entries=[
  {id:"fi-kurikan-uimahalli-molskis",name:"Kurikan uimahalli Molskis",lipas:505871,
   url:molskisHours,extra:[molskis,molskisRules],through:"2027-01-31",week:molWeek,dates:molDays,
   point:[62.6194028988972,22.3994156616551],addresses:["Keskuspuistikko 24, 61300 Kurikka"],
   poolLayout:[["Pääallas",25,"lap"],["Allas 2",17],["Allas 3",10],["Allas 4",5]],visitUrl:molskis,
   general:[
     "Lipunmyynti päättyy tuntia ennen hallin sulkemista. Allasosasto sulkeutuu 30 minuuttia ja peseytymistilat 15 minuuttia ennen hallin sulkemista. Viimeistä yleistä sisäänpääsyaikaa ei ole ilmoitettu.",
     "Käyntiaika peseytymisineen ja pukeutumisineen on kaksi tuntia. Lasten leluja saa käyttää vain kahluu- ja opetusaltaassa.",
   ],
   physical:["Molskiksessa on 25 metrin pääallas, monitoimiallas, opetusallas, kahluuallas ja kylmävesiallas."],
   links:[["Molskiksen altaat ja kaupungin kuvat",molskis],["Molskiksen aukioloajat ja hinnasto",molskisHours],["Molskiksen järjestyssäännöt",molskisRules]],
   amenities:{sauna:molskisRules,classes:molskisHours},
   prices:["Aikuisten kertalippu 5,00 €","Aikuisten kertalippu arkisin ennen klo 14, 4,50 €","Alennettu kertalippu 3,00 €; arkisin ennen klo 14, 2,50 €"],
   priceTerms:["Ennen klo 14 voimassa olevat hinnat koskevat vain arkipäiviä, eivät viikonloppuja.","Yritysuinti on erillinen tarjous, ei tavallinen kertalippu."],
  },
  {id:"fi-jalasjarven-uimahalli",name:"Jalasjärven uimahalli",lipas:505828,
   url:polskis,extra:[],through:"2026-12-26",dates:polDays,
   point:[62.4899359988248,22.7584353983162],addresses:["Torikuja, 61600 Jalasjärvi","Torikuja 9, 61600 Jalasjärvi"],
   poolLayout:[["Pääallas",17],["Allas 2",6.9]],visitUrl:polskis,
   general:[
     "Kaupunki ilmoittaa päiväkohtaiset uintiajat erikseen isolle ja pienelle altaalle. Viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
     "Vesijuoksuvöitä voi lainata maksutta; uima-asun ja pyyhkeen voi vuokrata.",
   ],
   physical:["Kaupungin mitat: iso allas 16,67 × 8 m (syvyys 1–1,8 m), lastenallas 5,5 × 2,6 m (syvyys 0,65–0,85 m). Hallissa on mahdollisuus virtuaaliseen vesijumppaan."],
   links:[["Polskiksen altaat, kuvat, aukiolo ja hinnasto",polskis]],
   amenities:{classes:polskis},
   prices:["Aikuisten kertalippu 4,00 €","Alennettu kertalippu 3,00 €"],
   priceTerms:["7-vuotiaat ja sitä nuoremmat pääsevät maksutta aikuisen seurassa.","Yritysuinnit edellyttävät vuosisopimusta."],
  },
];
function compatible(spec,section) {
  return section.pools.length===spec.poolLayout.length&&spec.poolLayout.every(([name,len,kind])=>{
    const rows=section.pools.filter(p=>p.name===name);
    return rows.length===1&&rows[0].length===len&&swimmingLength(rows[0])===len&&rows[0].kind===kind&&(rows[0].quantity??1)===1&&!rows[0].restricted;
  });
}
function visitorFields(spec,section,{checkedAt}){
  const fields={}, sources={}, old=section.sources.visit, visit=section.visit??{notes:[],links:[]};
  const good=compatible(spec,section);
  if(good&&(!old||old.url===spec.visitUrl&&Date.parse(old.checkedAt)<=Date.parse(checkedAt))){
    fields.visit={...visit,notes:[...new Set([...visit.notes,...spec.general,...spec.physical])],
      links:[...visit.links,...spec.links.filter(([,url])=>!visit.links.some(link=>link.url===url)).map(([title,url])=>({title,url}))]};
    sources.visit={url:spec.visitUrl,checkedAt};
  } else if(!good&&old?.url===spec.visitUrl&&old.checkedAt===section.sources.hours.checkedAt){
    const notes=visit.notes.filter(note=>!spec.physical.includes(note));
    if(notes.length!==visit.notes.length)fields.visit={...visit,notes};
  }
  // These are facility operations with independent evidence, rather than a
  // characteristic of the remapped basin or a guarantee of course times.
  const amenities={...section.amenities};
  for(const [key,url] of Object.entries(spec.amenities)){
    const prior=amenities[key];
    if(prior?.available!=null&&(prior.available!==true||prior.source?.url!==url||Date.parse(prior.source.checkedAt)>Date.parse(checkedAt)))continue;
    amenities[key]={available:true,source:{url,checkedAt}};
  }
  fields.amenities=amenities;
  const offer={url:spec.url,checkedAt,title:"Uinnin kertaliput",scope:"Yleisöuinti",prices:spec.prices,terms:spec.priceTerms};
  const prior=section.admission??[];
  if(!prior.length||prior.length===1&&isDeepStrictEqual({...prior[0],checkedAt},offer)&&Date.parse(prior[0].checkedAt)<=Date.parse(checkedAt)) fields.admission=[offer];
  return {fields,sources};
}
export const kurikkaPools=entries.map(spec=>({
  id:spec.id,url:spec.url,
  matches(f,s){
    const lipas="https://api.lipas.fi/v1/sports-places/"+spec.lipas;
    return f.id===spec.id&&f.name===spec.name&&f.municipalityCode==="301"&&f.municipality==="Kurikka"&&f.operator==="Kurikka"&&
      f.sections.length===1&&!f.upcoming&&s.id===spec.id&&s.environment==="indoor"&&s.sources.facts?.url===lipas&&
      [spec.url,lipas].includes(s.website)&&[spec.url,lipas].includes(s.sources.hours?.url)&&
      spec.addresses.some(address=>plain(s.address??"").toLowerCase()===address.toLowerCase())&&
      s.location?.length===2&&s.location.every(Number.isFinite)&&Math.abs(s.location[0]-spec.point[0])<=0.00025&&
      Math.abs(s.location[1]-spec.point[1])<=0.0005;
  },
  ...(spec.extra.length&&{extra({fetchImpl}){return Promise.all(spec.extra.map(url=>fetchNordicSource(url,{fetchImpl})));}}),
  parse(html,source,id,supplement){
    const when=new Date(source?.checkedAt??""), checked=Number.isFinite(when.getTime())?clock.format(when):"";
    if(id!==spec.id||source?.url!==spec.url||checked<start||checked>spec.through)fail("edition");
    bind(spec.url,html);
    if(spec.extra.length){
      if(!Array.isArray(supplement)||supplement.length!==spec.extra.length)fail("support pages");
      spec.extra.forEach((url,i)=>bind(url,supplement[i]));
    }
    return schedule(spec,source);
  },
  ownsPrevious(section,parsed,now){
    if(!section.hours.length&&!section.exceptions.length&&!section.sources.hours.checkedAt&&!section.sources.hoursSupplement)return true;
    const proofs=[section.sources.hours,section.sources.hoursSupplement,...section.hours.map(h=>h.source)];
    const semantic=hours=>hours.map(h=>({...h,source:{...h.source,checkedAt:""}}));
    return !proofs.some(proof=>Date.parse(proof?.checkedAt)>now.getTime())&&section.sources.hours.url===spec.url&&
      section.sources.hoursSupplement?.url===parsed.hoursSupplement?.url&&isDeepStrictEqual(semantic(section.hours),semantic(parsed.hours))&&
      isDeepStrictEqual(section.exceptions,parsed.exceptions);
  },
  visitor(section,source){return visitorFields(spec,section,source);},
}));
