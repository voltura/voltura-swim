import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Felix Innergård, En skolkavalkad (1979), vol144, ISBN 91-85130-17-6,
// former Nordmaling school's chief, pp100–101: visited in March 1975
// and specifically reports a 25-metre pool beside the central school
// facilities. TAM official catalogue verifies original publication
// identity, readable transcription at doczz (archive route moved).
// Mirena official 2024 brochure, reference list p7, documents the
// Hammarhallen Nordmaling basin lining project 2011. Current municipal
// site keeps exact same central school-campus pool, and the newer
// independent bath listing explicitly names 25m. Nominal length only.
const id="hammarhallens-simhall",name="Hammarhallens simhall",operator="Nordmalings kommun";
const website="https://webb.nordmaling.se/aktiv/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/hammarhallen-sim--och-sporthall";
const canonicalOwner="https://www.nordmaling.se/aktiv/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/hammarhallen-sim--och-sporthall";
const listing="https://www.allabadplatser.se/a/vasterbottens-lan/nordmaling/hammarhallen/2962/";
const archive="https://doczz.net/doc/7125427/ladda-ned---tam";
const catalogue="https://tam-arkiv.se/kunskap/facklig-historia/organisation-fsuh/";
const lining="https://fliphtml5.com/shvoq/utwa/Mirena_Broschyr_2024_v44/";
const checkedAt="2027-01-02T14:42:00.000Z",validTo="2027-12-31";
const note="Simbassängen har nominell längd 25 meter enligt den aktuella badplatsbeskrivningen. Den tidigare skolchefen Felix Innergård dokumenterade också en 25-metersbassäng vid Nordmalings centrala skolområde vid sitt besök 1975 (En skolkavalkad, 1979). Bassängentreprenörens referenslista anger Hammarhallen som beklädnadsprojekt 2011. Måttet är inte en ny kontrollmätning.";
const links=[{title:"Aktuell badplatsbeskrivning av Hammarhallen",url:listing},{title:"Nordmalings kommun – Hammarhallen",url:website},{title:"Felix Innergård, En skolkavalkad 1979, sidor 100–101",url:archive},{title:"TAM-Arkiv – originalpublikationens katalog",url:catalogue},{title:"Mirenas referenslista – bassängbeklädnad 2011",url:lining}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading,tag,canonical=url){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==canonical||$("base,meta[http-equiv=refresh i]").length||$(tag).filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Hammarhallen exact source identity");
 return {$,a};
}
export function verifyHammarCurrent162(ownerHtml,listingHtml,catalogueHtml){
 // Current native normalized owner ef169d25f9fe9840c6a6ebc8f3b38f3f2ef55ac8028f19590a786072948bdc13;
 // listing 6084a8de482c2fe81d763ab1adbdd14cc212bf1d757239c62d382d28681b472d;
 // original publication catalogue 3c4f0471054bb01954be645b9ec2bdc12fda19fcc58f42c34979b5e72c2c8e83.
 const {$,a}=page(ownerHtml,website,"Hammarhallen, sim- och sporthall | Nordmalings kommun","Hammarhallen, sim- och sporthall","h1",canonicalOwner);
 const {$:l}=page(listingHtml,listing,"Hammarhallen på Allabadplatser.se","Hammarhallen","h1");
 const {$:c}=page(catalogueHtml,catalogue,"FSUH - TAM-Arkiv","FSUH — Föreningen för svensk undervisningshistoria","h1");
 const link=c('a[href="https://tam-arkiv.se/document/asu-144-en-skolkavalkad-1979/"]').filter((_,e)=>!c(e).closest(hidden).length&&norm(c(e).text())==="ÅSU 144. En skolkavalkad (1979)");
 if($("p").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).clone().find(hidden).remove().end().text()).includes("Hammarhallen är en idrotts- och simanläggning belägen i centrala Nordmaling - nära Artediskolan, Kyrkovallens skola, Levarskolan samt Nordmalings bibliotek.")).length!==1||
 !a.text.includes("För dig med funktionshinder finns en lyftstol som hjälper dig ner i bassängen på den grunda delen.")||
 /(?:nybyggd|nybyggda|ombyggd|ersatt|bytt ut).{0,30}(?:bassäng|pool)/iu.test(a.text)||
 l("p").filter((_,e)=>!l(e).closest(hidden).length&&norm(l(e).clone().find(hidden).remove().end().text()).includes("Badplats Hammarhallen ligger i Nordmaling i Västerbottens län. Hammarhallen är ett kommunalt badhus med 25 meters motionsbassäng.")).length!==1||link.length!==1)
  throw Error("Changed Hammarhallen exact current nominal length or school-campus identity");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode==="2401"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Kungsvägen 29"&&s.environment==="indoor"&&JSON.stringify(s.location)===JSON.stringify([63.568166,19.504591])&&s.pools?.length===1&&s.pools[0].name==="Simbassäng"&&s.pools[0].kind==="lap"&&(s.pools[0].quantity??1)===1;
const own=s=>s?.sources?.poolMeasurements?.url===listing&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===25&&s.pools?.[0]?.swimLength===undefined&&s.pools?.[0]?.width===undefined&&s.pools?.[0]?.depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function hammarGeometryRoute162(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?listing:undefined;}
export async function refreshHammarGeometry162(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(website,async()=>{const [current,description,original]=await Promise.all([fetchOfficial(website),fetchOfficial(listing),fetchOfficial(catalogue)]);try{verifyHammarCurrent162(current,description,original);return true;}catch{mismatch=true;throw Error("Changed current Hammarhallen exact footprint evidence");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=25;s.sources.poolMeasurements={url:listing,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const hammarGeometryReceipt162={archive,listing,checkedAt,validTo};
