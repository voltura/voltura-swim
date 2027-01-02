import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Sveriges Radio 2011-09-19 reports the municipal school chief's plan and
// identifies both Svappavaara and Vittangi pools as 12.5 metres. The current
// named municipality page shows the original short indoor basin in a 2020
// photo after the documented 2019 renovation including ventilation.
// Kiruna annual report 2019 p47 (native bytes SHA256
// c52dc0882841bceaf00817de0d710cda3797554872a4dd3000b1549ce182afde),
// describes renovation and expected reopening in 2020, no pool resizing.
// Nominal historic length only; the picture is not used to measure it.
const id="vittangi-simhall",name="Vittangi simhall",operator="Kiruna kommun";
const website="https://kiruna.se/uppleva--gora/idrott-motion-och-friluftsliv/simhallar/vittangi-simhall.html";
const archive="https://www.sverigesradio.se/artikel/4702501";
const renovation="https://kiruna.se/download/18.5d3536b6174bf0dceb671e0/1601361544575/arsredovisning-2019.pdf#page=47";
const photoPath="/images/200.22bd3f5d17597b58e4e31c/1604827125119/Vittangi%20simhall%20.png",photo=new URL(photoPath,website).href;
const checkedAt="2027-01-02T14:35:00.000Z",validTo="2027-12-31";
const note="Vittangis simbassäng angavs till 12,5 meter i Sveriges Radios rapportering om Kiruna kommuns skolbad 2011. Kommunens aktuella badhusbild från 2020 visar den mindre inomhusbassängen efter 2019 års renovering, där bland annat ventilationen byttes. Måttet är historiskt dokumenterat och nominellt, inte en ny kontrollmätning.";
const links=[{title:"Sveriges Radio – Vittangis bassänglängd, september 2011",url:archive},{title:"Aktuell information och bild från Kiruna kommun",url:website},{title:"Kiruna årsredovisning 2019, renovering av Vittangi badhus",url:renovation}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading,tag){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical&&a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||$(tag).filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1)throw Error("Changed Vittangi exact source identity");
 return {$,a};
}
export function verifyVittangiCurrent161(ownerHtml,articleHtml){
 // Native normalized 2027-01-02 municipal 9c05aef637661cbab6273d864e9931bf09e9ed65ddb37ac900dbd194e4760f55;
 // Sveriges Radio c9da7b7b50bd5bd372b5a2ad5d8c87e191db28675a8ccb8a98fdaf39811cdcc7.
 const {$,a}=page(ownerHtml,website,"Vittangi simhall - Kiruna kommun","Vittangi simhall","h1");
 const {$:m,a:ma}=page(articleHtml,archive,"Eleverna får ingen simundervisning | Sveriges Radio","Eleverna får ingen simundervisning","h1");
 const relevant=m("p").filter((_,e)=>!m(e).closest(hidden).length&&norm(m(e).clone().find(hidden).remove().end().text()).includes("Den tanke som finns är att Kirunas skolelever ska bussas till just Svappavaara och Vittangi. Där finns bassänger som är 12,5 meter."));
 if(!a.text.includes("Välkommen till simhallen i Vittangi")||!a.text.includes("Öppettider Vittangi simhall")||
 $('img[src="'+photoPath+'"][alt^="Vittangi simhall"]').filter((_,e)=>!$(e).closest(hidden).length).length!==1||
 /(?:nybyggd|nybyggda|ombyggd|ersatt|bytt ut).{0,30}(?:bassäng|pool)/iu.test(a.text)||
 relevant.length!==1||!ma.text.includes("skolchefen i Kiruna, Peter Nordmark"))throw Error("Changed Vittangi exact historical length or present footprint");
 return true;
}
export function verifyVittangiPhoto161(bytes){
 // Reviewed official image on the current venue page, after 2019 ventilation work.
 if(!(bytes instanceof Uint8Array)||bytes.length!==1805997||Buffer.from(bytes.subarray(0,8)).toString("hex")!=="89504e470d0a1a0a"||createHash("sha256").update(bytes).digest("hex")!=="436d2a19b4f286d72737e3f7d154e52b5a1b2d85406f2387a7431aa2580138d2")throw Error("Changed reviewed Vittangi pool image");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode==="2584"&&f.sections?.length===1&&s.name===name&&s.website===website&&s.address==="Kirunavägen 22"&&s.environment==="indoor"&&JSON.stringify(s.location)===JSON.stringify([67.677583,21.638706])&&s.pools?.length===1&&s.pools[0].name==="Simbassängen"&&s.pools[0].kind==="lap"&&(s.pools[0].quantity??1)===1;
const own=s=>s?.sources?.poolMeasurements?.url===archive&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===12.5&&s.pools?.[0]?.swimLength===undefined&&s.pools?.[0]?.width===undefined&&s.pools?.[0]?.depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function vittangiGeometryRoute161(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?archive:undefined;}
export async function refreshVittangiGeometry161(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s))return false;
 const p=previous?.get(id),old=matches(f,p)?p:undefined;
 const remove=()=>{if(!own(s))return false;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return true;};
 if(today>validTo)return remove();
 if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(website,async()=>{const [current,description,image]=await Promise.all([fetchOfficial(website),fetchOfficial(archive),fetchOfficial(photo,"bytes")]);try{verifyVittangiCurrent161(current,description);verifyVittangiPhoto161(image);return true;}catch{mismatch=true;throw Error("Changed current Vittangi exact footprint evidence");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>30*86400000)return remove();
 }
 s.pools[0].length=12.5;s.sources.poolMeasurements={url:archive,checkedAt:verified};
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const vittangiGeometryReceipt161={archive,checkedAt,validTo};
