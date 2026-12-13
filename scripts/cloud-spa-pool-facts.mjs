import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { hotelSpaBrowserSource } from "./hotel-spa-browser-source.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";

const cloudUrl = "https://www.hotellostersund.se/spa";
const names = ["Uppvärmd takpool","Varmkälla utomhus"];

export function cloudSpaSourceReader(fetchOfficial, render = hotelSpaBrowserSource) {
  let document;
  return (url,format,...args) => {
    if (url !== cloudUrl || format && format !== "text" || args.length) return fetchOfficial(url,format,...args);
    document ??= (async()=>{
      const html=await fetchOfficial(url);
      return await (render(url,html) ?? html);
    })();
    return document;
  };
}

export function parseCloudPoolFacts(html) {
  const $ = load(html);
  const canonical=$('link[rel="canonical"]'), heading=$("h1");
  if(canonical.length!==1||canonical.attr("href")!==cloudUrl||
      heading.length!==1||normal(heading.text())!=="Cloud Spa") throw Error("Unrecognized Cloud Spa venue");
  const rows=$("p").filter((_, x)=>!$(x).closest(bookingHidden).length).map((_, x)=>normal($(x).text())).get();
  const read=(prefix)=>{
    const matches=rows.filter(x=>x.startsWith(prefix));
    const raw=matches.length===1 && matches[0].slice(prefix.length).match(/^\s*(\d{2})\s*°C$/u)?.[1];
    if(!raw||Number(raw)<15||Number(raw)>42) throw Error("Missing exact named Cloud Spa pool temperature");
    return Number(raw);
  };
  return [read("14 m utomhuspool ·"),read("Varmkälla utomhus ·")];
}

export async function collectCloudPoolFacts(section,previous,fetchOfficial,trySource,checkedAt) {
  if(section.id!=="hotell-ostersund-cloud-spa")return;
  const readings=await trySource(cloudUrl,async()=>parseCloudPoolFacts(await fetchOfficial(cloudUrl)));
  if(readings){
    const pools=section.pools.filter(p=>p.name!==names[1]).map(p=>p.name===names[0]
      ? {...p,temperature:[readings[0],readings[0]],temperatureSource:{url:cloudUrl,checkedAt}}:p);
    if(!pools.some(p=>p.name===names[0]&&p.length===14)) return;
    section.pools=[...pools,{name:names[1],kind:"leisure",temperature:[readings[1],readings[1]],temperatureSource:{url:cloudUrl,checkedAt}}];
  } else {
    const old=previous?.pools.filter(p=>names.includes(p.name)&&p.temperatureSource?.url===cloudUrl)??[];
    for (const prior of old) if(!section.pools.some(p=>p.name===prior.name)) section.pools=[...section.pools,prior];
    section.pools=section.pools.map(p=>{
      const good=old.find(prior=>prior.name===p.name);
      return good?{...p,temperature:good.temperature,temperatureSource:good.temperatureSource}:p;
    });
  }
}
