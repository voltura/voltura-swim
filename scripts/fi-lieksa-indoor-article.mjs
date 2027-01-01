import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const lieksaIndoorUrl = "https://www.lieksa.fi/vapaa-aika-kulttuuri-ja-matkailu/liikunta-ja-vapaa-aika/liikuntapaikat/sisaliikunta/";
const title = "Sisäliikunta | Liikuntapaikat | Lieksa";

// The reviewed municipal template emits two identical titles. Accept only
// the exact known article identity, and retain the standard hidden-content,
// canonical and meta-refresh checks. A different or additional title fails.
export function lieksaIndoorFingerprint(html, url) {
  if (url !== lieksaIndoorUrl || typeof html !== "string") throw Error("Wrong Lieksa indoor article");
  const $ = load(html);
  const titles = $("head > title");
  if (titles.length < 1 || titles.length > 2 || titles.toArray().some(node => $(node).text() !== title) ||
      $('head link[rel~="canonical" i]').length !== 1 ||
      $('head link[rel~="canonical" i]').attr("href") !== lieksaIndoorUrl) {
    throw Error("Lieksa indoor article identity changed");
  }
  if (titles.length === 2) titles.last().remove();
  return nordicPageFingerprint($.html(), url);
}

// October 2026 reopening and the city's 19 October PTV edition confirm the
// new temperatures. The legacy LIPAS readings conflict with those current
// city statements and match the earlier published basin inventory.
// This is a correction, not a new temperature-coverage count. Keep the
// independent lane and geometry proof intact; never touch a newer reading.
const oldSource={url:"https://api.lipas.fi/v1/sports-places/505890",checkedAt:"2026-12-07T17:43:22.149Z"};
const reviewedAt="2027-01-01T05:49:24.049Z";
const expectedDigest="4dd2d02f2b7c6255c8dabd7d89c98bcadfe1c449997eae2d94f00e94d1f8b7a1";
const readings=[
  {name:"Pääallas",kind:"lap",length:25,old:28,approx:26.5},
  {name:"Allas 2",length:10,old:28,approx:30},
  {name:"Allas 3",length:6.1,old:32,approx:30},
];
export function recordLieksaPoolTemperatures(section,entry,source,rechecked=false) {
  if(section.id!=="fi-lieksan-uimahalli"||section.website!==oldSource.url||section.address!=="Kainuuntie 7, 81700 Lieksa"||
    section.environment!=="indoor"||section.reservationOnly||entry.url!==lieksaIndoorUrl||entry.digest!==expectedDigest||
    entry.checkedAt!==reviewedAt||source.url!==entry.url||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt))||
    !Array.isArray(section.pools)||section.pools.length!==4) return false;
  // The published legacy inventory identifies the 10m teaching and 6.1m
  // therapy pools; the current city entry gives both approximately 30°C.
  const cold=section.pools.find(p=>p.name==="Kylmävesiallas");
  if(!cold||!same(cold.temperature,[4,4]))return false;
  const target=readings.map(rule=>section.pools.filter(p=>p.name===rule.name&&p.kind===rule.kind&&p.length===rule.length));
  if(target.some(p=>p.length!==1))return false;
  let changed=false;
  for(let i=0;i<readings.length;i++){
    const p=target[i][0],r=readings[i],prior=p.temperatureSource;
    if(p.temperatureMinimum!==undefined||p.temperatureRangeApproximate!==undefined||p.temperatureMinimumSource!==undefined)continue;
    const exactOld=p.temperature===r.old&&p.temperatureApproximate===undefined&&same(prior,oldSource);
    const exactNew=rechecked&&p.temperature===undefined&&p.temperatureApproximate===r.approx&&prior?.url===source.url&&
      Date.parse(prior.checkedAt)>=Date.parse(reviewedAt)&&Date.parse(prior.checkedAt)<Date.parse(source.checkedAt);
    if(!exactOld&&!exactNew)continue;
    delete p.temperature;
    p.temperatureApproximate=r.approx;
    p.temperatureSource={...source};
    changed=true;
  }
  return changed;
}
