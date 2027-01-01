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
export async function collectReviewedVenueGeometry(facility,previous,stamp,fetchOfficial,trySource){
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
