import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// The former three reviewed rules tested a breakfast/lunch package or public
// restaurant access, not an ordinary café. Their exact original notes remain
// in the reviewed visitor rules; only the source-owned café positives retire.
export const spaPackageCafeRules=[
 {id:"hotel-strana-ocean-spa",name:"Strana Ocean Spa",operator:"Hotel Strana",code:"1421",address:"Sollidshamn 100",environment:"outdoor",site:"https://www.hotelstrana.com/dagspa",legacy:"https://www.hotelstrana.com/dagspa",
  pages:[{url:"https://www.hotelstrana.com/strana-ocean-spa",title:"Spa på Orust vid havet i Bohuslän | Hotel Strana",headings:["Ocean Spa","Välkommen in i en genomtänkt och elegant oas där varje miljö är skapad för att inspirera till lugn och närvaro."],evidence:["Här möts du av stilfullt designade rum, värmande bastubad, tvagningsritualer och omsorgsfullt utvalda detaljer som förhöjer din upplevelse."]},
   {url:"https://www.hotelstrana.com/faq",title:"Frågor och svar | Hotel Strana",headings:["Frågoroch svar"],evidence:["Ett boutiquehotell med havsnära spa, beläget i Hälleviksstrand på Orust","Ja, vi har en restaurang med fokus på lokala råvaror, främst fisk, samt Chambre Séparée för privata sällskap."]}],
  note:"Strana beskriver Ocean Spa och restaurangen som separata erbjudanden. Ett ordinarie café vid Ocean Spa är inte bekräftat.",
  links:[{title:"Ocean Spa",url:"https://www.hotelstrana.com/strana-ocean-spa"},{title:"Stranas restaurang och spa",url:"https://www.hotelstrana.com/faq"}]},
 {id:"hotell-hogland-wellness",name:"Hotell Högland Wellness",operator:"Hotell Högland",code:"0682",address:"Esplanaden 4",environment:"indoor",site:"https://www.hogland.se/spa/spa-paket/",legacy:"https://www.hogland.se/spa/spa-paket/",
  pages:[{url:"https://www.hogland.se/spa/",title:"SPA - Hotell Högland",headings:["SPA"],evidence:["erbjuder vi ett urval av drycker till försäljning i receptionen."]},
   {url:"https://www.hogland.se/spa/mat-och-dryck-i-wellnessavdelningen/",title:"Mat och dryck i Wellnessavdelningen - Hotell Högland",headings:["MAT OCH DRYCK"],evidence:["Brickor och bufféer kan förbeställas till vår Wellnessavdelning.","Beställningar till Wellnessavdelningen måste göras minst en vardag i förväg.","De serveras måndag till fredag. På lördagar och söndagar hänvisar vi till vårt kioskutbud i receptionen."]}],
  note:"Drycker säljs i receptionen. Mat till Wellnessavdelningen förbeställs minst en vardag i förväg, serveras måndag–fredag och på helgen hänvisar hotellet till receptionens kioskutbud. Ett ordinarie café är inte bekräftat.",
  links:[{title:"Wellnessavdelningens förfriskningar",url:"https://www.hogland.se/spa/"},{title:"Förbeställning av mat och helgens kioskutbud",url:"https://www.hogland.se/spa/mat-och-dryck-i-wellnessavdelningen/"}]},
 {id:"kusthotellet-styrso-havskuren",name:"Havskuren – Kusthotellet Styrsö",operator:"Kusthotellet Styrsö",code:"1480",address:"Kusthotellet Styrsö",environment:"outdoor",site:"https://booking.kusthotelletstyrso.se/sv/extras/8b24211c-ff73-4b74-8458-e26225de09e4",legacy:"https://kusthotelletstyrso.se/fragor-och-svar/",
  pages:[{url:"https://kusthotelletstyrso.se/restaurangen/",title:"Restaurangen - Kusthotellet Styrsö",headings:["Astri Bar & Matsal","Mat och dryck"],evidence:["Välkommen till restaurang Astri!","Här kan du slå dig ner för en god lunch eller middag, ta något gott att dricka i baren eller njuta av en stund på vår terrass."]},
   {url:"https://kusthotelletstyrso.se/havskuren-spa/",title:"Havskuren Spa - Kusthotellet Styrsö",headings:["Spa på Styrsö","Havskuren spa och pool","Poolen","Gym"],evidence:["Havskuren Spa och pool har 16 årsgräns, har 2 timmars slott-tid och bokas som tillägg eller via vissa paket."]}],
  note:"Astri är Kusthotellets restaurang och bar, öppen för även icke-boende gäster. Havskuren Spa bokas separat eller som del av ett paket. Ett ordinarie café vid spaet är inte bekräftat.",
  links:[{title:"Astri Bar & Matsal",url:"https://kusthotelletstyrso.se/restaurangen/"},{title:"Havskuren Spa och pool",url:"https://kusthotelletstyrso.se/havskuren-spa/"}]}
];
const fits=(s,r)=>s?.id===r.id&&s.name===r.name&&s.website===r.site&&s.address===r.address&&s.environment===r.environment;
const owned=(a,r)=>a?.available===true&&a.source?.url===r.legacy;
const independent=(a,r)=>typeof a?.available==="boolean"&&!owned(a,r);
const verifiedPrior=(a,r)=>independent(a,r)&&Boolean(a.source?.url)&&Number.isFinite(Date.parse(a.source?.checkedAt));
export function verifyPackageCafePage(html,p){
 let a;
 try{a=nordicPageFingerprint(html,p.url);}catch{return false;}
 return a.canonical===p.url&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify(p.headings)&&p.evidence.every(v=>a.text.includes(v));
}
export async function collectSpaPackageCafeScope(f,previous,stamp,fetchOfficial,trySource){
 const r=spaPackageCafeRules.find(x=>x.id===f?.id),s=f?.sections?.[0];
 if(!r||f.name!==r.name||f.operator!==r.operator||f.municipalityCode!==r.code||f.sections?.length!==1||!fits(s,r)||!Number.isFinite(Date.parse(stamp)))return f;
 const current=s.amenities?.cafe,prior=fits(previous,r)?previous.amenities?.cafe:undefined;
 const removeScopeNote=section=>{const visit=section.visit;if(!visit?.notes.includes(r.note))return section;return {...section,visit:{...visit,notes:visit.notes.filter(n=>n!==r.note),links:visit.links.filter(l=>!r.links.some(x=>x.title===l.title&&x.url===l.url))}};};
 if(independent(current,r)){const clean=removeScopeNote(s);return clean===s?f:{...f,sections:[clean]};}
 const value=owned(current,r)?(verifiedPrior(prior,r)?prior:{available:null}):current?.available==null&&verifiedPrior(prior,r)?prior:undefined;
 if(value&&independent(value,r))return {...f,sections:[removeScopeNote({...s,amenities:{...s.amenities,cafe:value}})]};
 const visit={...(s.visit??{notes:[],links:[]})};
 const checks=await Promise.all(r.pages.map(p=>trySource(p.url,async()=>verifyPackageCafePage(await fetchOfficial(p.url),p))));
 if(checks.every(v=>v===true)){
  visit.notes=[...new Set([...visit.notes,r.note])];
  for(const l of r.links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(checks.some(v=>v===false)){
  visit.notes=visit.notes.filter(n=>n!==r.note);
  visit.links=visit.links.filter(l=>!r.links.some(x=>x.title===l.title&&x.url===l.url));
 }
 if(!value&&JSON.stringify(visit)===JSON.stringify(s.visit))return f;
 return {...f,sections:[{...s,amenities:value?{...s.amenities,cafe:value}:s.amenities,visit}]};
}
