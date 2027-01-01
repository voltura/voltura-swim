import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const entries=[
  ["stora-bla-tanumstrand",{
    website:"https://tanumstrand.se/storabla/",
    url:"https://www.mynewsdesk.com/no/tanumstrand/pressreleases/traening-och-halloween-med-nassim-al-fakir-1627476",
    title:"Träning och halloween med Nassim Al Fakir | TanumStrand",
    heading:"Träning och halloween med Nassim Al Fakir",
    address:"TanumStrand hotellet",name:"Familjebassäng med vattenrutschkana",kind:"leisure",
    multiSection:true, facilityName:"Stora Blå",operator:"TanumStrand SPA & Resort",municipalityCode:"1435",
    // Operator-authored announcement of the completed family-pool
    // renovation specifies the pool and slides independently. The spa
    // trade association repeats the indoor measurement in its named
    // contemporary member listing, and the operator identifies the
    // same unique indoor pool today. Never treat slide length as proof.
    proof:["Det nyrenoverade familjebadet ”Stora Blå” med 25-metersbassäng, rutschkanor och bubbelpool väntar på alla badsugna."],
    publication:"2016-10-31 07:03:00",length:25,
    confirmations:[
      {url:"https://svenskaspahotell.se/barnvanligt-pa-spa/",
       title:"Barnvänligt på Spa - Svenska Spahotell",heading:"Barnvänligt på Spa",
       proof:["Här finns en inomhusbassäng Stora Blå, 25 meter med rutschbana, perfekt för ett lyckat familjebad."]},
      {url:"https://tanumstrand.se/storabla/",
       title:"TanumStrand SPA & Resort - Stora Blå - för hela familjen",heading:"Familjebadet Stora Blå",
       proof:["Stora Blå är vårt familjebad med en inomhus simbassäng som är byggd i lutande plan, 25 meter rutschbana, bubbelpool och en grund del för de minsta."]},
    ],
  }],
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
  ["mala-simhall",{
    website:"https://www.mala.se/kultur-och-fritid/friluftsliv-idrott-och-motion/simhall/",
    url:"https://www.svt.se/nyheter/lokalt/vasterbotten/fram-med-dynamiten-och-riv-bygg-nytt",
    title:"”Fram med dynamiten och bygg nytt” | SVT Nyheter",
    heading:"”Fram med dynamiten och bygg nytt”",address:"Storgatan 13",name:"Simbassäng",kind:"lap",
    // Local public-service reporter's on-site interview with the bath's
    // own manager, then its municipal property manager confirms the
    // same original basin remained fit for renovation (not replacement).
    // The current municipal operator confirms the completed reopening.
    proof:[
      "spenderat nästan hela sitt liv på Malå simhall.",
      "den en gång stolta 16-meters bassängen steg för steg har vittrat sönder.",
    ],
    publicationMeta:"2015-03-17T06:00:00+01:00",length:16,
    confirmations:[
      {
        url:"https://www.svt.se/nyheter/lokalt/vasterbotten/vandningen-mala-simhall-ska-oppna-igen--le6cpc",
        title:"Vändningen: Malå simhall ska öppna igen | SVT Nyheter",
        heading:"Vändningen: Malå simhall ska öppna igen",
        publicationMeta:"2023-12-07T05:30:06+01:00",
        proof:[
          "I sex år har simhallen i Malå varit tömd och utdömd.",
          "Bassängen är tät, reningsutrustningen fick godkänt på besiktningen och några avloppsrör är bytta nere i källaren.",
          "Initialt behöver vi byta några kakelplattor, men det är inga större åtgärder",
        ],
      },
      {
        url:"https://www.mala.se/kultur-och-fritid/friluftsliv-idrott-och-motion/simhall/",
        title:"Simhall | Malå Kommun",heading:"Simhall",
        proof:["Malås simhall har renoverats och nyöppnades 2025."],
      },
    ],
  }],
];
const rules=new Map(entries);
if(rules.size!==entries.length)throw new Error("Duplicate reviewed Swedish geometry target");
function validateArticle(html,r){
  const a=nordicPageFingerprint(html,r.url);
  if(r.publication||r.publicationMeta){
    const $=load(html);
    if(r.publication&&($("time[datetime]").length!==1||$("time[datetime]").attr("datetime")!==r.publication))throw new Error("Unrecognized dated observation");
    if(r.publicationMeta&&($("meta[property='article:published_time']").length!==1||$("meta[property='article:published_time']").attr("content")!==r.publicationMeta))throw new Error("Unrecognized dated article");
  }
  if(a.canonical!==r.url||a.title!==r.title||a.headings.filter(x=>x===r.heading).length!==1||
    !r.proof.every(x=>a.text.split(x).length===2))throw new Error("Missing unique exact venue geometry proof");
}
export function reviewedVenueGeometry(html,id) {
  const r=rules.get(id);
  if(!r)throw new Error("Unreviewed Swedish geometry");
  validateArticle(html,r);
  return {length:r.length,...(r.depth&&{depth:r.depth}),...(r.lanes&&{lanes:r.lanes})};
}
export function tanumstrandGeometryRoute(f,s){
  const r=rules.get("stora-bla-tanumstrand");
  return f.id==="stora-bla-tanumstrand"&&f.name===r.facilityName&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&
    s.id===f.id&&s.website===r.website&&s.address===r.address&&s.environment==="indoor"&&s.pools?.length===1&&
    s.pools[0].name===r.name&&s.pools[0].kind===r.kind&&(s.pools[0].quantity??1)===1?r.url:undefined;
}
// The municipality's completed 2018 inauguration describes four physical
// pools, not one 50 m pool or three separate pools. Its current venue page
// still specifies the beach-entry family bath. The total contractor also
// documents these exact dimensions independently.
const kantarell = {
  url:"https://www.mynewsdesk.com/se/kristianstads_kommun/pressreleases/kantarellbadet-nyinvigs-6-juni-2512819",
  title:"Kantarellbadet nyinvigs 6 juni | Kristianstads kommun",heading:"Kantarellbadet nyinvigs 6 juni",
  publication:"2018-05-21 13:00:00",
  proof:[
    "Friluftsbadet Kantarellbadet har byggts om och öppnar för säsongen med festlig invigning den 6 juni!",
    "Åtta 25-meters motions-/tävlingsbanor med 1,1–1,8 meters vattendjup",
    "En undervisningsbassäng, som mäter 12,5 x 8 meter med 0,8–1,1 meters vattendjup.",
    "En familjebassäng som mäter 12x17 meter och sluttar hela bassänglängden till 1,1 meters djup.",
    "En mindre barnbassäng, som blir en plask- och lekyta på 3x6 meter, med 0,3 meters vattendjup.",
    "bassängen startar i marknivå och sluttar sedan ner",
  ],
  current:{
    url:"https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html",
    title:"Kantarellbadet | Kristianstads kommun",heading:"Kantarellbadet",
    proof:["Barnbassängen på Kantarellbadet i Åhus","familjebad med sluttande botten"],
  },
  contractor:"https://entreprenad.malmsten.com/sv/referenser",
};
const kantarellPools = [
  {name:"25-metersbassäng",kind:"lap",length:25,depth:[1.1,1.8]},
  {name:"Undervisningsbassäng",kind:"teaching",length:12.5,width:8,depth:[0.8,1.1]},
  {name:"Barnbassäng",kind:"leisure",length:6,width:3,depth:[0.3,0.3]},
  {name:"Familjebassäng",kind:"leisure",length:17,width:12,depth:[0,1.1]},
];
export function kantarellGeometryRoute(f,s){
  if(f.id!=="kantarellbadet"||f.name!=="Kantarellbadet"||f.operator!=="Kristianstads kommun"||f.municipalityCode!=="1290"||
    f.sections.length!==1||s.id!==f.id||s.name!==f.name||s.address!=="Badvägen 9"||s.environment!=="outdoor"||
    s.website!==kantarell.current.url||![3,4].includes(s.pools?.length))return;
  const expected=kantarellPools.slice(0,s.pools.length);
  if(expected.every(p=>s.pools.filter(q=>q.name===p.name&&q.kind===p.kind&&(q.quantity??1)===1).length===1))return kantarell.url;
}
function exactKantarellPools(section) {
  return section?.pools?.length===4&&kantarellPools.every(p=>section.pools.some(q=>q.name===p.name&&q.kind===p.kind&&
    q.length===p.length&&q.width===p.width&&JSON.stringify(q.depth)===JSON.stringify(p.depth)));
}
async function collectKantarellGeometry(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(!kantarellGeometryRoute(f,s))return f;
  const source=s.sources?.poolMeasurements;
  const priorSource=previous?.id===s.id&&previous.website===s.website&&previous.address===s.address
    ? previous.sources?.poolMeasurements:undefined;
  if([source,priorSource].some(item=>item&&
    (item.url!==kantarell.url||Date.parse(item.checkedAt)>Date.parse(stamp))))return f;
  for(const old of s.pools){
    const p=kantarellPools.find(x=>x.name===old.name);
    if(["length","width","depth"].some(key=>old[key]!==undefined&&p[key]!==undefined&&
      JSON.stringify(old[key])!==JSON.stringify(p[key])))return f;
  }
  const last=[s,previous].find(x=>x?.id===s.id&&x.website===s.website&&x.address===s.address&&exactKantarellPools(x)&&
    x.sources?.poolMeasurements?.url===kantarell.url&&Number.isFinite(Date.parse(x.sources.poolMeasurements.checkedAt))&&
    Date.parse(x.sources.poolMeasurements.checkedAt)<=Date.parse(stamp));
  const recent=last&&Date.parse(stamp)-Date.parse(last.sources.poolMeasurements.checkedAt)<7*86400000;
  // A completed successful contradictory page is not a transport failure.
  // Only failed transport can preserve already verified measurements.
  const read=recent?undefined:await trySource(kantarell.url,async()=>{
    const archived=await fetchOfficial(kantarell.url);
    const current=await fetchOfficial(kantarell.current.url);
    const matchesProof=(html,r)=>{
      const a=nordicPageFingerprint(html,r.url);
      if(a.canonical!==r.url||a.title!==r.title||a.headings.filter(h=>h===r.heading).length!==1)
        return false;
      if(r.publication){
        const $=load(html);
        if($("time[datetime]").length!==1||$("time[datetime]").attr("datetime")!==r.publication)return false;
      }
      return r.proof.every(x=>a.text.split(x).length===2);
    };
    return matchesProof(archived,kantarell)&&matchesProof(current,kantarell.current)
      ? {confirmed:true}:{changed:true};
  });
  if(read?.changed)return f;
  const evidence=read?.confirmed?{url:kantarell.url,checkedAt:stamp}:last?.sources.poolMeasurements;
  if(!evidence)return f;
  const pools=kantarellPools.map(p=>{
    const existing=s.pools.find(x=>x.name===p.name);
    return {...existing,...p};
  });
  const visit=s.visit??{notes:[],links:[]},links=[...visit.links];
  for(const link of [
    {title:"Kommunens bassängmått efter renoveringen",url:kantarell.url},
    {title:"Entreprenörens dokumenterade bassängrenovering",url:kantarell.contractor},
  ])if(!links.some(x=>x.url===link.url))links.push(link);
  return {...f,sections:[{...s,pools,visit:{...visit,links},sources:{...s.sources,poolMeasurements:evidence}}]};
}
export async function collectReviewedVenueGeometry(facility,previous,stamp,fetchOfficial,trySource){
  if(facility.id==="kantarellbadet")return collectKantarellGeometry(facility,previous,stamp,fetchOfficial,trySource);
  const r=rules.get(facility.id);
  if(!r||!r.multiSection&&facility.sections.length!==1)return facility;
  if(r.multiSection&&(facility.name!==r.facilityName||facility.operator!==r.operator||facility.municipalityCode!==r.municipalityCode))return facility;
  const matches=facility.sections.filter(s=>s.id===facility.id);
  if(matches.length!==1)return facility;
  const s=matches[0];
  if(r.multiSection&&!tanumstrandGeometryRoute(facility,s))return facility;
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
    await trySource(r.url,async()=>{
      const measured=reviewedVenueGeometry(await fetchOfficial(r.url),facility.id);
      for(const c of r.confirmations??[])validateArticle(await fetchOfficial(c.url),c);
      return measured;
    });
  const source=candidate?{url:r.url,checkedAt:stamp}:last?.sources.poolMeasurements;
  if(!source)return facility;
  const measured={...pool,length:r.length,kind:r.kind};
  if(r.depth&&!pool.depth)measured.depth=r.depth;
  if(r.lanes&&!pool.lanes&&!pool.lanesSource){measured.lanes=r.lanes;measured.lanesSource=source;}
  const visit=s.visit??{notes:[],links:[]},links=[...visit.links];
  for(const l of [{title:"Bassängmått – verifierad uppgift",url:r.url},...(r.corroboration?[{title:"Kompletterande information om anläggningen",url:r.corroboration}]:[]),
    ...(r.confirmations??[]).map(c=>({title:"Kompletterande information om bassängens renovering",url:c.url}))])
    if(!links.some(x=>x.url===l.url))links.push(l);
  return {...facility,sections:facility.sections.map(v=>v===s?{...s,pools:[measured],sources:{...s.sources,poolMeasurements:source},visit:{...visit,links}}:v)};
}
