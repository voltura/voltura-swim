import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const rules=new Map([
  ["aquasund-malmo",{
    website:"https://aquasund.se/malmo/",url:"https://aquasund.se/malmo/",
    title:"Malmö - Aquasund",heading:"Babysim & Simskola i centrala Malmö",
    address:"Hantverkaregatan 5",name:"Varmvattenbassäng",kind:"teaching",
    proof:[
      "I vår mysiga varmvattenbassäng på Hantverkaregatan 5 får barnen en trygg start i vattnet.",
      "Hur djup är bassängen? Hela bassängen är 1,25 m djup.",
      "Men vi har inte så många barn som börjar över 9 år, då vi är begränsade till en 10 meters bassäng.",
    ],
    length:10,depth:[1.25,1.25],
    // The location-specific operator page includes the course FAQ, with a
    // separate venue-specific depth answer. A Malmö local activity guide also
    // explicitly corroborates the 10-metre pool. Do not use shared FAQ to
    // infer the dimensions of Aquasund's other venue.

  }],
  ["billesholms-simhall",{
    website:"https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/simhallen-i-billesholm.html",
    url:"https://www.hd.se/bjuv/simhallen-i-bjuv-oppen-for-lovbadare-skolornas-simlektioner-drabbas/",
    title:"Simhallen i Bjuv öppen för lovbadare – men skolornas simlektioner drabbas – HD",
    heading:"Simhallen i Bjuv öppen för lovbadare – men skolornas simlektioner drabbas",
    address:"Västervångsvägen 1",name:"Simbassäng",kind:"lap",
    // The 18 February 2026 report is a dated firsthand on-location visit,
    // not a copied directory. The local aquatics club's four technique
    // groups use separate lanes; the municipality confirms the exact hall
    // is in operation. Do not add unobserved width or depth.
    proof:[
      "Tisdagen på sportlovet är det lugnt i simhallen, som ligger i anslutning till Jens Bille-skolan i Billesholm.",
      "Några pensionärer simmar idogt fram och tillbaka i 25-metersbassängen med fyra banor.",
    ],
    publication:"2026-02-18T15:30:00.000Z",length:25,lanes:4,corroboration:"https://www.spiggarna.se/start/?ID=349622",
  }],
]);
export function reviewedVenueGeometry(html,id) {
  const r=rules.get(id);
  if(!r)throw new Error("Unreviewed Swedish geometry");
  const a=nordicPageFingerprint(html,r.url);
  if(r.publication){const $=load(html);if($("time[datetime]").length!==1||$("time[datetime]").attr("datetime")!==r.publication)throw new Error("Unrecognized dated observation");}
  if(a.canonical!==r.url||a.title!==r.title||a.headings.filter(x=>x===r.heading).length!==1||
    !r.proof.every(x=>a.text.split(x).length===2))throw new Error("Missing unique exact venue geometry proof");
  return {length:r.length,...(r.depth&&{depth:r.depth}),...(r.lanes&&{lanes:r.lanes})};
}
export async function collectReviewedVenueGeometry(facility,previous,stamp,fetchOfficial,trySource){
  const r=rules.get(facility.id);
  if(!r||facility.sections.length!==1)return facility;
  const s=facility.sections[0];
  if(s.id!==facility.id||s.website!==r.website||s.address!==r.address||s.pools?.length!==1)return facility;
  const match=p=>p?.name===r.name&&(p.kind===r.kind||facility.id==="billesholms-simhall"&&p.kind===undefined)&&(p.quantity??1)===1;
  const pool=s.pools[0];
  if(!match(pool))return facility;
  const current=s.sources?.poolMeasurements;
  const oldSource=previous?.id===s.id&&previous.website===s.website&&previous.address===s.address?previous.sources?.poolMeasurements:undefined;
  if(current&&(current.url!==r.url||Date.parse(current.checkedAt)>Date.parse(stamp))||!current&&oldSource&&oldSource.url!==r.url||
    !current&&(pool.length||pool.swimLength||pool.width))return facility;
  const last=[s,previous].find(v=>v?.id===s.id&&v.website===s.website&&v.address===s.address&&
    v.sources?.poolMeasurements?.url===r.url&&Number.isFinite(Date.parse(v.sources.poolMeasurements.checkedAt))&&
    Date.parse(v.sources.poolMeasurements.checkedAt)<=Date.parse(stamp)&&match(v.pools?.[0])&&v.pools[0].length===r.length);
  const candidate=last&&Date.parse(stamp)-Date.parse(last.sources.poolMeasurements.checkedAt)<7*86400000?undefined:
    await trySource(r.url,async()=>reviewedVenueGeometry(await fetchOfficial(r.url),facility.id));
  const source=candidate?{url:r.url,checkedAt:stamp}:last?.sources.poolMeasurements;
  if(!source)return facility;
  const measured={...pool,length:r.length,kind:r.kind};
  if(r.depth&&!pool.depth)measured.depth=r.depth;
  if(r.lanes&&!pool.lanes&&!pool.lanesSource){measured.lanes=r.lanes;measured.lanesSource=source;}
  const visit=s.visit??{notes:[],links:[]},links=[...visit.links];
  for(const l of [{title:"Bassängmått – verifierad uppgift",url:r.url},...(r.corroboration?[{title:"Kompletterande information om anläggningen",url:r.corroboration}]:[])])
    if(!links.some(x=>x.url===l.url))links.push(l);
  return {...facility,sections:[{...s,pools:[measured],sources:{...s.sources,poolMeasurements:source},visit:{...visit,links}}]};
}
