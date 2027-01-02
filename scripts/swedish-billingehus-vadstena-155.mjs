import {verifiedProjectCards} from "./swedish-reviewed-project-geometry.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Exact completed outdoor pool pair, never the separately operated lower Earth Spa.
// Native builder 2027-01-02T11:32:55.128Z: raw ad9c9214ad13f195a1514e4672be2cdda7bf1e958ad88a02441f2ce00b68730a; normalized 552ed90f067ef4dbfc4aec3e1690cedf52cb52d4beeb1db81ba5a983f943153d.
// Turnkey contractor 2027-01-02T11:32:55.118Z: raw f1821b9ad3c1cee505edbe8e0a8473af7eb01f2347e00630e2c6ebf43d87076c; normalized 050b2ac211def1e126829637ad655d447d3431adb8a0b9630303e10e627ca650.
// Current exact operator 2027-01-02T11:32:54.995Z: raw 8cfdbca306185f5a37b3c595bdc500f9a1bf09f66037e69bc495f10a7f276f0c; normalized 5fdfacf3f41ff7d9ba40066ccb90d226ce476b1e717236953a9af00d737f3807.
// Lower Earth Spa exact different visitor inventory 2027-01-02T11:32:55.071Z: raw 443371e73d143c5962564dd4a2e44562011f1414939a8d44a20bb8346cdbb3d8; normalized 934efb0d83b8e4afc4558f6edb8f3777f6ba9dad3f40182967aece0c101ac453.
export const billingehus155={
 id:"billingehus-elevation-spa",name:"Elevation Spa – Billingehus",operator:"Billingehus",municipalityCode:"1496",
 address:"Alphyddevägen",website:"https://billingehus.com/erbjudanden/bara-vara/",environment:"mixed",
 builder:"https://www.berndorf-baederbau.com/en/referenzen/2454",contractor:"https://enviroprocess.com/nyheter/traffa-otium-teamet-pa-spadagarna-2025",
 current:"https://billingehus.com/spa-halsa/elevation-spa/",checkedAt:"2027-01-02T11:32:55.128Z",validTo:"2027-12-31",
 note:"Bassängtillverkarens färdigställda projekt anger två utomhusbassänger: 14,59 × 4,38 m och 12 × 3,3 m. Vilken som är den varmare respektive svalare poolen är inte fastställt; mått för inomhuspoolen är inte bekräftade."
};
const b=billingehus155, group={name:"Utomhuspooler",kind:"leisure",quantity:2};
const pair=[{name:"Större utomhuspool",kind:"leisure",length:14.59,width:4.38},{name:"Mindre utomhuspool",kind:"leisure",length:12,width:3.3}];
const link={url:b.builder,title:"Bassängtillverkarens dokumenterade mått (2023–2024)"};
const contractLink={url:b.contractor,title:"Projektleverans av de två utomhuspoolerna"};
const same=(a,c)=>JSON.stringify(a)===JSON.stringify(c);
const sameLink=(a,c)=>a?.url===c.url&&a.title===c.title;
const matchingKeys=(a,c)=>a&&Object.keys(a).length===Object.keys(c).length&&Object.keys(c).every(k=>same(a[k],c[k]));
const section=(f,s,r)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&
 Array.isArray(f.sections)&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.website&&s.environment===r.environment;
const grouped=s=>s?.pools?.filter(p=>matchingKeys(p,group)).length===1&&s.pools.filter(p=>p.name===group.name).length===1&&
 !s.pools.some(p=>pair.some(q=>q.name===p.name))&&s.pools.filter(p=>p.name==="Infinitypool inomhus"&&p.kind==="leisure"&&(p.quantity??1)===1).length===1&&s.pools.length===2;
const split=s=>s?.pools?.length===3&&!s.pools.some(p=>p.name===group.name)&&pair.every(q=>s.pools.filter(p=>matchingKeys(p,q)).length===1&&s.pools.filter(p=>p.name===q.name).length===1)&&
 s.pools.filter(p=>p.name==="Infinitypool inomhus"&&p.kind==="leisure"&&(p.quantity??1)===1).length===1;
const own=s=>split(s)&&s.sources?.poolMeasurements?.url===b.builder&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(b.checkedAt);
function page(html,url,title,heading,proofs){
 const a=nordicPageFingerprint(html,url);
 if(a.canonical!==url||a.title!==title||a.headings.length!==1||a.headings[0]!==heading||!proofs.every(x=>a.text.split(x).length===2))
   throw Error("Changed exact completed pool or entrance source");
 return a;
}
export function verifyBillingehus155(builder,contractor,current){
 const cards=verifiedProjectCards(builder,{title:"Skövde Billingehus",project:2454,address:"., 54133, Skövde, Schweden"});
 const expected=[
  ["Ausschimmbecken","63,9 m²","New construction","14,59 x 4,38 m","2024"],
  ["Ausschimmbecken","39,6 m²","New construction","12 x 3,3 m","2023"],
 ];
 const keys=["Pool types","Water surface","Construction","Dimensions","Year of completion"];
 const a=nordicPageFingerprint(builder,b.builder);
 if(cards.length!==expected.length||!expected.every(row=>cards.filter(c=>keys.every((k,i)=>c[k]===row[i])).length===1)||
    !a.text.includes("Client Enviroprocess Sweden AB")||!a.text.includes("Total water surface 103,5 m²"))
   throw Error("Wrong completed Billingehus project pair");
 page(contractor,b.contractor,"Vi ses på Spadagarna 2025 - EnviroProcess","Vi ses på Spadagarna 2025",[
   "Billingehus, som är en del av Lotus Hotel Group, är en ikonisk destination som nu presenterar sitt nyrenoverade spa – Earth Spa och Elevation Spa.",
   "På Billingehus har vi bidragit med: Två stålpooler utomhus med automatiska bassängtäcken."
 ]);
 page(current,b.current,"Elevation spa | Billingehus | Du hör hemma på toppen","Elevation Spa",[
   "310 meter över havet väntar Elevation Spa, med en infinity pool som har utsikt över vidderna, uteterrasser, samt två utomhuspooler med utsikt över skog och land.",
   "På Elevation Spa finns två utomhusbad, där temperaturen skiftar efter säsong.",
   "Efter en grundande stund på Earth Spa fortsätter du två våningar upp till Elevation Spa"
 ]);
 return true;
}
export function billingehusGeometryRoute155(f,s,today){
 return section(f,s,b)&&s.reservationOnly===true&&(grouped(s)||split(s))&&today<=b.validTo?b.builder:undefined;
}
export async function refreshBillingehus155(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp),first=Date.parse(b.checkedAt);
 if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===b.id),s=f?.sections?.[0];
 if(!section(f,s,b)||s.reservationOnly!==true||!s.sources||(!grouped(s)&&!split(s)))return false;
 const candidate=previous?.get(s.id),old=section(f,candidate,b)&&candidate.reservationOnly===true?candidate:undefined;
 const independentlyMeasured=x=>x&&(x.sources?.poolMeasurements&&!own(x)||split(x)&&!own(x)||!grouped(x)&&!split(x));
 if(independentlyMeasured(s)||independentlyMeasured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const remove=()=>{
   if(!own(s))return false;
   s.pools=s.pools.flatMap(p=>p.name===pair[0].name?[{...group}]:p.name===pair[1].name?[]:[p]);
   delete s.sources.poolMeasurements;
   if(s.visit){s.visit.notes=s.visit.notes.filter(n=>n!==b.note);s.visit.links=s.visit.links.filter(l=>!sameLink(l,link)&&!sameLink(l,contractLink));}
   return true;
 };
 if(today>b.validTo)return remove();
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1)??b.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=([s,old].some(own)?7*86400000:23*3600000)){
   let mismatch=false;
   const result=await trySource(b.builder,async()=>{
     const [a,c,d]=await Promise.all([fetchOfficial(b.builder),fetchOfficial(b.contractor),fetchOfficial(b.current)]);
     try{return verifyBillingehus155(a,c,d)}catch{mismatch=true;throw Error("Changed Billingehus geometry evidence");}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;
   else if(!own(s)&&!own(old))return false;
 }
 if(grouped(s))s.pools=s.pools.flatMap(p=>p.name===group.name?pair.map(q=>({...q})):[p]);
 s.sources.poolMeasurements={url:b.builder,checkedAt:verified};
 const v=s.visit??={notes:[],links:[]};if(!v.notes.includes(b.note))v.notes.push(b.note);
 for(const l of [link,contractLink])if(!v.links.some(x=>x.url===l.url))v.links.push({...l});
 return true;
}

// The building is the existing venue; the official public entrance differs
// from the existing mapped address. Add a precise access note, not a relocation.
// Operator 2027-01-02T11:32:55.270Z raw bd43c061deadcb61383caed1d8fbdd0012080a747a15376b2a5fb9e3d265ec53; normalized f3ecb2f4827378cf4da9ef221a588d80bf695c6aff4988732f851a7946f365ba.
// Owner visitor guide 2027-01-02T11:32:55.373Z raw 9b8070d1e2e333b5fdefe45011ede92dcd53774ad8878973097b98c9bac65158; normalized 0777c963ae76cd16a85cc657382ee26cd96a3014717aad29a7734257a9a791c7.
// Independent guide 2027-01-02T11:32:55.088Z raw dac3dafde0de41b8a0abf35fc4c585122408824ab6113e9eb1fad52dccd44c74; normalized 9c67c73c0953b9f71a5b3fd4b8b40db4afe829f001aee98fb3307120d87b3bc5.
export const vadstenaEntrance155={
 id:"vadstena-klosterspa",name:"Vadstena KlosterSPA",operator:"Vadstena Klosterhotel",municipalityCode:"0584",
 address:"Lasarettsgatan 5",website:"https://www.klosterhotel.se/klosterhotellets-spa/",environment:"mixed",
 guide:"https://www.klosterhotel.se/spadag-i-vadstena-dagspa-klosterspa/",
 independent:"https://spabadguide.se/spa/vadstena-klosterhotel/",checkedAt:"2027-01-02T11:32:55.373Z",validTo:"2027-12-31",
 note:"Besöksentrén till KlosterSPA är i en egen byggnad på Torggatan 5, på gatan upp mot Stora torget. Parkering finns vid hotellet bredvid Munkklostret; parkeringsbiljett hämtas i spa- eller hotellreceptionen."
};
const v=vadstenaEntrance155,entranceLink={url:v.guide,title:"KlosterSPA:s besöksentré och vägledning"};
export function verifyVadstenaEntrance155(primary,guide,independent){
 page(primary,v.website,"Spa i Vadstena, Östergötland | KlosterSPA vid Vättern","Spa i Vadstena vid Vättern",[
   "Hitta hit: Ingången till KlosterSPA ligger i vår egen byggnad på Torggatan 5, på gatan upp mot Stora torget.",
   "Du parkerar vid hotellet, bredvid Munkklostret. Parkeringsbiljett krävs, och den hämtar du i spareceptionen eller i hotellreceptionen."
 ]);
 page(guide,v.guide,"Spadag i Vadstena: dagspa på KlosterSPA vid Vättern","Spadag i Vadstena: så blir ditt dagspa på KlosterSPA vid Vättern",[
   "KlosterSPA ligger på Torggatan 5 i Vadstena, vid Vättern i Östergötland."
 ]);
 page(independent,v.independent,"Vadstena Klosterhotel & KlosterSPA – åldersgräns 18 år","Vadstena Klosterhotel & KlosterSPA",[
   "Spaavdelningen heter KlosterSPA och har sin ingång på Torggatan 5, i en egen byggnad en kort bit från hotellet."
 ]);
 return true;
}
export function vadstenaEntranceRoute155(f,s,today){return section(f,s,v)&&today<=v.validTo?v.guide:undefined;}
export async function refreshVadstenaEntrance155(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp),first=Date.parse(v.checkedAt);
 if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===v.id),s=f?.sections?.[0];if(!section(f,s,v)||!s.sources)return false;
 const candidate=previous?.get(s.id),old=section(f,candidate,v)?candidate:undefined;
 const owned=x=>x?.visit?.notes.includes(v.note)&&x.visit.links.some(l=>sameLink(l,entranceLink));
 const sourceOwn=x=>owned(x)&&x.sources?.visit?.url===v.guide&&Number.isFinite(Date.parse(x.sources.visit.checkedAt));
 if([s,old].filter(sourceOwn).some(x=>Date.parse(x.sources.visit.checkedAt)>now))return false;
 const remove=()=>{
   if(!owned(s))return false;
   s.visit.notes=s.visit.notes.filter(n=>n!==v.note);s.visit.links=s.visit.links.filter(l=>!sameLink(l,entranceLink));
   if(s.sources.visit?.url===v.guide)delete s.sources.visit;
   return true;
 };
 if(today>v.validTo)return remove();
 const at=[s,old].filter(sourceOwn).map(x=>x.sources.visit.checkedAt).sort().at(-1)??v.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=([s,old].some(sourceOwn)?7*86400000:23*3600000)){
   let mismatch=false;
   const result=await trySource(v.guide,async()=>{
     const [a,c,d]=await Promise.all([fetchOfficial(v.website),fetchOfficial(v.guide),fetchOfficial(v.independent)]);
     try{return verifyVadstenaEntrance155(a,c,d)}catch{mismatch=true;throw Error("Changed Vadstena visitor entrance evidence");}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;
   else if(!owned(s)&&!owned(old))return false;
 }
 const entry=s.visit??={notes:[],links:[]};
 if(!entry.notes.includes(v.note))entry.notes.push(v.note);
 if(!entry.links.some(l=>sameLink(l,entranceLink)))entry.links.push({...entranceLink});
 // A separate existing visitor source remains untouched.
 if(!s.sources.visit||s.sources.visit.url===v.guide)s.sources.visit={url:v.guide,checkedAt:verified};
 return true;
}

/** Exact municipal Lillhärdal school bath; two independently documented physical
 * lengths agree. Do not copy width, hours, prices or separate campground tubs. */
// Native current municipal page 2027-01-02T11:43:11.950Z raw 237e4331bf43eaee7aef52b2bc75ffe3ccdffd146102d69cdbe35daed9c0c89e; normalized e4605f88f9653af2c009f8991d5ec8eea49f1a9ba4dcc01edf216af2c47b873f.
// Local camping operator 2027-01-02T11:43:12.836Z raw d869054690860285b0ad4987ec85e9e2de8bd428cff146c1bf39197c2446ed10; normalized 8ee5895004794e3bd39353354c45610a943a2874b1952f90c804a119d927bd7c.
// Independent local accommodation owner 2027-01-02T11:43:11.991Z raw 203e5a5302e5ab899bf4116b109f4aa77c1f75b53d42e7dc8b4f9ee5c90cbfbf; normalized fba00910bd94f8b170d3981d4a7ccc4dc420d2005c0b93ba2ce832ae233f6aed.
export const lillhardal155={
 id:"lillhardals-simhall",name:"Simhallen i Lillhärdal",operator:"Härjedalens kommun",municipalityCode:"2361",
 address:"Ängebyvägen 2",website:"https://www.herjedalen.se/uppleva-och-gora/idrott-badhus-och-motion/badhus-och-simhallar/simhall-lillhardal.html",environment:"indoor",
 local:"https://www.lillhardalscamping.se/aktiviteter/",corroborating:"https://www.stugnet.se/objekt.asp?ar=2027&id=16986",
 checkedAt:"2027-01-02T11:43:12.836Z",validTo:"2027-12-31",
 note:"Lokal besöksinformation anger att bassängen i Lillhärdals badhus är 16 m lång. Bredden är inte bekräftad i aktuella uppgifter. Kommunens simhall är inte campingens separata relaxavdelning."
};
const l=lillhardal155,lLink={url:l.local,title:"Lokal besöksinformation om simhallens längd"};
export function verifyLillhardal155(owner,local,corroborating){
 page(owner,l.website,"Simhall Lillhärdal - Härjedalens kommun","Simhallen i Lillhärdal",[
   "Simhallen ligger vid skolan i Lillhärdal."
 ]);
 page(local,l.local,"Aktiviteter - Lillhärdals Camping","Aktiviteter",[
   "Vintertid rekommenderas ett besök i Lillhärdals badhus med 16 meters-bassäng och bastu.",
   "Eller så njuter du i campingens relaxavdelning med bastu och två badtunnor med härliga bubblor."
 ]);
 page(corroborating,"https://www.stugnet.se/objekt.asp?id=16986","Fint semesterhus i Härjedalen · Lillhärdal, Härjedalen · Stugnet.se","Fint semesterhus i Härjedalen · Lillhärdal, Härjedalen",[
   "Lillhärdal är en av de få byar som har badhus i Härjedalen.",
   "Bassängen är 16 meter lång"
 ]);
 return true;
}
const single=s=>s?.pools?.length===1&&s.pools[0].name==="Simbassäng"&&(s.pools[0].quantity??1)===1;
const ownLength=s=>single(s)&&s.pools[0].length===16&&s.pools[0].swimLength===undefined&&s.pools[0].width===undefined&&s.sources?.poolMeasurements?.url===l.local&&
 Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(l.checkedAt);
const hasGeometry=s=>s&&(s.sources?.poolMeasurements!==undefined||s.pools?.some(p=>["length","swimLength","width"].some(k=>p[k]!==undefined)));
export function lillhardalGeometryRoute155(f,s,today){return section(f,s,l)&&s.reservationOnly!==true&&single(s)&&today<=l.validTo?l.local:undefined;}
export async function refreshLillhardal155(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp),first=Date.parse(l.checkedAt);
 if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===l.id),s=f?.sections?.[0];
 if(!section(f,s,l)||s.reservationOnly===true||!single(s)||!s.sources)return false;
 const candidate=previous?.get(s.id),old=section(f,candidate,l)&&candidate.reservationOnly!==true&&single(candidate)?candidate:undefined;
 if([s,old].some(x=>hasGeometry(x)&&!ownLength(x))||[s,old].filter(ownLength).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const remove=()=>{
   if(!ownLength(s))return false;
   delete s.pools[0].length;
   delete s.sources.poolMeasurements;
   if(s.visit){s.visit.notes=s.visit.notes.filter(n=>n!==l.note);s.visit.links=s.visit.links.filter(a=>!sameLink(a,lLink));}
   return true;
 };
 if(today>l.validTo)return remove();
 const at=[s,old].filter(ownLength).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1)??l.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=([s,old].some(ownLength)?7*86400000:23*3600000)){
   let mismatch=false;
   const result=await trySource(l.local,async()=>{
     const [a,c,d]=await Promise.all([fetchOfficial(l.website),fetchOfficial(l.local),fetchOfficial(l.corroborating)]);
     try{return verifyLillhardal155(a,c,d)}catch{mismatch=true;throw Error("Changed Lillhärdal pool evidence");}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;
   else if(!ownLength(s)&&!ownLength(old))return false;
 }
 s.pools[0].length=16;
 s.sources.poolMeasurements={url:l.local,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(l.note))visit.notes.push(l.note);
 if(!visit.links.some(a=>a.url===l.local))visit.links.push({...lLink});
 return true;
}
