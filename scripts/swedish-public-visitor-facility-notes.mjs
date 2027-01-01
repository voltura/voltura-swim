import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const exactPublicVisitorFacilityNotes=[
 {id:"fellingsbrobadet",name:"Fellingsbrobadet",operator:"Fellingsbro GoIF",code:"1885",address:"Skulsta 106",environment:"outdoor",
  site:"https://www.laget.se/FellingsbroGoIF/Page/117305",reviewBy:"2027-06-30",
  pages:[
   {url:"https://www.visitlindesberg.se/inspiration/badplatser-for-barn/fellingsbrobadet",canonical:"https://www.visitlindesberg.se/se--gora/natur-och-friluftsliv/badplatser/fellingsbrobadet",
    title:"Fellingsbrobadet | Lindesberg",headings:["Fellingsbrobadet"],proof:[
     "Badet ligger precis vid Fellingsbro idrottsplats.",
     "Här kan du även spela minigolf och ta en fika på badets cafeteria.",
     "Här finns utöver bassängen också stora grönytor, omklädningsrum och toaletter."]},
   {url:"https://www.laget.se/FellingsbroGoIF/Page/199180",canonical:"https://www.laget.se/FellingsbroGoIF/Page/199180",
    title:"Minigolfen | Fellingsbro GoIF",headings:[],proof:["Kafeteria & Badet Kafeterian Badet Minigolfen",
     "Minigolfbanans öppettider: Alla dagar när badet är öppet under sommaren."]}
  ],
  note:"Vid badet finns minigolf, stora grönytor, omklädningsrum och toaletter. Föreningen beskriver minigolfen som en aktivitet under sommarbadets öppethållande; datum, pris och tillgång för sommaren 2027 är inte bekräftade.",
  links:[
   {title:"Visit Lindesberg – familjeområdet vid Fellingsbrobadet",url:"https://www.visitlindesberg.se/inspiration/badplatser-for-barn/fellingsbrobadet"},
   {title:"Fellingsbro GoIF – minigolfen",url:"https://www.laget.se/FellingsbroGoIF/Page/199180"}]},
 {id:"sporthallens-simhall-hallstahammar",name:"Sporthallens simhall",operator:"Sporthallen i Hallstahammar",code:"1961",address:"Skantzgatan 1",environment:"indoor",
  site:"https://www.hallstahammar.se/kultur-och-fritid/bad/sporthallen",reviewBy:"2027-06-30",
  pages:[
   {url:"https://www.actic.se/hitta-gym/gym-i-hallstahammar/hallstahammar-sporthallen/",canonical:"",
    title:"Gym i Hallstahammar - Träna i Hallstahammar Sporthall - Actic",headings:["Gym Actic Hallstahammar, Sporthallen"],proof:[
     "Simhallen är tillsvidare stängd, vilket även inkluderar bastu, ångbastu och bubbelpoolen.",
     "Actics gym samt omklädningsrummen har öppet som vanligt.",
     "Gym Actic Hallstahammar, Sporthallen Skantzgatan 1, HALLSTAHAMMAR",
     ...["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>d+" 05:00-23:00")]},
   {url:"https://www.hallstahammar.se/kultur-och-fritid/bad/sporthallen",canonical:"https://www.hallstahammar.se/kultur-och-fritid/bad/sporthallen",
    title:"Sporthallen - Hallstahammars kommun",headings:["Sporthallen"],proof:["På Sporthallens anläggning finns både simhall, idrottshall, gym och solarium.","Sporthallen är för tillfället stängd."]}
  ],
  note:"Simhallen, bastun, ångbastun och bubbelpoolen är stängda tills vidare. Actic uppger däremot att gymmet och omklädningsrummen har öppet som vanligt. Gymmet har egna publicerade öppettider, dagligen 05–23, och egna medlemsvillkor; detta innebär inte att simhallen är öppen.",
  links:[
   {title:"Actic Hallstahammar – separat gym och aktuellt driftbesked",url:"https://www.actic.se/hitta-gym/gym-i-hallstahammar/hallstahammar-sporthallen/"},
   {title:"Hallstahammars kommun – Sporthallens stängning",url:"https://www.hallstahammar.se/kultur-och-fritid/bad/sporthallen"}],
  requiresClosure:true},
 {id:"arena-grosvad",name:"Arena Grosvad",operator:"Actic",code:"0562",address:"Grosvadsvägen 5",environment:"indoor",
  site:"https://www.actic.se/hitta-gym/finspang/grosvad/bad/",reviewBy:"2027-03-31",
  requiresClosure:true,closureUrl:"https://finspang.se/nyheter/nyheter/2026-12-04-actic-grosvad-finspangs-simhall-gym-och-bowlinghall-stangs-tills-vidare",requiresGymClosure:true,
  pages:[
   {url:"https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd",
    canonical:"https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd",
    title:"Arena Grosvad stängd - Finspångs kommun",headings:["Finspångs kommun","Information om Arena Grosvad"],proof:[
     "Simhallen, gymmet, bowlingen och idrottshallen Aluceum vid Arena Grosvad är stängda på grund av allvarliga brister i byggnadens konstruktion.",
     "Verksamheterna beräknas vara stängda till och med 31 mars 2027, men kan komma att förlängas.",
     "Ja, från och med onsdag 16 december erbjuder Actic både gym och gruppträning i tillfälliga lokaler hos Fitness Club Center på Bergslagsvägen 19 i Finspång."]},
   {url:"https://www.actic.se/hitta-gym/finspang/grosvad/",canonical:"",
    title:"Gym, simhall & gruppträning - Actic Grosvad Finspång",headings:["Actic Grosvad"],proof:[
     "På grund av omfattande skador i lokalerna kommer hela byggnaden, enligt kommunens första bedömning, att hålla stängt till den 31 mars 2027.",
     "Från och med den onsdag den 16 december erbjuder vi både gym och gruppträning i nya, tillfälliga lokaler, hos Fitness Club Center på Bergslagsvägen 19 i Finspång.",
     "Gruppträningspass bokas som vanligt via Actic-appen."]}
  ],
  note:"Actic erbjuder tillfälligt gym och gruppträning hos Fitness Club Center, Bergslagsvägen 19 i Finspång, sedan 16 december 2026. Gruppträningspass bokas via Actic-appen. Detta är inte Arena Grosvads stängda gym eller simhall. Kontrollera aktuella villkor med Actic.",
  links:[
   {title:"Finspångs kommun – information om tillfälliga träningslokaler",url:"https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd"},
   {title:"Actic Grosvad – tillfällig träningslokal",url:"https://www.actic.se/hitta-gym/finspang/grosvad/"}]}
];
const fits=(s,r)=>s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment===r.environment&&!s.reservationOnly;
export function verifyExactPublicVisitorFacilityPage(html,p){
 let a;try{a=nordicPageFingerprint(html,p.url);}catch{return false;}
 return a.canonical===p.canonical&&a.title===p.title&&a.headings.length===p.headings.length&&
  a.headings.every((h,i)=>h===p.headings[i])&&p.proof.every(v=>a.text.includes(v));
}
const proven=(s,r,now)=>{
 const source=fits(s,r)?s.sources?.visit:undefined,at=Date.parse(source?.checkedAt);
 return source?.url===r.pages[0].url&&s.visit?.notes.includes(r.note)&&
  Number.isFinite(at)&&at<=now?source:undefined;
};
export async function collectExactPublicVisitorFacilityNotes(f,previous,stamp,fetchOfficial,trySource){
 const r=exactPublicVisitorFacilityNotes.find(r=>r.id===f?.id),s=f?.sections?.[0],now=Date.parse(stamp);
 if(!r||f.name!==r.name||f.operator!==r.operator||f.municipalityCode!==r.code||f.sections.length!==1||!fits(s,r)||!Number.isFinite(now))return f;
 const old=[proven(s,r,now),proven(previous,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
 const recent=old&&now-Date.parse(old.checkedAt)<23*3600000;
 const today=stamp.slice(0,10);
 let live;
 if(today>r.reviewBy||r.requiresClosure&&s.closure?.url!==(r.closureUrl??r.site)||r.requiresGymClosure&&!s.closure?.unavailableAmenities?.includes("gym"))live=false;
 else if(!recent){
  const checks=await Promise.all(r.pages.map(p=>trySource(p.url,async()=>verifyExactPublicVisitorFacilityPage(await fetchOfficial(p.url),p))));
  live=checks.some(x=>x===false)?false:checks.every(x=>x===true)?true:undefined;
 }
 const source=live===true?{url:r.pages[0].url,checkedAt:stamp}:
  live===undefined&&old&&now-Date.parse(old.checkedAt)<7*86400000?old:undefined;
 const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==r.note);
 const links=v.links.filter(l=>!r.links.some(x=>l.title===x.title&&l.url===x.url));
 if(source){notes.push(r.note);for(const l of r.links)if(!links.some(x=>x.url===l.url))links.push(l);}
 const sources={...s.sources};
 if(source&&(!sources.visit||sources.visit.url===r.pages[0].url))sources.visit=source;
 else if(!source&&sources.visit?.url===r.pages[0].url&&v.notes.includes(r.note))delete sources.visit;
 if(!source&&!v.notes.includes(r.note))return f;
 return {...f,sections:[{...s,visit:{...v,notes,links},sources}]};
}
