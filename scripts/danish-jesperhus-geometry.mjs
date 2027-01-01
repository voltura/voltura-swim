import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";

// SvømDanmark's public facility registry currently identifies Jesperhus's
// 25 m six-lane basin. The installation contractor separately identifies
// this as "Bassin 1 25 m Bassin" at Jesperhus Feriepark. The operator's
// current badeland page distinguishes the swimming basin and children's
// pool. The IDAN 2022 survey classified the resort's baths as warm pools;
// this is physical geometry, not a competition approval or opening promise.
export const jesperhusGeometryUrl="https://xn--svmmetider-1cb.dk/facilitet/?id=176";
const id="dk-jesperhus",website="https://www.jesperhus.dk/priser/entrepriser/",address="Legindvej 30, 7900 Nykøbing Mors";
const name="Jesperhus Blomsterpark, svømmehal",title="Svømmetider | "+name;
const identity=name+" Legindvej 30 7900 Nykøbing Mors Danmark Website: http://www.jesperhus.dk/";
const headers=["Bassintype","Indendørs","Baner","Max personer","Temperatur","Vanddybde","Skamler"];
const row=["25m Kortbane","Indendørs","6 baner","-","-","-","-"];
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=e=>e.is("[hidden],[inert],[aria-hidden=true i],s,del,strike,template")||
 /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(e.attr("style")??"");
export function jesperhusGeometryFingerprint(html,url){
 if(url!==jesperhusGeometryUrl||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Jesperhus registry source");
 const $=load(html),titles=$("head > title");
 const visible=n=>n.length===1&&!hidden(n)&&!n.parents().toArray().some(e=>hidden($(e)))&&
   !n.find("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
   !n.find("[style]").toArray().some(e=>hidden($(e)));
 const heading=$("h3.k-content__head-title");
 const find=label=>$("h3.k-portlet__head-title").filter((_,e)=>norm($(e).text())===label+" "+name).closest(".k-portlet");
 const info=find("Information om").find(".k-portlet__body");
 const basin=find("Bassiner tilknyttet").find(".k-portlet__body");
 const table=basin.find("table"),tr=table.find("tr");
 const cells=n=>n.find("th,td").toArray().map(e=>norm($(e).text()));
 if(titles.length!==1||norm(titles.text())!==title||$("base,meta[http-equiv=refresh i]").length||
   !visible(heading)||norm(heading.text())!==name||!visible(info)||!norm(info.text()).startsWith(identity+" ")||
   info.find('a[href="http://www.jesperhus.dk/"]').length!==1||!visible(basin)||!visible(table)||tr.length!==2||
   !same(cells(tr.eq(0)),headers)||!same(cells(tr.eq(1)),row))throw Error("Changed Jesperhus identity or physical basin record");
 // Ignore only surrounding navigation and changing request-generation time.
 const text=identity+" "+headers.join(" ")+" "+row.join(" ");
 return {text,title,headings:[name],canonical:"",digest:createHash("sha256").update(JSON.stringify([url,title,text])).digest("hex")};
}
const checkedAt="2027-01-01T06:57:20.770Z";
const operator="https://www.jesperhus.dk/aktiviteter/feriecenter/badeland/";
const operatorSource={url:operator,checkedAt:"2026-12-30T06:03:49.266Z"};
const prior=[
 {name:"Børnebassin",kind:"leisure",temperature:[28,28],temperatureSource:operatorSource},
 {name:"Soppebassin",kind:"leisure",temperature:[32,32],temperatureSource:operatorSource},
 {name:"Spabad",kind:"leisure",temperatureApproximate:37,temperatureSource:operatorSource},
];
const digest=createHash("sha256").update(JSON.stringify([jesperhusGeometryUrl,title,identity+" "+headers.join(" ")+" "+row.join(" ")])).digest("hex");
export const jesperhusGeometryReview={
 sectionId:id,website,destination:["Hugos Badeland i Jesperhus","Jesperhus","773","Hugos Badeland i Jesperhus",address,"mixed",false],
 url:jesperhusGeometryUrl,checkedAt,digest,jesperhusGeometry:true,
 pools:[{name:"Svømmebassin",kind:"lap",add:true,measuredLength:25,lanes:6,proof:"25m Kortbane Indendørs 6 baner - - - -"}],
};
export function recordJesperhusGeometry(section,review,source,rechecked=false){
 if(section.id!==id||section.name!=="Hugos Badeland i Jesperhus"||section.website!==website||section.address!==address||
  section.environment!=="mixed"||section.reservationOnly||section.poolCount!==undefined||!same(review,jesperhusGeometryReview)||
  source.url!==jesperhusGeometryUrl||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))return false;
 const current=section.sources?.poolMeasurements;
 const original=same(current,operatorSource)&&same(section.pools,prior);
 const preservedTemps=reviewedTemperatures(section.pools.slice(0,3),source.checkedAt);
 const oldTime=Date.parse(current?.checkedAt);
 const own=rechecked&&current?.url===source.url&&oldTime>=Date.parse(checkedAt)&&oldTime<=Date.parse(source.checkedAt)&&
  section.pools.length===4&&preservedTemps&&
  same(section.pools[3],{name:"Svømmebassin",kind:"lap",length:25,lanes:6,lanesSource:current});
 if(!original&&!own)return false;
 if(original)section.pools.push({name:"Svømmebassin",kind:"lap",length:25,lanes:6,lanesSource:structuredClone(source)});
 else section.pools.at(-1).lanesSource=structuredClone(source);
 section.sources.poolMeasurements=structuredClone(source);
 return true;
}

// The operator's independent temperature evidence must remain refreshable
// after importing the separate federation geometry. Never let a temperature
// refresh overwrite the federation's measured length or lane provenance.
function reviewedTemperatures(pools,at) {
 return pools.length===3&&pools.every((pool,i)=>{
   const evidence=pool.temperatureSource,t=Date.parse(evidence?.checkedAt);
   return evidence?.url===operator&&t>=Date.parse(operatorSource.checkedAt)&&t<=Date.parse(at)&&
      same(pool,{...prior[i],temperatureSource:evidence});
 });
}
export function recordJesperhusTemperatureReview(section,review,source,rechecked) {
 // undefined means this is not the exact combined layout; use the existing
 // ordinary first-layout recorder (which will reject independent changes).
 if(section.id!==id||review.sectionId!==id||review.url!==operator||
    review.digest!=="a5b6a350e03fbbc5be372278f21e44d63e61475ed432dc4f8c60cfa81c4b3f0d"||
    section.sources?.poolMeasurements?.url!==jesperhusGeometryUrl)return undefined;
 const current=section.sources.poolMeasurements;
 if(!rechecked||source.url!==operator||section.poolCount!==undefined||section.pools?.length!==4||
    section.name!=="Hugos Badeland i Jesperhus"||section.website!==website||section.address!==address||
    section.environment!=="mixed"||section.reservationOnly||!reviewedTemperatures(section.pools.slice(0,3),source.checkedAt)||
    !same(section.pools[3],{name:"Svømmebassin",kind:"lap",length:25,lanes:6,lanesSource:current})||
    !same(review.pools.map(r=>({name:r.name,kind:r.kind,...(r.temperature?{temperature:r.temperature}:{}),
      ...(r.temperatureApproximate!==undefined?{temperatureApproximate:r.temperatureApproximate}:{}),temperatureSource:operatorSource})),prior))
    return false;
 for(const pool of section.pools.slice(0,3))pool.temperatureSource=structuredClone(source);
 return true;
}
