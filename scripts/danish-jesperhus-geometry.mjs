import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";

// The installer's public Further references list (reachable from the
// Swimming Facilities page) identifies two existing pools, including 25 m.
// The operator independently identifies its swimming and children's pools.
// Do not use the former competition registry: its data terms limit reuse.
// Physical lane count is not independently verified by a current primary source.
export const jesperhusGeometryUrl="https://www.aqua-teknik.dk/en-uk/markets/swimming-facilities/";
const retiredUrl="https://xn--svmmetider-1cb.dk/facilitet/?id=176",retiredAt="2027-01-01T06:57:20.770Z";
const id="dk-jesperhus",website="https://www.jesperhus.dk/priser/entrepriser/",address="Legindvej 30, 7900 Nykøbing Mors";
const name="Jesperhus Feriepark",title="Swimming Facilities | AQUA-TEKNIK A/S";
const project="Projektering, levering og installation af komplette vandbehandlingsanlæg for 2 eksisterende bassiner i forbindelse med energioptimering.";
const proof="Bassin 1 25 m Bassin",child="Bassin 2 Børnebassin";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=e=>e.is("[hidden],[inert],[aria-hidden=true i],s,del,strike,template")||
 /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(e.attr("style")??"");
export function jesperhusGeometryFingerprint(html,url){
 if(url!==jesperhusGeometryUrl||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Jesperhus contractor source");
 const $=load(html),titles=$("head > title");
 const visible=n=>n.length===1&&!hidden(n)&&!n.parents().toArray().some(e=>hidden($(e)))&&
   !n.find("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
   !n.find("[style]").toArray().some(e=>hidden($(e)));
 const trigger=$(".backRef"),heading=$(".refPop > .refPopWrap > h3").filter((_,e)=>norm($(e).text())===name);
 const description=heading.next(),list=description.next(),rows=list.children("li").toArray().map(e=>norm($(e).text()));
 if(titles.length!==1||norm(titles.text())!==title||$("base,meta[http-equiv=refresh i]").length||
   $("h1").length!==1||norm($("h1").text())!=="Swimming Facilities"||
   !visible(trigger)||norm(trigger.text())!=="Further references"||
   !visible(heading)||!visible(description)||!description.is("p")||!norm(description.text()).startsWith(project)||
   !visible(list)||!list.is("ul")||!same(rows,[proof,child]))throw Error("Changed Jesperhus contractor project or physical basin record");
 const text=[name,project,proof,child].join(" ");
 return {text,title,headings:[name],canonical:"",digest:createHash("sha256").update(JSON.stringify([url,title,text])).digest("hex")};
}
const checkedAt="2027-01-01T08:07:59.676Z";
const operator="https://www.jesperhus.dk/aktiviteter/feriecenter/badeland/";
const operatorSource={url:operator,checkedAt:"2026-12-30T06:03:49.266Z"};
const prior=[
 {name:"Børnebassin",kind:"leisure",temperature:[28,28],temperatureSource:operatorSource},
 {name:"Soppebassin",kind:"leisure",temperature:[32,32],temperatureSource:operatorSource},
 {name:"Spabad",kind:"leisure",temperatureApproximate:37,temperatureSource:operatorSource},
];
const digest=createHash("sha256").update(JSON.stringify([jesperhusGeometryUrl,title,[name,project,proof,child].join(" ")])).digest("hex");
export const jesperhusGeometryReview={
 sectionId:id,website,destination:["Hugos Badeland i Jesperhus","Jesperhus","773","Hugos Badeland i Jesperhus",address,"mixed",false],
 url:jesperhusGeometryUrl,checkedAt,digest,jesperhusGeometry:true,
 pools:[{name:"Svømmebassin",kind:"lap",add:true,measuredLength:25,proof}],
};
const verifiedBasin={name:"Svømmebassin",kind:"lap",length:25};
function dateWithin(value,from,until) {const t=Date.parse(value);return t>=Date.parse(from)&&t<=Date.parse(until);}
export function recordJesperhusGeometry(section,review,source,rechecked=false){
 if(section.id!==id||section.name!=="Hugos Badeland i Jesperhus"||section.website!==website||section.address!==address||
  section.environment!=="mixed"||section.reservationOnly||section.poolCount!==undefined||!same(review,jesperhusGeometryReview)||
  source.url!==jesperhusGeometryUrl||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))return false;
 const current=section.sources?.poolMeasurements;
 const preservedTemps=reviewedTemperatures(section.pools.slice(0,3),source.checkedAt);
 const original=section.pools.length===3&&preservedTemps&&current?.url===operator&&
   dateWithin(current.checkedAt,operatorSource.checkedAt,source.checkedAt)&&section.pools.every(p=>same(p.temperatureSource,current));
 // Correct only the exact old provenance and layout, never any separately
 // verified lane count. No network request is made to the retired source.
 const retired=current?.url===retiredUrl&&dateWithin(current.checkedAt,retiredAt,source.checkedAt)&&
   section.pools.length===4&&preservedTemps&&same(section.pools[3],{...verifiedBasin,lanes:6,lanesSource:current});
 const own=rechecked&&current?.url===source.url&&dateWithin(current.checkedAt,checkedAt,source.checkedAt)&&
   section.pools.length===4&&preservedTemps&&same(section.pools[3],verifiedBasin);
 if(!original&&!retired&&!own)return false;
 if(original)section.pools.push(structuredClone(verifiedBasin));
 else if(retired)section.pools[3]=structuredClone(verifiedBasin);
 section.sources.poolMeasurements=structuredClone(source);
 return true;
}

// The operator's independent temperature evidence remains refreshable
// after importing contractor geometry, without overwriting its provenance.
function reviewedTemperatures(pools,at) {
 return pools.length===3&&pools.every((pool,i)=>{
   const evidence=pool.temperatureSource,t=Date.parse(evidence?.checkedAt);
   return evidence?.url===operator&&t>=Date.parse(operatorSource.checkedAt)&&t<=Date.parse(at)&&
      same(pool,{...prior[i],temperatureSource:evidence});
 });
}
export function recordJesperhusTemperatureReview(section,review,source,rechecked) {
 if(section.id!==id||review.sectionId!==id||review.url!==operator||
    review.digest!=="a5b6a350e03fbbc5be372278f21e44d63e61475ed432dc4f8c60cfa81c4b3f0d"||
    section.sources?.poolMeasurements?.url!==jesperhusGeometryUrl)return undefined;
 if(!rechecked||source.url!==operator||section.poolCount!==undefined||section.pools?.length!==4||
    section.name!=="Hugos Badeland i Jesperhus"||section.website!==website||section.address!==address||
    section.environment!=="mixed"||section.reservationOnly||!reviewedTemperatures(section.pools.slice(0,3),source.checkedAt)||
    !same(section.pools[3],verifiedBasin)||
    !same(review.pools.map(r=>({name:r.name,kind:r.kind,...(r.temperature?{temperature:r.temperature}:{}),
      ...(r.temperatureApproximate!==undefined?{temperatureApproximate:r.temperatureApproximate}:{}),temperatureSource:operatorSource})),prior))
    return false;
 for(const pool of section.pools.slice(0,3))pool.temperatureSource=structuredClone(source);
 return true;
}
