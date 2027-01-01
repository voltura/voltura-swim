import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const id="bollnas-simhall",name="Bollnäs simhall";
export const bollnasAccessOwner="https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall";
export const bollnasAccessHall="https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/hallar-och-idrottsanlaggningar/sporthallar/bollnas-sporthall";
export const bollnasAccessRegion="https://far.regiongavleborg.se/Home/Index/4";
export const bollnasAccessCoordinator="https://bollnas.se/arkiv/nyheter/nyheter/2026-12-08-halsoprojekt-for-seniorer---nu-ar-en-ny-intresseanmalan-oppen";
export const bollnasAccessClub="https://www.bollnassim.com/sida/?ID=275898";
const note="Den gemensamma sim- och sporthallen i Bollnäs anges ha god fysisk tillgänglighet (F) i Region Gävleborgs sammanställning, enligt kommunens uppgifter i augusti 2026. Det gäller tillgängligheten till anläggningen; enskilda anpassningar, framkomligheten inne i bassängrummet och hjälpmedel för att komma ner i vattnet är inte verifierade. Kommunens aktuella besöksadress är Hedgatan 10 (regionens lista anger Hedgatan 1). Kontakta receptionen om dina behov inför besöket.";
const correctedNote=note.replace(" (regionens lista anger Hedgatan 1)","");
const ownNotes=[note,correctedNote];
const links=[
  {title:"Region Gävleborg – fysisk tillgänglighet i Bollnäs sporthall",url:bollnasAccessRegion},
  {title:"Kommunens aktuella sporthall och besöksadress",url:bollnasAccessHall},
  {title:"Bollnäs Simsällskap – gemensam entré",url:bollnasAccessClub},
  {title:"Kommunens samordnare och namngivna sporthallar",url:bollnasAccessCoordinator},
];
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
const emails=x=>x.toLowerCase().match(/[\w.+-]+@bollnas\.se\b/gu)??[];
function fits(s){return s?.id===id&&s.name===name&&s.website===bollnasAccessOwner&&s.environment==="indoor"&&s.address==="Hedgatan 10"&&s.pools?.some(p=>p.name==="Stora bassängen"&&p.length===25)&&s.pools?.some(p=>p.name==="Barnbassängen"&&p.length===12.5);}
export function bollnasAccessRoute(f,s,today){if(f?.id===id&&f.name===name&&f.operator==="Bollnäs kommun"&&f.municipalityCode==="2183"&&f.sections.length===1&&fits(s)&&today<="2027-08-31")return bollnasAccessRegion;}
export function verifyBollnasOwner(html){
  const a=nordicPageFingerprint(html,bollnasAccessOwner);
  return a.canonical===bollnasAccessOwner&&a.title==="Bollnäs simhall | Bollnäs kommun"&&a.headings.includes(name)&&
    a.text.includes("I simhallen finns två bassänger, en 25-metersbassäng med en 3- och 1-meters svikt och en 12,5 meter lång, grund barnbassäng med rutschkana")&&
    a.text.includes("Besöksadress Hedgatan 10 821 32 Bollnäs")&&a.text.includes("Postadress Bollnäs kommun Bollnäs sporthall")&&
    emails(a.text).some(e=>e.startsWith("sporthall."))?a.text:false;
}
export function verifyBollnasHall(html){
  const a=nordicPageFingerprint(html,bollnasAccessHall);
  return a.canonical===bollnasAccessHall&&a.title==="Bollnäs sporthall | Bollnäs kommun"&&a.headings.includes("Bollnäs sporthall")&&
    a.text.includes("Bollnäs Sporthall har två fullstora hallar")&&a.text.includes("Besöksadress Hedgatan 10 821 32 Bollnäs")&&
    a.text.includes("Hitta snabbt")&&emails(a.text).some(e=>e.startsWith("sporthall."))?a.text:false;
}
export function verifyBollnasRegionalAccess(html){
  const $=load(html);$(hidden).remove();
  if(normal($("title").text())!=="Lista aktiviteter - Region Gävleborg"||normal($("h2").text())!=="Bollnäs")return false;
  const text=normal($("body").text());
  if(!["F står för God fysisk tillgänglighet och innebär att:","Det finns inga trappor eller trösklar (i så fall finns ramp eller hiss)","Det finns tillgänglighetsanpassad toalett och omklädningsrum inklusive dusch","Det är god framkomlighet för rollator och rullstol"].every(x=>text.includes(x)))return false;
  const first=$("tr").filter((_,r)=>normal($(r).children("td").first().text())==="Sporthallarna i Bollnäs kommun");
  if(first.length!==1)return false;
  const a=first.children("td"),b=first.next("tr").children("td"),c=first.next("tr").next("tr").children("td"),cell=(r,i)=>normal(r.eq(i).text());
  if(a.length!==7||b.length!==3||c.length!==3||![0,3,4,6].every(i=>a.eq(i).attr("rowspan")==="3")||
    cell(a,1)!=="Arbrå Sporthall Se vårt utbud och tider på www.sporthallen.nu"||cell(a,2)!=="Elevvägen 5 820 10 Arbrå"||
    !cell(a,3).startsWith("F,S,E ?")||
    cell(b,0)!=="Bollnäs sporthall Se vårt utbud och tider på www.sporthallen.nu"||
    !/^Hedgatan (?:1|10) 821 32 Bollnäs$/u.test(cell(b,1))||cell(b,2)!=="Se ovan"||
    cell(c,0)!=="Kilafors sporthall Se vårt utbud och tider på www.sporthallen.nu"||cell(c,1)!=="Skolgatan 1 823 30 Kilafors"||
    !cell(a,6).endsWith("/aug 2026")||!cell(a,6).includes("Exempelvis simning, vattenträning, styrketräning och gruppträningspass."))return false;
  const contact=emails(cell(a,6));
  return contact.length===1?{contact:contact[0],address:cell(b,1)}:false;
}
export function verifyBollnasCoordinator(html,region){
  const a=nordicPageFingerprint(html,bollnasAccessCoordinator);
  return a.canonical===bollnasAccessCoordinator&&a.title==="Hälsoprojekt för seniorer – nu är en ny intresseanmälan öppen | Bollnäs kommun"&&
    a.text.includes("gemensamma aktiviteter genomförs på Bollnäs Sporthall")&&
    a.text.includes("Finns att hämta och lämna in på Bollnäs Sporthall, Arbrå Sporthall och Kilafors Sporthall.")&&emails(a.text).includes(region.contact);
}
export function verifyBollnasClub(html){
  const a=nordicPageFingerprint(html,bollnasAccessClub);
  return a.canonical===bollnasAccessClub&&a.title==="Information till dig som är anmäld till simskola — Bollnäs Simsällskap"&&
    a.text.includes("Sporthallens entré vid kursstarten för att dela ut dessa kort")&&a.text.includes("omklädningsrummen på Bollnäs Simhall")&&
    a.text.includes("följa dem in i simhallen");
}
function independent(s){const a=s?.amenities?.accessible;return a?.source?.url&&a.source.url!==bollnasAccessRegion&&Number.isFinite(Date.parse(a.source.checkedAt));}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===bollnasAccessRegion&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectBollnasBuildingAccess(f,previous,stamp,today,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!fits(s)||f.id!==id||f.name!==name||f.operator!=="Bollnäs kommun"||f.municipalityCode!=="2183"||f.sections.length!==1||!Number.isFinite(now)||independent(s))return f;
  if(fits(previous)&&independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:previous.amenities.accessible}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live,verifiedNote;
  if(!bollnasAccessRoute(f,s,today))live=false;
  else if(!recent){
    const read=async(url,fn)=>{try{return await trySource(url,async()=>fn(await fetchOfficial(url)));}catch{return undefined;}};
    const owner=await read(bollnasAccessOwner,verifyBollnasOwner);
    live=owner===false?false:undefined;
    if(owner){
      const hall=await read(bollnasAccessHall,verifyBollnasHall);
      live=hall===false?false:undefined;
      if(hall){
        live=emails(owner).some(e=>e.startsWith("sporthall.")&&emails(hall).includes(e));
        if(live){
          const region=await read(bollnasAccessRegion,verifyBollnasRegionalAccess);
          live=region===false?false:undefined;
          if(region){
            verifiedNote=region.address.startsWith("Hedgatan 10 ")?correctedNote:note;
            live=await read(bollnasAccessCoordinator,h=>verifyBollnasCoordinator(h,region));
            if(live===true)live=await read(bollnasAccessClub,verifyBollnasClub);
          }
        }
      }
    }
  }
  const value=live===true?{available:true,source:{url:bollnasAccessRegion,checkedAt:stamp},guidance:verifiedNote}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  if(!value&&!prior&&!s.visit?.notes.some(n=>ownNotes.includes(n)))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>!ownNotes.includes(n)),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(value.guidance);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
