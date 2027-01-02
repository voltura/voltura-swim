import { load } from "cheerio";
import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {ullensvangTariffUrl144} from "./norwegian-framsikt-tariff-source.mjs";

export const ullensvangUrl="https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/";
export const ullensvangSchoolUrl="https://ullensvang.kommune.no/tenester/oppvekst-og-utdanning/skule/vare-skular/hauso-skule/skuleruta/";
const editionFrom="2027-01-01", schoolThrough="2027-06-23", reviewThrough="2027-06-30";
const pageAt="2027-01-01T20:19:57.762Z",schoolAt="2027-01-01T20:21:10.081Z";
const norm=value=>String(value??"").normalize("NFC").replace(/\s+/gu," ").trim();
const rows=s=>s.split("\n").map(line=>line.split("|"));
const weekDays=["Måndag","Tysdag","Onsdag","Torsdag","Fredag","Laurdag","Sundag"];
const addressUrl=address=>{const u=new URL("https://api.kartverket.no/adresser/v1/sok");u.searchParams.set("adressetekst",address);u.searchParams.set("kommunenummer","4618");u.searchParams.set("treffPerSide","5");return u.href;};
const brreg=id=>"https://data.brreg.no/enhetsregisteret/api/underenheter/"+id;
export const ullensvangPools=[
 {id:"no-hauso-folkebading",name:"Hauso folkebading",address:"Årekolvegen 9, 5777 Grimo",place:"Hauso skule",
  pin:[60.37500567499152,6.642012235121628],location:addressUrl("Årekolvegen 9"),locationAt:"2027-01-01T20:22:26.873Z",org:"975281787",orgAt:"2027-01-01T20:22:20.135Z",school:true,
  rows:rows(`Dag|Tid|Kven
Måndag|16.30 - 18.15|Familiebading for føresette m/born tom 4. klasse
Måndag|18.30 - 19.45|Helsebading/pensjonistar
Onsdag|17.00 - 18.00|Jenter og gutar (5. - 10. klasse)
Onsdag|kl. 18.15 - 20.15|Damer og menn`),
  extra:"Bassenget held 32 °C måndagar etter kommunen; temperatur andre dagar er ikkje oppgitt.",proof:"Temperaturen i bassenget er 32 grader måndagar."},
 {id:"no-jondal-symjehall",name:"Jondal symjehall",address:"Vik 7, 5627 Jondal",place:"Jondal skule",
  pin:[60.27855654983145,6.253036315542718],location:addressUrl("Vik 7"),locationAt:"2027-01-01T20:22:26.916Z",org:"975281698",orgAt:"2027-01-01T20:22:20.248Z",
  rows:rows(`Dag|Tid|Kven
Tysdag|16:00 - 16:45|Seniorbading
Tysdag|17:00 - 17:45|Familiebading og born f.o.m. 5. klasse
Tysdag|18:00 - 18:45|Familiebading/alle aldrar
Tysdag|20:00 - 21:00|Kvinnebading (Jondal IL)
Torsdag|16:00 - 16:45|Familiebading og born f.o.m. 5. klasse
Torsdag|17:00 - 17:45|Familiebading og born f.o.m. 5. klasse
Torsdag|18:00 - 18:45|Seniorbading og vaksne (16 år +)
Laurdag|13:00 - 13:45|Familiebading (Jondal IL)
Laurdag|14:00 - 14:45|Familiebading/alle aldrar (Jondal IL)`),
  extra:"Jondal IL har eiga kvinnebading tysdag 20–21 og familiebading laurdag kl. 13.00–13.45 og 14.00–14.45. Laurdag har særskild betaling til idrettslaget; kommunale billettar er ikkje stadfesta for klubbøktene. Avvik i feriar er ikkje særskilt oppgitt."},
 {id:"no-kinsarvik-folkebading",name:"Kinsarvik folkebading",address:"Sandvikevegen 16, 5780 Kinsarvik",place:"Kinsarvik skule",
  pin:[60.37370900788144,6.719639803430739],location:addressUrl("Sandvikevegen 16"),locationAt:"2027-01-01T20:22:26.958Z",org:"975289273",orgAt:"2027-01-01T20:22:20.286Z",school:true,
  rows:rows(`Dag|Tid|Kven
Tysdag|17.00 - 18.00|Familiebading
Tysdag|18.15 - 19.00|Skuleungdom frå 5. klasse
Tysdag|19.15 - 20.00|Mosjonistar
Torsdag|17.00 - 18.00|Familiebading
Torsdag|18.15 - 19.00|Mosjonistar
Torsdag|19.00 - 19.45|Trening`),
  extra:"Badestove for damer i partalsveker og menn i oddetalsveker; avklar tidspunkt og adgang. Torsdag 19.00–19.45 er merka trening, ikkje stadfesta ordinær drop-in.",sauna:"Damer partalsveker|Menn oddeltalsveker"},
 {id:"no-odda-folkebad",name:"Odda folkebad",address:"Bygdarbøen 2, 5750 Odda",place:"Odda folkebad",
  pin:[60.0657348958907,6.546176957209537],location:addressUrl("Bygdarbøen 2"),locationAt:"2027-01-01T20:22:27.006Z",org:"978606539",orgAt:"2027-01-01T20:22:20.323Z",
  rows:rows(`Dag|Tid|Kva/Kven
Måndag|14.15 - 17.30|Vaksne
Måndag|17.45 - 19.00|Helsesportgruppa
Måndag|17.30 - 19.30|Badestove er open for alle. Huset stengjer kl. 20.00.
Tysdag|13.00 - 16.00|Vaksne
Tysdag|16.00 - 19.15|Familie/barn
Onsdag|14.15 - 16.30|Roleg svømming for vaksne
Onsdag|16.30 - 19.30|Vaksne
Torsdag|07.00 - 08.00|Vaksne
Torsdag|13.00 - 14.00|Pensjonistsymjing
Torsdag|14.00 - 15.00|Vassgym
Torsdag|15.00 - 16.00|Vaksne
Torsdag|16.00 - 19.15|Familie/barn
Fredag|14.00 - 17.00|Familie/barn
Fredag|17.00 - 19.30|Vaksne
Laurdag|07.30 - 10.30|Vaksne
Laurdag|11.00 - 14.00|Familie/barn`),
  extra:"Måndag 17.45–19.00 er Helsesportgruppa, måndag 17.30–19.30 er badestova open for alle. Torsdag 14–15 er vassgym. Stadfest adgang og vilkår for særskilde aktivitetar.",sauna:"Badestove er open for alle.",classes:"Vassgym torsdag kl. 14–15 etter kommunen. Avklar adgang og betaling for gruppetreninga."},
 {id:"no-roldal-folkebading",name:"Røldal folkebading",address:"Seimsvegen 1, 5760 Røldal",place:"Røldal skule",
  pin:[59.83200497920221,6.813713722470362],location:addressUrl("Seimsvegen 1"),locationAt:"2027-01-01T20:22:27.048Z",org:"975281736",orgAt:"2027-01-01T20:22:20.364Z",school:true,
  rows:rows(`Dag|Tid|Kven
Tysdag|kl. 09.00 - 10.00|Vassgymnastikk
Tysdag|kl. 18.00 - 19.00|8. - 10. klasse
Tysdag|kl. 19.00 - 20.00|3. - 7. klasse (1. + 2. klasse)
Onsdag|kl. 18.00 - 19.30|Symjing (over 16 år)
Torsdag|kl. 17.00 - 18.00|Barnehage (1. + 2. klasse)`),
  extra:"Vassgymnastikk tysdag kl. 09–10. Born til og med 4. klasse må vera saman med ein vaksen. Born i 1. og 2. klasse kan velga tysdag eller torsdag etter tryggleik i bassenget.",classes:"Vassgymnastikk tysdag kl. 09–10 etter kommunen. Avklar adgang og betaling for gruppetreninga."},
 {id:"no-skare-folkebading",name:"Skare folkebading",address:"Tjøreskarv, 5763 Skare",place:"Skare barneskule",
  pin:[59.931171,6.596606],location:ullensvangUrl,locationAt:"2027-01-01T20:18:00Z",org:"875281712",orgAt:"2027-01-01T20:22:20.401Z",school:true,
  rows:rows(`Dag|Tid|For kven
Tysdag|16:30 - 18:30|Familie
Tysdag|18:30 - 19:30|Barn og ungdom frå 5. klasse
Tysdag|19:30 - 20:30|Vaksen`),
  extra:"Badestove for herrer i oddetalsveker og damer i partalsveker; avklar tidspunkt og adgang.",sauna:"Herrer oddetalsveker|Damer partalsveker"}
];
export const ullensvangTariffRows=rows(`Pris|Enkeltbillett|Årskort|Klippekort (10 klipp)
Barn (1. klasse til fylte 16 år)|kr. 45,-|kr. 270,-|kr. 180,-
Vaksen|kr. 90,-|kr. 540,-|kr. 360,-
Honnør|kr. 65,-|kr. 390,-|kr. 260,-
Familie (2 vaksne og 2 barn)|kr. 200,-|kr. 1 350,-|kr. 800,-`);
export const ullensvangAdoptedRows144=rows(`Pris|Enkeltbillett|Årskort|Klippekort (10 klipp)
Barn (1. klasse til fylte 16 år)|kr. 50,-|kr. 300,-|kr. 200,-
Vaksen|kr. 100,-|kr. 600,-|kr. 400,-
Honnør|kr. 70,-|kr. 420,-|kr. 280,-
Familie (2 vaksne og 2 barn)|kr. 220,-|kr. 1 400,-|kr. 880,-`);
export const ullensvangSchoolRows=rows(`Januar|Ty.|5. januar|Fyrste barnehage- og skuledag etter jul
Mars|Veke 9|1. - 5. mars|Vinterferie for skulane
Mars|Fr.|19. mars|Siste skuledag før påske
Mars|Veke 12|22. - 29. mars|Påskeferie
Mars|Ty.|30. mars|Fyrste skuledag etter påske
Mai|To.|6. mai|Kristi himmelfartsdag. Skule/barnehage/SFO stengt
Mai|Fr.|7. mai|Elevfridag i grunnskulen
Mai|Må.|17. mai|Grunnlovsdagen og 2. pinsedag. Elevefridag i grunnskulen
Juni|On.|23. juni|Siste skuledag før sommarferien`);
const holidayProof=["Måndag 21. desember","Torsdag 24. desember: Stengt","Torsdag 31. desember: Stengt","Fredag 1. januar: Stengt","Laurdag 2. januar:","kl. 07.30 - 10.30: Vaksne","kl. 11.00 - 14.00: Familie/barn"];
const tableRows=($,table)=>$(table).find("tr").map((_,r)=>[$(r).find("th,td").map((__,c)=>norm($(c).text())).get()]).get();
const exactTable=($,scope,expected,only=false)=>{
 const candidates=scope.find("table").filter((_,t)=>only||(!$(t).parents("[hidden],[inert],[aria-hidden=true i]").length&&
   JSON.stringify(tableRows($,t)[0])===JSON.stringify(expected[0])));
 return candidates.length===1&&JSON.stringify(tableRows($,candidates[0]))===JSON.stringify(expected);
};
const visibleButton=($,root,label)=>root.find("button[aria-controls][aria-expanded]").filter((_,e)=>norm($(e).text())===label&&
  !$(e).is("[hidden],[inert],[aria-hidden=true i]")&&!$(e).parentsUntil(root,"script,template,noscript,[inert],[aria-hidden=true i]").length);
const panelFor=($,root,label)=>{
  const button=visibleButton($,root,label),id=button.attr("aria-controls");
  if(button.length!==1||!id||!/^[a-zA-Z0-9_-]+$/u.test(id))return $();
  return $("[id]").filter((_,e)=>$(e).attr("id")===id);
};
function pageIdentity($,title,heading,url){
 const canonical=$("head link[rel=canonical]");
 const headings=$("h1").toArray().map(e=>norm($(e).text()));
 return norm($("head title").text())===title&&headings.length>0&&headings.length<=2&&headings.every(h=>h===heading)&&
  (canonical.length===0||canonical.length===1&&canonical.attr("href")===url)&&!$("meta[http-equiv=refresh i]").length;
}
export function verifyUllensvangPublicPage(html,r){
 if(typeof html!=="string")return null;
 const $=load(html);
 if(!pageIdentity($,"Folkebading - Ullensvang kommune","Folkebading",ullensvangUrl))return null;
 const panel=panelFor($,$("body"),r.name);
 if(panel.length!==1||!exactTable($,panel,r.rows,true))return null;
 const text=norm(panel.text());
 if(/(?:folkebadet|symjehallen|bassenget) (?:er|held) (?:mellombels |midlertidig )?steng[td](?: for tida| inntil vidare| på ubestemt tid| på grunn av)/iu.test(text))return null;
 if(r.school&&!text.includes("Følgjer skuleruta"))return null;
 if(r.proof&&!text.includes(r.proof))return null;
 if(r.id==="no-jondal-symjehall"&&(!text.includes("Laurdagsbading Jondal IL")||!text.includes("Årskort, klippekort og bading tysdag og torsdag")))return null;
 if(r.id==="no-roldal-folkebading"&&(!text.includes("Born til og med 4. klasse må vera i følgje med ein vaksen.")||!text.includes("Born i 1. og 2. kan velga")))return null;
 const terms=norm($("body").text()).includes("Årskort gjeld i 1 år frå den datoen du kjøper det og gir adgang til alle bassenga i kommunen.")&&
  norm($("body").text()).includes("Barn under skulealder har gratis inngang.")&&norm($("body").text()).includes("Det same har familiar i introduksjonsprogram.")&&norm($("body").text()).includes("Barn nr. 3 får halv pris.");
 const tariff=terms&&exactTable($,$("body"),ullensvangTariffRows);
 const adoptedTariff=terms&&exactTable($,$("body"),ullensvangAdoptedRows144);
 let holiday=false;
 if(r.id==="no-odda-folkebad"){
  const special=panelFor($,panel,"Opningstider Odda folkebad i julevekene (veke 52-53)");
  const t=norm(special.text().replace(/\s+/gu," "));
  holiday=special.length===1&&holidayProof.every(p=>t.includes(p));
 }
 // Verify the exact named public panel, not generic programme terms elsewhere.
 return {tariff,adoptedTariff,holiday,sauna:!r.sauna||r.sauna.split("|").every(phrase=>text.includes(phrase))||r.id==="no-odda-folkebad"&&r.rows.some(row=>row[2]?.startsWith(r.sauna))};
}
export function verifyUllensvangSchool(html){
 if(typeof html!=="string")return false;const $=load(html);
 if(!pageIdentity($,"Skule- og feriedagar - Ullensvang kommune","Skule- og feriedagar",ullensvangSchoolUrl)||!norm($("body").text()).includes("Barnehage- og skuleruta 2026 - 2027"))return false;
 return $("table").filter((_,e)=>{const a=tableRows($,e);return ullensvangSchoolRows.every(r=>a.some(x=>JSON.stringify(x)===JSON.stringify(r)));}).length===1;
}
export function ullensvangInEdition(stamp){
 return Number.isFinite(Date.parse(stamp))&&Date.parse(stamp)>=Date.parse(pageAt)&&stamp.slice(0,10)<=reviewThrough;
}
export function ullensvangVenue(market,f,s=f?.sections?.[0]){
 return market==="no"&&f?.operator==="Ullensvang kommune"&&f.municipalityCode==="4618"&&f.sections?.length===1
  ?ullensvangPools.find(r=>f.id===r.id&&f.name===r.name&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===ullensvangUrl&&s.environment==="indoor"&&s.location?.[0]===r.pin[0]&&s.location?.[1]===r.pin[1]):undefined;
}
const minute=t=>{const [h,m]=t.split(/[.:]/u).map(Number);return h*60+m;};
function hoursFor(r,stamp){
 const week=Array.from({length:7},()=>[]);
 for(const [day,time,note] of r.rows.slice(1)){
  if(/Jondal IL|Helsesportgruppa|Badestove|Vassgym|^Trening$/u.test(note))continue;
  const [start,end]=time.replace(/^kl\. /u,"").split(" - ").map(minute);
  const restricted=!/Familie|alle aldrar/u.test(note);
  week[weekDays.indexOf(day)].push({start,end,note,...(restricted?{restricted:true}:{})});
 }
 return [{label:"Publikumsbading",kind:"swim",facilityOnly:true,week,validFrom:r.school?"2027-01-05":editionFrom,validTo:r.school?schoolThrough:reviewThrough,
  notes:[r.school?"Følgjer skuleruta 2026–2027; sjå særskilde aktivitetar og målgrupper.":"Ordinær publisert vekeplan; avklar eventuelle avvik og særskilde aktivitetar.",r.extra],source:{url:ullensvangUrl,checkedAt:stamp}}];
}
function exceptionsFor(r,holiday){
 const closed=(from,to)=>({from,to,kind:"swim",label:"Publikumsbading",intervals:[]});
 if(r.school)return [closed("2027-01-01","2027-01-04"),closed("2027-03-01","2027-03-05"),closed("2027-03-22","2027-03-29"),closed("2027-05-06","2027-05-07"),closed("2027-05-17","2027-05-17")];
 return r.id==="no-odda-folkebad"&&holiday?[closed("2027-01-01","2027-01-01"),{from:"2027-01-02",to:"2027-01-02",kind:"swim",label:"Publikumsbading",intervals:[{start:450,end:630,note:"Vaksne",restricted:true},{start:660,end:840,note:"Familie/barn"}]}]:[];
}
const admissionFor=r=>[
 {title:"Kommunal folkebading",scope:r.id==="no-jondal-symjehall"?"Kommunal tysdags- og torsdagsbading; ikkje Jondal IL sine separate økter":"Ordinær kommunal folkebading; særskilde aktivitetar ikkje stadfesta",
  prices:["Barn frå 1. klasse til fylte 16 år 45 kr","Vaksen 90 kr","Honnør 65 kr","Familie (2 vaksne og 2 barn) 200 kr","Barn under skulealder gratis","Familiar i introduksjonsprogram gratis"],
  terms:["Barn nr. 3 i familien får halv pris. Årskort gjeld i eitt år og gir adgang til alle dei kommunale bassenga."]},
 {title:"Årskort",scope:r.id==="no-jondal-symjehall"?"Kommunal folkebading; ikkje stadfesta for Jondal IL sine eigne økter":"Kommunal folkebading i Ullensvang",prices:["Barn 270 kr","Vaksen 540 kr","Honnør 390 kr","Familie (2 vaksne og 2 barn) 1 350 kr"],terms:["Gjeld i eitt år frå kjøpsdato på alle kommunale basseng."]},
 {title:"Klippekort (10 klipp)",scope:r.id==="no-jondal-symjehall"?"Kommunal folkebading; ikkje stadfesta for Jondal IL sine eigne økter":"Kommunal folkebading i Ullensvang",prices:["Barn 180 kr","Vaksen 360 kr","Honnør 260 kr","Familie (2 vaksne og 2 barn) 800 kr"],terms:[]}
];
export const ullensvangAdopted144={
  url:ullensvangTariffUrl144,
  checkedAt:"2027-01-02T06:43:15.755Z",
  digest:"bf3588a9aa8cae49d05e7d115a7b85b109fef5e72ce5974b0708897af5e51319",
  // The actual municipal source displayed the exact 2026 values on its
  // ordinary folkebading page. The current adopted 2027 fee list supplies
  // the revised figures; the named operator panels supply the scope only.
  // Never apply course, Aquajog, vassgym or rental rates to unspecified
  // venues. The finite collection review ends with the original season.
  until:"2027-06-30T22:00:00Z",
  budget:"https://pub.framsikt.net/2027/ullensvang/bm-2027-kommunestyret_sitt_vedtak_27-30#/generic/summary/budprp?scrollTo=BudPrp-BudgetProposalText&returnScrollId=%23frontPageCentralChap0",
  mismatch:"Ved kontroll 2. januar 2027 viste kommunen si side for folkebading framleis dei tidlegare satsane. Dette er dei vedtekne 2027-satsane i gebyrlista; avklar ved betaling."
};
const adoptedOffers144=r=>{
 const old=admissionFor(r),note=ullensvangAdopted144.mismatch;
 return [
  {...old[0],prices:["Barn frå 1. klasse til fylte 16 år 50 kr","Vaksen 100 kr","Honnør 70 kr","Familie (2 vaksne og 2 barn) 220 kr","Barn under skulealder gratis","Familiar i introduksjonsprogram gratis"],terms:[...old[0].terms,note]},
  {...old[1],prices:["Barn 300 kr","Vaksen 600 kr","Honnør 420 kr","Familie (2 vaksne og 2 barn) 1 400 kr"],terms:[...old[1].terms,note]},
  {...old[2],prices:["Barn 200 kr","Vaksen 400 kr","Honnør 280 kr","Familie (2 vaksne og 2 barn) 880 kr"],terms:[...old[2].terms,note]}
 ];
};
const isAdoptedPhase144=stamp=>Number.isFinite(Date.parse(stamp))&&Date.parse(stamp)>=Date.parse(ullensvangAdopted144.checkedAt);
function receiptRows144(rows,url,offers){
 const relevant=rows.filter(a=>a.url===url&&offers.some(o=>o.title===a.title));
 return relevant.length===3&&offers.every(o=>relevant.filter(a=>a.title===o.title&&same(a,{...o,url,checkedAt:a.checkedAt})&&Number.isFinite(Date.parse(a.checkedAt))&&Date.parse(a.checkedAt)>=Date.parse(url===ullensvangUrl?pageAt:ullensvangAdopted144.checkedAt)).length===1)?relevant:null;
}
export function applyUllensvangAdopted144(r,s,stamp,verifiedBytes){
 const a=ullensvangAdopted144,at=Date.parse(stamp);
 if(!ullensvangPools.includes(r)||s?.id!==r.id||s.name!==r.name||s.website!==ullensvangUrl||s.address!==r.address||
    s.environment!=="indoor"||!same(s.location,r.pin)||!isAdoptedPhase144(stamp)||at>=Date.parse(a.until)||!Array.isArray(s.visit?.links))return false;
 const old=s.admission??[],oldOffers=admissionFor(r),newOffers=adoptedOffers144(r);
 const legacy=receiptRows144(old,ullensvangUrl,oldOffers),adopted=receiptRows144(old,a.url,newOffers);
 if(!legacy&&!adopted)return false;
 if(old.some(row=>[ullensvangUrl,a.url].includes(row.url)&&oldOffers.some(o=>o.title===row.title)&&!legacy?.includes(row)&&!adopted?.includes(row)))return false;
 // Exact previous three rows only, preserving independently sourced offers
 // and their source ownership. If the adopted table changes or fails to
 // load, never re-stamp it or resurrect the old amounts.
 const live=(typeof verifiedBytes==="string"||Buffer.isBuffer(verifiedBytes))&&createHash("sha256").update(verifiedBytes).digest("hex")===a.digest;
 const prior=adopted?.map(row=>row.checkedAt).sort().at(-1);
 const checkedAt=live?stamp:prior??a.checkedAt;
 if(!legacy&&checkedAt===prior)return false;
 const replacement=newOffers.map(o=>({...o,url:a.url,checkedAt}));
 s.admission=[...old.filter(row=>!legacy?.includes(row)&&!adopted?.includes(row)),...replacement];
 if(!s.sources.admission||[ullensvangUrl,a.url].includes(s.sources.admission.url))s.sources.admission={url:a.url,checkedAt};
 for(const [title,url]of [["Kommunen si vedtekne gebyrliste 2027",a.url],["Kommunestyret sitt budsjettvedtak 2027",a.budget],["Kommunens folkebading",ullensvangUrl]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
export function reviewUllensvangAdopted144(market,f,s,entry,stamp){
 const r=ullensvangVenue(market,f,s);
 if(!r||ullensvangVenue(market,entry?.facility,entry?.section)!==r)return false;
 return applyUllensvangAdopted144(r,s,stamp);
}
const notesFor=r=>[r.school?"Folkebadinga følgjer skuleruta. Fyrste skuledag etter jul er 5. januar 2027; sjå publisert vekeplan og eventuelle avvik.":"Publisert ordinær vekeplan. Sjekk eventuelle endringar hos kommunen.",r.extra];
function applyExact(r,s,stamp,{tariff,adoptedTariff,holiday,sauna},school,adoptedBytes){
 const source={url:ullensvangUrl,checkedAt:stamp},canHours=!r.school||school;
 // Do not replace independent facts/operating notices.
 const ownGroup=h=>h.label==="Publikumsbading"&&h.kind==="swim";
 if(canHours&&!s.hours.some(h=>ownGroup(h)&&h.source?.url!==ullensvangUrl)){
  s.hours=[...s.hours.filter(h=>!ownGroup(h)),...hoursFor(r,stamp)];
  const previous=s.exceptions??[],next=exceptionsFor(r,holiday);
  const key=e=>[e.from,e.to,e.kind,e.label].join("|");
  const applied=next.filter(e=>!previous.some(p=>key(p)===key(e)&&(p.unconfirmed||p.intervals.length===0&&e.intervals.length>0)));
  const keys=new Set(applied.map(key));
  s.exceptions=[...previous.filter(e=>!keys.has(key(e))),...applied];
  if(!s.sources.hours?.url||s.sources.hours.url===ullensvangUrl)s.sources.hours=source;
  if(r.school&&(!s.sources.hoursSupplement||s.sources.hoursSupplement.url===ullensvangSchoolUrl))
   s.sources.hoursSupplement={url:ullensvangSchoolUrl,checkedAt:stamp};
 }
 if(tariff&&!isAdoptedPhase144(stamp)){
  const offers=admissionFor(r),titles=new Set(offers.map(a=>a.title));
  s.admission=[...(s.admission??[]).filter(a=>a.url!==ullensvangUrl||!titles.has(a.title)),...offers.map(a=>({...a,...source}))];
  if(!s.sources.admission||s.sources.admission.url===ullensvangUrl)s.sources.admission=source;
 }
 for(const [key,guidance]of [["sauna",sauna&&r.sauna?r.extra:undefined],["classes",r.classes]]){
  const current=s.amenities[key];
  if(guidance&&(current?.available==null&&!current?.source||current?.available===true&&current.source?.url===ullensvangUrl)){
   s.amenities[key]={available:true,source,validTo:r.school?schoolThrough:reviewThrough,guidance};
  }
 }
 s.visit??={notes:[],links:[]};for(const note of notesFor(r))if(!s.visit.notes.includes(note))s.visit.notes.push(note);
 for(const link of [{title:"Kommunens folkebading",url:ullensvangUrl},...(r.school?[{title:"Kommunens skulerute 2026–2027",url:ullensvangSchoolUrl}]:[])]){
  if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 }
 if((!r.school||school)&&(!s.sources.visit||s.sources.visit.url===ullensvangUrl))s.sources.visit=source;
 if(isAdoptedPhase144(stamp)&&(tariff||adoptedTariff))applyUllensvangAdopted144(r,s,stamp,adoptedBytes);
 return true;
}
export function applyUllensvang(r,s,stamp,html,schoolHtml,adoptedBytes){
 if(!r||s.id!==r.id||s.name!==r.name||s.website!==ullensvangUrl||s.address!==r.address||s.environment!=="indoor"||
   s.location?.[0]!==r.pin[0]||s.location?.[1]!==r.pin[1]||!ullensvangInEdition(stamp))return false;
 const verified=verifyUllensvangPublicPage(html,r);if(!verified)return false;
 // Odda's exact 2026/27 holiday panel is required while January 1–2 are relevant.
 if(r.id==="no-odda-folkebad"&&stamp.slice(0,10)<="2027-01-02"&&!verified.holiday)return false;
 return applyExact(r,s,stamp,verified,!r.school||verifyUllensvangSchool(schoolHtml),adoptedBytes);
}
export function ullensvangReviewedSeed(){
 return ullensvangPools.map(r=>{
  const facts={url:ullensvangUrl,checkedAt:pageAt};
  const s={id:r.id,name:r.name,website:ullensvangUrl,environment:"indoor",address:r.address,location:r.pin,hours:[],holidays:[],exceptions:[],notices:[],
   pools:[],amenities:Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}])),schedules:[],booking:[],
   sources:{facts,directory:{url:brreg(r.org),checkedAt:r.orgAt},location:{url:r.location,checkedAt:r.locationAt},hours:{...facts,checkedAt:""}},
   visit:{notes:[],links:[{title:"Offisielt registrert anlegg",url:brreg(r.org)},{title:"Offisiell adresse eller kommunalt kart",url:r.location}]}};
  applyExact(r,s,pageAt,{tariff:true,holiday:r.id==="no-odda-folkebad",sauna:true},true);
  if(r.school)s.sources.hoursSupplement={url:ullensvangSchoolUrl,checkedAt:schoolAt};
  return {id:r.id,name:r.name,municipality:"Ullensvang",municipalityCode:"4618",operator:"Ullensvang kommune",directory:ullensvangUrl,sections:[s]};
 });
}
