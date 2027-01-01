import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const validTo="2027-06-30";
const kallis="https://book.visithelsingborg.com/sv/adventure/914-kallis-cold-bath-house-sauna-and-sea-bath-in-helsingborg";
const palsjo="https://book.visithelsingborg.com/en/adventure/920-palsjobaden-cold-bath-house-and-sauna-in-helsingborg";
const stromstad="https://www.stromstad-bad.se/kallbadhus/";
export const coldBathRelaxRules=[
 {id:"kallis-helsingborg",name:"Kallis",operator:"Helsingborgs stad",code:"1283",address:"Gröningen Norra 1",
  site:"https://helsingborg.se/uppleva-och-gora/kallbadhus/kallis-helsingborgs-kallbadhus/",source:kallis,
  pages:[{url:"https://helsingborg.se/uppleva-och-gora/kallbadhus/kallis-helsingborgs-kallbadhus/",title:"Kallis | Helsingborg.se",headings:["Kallis"],evidence:["Med anor från 1865 är Kallis ett av stadens äldsta kallbadhus, och ligger på Gröningen i Helsingborg. Här finns skilda nakenbad med torrbastu."]}],
  product:{url:kallis,title:"Kallis kallbadhus bastu och havsbad i Helsingborg",provider:"Av Kallis Helsingborg",
   rendered:["GRÖNINGEN NORRA 1, Helsingborg, Sverige","Växla i din egen takt mellan värme, frisk luft och vattnet, och återvänd sedan till avkopplingsområdena för en lugn paus vid kusten.","The sauna and the relax are a place for peace and quiet."]},
  guidance:"Kallis beskriver avkopplingsområden vid sidan av bastun och havsbadet i Visit Helsingborgs bokningsinformation. Det är inte verifierat om områdena är inne eller ute, har ett separat vilrum eller vilka sittplatser som finns vid ett visst besök."},
 {id:"palsjobaden",name:"Pålsjöbaden",operator:"Helsingborgs stad",code:"1283",address:"Drottninggatan 151",
  site:"https://helsingborg.se/uppleva-och-gora/kallbadhus/palsjobaden/",source:palsjo,
  pages:[{url:"https://helsingborg.se/uppleva-och-gora/kallbadhus/palsjobaden/",title:"Pålsjöbaden | Helsingborg.se",headings:["Pålsjöbaden"],evidence:["Pålsjöbaden ligger längs strandpromenaden norr om Gröningen. Här kan du njuta av bastubad, sol och sköna dopp.","Under sommaren finns ett begränsat antal solstolar att låna utan kostnad.","ute på trädäcket.","Drottninggatan 151"]}],
  product:{url:palsjo,title:"Pålsjöbaden cold bath house and sauna in Helsingborg",provider:"By Pålsjöbaden",
   rendered:["wooden sun-decks","Relax on the wooden deck along Helsingborg’s promenade","Meet at Drottninggatan 151 in Helsingborg."]},
  guidance:"Pålsjöbaden har utomhussoldäck för avkoppling enligt kallbadhusets information hos Visit Helsingborg. Kommunen anger att ett begränsat antal solstolar finns att låna utan kostnad under sommaren. Uppgiften avser utomhusytan; separat inomhusrelax eller sittplats vid ett visst besök är inte verifierad."},
 {id:"stromstads-kallbadhus",name:"Strömstads Kallbadhus",operator:"Strömstads Badanstalt",code:"1486",address:"Laholmen",site:stromstad,source:stromstad,
  pages:[{url:stromstad,canonical:"https://stromstad-bad.se/kallbadhus",title:"Kallbadhus i Strömstad – Strömstads Badanstalt",headings:["Kallbadhus"],evidence:["Dagens kallbadhus ligger vackert mot västerhavet och invigdes i juni 2005. Inför sommarsäsongen 2015 byggdes ett soldäck på ca 150 kvm över innerbassängen. Detta öppnar upp för mångfalt fler soldyrkare och kan även användas till gruppträningspass."]},
   {url:"https://www.stromstadslokaler.se/omrade/kallbadhuset-2/",title:"Kallbadhuset – Strömstadslokaler",headings:["Kallbadhuset"],evidence:["Dagens kallbadhus invigdes 2005 och är ett flytande kallbadhus med omklädningsrum och två stycken bastu. Kallbadhuset drivs av Strömstad badanstalt och har öppet året runt.","Adress: Laholmen, 452 30 Strömstad"]}],
  guidance:"Kallbadhuset har ett särskilt utomhussoldäck på cirka 150 m², färdigställt 2015 över innerbassängen enligt operatören. Däcket är avsett för solbad och kan även användas för gruppträning. Uppgiften avser utomhusytan; separat inomhusrelax, sittplatser vid ett visst besök och aktuell tillgång är inte verifierade."}
];
const products=new Map(coldBathRelaxRules.filter(r=>r.product).map(r=>[r.product.url,r.product]));
const unavailable=/(?:avkopplingsområdena|relaxdelen|soldäcket|trädäcket) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)|(?:sun[- ]deck|relaxation area) (?:is|has been) (?:temporarily |permanently )?closed/iu;
export function verifyColdBathPage(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===(p.canonical??p.url)&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify(p.headings)&&p.evidence.every(v=>a.text.includes(v))&&!unavailable.test(a.text);
}
export function verifyColdBathProductShell(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return (!a.canonical||a.canonical===p.url)&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify([p.title])&&a.text.includes(p.provider)&&!unavailable.test(a.text);
}
const normal=s=>s.replace(/\s+/gu," ").trim();
export function verifyColdBathProductVisible(page,p){
 if(!page||page.url!==p.url||page.title!==p.title||typeof page.text!=="string"||Buffer.byteLength(page.text)>20000)return false;
 const t=normal(page.text);
 return t.includes(p.title)&&t.includes(p.provider)&&p.rendered.every(v=>t.includes(v))&&!unavailable.test(t);
}
// Read only the two exact ordinary provider product pages via their normal
// visible public UI. No interaction, booking, account, cross-origin content,
// non-GET traffic, raw document retention, or retry on a failed navigation.
export async function readColdBathProduct(url){
 if(!products.has(url))throw Error("Unreviewed cold bath product");
 const {chromium}=await import("playwright"),browser=await chromium.launch({timeout:15000});
 try{
  const origin=new URL(url).origin,page=await browser.newPage({locale:"sv-SE",serviceWorkers:"block"});
  let requests=0,limit=false;
  await page.route("**/*",route=>{
   const request=route.request(),target=new URL(request.url());
   if(++requests>80){limit=true;return route.abort();}
   if(request.method()!=="GET"||target.protocol!=="https:"||target.username||target.password||target.port)return route.abort();
   if(request.isNavigationRequest())return request.frame()===page.mainFrame()&&target.href===url&&!request.redirectedFrom()?route.continue():route.abort();
   return target.origin===origin&&["script","stylesheet","xhr","fetch"].includes(request.resourceType())?route.continue():route.abort();
  });
  const response=await page.goto(url,{waitUntil:"networkidle",timeout:18000});
  if(!response?.ok()||response.url()!==url||response.request().redirectedFrom()||!/^text\/html\b/iu.test(response.headers()["content-type"]??"")||limit)throw Error("Unexpected cold bath product response");
  const text=await page.locator("body").innerText({timeout:4000});
  if(limit||page.url()!==url||Buffer.byteLength(text)>20000)throw Error("Unexpected cold bath product document");
  return {url:page.url(),title:await page.title(),text};
 }finally{await browser.close();}
}
const fits=(s,r)=>s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment==="outdoor";
const owned=(s,r)=>fits(s,r)&&s.amenities?.relaxArea?.source?.url===r.source&&s.amenities.relaxArea.guidance===r.guidance;
const independent=(s,r)=>fits(s,r)&&!owned(s,r)&&typeof s.amenities?.relaxArea?.available==="boolean"?s.amenities.relaxArea:undefined;
const candidate=(s,r,now)=>owned(s,r)&&s.amenities.relaxArea.validTo===validTo&&s.amenities.relaxArea.available===true&&Number.isFinite(Date.parse(s.amenities.relaxArea.source.checkedAt))&&Date.parse(s.amenities.relaxArea.source.checkedAt)<=now?s.amenities.relaxArea:undefined;
export async function collectColdBathRelax(f,previous,stamp,fetchOfficial,trySource,browserRead=readColdBathProduct){
 const r=coldBathRelaxRules.find(v=>v.id===f?.id),s=f.sections?.[0],now=Date.parse(stamp);
 if(!r||f.name!==r.name||f.operator!==r.operator||f.municipalityCode!==r.code||f.sections.length!==1||!fits(s,r)||!Number.isFinite(now)||independent(s,r))return f;
 if(independent(previous,r))return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:independent(previous,r)}}]};
 const prior=[candidate(s,r,now),candidate(previous,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
 const within=stamp.slice(0,10)<=validTo,recent=within&&prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
 let live;
 if(within&&!recent){
  for(const p of r.pages){
   live=await trySource(p.url,async()=>verifyColdBathPage(await fetchOfficial(p.url),p));
   if(live!==true)break;
  }
  if(live===true&&r.product)live=await trySource(r.product.url,async()=>{
   if(!verifyColdBathProductShell(await fetchOfficial(r.product.url),r.product))return false;
   return verifyColdBathProductVisible(await browserRead(r.product.url),r.product);
  });
 }
 const value=within&&(live===true?{available:true,source:{url:r.source,checkedAt:stamp},validTo,guidance:r.guidance}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined);
 const visit=s.visit??{notes:[],links:[]},links=[{title:"Avkopplingsytor vid kallbadhuset",url:r.source},...r.pages.filter(p=>p.url!==r.source).map(p=>({title:"Aktuell information om kallbadhuset",url:p.url}))];
 const notes=visit.notes.filter(n=>n!==r.guidance),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
 if(value){notes.push(r.guidance);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
 if(!value&&!owned(s,r)&&!visit.notes.includes(r.guidance))return f;
 return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:value||{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
