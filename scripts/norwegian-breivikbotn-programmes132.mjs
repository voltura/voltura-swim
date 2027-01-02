import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";

const origin="https://www.hvaskjer.hasvik.no";
const root=origin+"/events/";
const venue="Breivikbotn skole, Fjellveien 6, 9593 Breivikbotn, Norge";
const organiser="Frisklivssentralen i Hasvik";
const norm=s=>typeof s==="string"?s.normalize("NFC").replace(/\s+/gu," ").trim():"";
const hash=s=>createHash("sha256").update(s).digest("hex");
const checkedAt="2027-01-02T01:23:00Z";
const from="2027-01-10T23:00:00Z";
const rows=[
 {key:"sauna",url:root+"frisklivssvoemming-MjQ5NjM2LDIwMjctMDEtMTEgMTU6MDA=",title:"FRISKLIVSSVØMMING",date:"Mandag 11. januar 16:00 - 17:00",
  phrases:["Aldersgrense er satt til 16 år og eldre.","Badstue og boblebassenget er også åpent for bruk."],
  descriptionDigest:"9b073883c9ca39ee4312b7bc4d4635c49ac97bc543f1aac11047a0512de06d82",validTo:"2027-01-11",
  evidence:"Frisklivssentralen annonserer gratis svømming for besøkende fra 16 år 11. januar 2027 ved Breivikbotn skole, med badstue og boblebasseng åpne under denne økten.",
  guidance:"Kommunens frisklivstilbud annonserer badstue under svømmingen 11. januar 2027 kl. 16–17 (fra 16 år); avklar at økten går som planlagt. Badstuens ordinære åpningstid og inkludering i folkebad er ikke bekreftet."},
 {key:"babysim",url:root+"smaabarnstrim-i-bassenget-MjQwMzM0LDIwMjctMDEtMTEgMTU6MDA=",title:"SMÅBARNSTRIM I BASSENGET",date:"Mandag 11. januar 16:00 - 18:00",
  phrases:["Tilbudet er for foreldre og barn 0-3 år.","Gruppen starter kl 16:30.","Husk å ha med badebleie","sang og lek i vann"],
  descriptionDigest:"43761746c7f3d0820e40bf4d6153dc9abce5f38182cea2b386d2f011d786f4e9",validTo:"2027-01-31",checkedAt:"2027-01-02T01:29:00Z",
  evidence:"Frisklivssentralen annonserer foreldre- og barnegruppen for 0–3 år ved Breivikbotn skole både 11. og 25. januar 2027, med sang, lek og vanntilvenning. Samme arrangør har også publisert en enkeltøkt 31. mai; ingen mellomliggende datoer er verifisert her.",
  guidance:"Gratis gruppe for foreldre og barn 0–3 år ved Breivikbotn skole annonsert 11. og 25. januar 2027, gruppestart kl. 16.30, badebleie må tas med. Arrangøren har også publisert 31. mai. Bekreft neste arrangement og deltakelse; ikke daglig drop-in eller garantert gjennomføring."},
 {key:"classes",url:root+"styrke-og-balansetrening-i-bassenget-MjQ0MTgyLDIwMjctMDEtMTEgMTY6MDA=",title:"Styrke- og balansetrening i bassenget",date:"Mandag 11. januar 17:00 - 17:45",
  phrases:["Styrketrenings-gruppe blir holdt annenhver mandag (oddetallsuker).","styrke- og balanseøvelser i vannet","Bassengtrim er åpen for alle over 16 år."],
  descriptionDigest:"c039320a9ba0471556c245b632208073c0758c4dceb17f57c78f505057203990",validTo:"2027-01-11",
  evidence:"Frisklivssentralen annonserer en gratis organisert styrke- og balansegruppe i vann ved Breivikbotn skole 11. januar 2027, for alle over 16 år. Arrangøren beskriver gruppen som annenhver mandag i oddetallsuker.",
  guidance:"Gratis organisert styrke- og balansegruppe i vann 11. januar 2027 kl. 17–17.45 for deltakere over 16 år. Arrangøren beskriver gruppen som annenhver mandag i oddetallsuker; bekreft neste økt. Ikke ordinær folkebadbillett eller behandling."},
];
const baby=rows.find(r=>r.key==="babysim");
const babyOccurrences=[
 {...baby,url:root+"smaabarnstrim-i-bassenget-MjQwMzM0LDIwMjctMDEtMjUgMTU6MDA=",date:"Mandag 25. januar 16:00 - 18:00"},
 {...baby,url:root+"smaabarnstrim-i-bassenget-MjQwMzM0LDIwMjctMDUtMzEgMTQ6MDA=",date:"Mandag 31. mai 16:00 - 18:00"}
];
const observations=[...rows,...babyOccurrences];
const proof=r=>[r.url,r.title,r.date,venue,organiser,r.descriptionDigest];

export function breivikbotnProgramme132Evidence(requested,data){
 const row=observations.find(x=>x.url===requested);
 const description=norm(data?.description);
 if(!row||data.canonical!==requested||data.title!=="Hva Skjer"||data.headingCount!==1||data.heading!==row.title||
    data.descriptionCount!==1||data.organiserCount!==1||data.organiser!==organiser||
    data.sameArticle!==true||data.date!==row.date||data.address!==venue||data.free!==true||
    typeof data.description!=="string"||description.length>4000||!row.phrases.every(p=>description.includes(p)))
   throw Error("Changed Breivikbotn public event identity or content");
 const descriptionDigest=hash(description);
 if(descriptionDigest!==row.descriptionDigest)throw Error("Changed Breivikbotn public event description");
 return Buffer.from(JSON.stringify([requested,row.title,row.date,venue,organiser,descriptionDigest]));
}

async function readOccurrence(browser,requested){
 if(!observations.some(x=>x.url===requested))throw Error("Wrong Breivikbotn event route");
 const page=await browser.newPage({serviceWorkers:"block",locale:"nb-NO",timezoneId:"Europe/Oslo"});
 try{
   await page.route("**/*",route=>{
     const r=route.request(),u=new URL(r.url());
     const allowed=r.resourceType()==="document"?r.frame()===page.mainFrame()&&r.url()===requested:
       u.protocol==="https:"&&["script","stylesheet","xhr","fetch"].includes(r.resourceType());
     return allowed&&r.method()==="GET"?route.continue():route.abort();
   });
   const response=await page.goto(requested,{waitUntil:"domcontentloaded",timeout:16000});
   if(response?.status()!==200||response.url()!==requested||response.request().redirectedFrom()||response.headers().refresh!==undefined||
      !/^text\/html\b/iu.test(response.headers()["content-type"]??""))throw Error("Unverified Breivikbotn event response");
   await page.getByText("Eventbeskrivelse",{exact:true}).first().waitFor({state:"visible",timeout:12000});
   await page.getByRole("heading",{name:organiser,exact:true}).first().waitFor({state:"visible",timeout:12000});
   const data=await page.evaluate(()=>{
     const visible=e=>e&&e.getClientRects().length>0&&!e.closest('[hidden],[aria-hidden=true],[inert]');
     const headings=[...document.querySelectorAll("h1")].filter(visible);
     const desc=[...document.querySelectorAll("h2")].filter(e=>visible(e)&&e.innerText.trim()==="Eventbeskrivelse");
     const organisers=[...document.querySelectorAll("h2")].filter(e=>visible(e)&&e.innerText.trim()==="Frisklivssentralen i Hasvik");
     const h=headings[0],d=desc[0]?.parentElement,article=h?.parentElement,outer=article?.parentElement?.parentElement;
     const lines=outer?.innerText.split("\n").map(x=>x.trim()).filter(Boolean)??[];
     const dateLines=article?.innerText.split("\n").map(x=>x.trim()).filter(x=>/^Mandag (?:11|25|31)\. (?:januar|mai) \d{2}:\d{2} - \d{2}:\d{2}$/u.test(x))??[];
     return {title:document.title,canonical:document.querySelector("link[rel=canonical]")?.href,
       headingCount:headings.length,heading:h?.innerText.trim(),descriptionCount:desc.length,
       description:d?.innerText,organiserCount:organisers.length,organiser:organisers[0]?.innerText.trim(),
       sameArticle:Boolean(article?.contains(d)&&outer?.contains(organisers[0])),
       date:dateLines.length===1?dateLines[0]:null,
       address:lines.find(x=>x==="Breivikbotn skole, Fjellveien 6, 9593 Breivikbotn, Norge"),
       free:article?.innerText.split("\n").some(x=>x.trim()==="Gratis")};
   });
   if(page.url()!==requested)throw Error("Changed Breivikbotn event route");
   return breivikbotnProgramme132Evidence(requested,data);
 }finally{await page.close();}
}

export async function readBreivikbotnProgramme132(requested,fetchImpl=globalThis.fetch){
 if(!rows.some(x=>x.url===requested)||fetchImpl!==globalThis.fetch)throw Error("Wrong Breivikbotn event route");
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:15000});
 try{
   const first=await readOccurrence(browser,requested);
   if(requested!==baby.url)return first;
   const editions=[JSON.parse(first.toString())];
   for(const occurrence of babyOccurrences)editions.push(JSON.parse((await readOccurrence(browser,occurrence.url)).toString()));
   return Buffer.from(JSON.stringify(editions));
 }finally{await browser.close();}
}

const website="https://www.hasvik.kommune.no/nyheter/2026-12-11-bassenget-er-na-i-orden-og-har-apnet-igjen";
const destination=["Breivikbotn folkebad","Hasvik kommune","5616","Breivikbotn folkebad","Fjellveien 6, 9593 Breivikbotn","indoor",false];
export const breivikbotnProgramme132Proofs=Object.fromEntries(rows.map(r=>[r.url,r===baby?[proof(r),...babyOccurrences.map(proof)]:proof(r)]));
export const breivikbotnProgramme132Reviews=rows.map(r=>({sectionId:"no-breivikbotn-folkebad",website,destination,url:r.url,checkedAt:r.checkedAt??checkedAt,from,until:r.validTo+"T23:00:00Z",digest:hash(JSON.stringify(breivikbotnProgramme132Proofs[r.url])),breivikbotnProgramme132ValidTo:r.validTo,amenities:{[r.key]:r.evidence},amenityGuidance:{[r.key]:r.guidance}}));
export function recordBreivikbotnProgramme132(section,review,source,evaluatedAt=source.checkedAt){
 const r=breivikbotnProgramme132Reviews.find(x=>x.url===review.url&&x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.website!==website||section.name!==destination[3]||
    section.address!==destination[4]||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.from))||!(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 const key=Object.keys(r.amenities)[0],prior=section.amenities[key];
 if(prior?.available!=null||prior?.source)return false;
 section.amenities[key]={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.breivikbotnProgramme132ValidTo,guidance:r.amenityGuidance[key]};
 return true;
}
