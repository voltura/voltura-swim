import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const avropa="https://www.avropa.se/ramavtal/ramavtalsomraden/rese--och-motestjanster/hotelltjanster/",print="https://www.avropa.se/HotelConferenceAgreementPage/ShowAccessibility/",elite="https://www.elite.se/";
const raw=[
 {id:"vana-spa-borlange",name:"Vana Spa Borlänge",city:"Borlänge",municipalityCode:"2081",address:"Stationsgatan 1",environment:"indoor",hotel:"Elite Hotel Brage",contractHotel:"Elite Hotell Brage",contractId:"23.3-15031-2024-008",contractAddress:"Stationsgatan 1-3 784 33 Borlänge",contractHeading:"Dalarnas län - Borlänge",category:4,contractPath:"dalarnas-lan/borlange/borlange---behovskategori-42/",printId:1073708,spaPath:"vana-spa/borlange/vana-spa-borlange/",spaTitle:"Vana Spa i Borlänge | Spahotell & Avkoppling | Elite Hotels",spaHeading:"Vana Spa i Borlänge",spaEvidence:["Välkommen till Vana Spa på Elite Hotel Brage i Borlänge!","Spaentré Ansiktsbehandlingar Kroppsbehandlingar Massage"],hotelPath:"hotell/borlange/elite-hotel-brage-borlange/",hotelTitle:"Hotell Dalarna - Elite Hotel Brage i Borlänge | Elite Hotels",hotelHeading:"Elite Hotel Brage, Borlänge",hotelEvidence:["På hotellet finns även den uppskattade gastropuben The Bishops Arms och Vana Spa som erbjuder bastu, kallbad, gym och lyxiga behandlingar."]},
 {id:"vana-spa-eskilstuna",name:"Vana Spa Eskilstuna",city:"Eskilstuna",municipalityCode:"0484",address:"Hamngatan 11",environment:"indoor",hotel:"Elite Stadshotellet Eskilstuna",contractId:"23.3-15032-2024-002",contractAddress:"Hamngatan 11 632 20 Eskilstuna",contractHeading:"Södermanlands län - Eskilstuna",category:5,contractPath:"sodermanlands-lan/eskilstuna/eskilstuna---behovskategori-5/",printId:1073402,spaPath:"vana-spa/eskilstuna/vana-spa-eskilstuna/",spaTitle:"Vana Spa i Eskilstuna | Lyxigt Spahotell & Total Avkoppling",spaHeading:"Vana Spa i Eskilstuna",spaEvidence:["Välkommen till nya Vana Spa på Elite Stadshotellet i Eskilstuna.","Spaentré Ansiktsbehandling Kroppsbehandling Massage"],hotelPath:"hotell/eskilstuna/elite-stadshotellet-eskilstuna/",hotelTitle:"Hotell Eskilstuna - Boka Elite Stadshotellet | Elite Hotels",hotelHeading:"Elite Stadshotellet, Eskilstuna",hotelEvidence:["Hamngatan 11, 632 18 Eskilstuna","I hotellet hittar du även Vana Spa Eskilstuna","entré till Vana Spa separat"]},
 {id:"vana-spa-kiruna",name:"Vana Spa Kiruna",city:"Kiruna",municipalityCode:"2584",address:"Torggatan 5",environment:"mixed",hotel:"Elite Hotel Frost",contractId:"23.3-15031-2024-092",contractAddress:"Torggatan 5 981 30 Kiruna",contractHeading:"Norrbottens län - Kiruna",category:4,contractPath:"norrbottens-lan/kiruna2/kiruna---behovskategori-4/",printId:1073833,spaPath:"vana-spa/kiruna/vana-spa-i-kiruna/",spaTitle:"Vana Spa i Kiruna | Spahotell & Avkoppling | Elite Hotels",spaHeading:"Vana Spa i Kiruna",spaEvidence:["Välkommen till Vana Spa på Elite Hotel Frost, en avkopplande oas på hotellets högsta våning, plan 7.","Boka spaentré"],hotelPath:"hotell/kiruna/elite-hotel-frost/",hotelTitle:"Hotell Kiruna - Upptäck Elite Hotel Kiruna | Elite Hotels",hotelHeading:"Elite Hotel Frost",hotelEvidence:["Torggatan 5, 981 30 Kiruna","På översta våningen finns Vana Spa – en naturlig del av hotellet"]},
 {id:"vana-spa-skelleftea",name:"Vana Spa Skellefteå",city:"Skellefteå",municipalityCode:"2482",address:"Torggatan 3",environment:"outdoor",hotel:"The Wood Hotel by Elite",contractId:"23.3-15031-2024-158",contractAddress:"Torggatan 3 931 32 Skellefteå",contractHeading:"Västerbottens län - Skellefteå",category:4,contractPath:"vasterbottens-lan/skelleftea2/skelleftea---behovskategori-4/",printId:1073927,spaPath:"vana-spa/skelleftea/vana-spa-skelleftea/",spaTitle:"Vana Spa i Skellefteå | Spahotell & Avkoppling",spaHeading:"Vana Spa i Skellefteå",spaEvidence:["Välkommen till Vana Spa på The Wood Hotel by Elite, Skellefteå","spaupplevelse från 20:e våningen","Du behöver inte vara gäst på hotellet för att besöka oss."],hotelPath:"hotell/skelleftea/the-wood-hotel-by-elite-skelleftea/",hotelTitle:"Hotell Skellefteå - Boka The Wood Hotel by Elite | Elite.se",hotelHeading:"The Wood Hotel by Elite, Skellefteå",hotelEvidence:["Torggatan 3, 931 32 Skellefteå","Vana Spa"]},
 {id:"vana-spa-vasastan",name:"Vana Spa Vasastan",city:"Stockholm",municipalityCode:"0180",address:"S:t Eriksgatan 115",environment:"indoor",hotel:"Elite Palace Hotel",contractId:"23.3-15031-2024-212",contractAddress:"S:t Eriksgatan 115 113 43 Stockholm",contractHeading:"Stockholms län - Stockholm - Zon 8: Vasastan Norr",category:4,contractPath:"stockholms-lan/stockholm/stockholm-zon-8---behovskategori-4/",printId:1073955,spaPath:"vana-spa/stockholm/vana-spa-vasastan/",spaTitle:"Vana Spa i Vasastan | Spahotell & Avkoppling | Elite Hotels",spaHeading:"Vana Spa i Vasastan",spaEvidence:["Boka Dagspa","Vana Spa i Vasastan"],hotelPath:"hotell/stockholm/elite-palace-hotel-stockholm/",hotelTitle:"Elite Palace Hotel, Stockholm | Hotell i Vasastan",hotelHeading:"Elite Palace Hotel, Stockholm",hotelEvidence:["I hotellet finns italienska restaurang Panza, gastropuben The Bishops Arms och Vana spa med bastubad, gym och välgörande behandlingar."]}
];
// Exact independent contract and owner identity for each site; no network-wide inference.
// Borlänge contract calls the same supplier "Elite Hotell Brage" and address 1-3;
// Eskilstuna operator and contract use different postcodes but the same named hotel/street.
export const vanaBuildingRules=raw.map(r=>({...r,site:elite+r.spaPath,hotelUrl:elite+r.hotelPath,regional:avropa+r.contractPath,url:print+r.printId+"/false/"}));
const byId=new Map(vanaBuildingRules.map(r=>[r.id,r]));
const normalize=s=>String(s??"").replace(/\s+/gu," ").trim();
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
export function verifyVanaBuildingDeclaration(html,r){
  const $=load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  if($("h1").length!==1||normalize($("h1").text())!==r.hotel||!normalize($("body").text()).includes("Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat"))return false;
  const affirmative=(r.conference?[r.conference.passage,
    "automatisk dörröppnare (huvudentré)?",r.conference.parking,
    "fri passage till matsal/restaurang för person som använder rullstol?",
    "personhiss för person som använder rullstol?"]:rows);
  const expected=[...affirmative.map(label=>[label,"Ja"]),...(r.declarationNo??[]).map(label=>[label,"Nej"])];
  return expected.every(([label,value])=>{
    const row=$("div").filter((_,e)=>$(e).children().length===0&&normalize($(e).text())===label);
    return row.length===1&&row.parent().children().length===2&&normalize(row.next().text())===value;
  });
}
export function verifyVanaBuildingContract(html,r){
  const a=nordicPageFingerprint(html,r.regional);
  const heading=r.contractHeading+(r.conference?" Helpension - "+r.conference.size:" Behovskategori "+r.category);
  const period=r.conference?("Avtalsperiod "+r.conference.start+" - "+r.conference.end):"Avtalsperiod 2026-07-01 - 2030-06-30";
  if(a.canonical&&a.canonical!==r.regional||a.title!==r.contractHeading+" - Avropa.se"||a.headings.length!==1||a.headings[0]!==heading||
    !a.text.includes(period)||!a.text.includes((r.contractHotel??r.hotel)+" Avtal: "+r.contractId+" "+r.contractAddress))return false;
  const $=load(html);
  $("script,style,noscript,template").remove();
  const link=$("a[href='/HotelConferenceAgreementPage/ShowAccessibility/"+r.printId+"/false/']");
  return link.length===1&&link.parents().toArray().some(e=>normalize($(e).text()).startsWith("Tillgänglighet "+r.hotel+" Visa utskriftsvänlig version"));
}
function exactPage(html,url,title,heading,evidence,allowAbsentCanonical=false,allowIdenticalDuplicateCanonical=false){
  // Selma Spa publishes two identical canonical tags. Opt in only for that
  // exact source, and never accept conflicting or additional canonicals.
  if(allowIdenticalDuplicateCanonical){
    const $=load(html),links=$("head link[rel~=canonical i]");
    if(links.length===2&&links.toArray().every(e=>$(e).attr("href")===url)){links.last().remove();html=$.html();}
  }
  const a=nordicPageFingerprint(html,url);
  const sameHeadings=Array.isArray(heading)?a.headings.length===heading.length&&heading.every((x,i)=>a.headings[i]===x):
    typeof heading==="object"?a.headings[0]===heading.primary&&(a.headings.length===1||a.headings.length===2&&a.headings[1].startsWith(heading.optionalPrefix)):
    a.headings.length===1&&a.headings[0]===heading;
  return (a.canonical===url||allowAbsentCanonical&&!a.canonical)&&a.title===title&&sameHeadings&&evidence.every(s=>a.text.includes(s))&&!unavailable.test(a.text);
}
export function verifyVanaBuildingSpa(html,r){return exactPage(html,r.spaUrl??r.site,r.spaTitle,r.spaHeading,r.spaEvidence,r.spaAllowAbsentCanonical===true,r.spaAllowIdenticalDuplicateCanonical===true);}
export function verifyVanaBuildingHotel(html,r){return exactPage(html,r.hotelUrl,r.hotelTitle,r.hotelHeading,r.hotelEvidence,r.hotelAllowAbsentCanonical===true,r.hotelAllowIdenticalDuplicateCanonical===true);}
function fits(s,r){return s?.id===r.id&&s.name===r.name&&s.website===r.site&&s.address===r.address&&s.environment===r.environment;}
function identity(f,s,r){return f?.id===r.id&&f.name===r.name&&f.operator===(r.operator??"Vana Spa by Elite Hotels")&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&fits(s,r);}
function owned(s,r,now){const a=fits(s,r)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return (a?.available===true||r.buildingAccessOnly&&a?.available===null)&&a.source?.url===r.url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s,r){const a=fits(s,r)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==r.url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
const guidance=r=>r.conference?(r.guidanceSubject??r.hotel)+" har i sitt gällande statliga konferensavtal bekräftat tillgänglig väg från parkeringen till huvudentrén, automatisk entrédörr, fri passage med rullstol till restaurangen och personhiss för rullstol. Uppgifterna avser den gemensamma hotellbyggnaden och entrén; tillgänglig väg till spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.":(r.guidanceSubject??r.hotel+", som rymmer "+r.name+",")+" har i sitt gällande statliga hotellavtal bekräftat tillgänglig väg från parkeringen till huvudentrén, automatisk entrédörr, passage med rullstol i allmänna hotellutrymmen och hiss med minst 90 cm dörrbredd. Uppgifterna avser hotellets byggnad och entré; tillgänglig väg till spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.";
export async function collectVanaBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  return collectDeclaredBuildingAccess(f,previous,stamp,fetchOfficial,trySource,byId.get(f?.id));
}
export async function collectDeclaredBuildingAccess(f,previous,stamp,fetchOfficial,trySource,r){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!r||!identity(f,s,r)||!Number.isFinite(now)||independent(s,r))return f;
  if(independent(previous,r))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous,r)}}]};
  const prior=[owned(s,r,now),owned(previous,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const active=r.conference?now>=Date.parse(r.conference.start+"T00:00:00Z")&&now<Date.parse(r.conference.end+"T00:00:00Z")+86400000:now>=Date.parse("2026-07-01T00:00:00Z")&&now<Date.parse("2030-07-01T00:00:00Z");
  const recent=active&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000;
  let live=active?undefined:false;
  if(active&&!recent){
    for(const [u,verify] of [[r.regional,verifyVanaBuildingContract],[r.url,verifyVanaBuildingDeclaration],[r.hotelUrl,verifyVanaBuildingHotel],[r.spaUrl??r.site,verifyVanaBuildingSpa],...(r.extraPages??[]).map(p=>[p.url,html=>exactPage(html,p.url,p.title,p.heading,p.evidence,p.allowAbsentCanonical===true,p.allowIdenticalDuplicateCanonical===true)])]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html,r)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const note=r.declarationGuidance??guidance(r),links=[{title:"Avropa – hotellets tillgänglighetsdeklaration",url:r.url},{title:"Avropa – gällande "+(r.conference?"konferensavtal":"hotellavtal")+" i "+r.city,url:r.regional},...(r.extraLinks??[])];
  const value=live===true?{available:true,source:{url:r.url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<14*86400000?{...prior}:undefined;
  if(value&&r.buildingAccessOnly){value.available=null;delete value.guidance;}
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);if(r.partialAccessNote&&!notes.includes(r.partialAccessNote))notes.push(r.partialAccessNote);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,r,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
