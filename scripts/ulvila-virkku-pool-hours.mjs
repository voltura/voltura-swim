import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { swimmingLength } from "../src/model.ts";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { readSourceResponse } from "./source-response.mjs";

const ulvilaDomain="https://www.ulvila.fi/";
const ulvilaPath="palvelut-ja-asuminen/vapaa-aikapalvelut/liikuntapalvelut/";
const ulvila=ulvilaDomain+ulvilaPath+"palvelut-ja-asuminen-vapaa-aikapalvelut-liikuntapalvelut-aukioloajat-ja-hinnasto/";
const ulvilaDirectory=ulvilaDomain+"asiointi-ja-yhteystiedot/virastojen-ja-laitosten-aukioloajat/";
const ulvilaAccess=ulvilaDomain+ulvilaPath+"kaskelotti/";
const ulvilaAgenda=ulvilaDomain+ulvilaPath+"palvelut-ja-asuminen-vapaa-aikapalvelut-liikuntapalvelut-altaiden-varaustilanne/";
const virkku="https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/";
const virkkuPool=virkku+"uimala/";
const virkkuTariff=virkku+"hinnasto/";
const virkkuRules=virkkuPool+"virkun-jarjestyssaannot/";
const imagePrefix=ulvilaDomain+"wp-content/uploads/2024/11/Lippujen-hinnat-1";
const tariffImages=[
  ["-724x1024.jpg",724,"39b39980f525e9f742e28e36348bbbe0453b2448c7f528ea76310607813ffc58"],
  ["-300x424.jpg",300,"7d13d1fcc902e11e4dc70fcc8ff243eeca460ca3a3c6f182cd4a7feeea75b12c"],
  ["-768x1086.jpg",768,"7ca165be9ad3cfbef78e9ffcc4374f07c59c9b956064a960cd1dbacc65116aef"],
  ["-1086x1536.jpg",1086,"7f72dde89166ccf699f7dd1334d2d1e5c586f71ff825ed68931277fdf7f83142"],
  [".jpg",1414,"c446c9fa59dd5aad3cc4e87d188a352314e6d16d8155c4e6c7b1dce168e519d9"],
].map(([suffix,width,digest])=>({url:imagePrefix+suffix,width,digest}));
const checks=new Map([
  [ulvila,"74a196589b95ac7acdd1cef9267bd2c3fbe05e05b57be808c9583083b5b29645"],[ulvilaDirectory,"f170afec6ac767809b74e9f47fda12827ccba403902d530d24b9a04babda6490"],[ulvilaAccess,"c429221372dbc7527e9e63c04d254f0a90a1cf8a5069f7c52c977bb4c7e8fc3a"],[ulvilaAgenda,"957b953c07fae6a2154995cf5380b63513b517c5f2811597c7c330004eabacf6"],
  [virkku,"f7dfe37a7949f4bf65404fccbc97918c00e2df0c6a57f9974252a8220366fc6a"],[virkkuPool,"378a35c4770f16898e5b2ba3cdf0b8217345e9880d365dc180ee76549f0af37f"],[virkkuTariff,"19470e5eee1a07ecdc6cf22c59750c3fc27c2f8c80350af91c1972d63b3aae60"],[virkkuRules,"315489b91796efbd11c0aae5e149ded2e905cac179776fd1e9d7f060a0e59cf9"],
]);
const sha=content=>createHash("sha256").update(content).digest("hex");
const text=content=>content.replace(/\s+/gu," ").trim();
const fail=what=>{throw new Error("Kaskelotti / Virkku: "+what+" changed; re-review");};

export function westernPoolFingerprint(url,html) {
  const $=load(html??"");
  const isUlvila=url.startsWith(ulvilaDomain);
  const target=$(isUlvila?"article.content":"main.site-main");
  const canonical=$('link[rel="canonical"]');
  if(!checks.has(url)||target.length!==1||canonical.length!==1||canonical.attr("href")!==url) fail("official identity");
  const outer=target.parent(".row");
  if(outer.length!==1) fail("article boundary");
  const projected=[];
  function read(node) {
    if(node.type==="text"){const t=text(node.data);if(t)projected.push(t);return;}
    const $n=$(node), style=$n.attr("style")??"";
    if($n.is("script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i]")||
      /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(style)) return;
    for(const child of node.children??[])read(child);
  }
  read(outer.get(0));
  for(const adjacent of outer.prevUntil("header").add(outer.nextUntil("footer")).toArray())read(adjacent);
  if(url===ulvila) {
    const price=target.find("img.wp-image-36335");
    if(price.length!==1||price.attr("src")!==tariffImages[0].url||
      price.attr("srcset")?.split(",").map(text).join(",")!==tariffImages.map(({url,width})=>url+" "+width+"w").join(",")) fail("linked tariff image edition");
  }
  return sha(JSON.stringify(projected));
}
function authorizeHtml(url,html){if(westernPoolFingerprint(url,html)!==checks.get(url))fail(url);}

const edition={from:"2026-12-11",to:"2027-01-31"};
const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const d=n=>"2026-12-"+n,j=n=>"2027-01-"+n;
const closed=(...dates)=>dates.map(date=>[date,null]);
const unknown=(...dates)=>dates.map(date=>[date,undefined]);
const slotTime=value=>{const [hour,min]=value.split(":").map(Number);return hour*60+min;};
const water=slot=>{const [start,end]=slot.split("-").map(slotTime);return {start,end:end-30};};
function timetable(spec,source){
  const common={validFrom:edition.from,validTo:edition.to,notes:[],source};
  const swim={...common,kind:"swim",label:"Yleisöuinti",facilityOnly:true,week:spec.week.map(slot=>slot?slot.split("/").map(water):[])};
  const entry={...common,kind:"entry",label:"Sisäänpääsy",week:spec.week.map(slot=>slot?null:[])};
  const exceptions=spec.dates.flatMap(([day,value])=>[swim,entry].map(({kind,label})=>{
    const row={from:day,to:day,kind,label};
    if(value===null)return {...row,intervals:[]};
    if(value===undefined||kind==="entry")return {...row,unconfirmed:true};
    return {...row,cap:value};
  }));
  return {hours:[swim,entry],exceptions,hoursSupplement:{url:spec.secondary[0],checkedAt:source.checkedAt}};
}
const details=[
 {id:"fi-ulvilan-uimahalli",name:"Ulvilan uimahalli",city:"Ulvila",code:"886",lipas:506002,primary:ulvila,
  address:"Pappilantie 2, 28450 Vanha-Ulvila",loc:[61.4323907044224,21.8903313244226],
  basins:[["Pääallas",25,"lap"],["Allas 2",25,"lap"],["Allas 3",7.5]],
  secondary:[ulvilaDirectory,ulvilaAccess,ulvilaAgenda],tariff:tariffImages[0].url,visitUrl:ulvilaAccess,
  week:["14:00-20:30","06:00-20:30","12:00-20:30","12:00-20:30","06:00-20:30","10:00-16:00","10:00-16:00"],
  dates:[...closed(d(23),d(24),d(25),d(26),d(31),j("01"),j("06")),[j("05"),1050]],
  general:[
    "Kaupungin sivut ilmoittavat keskiviikolle ja torstaille eri avausajat. Uinti on merkitty vain yhteisesti ilmoitettuun aikaan klo 12 alkaen; aamun aukiolo kannattaa tarkistaa kaupungilta.",
    "Lipunmyynti päättyy tuntia ja uintiaika puoli tuntia ennen hallin sulkemista. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
    "Allastiloihin voi lainata rollaattorin tai pyörätuolin aulasta. Perhe-/invasauna on tarkoitettu peseytymisessä ja altaille siirtymisessä apua tarvitseville. Kahvio on auki lipunmyynnin ajan.",
  ],
  physical:["Isoon altaaseen ja monitoimialtaaseen pääsee allasnostimella. Monitoimialtaalla on liukumäki; vesijumpat voivat varata altaan. Tarkista altaiden varaustilanne kaupungin sivulta."],
  links:[["Kaskelotin esteettömyys, altaat ja kahvio",ulvilaAccess],["Uimahallin aukiolo ja kuvat",ulvila],["Altaiden varaustilanne",ulvilaAgenda]],
  amenities:{accessible:ulvilaAccess,cafe:ulvilaAccess,gym:ulvilaAccess},
  prices:["Aikuisten kertalippu 6,00 €","Alennettu kertalippu 4,00 €"],
  terms:["Lipun hintaan sisältyy uinti ja kuntosali.","25 € sähköavaimen pantti ei koske kertalippua."],
 },
 {id:"fi-virkistysuimala-virkku",name:"Virkistysuimala Virkku",city:"Kauhajoki",code:"232",lipas:505782,primary:virkku,
  address:"Urheilutie 3, 61800 Kauhajoki",loc:[62.4272038848876,22.1827175187216],
  basins:[["Pääallas",25,"lap"],["Allas 2",8.75],["Allas 3",8.75],["Allas 4",8.75]],
  secondary:[virkkuPool,virkkuTariff,virkkuRules],tariff:virkkuTariff,visitUrl:virkkuPool,
  week:["13:00-20:00","13:00-20:00","07:00-09:00/13:00-20:00","13:00-20:00","07:00-09:00/13:00-18:00","12:00-18:00",null],
  dates:[...closed(d(17),d(18)),...unknown(d(23),d(24),d(25),d(26),d(31),j("01"),j("06"))],
  general:[
    "Lipunmyynti päättyy tuntia, allastilat suljetaan 30 minuuttia ja pesutiloista poistutaan 15 minuuttia ennen hallin sulkemista. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.",
    "Virkkuun on esteetön pääsy. Liikuntarajoitteisille on omat pukeutumis- ja pesutilat. Uimalan lisäksi tiloissa on kuntosali ja kahvio.",
  ],
  physical:[
    "Kaupungin allaskuvaus: 25 m isoallas, viisi fyysistä rataa, syvyys 1,2–3,8 m (27 °C). Terapia-allas: 1,2–1,35 m, henkilönostin; isoon altaaseen on portaita.",
    "Uimalassa on erillinen opetusallas, liukumäellinen kahluuallas, poreallas ja +5 °C kylmäallas. Ison altaan syvässä päässä on ponnahduslauta.",
  ],
  links:[["Virkun uimala, altaat ja esteettömyys",virkkuPool],["Uimalan aukiolo ja ratavaraukset",virkku],["Hinnasto",virkkuTariff],["Uimalan järjestyssäännöt",virkkuRules]],
  amenities:{accessible:virkkuPool,hotTub:virkkuPool,sauna:virkkuRules,cafe:virkku,gym:virkku,classes:virkkuPool},
  prices:["Aikuisten kertakortti 5,00 €","16–17-vuotiaat ja muut hinnaston alennusryhmät 3,00 €","Alle 16-vuotiaat maksutta"],
  terms:[],
 },
];
function compatible(spec,section) {
  return section.pools.length===spec.basins.length&&spec.basins.every(([name,len,kind])=>{
    const found=section.pools.filter(p=>p.name===name);
    return found.length===1&&found[0].length===len&&swimmingLength(found[0])===len&&found[0].kind===kind&&
      (found[0].quantity??1)===1&&!found[0].restricted;
  });
}
function changes(spec,section,{checkedAt}) {
  const fields={},sources={}, previous=section.sources.visit, visit=section.visit??{notes:[],links:[]};
  const amenities={...section.amenities};
  if (compatible(spec,section)) {
    if(!previous||previous.url===spec.visitUrl&&Date.parse(previous.checkedAt)<=Date.parse(checkedAt)){
      fields.visit={...visit,notes:[...new Set([...visit.notes,...spec.general,...spec.physical])],
       links:[...visit.links,...spec.links.filter(([,url])=>!visit.links.some(link=>link.url===url)).map(([title,url])=>({title,url}))]};
      sources.visit={url:spec.visitUrl,checkedAt};
    }
    for(const [key,url] of Object.entries(spec.amenities)){
      const old=amenities[key];
      if(old?.available!=null&&(old.available!==true||old.source?.url!==url||Date.parse(old.source.checkedAt)>Date.parse(checkedAt)))continue;
      amenities[key]={available:true,source:{url,checkedAt}};
    }
    fields.amenities=amenities;
  } else if(previous?.url===spec.visitUrl&&previous.checkedAt===section.sources.hours.checkedAt) {
    const notes=visit.notes.filter(note=>!spec.physical.includes(note));
    if(notes.length!==visit.notes.length){
      fields.visit={...visit,notes};
      if(isDeepStrictEqual(amenities.accessible,{available:true,source:previous})){
        delete amenities.accessible;
        fields.amenities=amenities;
      }
    }
  }
  const offer={url:spec.tariff,checkedAt,title:"Uinnin kertaliput",scope:"Yleisöuinti",prices:spec.prices,terms:spec.terms};
  const current=section.admission??[];
  if(!current.length||current.length===1&&isDeepStrictEqual({...current[0],checkedAt},offer)&&Date.parse(current[0].checkedAt)<=Date.parse(checkedAt)) fields.admission=[offer];
  return {fields,sources};
}
async function approvedImage({url,digest},fetchImpl){
  const reply=await fetchImpl(url,{redirect:"manual",signal:AbortSignal.timeout(10000),headers:{Accept:"image/jpeg"}});
  if(reply.status!==200||reply.redirected||reply.url&&reply.url!==url||!/^image\/jpeg(?:;|$)/iu.test(reply.headers.get("content-type")??"")){
    await reply.body?.cancel();
    fail("price image response");
  }
  // 300–1414px municipal images only. General source budget unchanged.
  if(Number(reply.headers.get("content-length"))>500_000){await reply.body?.cancel();fail("price image size");}
  if(sha(await readSourceResponse(reply,"bytes"))!==digest)fail("price image bytes");
  return digest;
}
export const westernInteriorPools=details.map(spec=>({
  id:spec.id,url:spec.primary,
  matches(f,s){
    const lipas="https://api.lipas.fi/v1/sports-places/"+spec.lipas;
    return f.id===spec.id&&f.name===spec.name&&f.municipality===spec.city&&f.operator===spec.city&&f.municipalityCode===spec.code&&
      !f.upcoming&&f.sections.length===1&&s.id===spec.id&&s.environment==="indoor"&&s.sources.facts?.url===lipas&&
      // Ulvila seed website corrected to the official Kaskelotti page;
      // dual-accept it or matches() silently disables the collector.
      [spec.primary,lipas,...(spec.primary===ulvila?[ulvilaAccess]:[])].includes(s.website)&&
      [spec.primary,lipas].includes(s.sources.hours?.url)&&
      text(s.address??"").toLowerCase()===spec.address.toLowerCase()&&s.location?.length===2&&s.location.every(Number.isFinite)&&
      Math.abs(s.location[0]-spec.loc[0])<=0.00025&&Math.abs(s.location[1]-spec.loc[1])<=0.0005;
  },
  async extra({fetchImpl}){
    const [pages,images]=await Promise.all([
      Promise.all(spec.secondary.map(url=>fetchNordicSource(url,{fetchImpl}))),
      Promise.all((spec.primary===ulvila?tariffImages:[]).map(image=>approvedImage(image,fetchImpl))),
    ]);
    return {pages,images};
  },
  parse(html,source,id,extra){
    const when=new Date(source?.checkedAt??""), checked=Number.isFinite(when.getTime())?clock.format(when):"";
    if(id!==spec.id||source?.url!==spec.primary||checked<edition.from||checked>edition.to)fail("edition");
    authorizeHtml(spec.primary,html);
    if(extra?.pages?.length!==spec.secondary.length||!isDeepStrictEqual(extra.images,(spec.primary===ulvila?tariffImages:[]).map(x=>x.digest)))fail("supplementary proof");
    spec.secondary.forEach((url,i)=>authorizeHtml(url,extra.pages[i]));
    return timetable(spec,source);
  },
  ownsPrevious(s,parsed,now){
    if(!s.hours.length&&!s.exceptions.length&&!s.sources.hours.checkedAt&&!s.sources.hoursSupplement)return true;
    const proofs=[s.sources.hours,s.sources.hoursSupplement,...s.hours.map(h=>h.source)];
    const semantic=hours=>hours.map(h=>({...h,source:{...h.source,checkedAt:""}}));
    return !proofs.some(proof=>Date.parse(proof?.checkedAt)>now.getTime())&&s.sources.hours.url===spec.primary&&
      s.sources.hoursSupplement?.url===parsed.hoursSupplement.url&&isDeepStrictEqual(semantic(s.hours),semantic(parsed.hours))&&
      isDeepStrictEqual(s.exceptions,parsed.exceptions);
  },
  visitor(s,source){return changes(spec,s,source);},
}));
