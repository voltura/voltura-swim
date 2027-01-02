import { createHash } from "node:crypto";
import { extractText } from "unpdf";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";

// The municipality's adopted booking rules, TFN-2024-00135 (§31),
// contain an exact equipment inventory on PDF page 15. The validity
// date is a review horizon, not a promise of operational availability.
export const bollnasTowerReview = {
  market:"se",facilityId:"bollnas-simhall",sectionId:"bollnas-simhall",
  key:"divingTower",available:true,
  destination:["Bollnäs simhall","Bollnäs kommun","2183","Bollnäs simhall","Hedgatan 10","indoor",false],
  website:"https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",
  url:"https://bollnas.se/download/18.560286bd190a2659b0a1fdee/1722413542166/Regler%20f%C3%B6r%20lokaler%20och%20bokning%20inom%20Fritidsenheten%20%28inkl.%20bilagor%29.pdf#page=15",
  checkedAt:"2027-01-01T11:04:00.000Z",validTo:"2028-06-30",
  digest:"76db14740985d63b527c4af7f0deddac4efb5b5a21bb863ee683dd9576b93bff",
  proof:"I anslutning till stora bassängen finns hopptorn (3 m) samt enmeterssvikt",
  guidance:"Kommunens anläggningsförteckning i gällande bokningsregler anger ett fast hopptorn på 3 m och en separat enmeterssvikt vid stora bassängen. Kontrollera med simhallen när hoppning är tillåten; dokumentet bekräftar inte aktuella öppettider för hopptornet."
};
// Regional activity inventory Jan 15 2026 explicitly names this pool
// and its sauna. Municipal public advisory notes Sep 14 2026 corroborate
// the pool sauna, independently identified by the same published pool phone.
// https://www.storuman.se/contentassets/75e196c34c864dc58c4a32904e4dd034/minnesanteckningar-2026/motesanteckningar-14-september-2026-pdf.pdf#page=2
// Neither dated record establishes current access or a continuing FaR benefit.
export const storumanSaunaReview = {
  market:"se",facilityId:"storumans-simhall",sectionId:"storumans-simhall",
  key:"sauna",available:true,
  destination:["Storumans simhall","Storumans kommun","2421","Storumans simhall","Norrlandgatan 1","indoor",false],
  website:"https://www.storuman.se/kommun/kultur-fritid/idrott-friluftsliv-och-motion/simhallen-i-storuman/",
  url:"https://regionvasterbotten.se/VLL/Filer/Aktivitetslista%20f%C3%B6r%20S%C3%B6dra%20Lappland%20v%C3%A5ren%202026.pdf#page=8",
  checkedAt:"2027-01-01T11:14:00.000Z",validTo:"2027-03-31",
  digest:"0eeea20189bd112541e2f20f36fd3f1fae8b8eb4dd89726a7c599c66a08578ed",
  proof:"Storuman - simhall FaR-erbjudande Beskrivning Motionssim, vattengympa, bad-vattenlek. Bastu.",
  guidance:"Region Västerbottens aktivitetslista från 15 januari 2026 och kommunens mötesanteckningar från 14 september 2026 dokumenterar bastu vid Storumans simhall. Aktuell bastutillgång, ordinarie öppettider och särskilda FaR-erbjudanden är inte bekräftade. Ny granskning senast 31 mars 2027."
};
const normal = value => String(value??"").normalize("NFC").replace(/\s+/gu," ").trim();
export function verifyBollnasTowerText(pages) {
  if (!Array.isArray(pages) || pages.length !== 26) throw Error("Changed Bollnäs inventory page count");
  const cover=normal(pages[0]), text=normal(pages[14]);
  if (!cover.includes("TFN-2024-00135") ||
      !cover.includes("2024-05-21 § 31") ||
      !cover.includes("Dokumentet gäller till 2028-06-30") ||
      !text.includes("Bollnäs Sporthall Hedgatan 10") ||
      !text.includes("Simhall: I simhallen finns en stor bassäng som mäter 25 x 12 m") ||
      !text.includes(bollnasTowerReview.proof)) throw Error("Changed Bollnäs adopted equipment inventory");
  return text;
}
async function readBollnasPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Bollnäs inventory PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== bollnasTowerReview.digest) throw Error("Changed Bollnäs inventory PDF; review equipment and validity");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyBollnasTowerText(pages)};
}
export function verifyStorumanSaunaText(pages) {
  if (!Array.isArray(pages) || pages.length !== 12) throw Error("Changed Storuman activity inventory page count");
  const cover=normal(pages[0]), text=normal(pages[7]);
  if (!cover.includes("2026-01-15 Aktivitetslista Södra Lappland våren 2026") ||
      !text.includes(storumanSaunaReview.proof) ||
      !text.includes("Kontaktuppgifter 0951-141 50 Plats Ringvägen 2, Storuman") ||
      !text.includes("simhallenstoruman")) throw Error("Changed Storuman activity inventory identity");
  return text;
}
async function readStorumanPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Storuman inventory PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== storumanSaunaReview.digest) throw Error("Changed Storuman inventory PDF; review sauna and date");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyStorumanSaunaText(pages)};
}
// Municipality's November 2026 hall-booking PDF expressly covers HT2026
// and VT2027. The regional RF-SISU autumn catalogue identifies separate
// member and pensioner water-exercise activities at this same hall:
// https://www.rfsisu.se/download/18.6ef210c81a0f13d1b2319ab/1790757037934/%C3%96vertorne%C3%A5%20HT%202026.pdf
// A new municipal weekly allocation is not confirmation of drop-in access.
export const overtorneaClassesReview = {
  market:"se",facilityId:"overtornea-sim-och-sporthall",sectionId:"overtornea-sim-och-sporthall",
  key:"classes",available:true,
  destination:["Övertorneå sim- och sporthall","Övertorneå kommun","2518","Övertorneå sim- och sporthall","Skolvägen 15","indoor",false],
  website:"https://overtornea.se/oppettider/#simhallar",
  url:"https://overtornea.se/wp-content/uploads/2026/11/Overtornea-simhall-ht.-26-vt.-27.pdf#page=1",
  checkedAt:"2027-01-01T12:07:28.866Z",validTo:"2027-05-31",
  digest:"d6654b7d0252462c782c7854a9cd7ef678cbcd4c6a16e96a3ed388aac812e11c",
  proof:"Vattengympa 14:00-15:00",
  guidance:"Kommunens bokningsschema för höstterminen 2026 och vårterminen 2027 visar två schemalagda vattengympapass i Övertorneå simhall. RF-SISU:s förteckning för hösten 2026 beskriver föreningsledd vattengympa och särskild pensionärsvattengympa. Kontrollera aktuell grupp, behörighet, bokning och tider med arrangören; schemat bekräftar inte allmän drop-in eller att ett visst pass genomförs. Ny granskning senast 31 maj 2027."
};
export function verifyOvertorneaClassesText(pages) {
  if (!Array.isArray(pages) || pages.length !== 2) throw Error("Changed Övertorneå schedule page count");
  const text=normal(pages[0]);
  if (!text.includes("SCHEMA ÖVERTORNEÅ SIMHALL HT. 2026 + VT. 2027") ||
      !text.includes("MÅNDAG TISDAG ONSDAG TORSDAG FREDAG LÖRDAG SÖNDAG") ||
      !text.includes(overtorneaClassesReview.proof) || !text.includes("Vattengympa 16:00-17:00")) {
    throw Error("Changed Övertorneå spring water-exercise schedule");
  }
  return text;
}
async function readOvertorneaPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Övertorneå schedule PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== overtorneaClassesReview.digest) throw Error("Changed Övertorneå schedule PDF; review scope and dates");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyOvertorneaClassesText(pages)};
}
// Regional RF-SISU autumn 2026 catalogue identifies the site and
// distinguishes leader activity (level 2) from self-directed swimming.
// The signed municipal protocols confirm a standing Sep–June annual
// programme with leaders and continuation in the Feb 2026 grant:
// https://www.jokkmokk.se/media/giugpkun/protokoll-kof-2025-06-04.pdf#page=14
// https://www.jokkmokk.se/media/b1aitu4l/protokoll-kultur-och-fritidsnaemnden-2026-02-24-signerat.pdf#page=22
export const ostraJokkmokkClassesReview = {
  market:"se",facilityId:"ostra-simhall-jokkmokk",sectionId:"ostra-simhall-jokkmokk",
  key:"classes",available:true,
  destination:["Östra simhall","Jokkmokks kommun","2510","Östra simhall","Kyrkogatan 4","indoor",false],
  website:"https://www.jokkmokk.se/kultur-och-fritid/allmaent-bad-oestra-simhall/",
  url:"https://www.rfsisu.se/download/18.6ef210c81a0f13d1b2319a9/1790757037855/Jokkmokk%20HT%202026.pdf#page=6",
  checkedAt:"2027-01-01T12:07:28.710Z",validTo:"2027-03-31",
  digest:"53419c5d3f943409f0a97991a7c170909c8b921e50f48bca814bceccddb8d988",
  proof:"Jokkmokks simsällskap Vattengympa 2 Östra simhallen",
  guidance:"Jokkmokks simsällskaps ledarledda vattengymnastik beskrivs i kommunens protokoll från 4 juni 2025 som återkommande september–juni och i protokollet från 24 februari 2026 som en mångårig verksamhet. RF-SISU:s höstförteckning 2026 anger Östra simhallen som plats. Fråga föreningen om aktuella vårterminstider, villkor och platser; det är inte ett bekräftat allmänt badpass. Ny granskning senast 31 mars 2027."
};
export function verifyOstraJokkmokkClassesText(pages) {
  if (!Array.isArray(pages) || pages.length !== 8) throw Error("Changed Jokkmokk activity catalogue page count");
  const cover=normal(pages[0]), levels=normal(pages[4]), text=normal(pages[5]);
  if (!cover.includes("Aktivitetskatalog Jokkmokk Höstterminen 2026") ||
      !levels.includes("Nivå 2 Aktiviteterna är bra lämpade för FaR deltagare i aktörernas ordinarie utbud. Alla ledare är inte FaR-utbildade.") ||
      !levels.includes("Nivå 3 Fysisk aktivitet på egen hand.") ||
      !text.includes(ostraJokkmokkClassesReview.proof) || !text.includes("Motionsim 3")) {
    throw Error("Changed Jokkmokk association programme or venue");
  }
  return text;
}
async function readOstraJokkmokkPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Jokkmokk catalogue PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== ostraJokkmokkClassesReview.digest) throw Error("Changed Jokkmokk catalogue PDF; review scope and dates");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyOstraJokkmokkClassesText(pages)};
}
const pdfAmenities=reviewedFilterArticles([bollnasTowerReview], (article,url) => {
  if (url !== bollnasTowerReview.url || article?.digest !== bollnasTowerReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Bollnäs PDF review");
  return article;
}, "swedishAmenities");
const storumanPdfAmenities=reviewedFilterArticles([storumanSaunaReview], (article,url) => {
  if (url !== storumanSaunaReview.url || article?.digest !== storumanSaunaReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Storuman PDF review");
  return article;
}, "swedishAmenities");
const overtorneaPdfAmenities=reviewedFilterArticles([overtorneaClassesReview], (article,url) => {
  if (url !== overtorneaClassesReview.url || article?.digest !== overtorneaClassesReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Övertorneå PDF review");
  return article;
}, "swedishAmenities");
const ostraJokkmokkPdfAmenities=reviewedFilterArticles([ostraJokkmokkClassesReview], (article,url) => {
  if (url !== ostraJokkmokkClassesReview.url || article?.digest !== ostraJokkmokkClassesReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Jokkmokk PDF review");
  return article;
}, "swedishAmenities");
// Municipal 2023 completed-season renovation description; independent local
// reopening article https://ww2.smedstorp.se/index.php/arkiverat/2023-reportage/1516-invigning-av-friluftsbadet
// normalized SHA256 a7bf74a00a095079e6519b16dd90032cc7d9ad78a5c1ab7702c322130cac39bd
// verifies actual reopening after renovation. Current municipality named venue
// verified 2 January 2027, same address and facilities. No water-transfer or
// individual adaptation guarantee.
export const smedstorpAccess153Review={
  market:"se",facilityId:"smedstorpsbadet",sectionId:"smedstorpsbadet",key:"accessible",available:true,
  destination:["Smedstorpsbadet","Tomelilla kommun","1270","Smedstorpsbadet","Kommunalgatan 6","outdoor",false],
  website:"https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html#h-Smedstorpsbadet",
  url:"https://tomelilla.se/download/18.6c8201a718b6a9b83ca15b6f/1698668187738/Gladan_vaar.pdf#page=4",
  checkedAt:"2027-01-02T10:45:45.000Z",validTo:"2027-05-31",
  digest:"4a9db1b866e1ec01a1e3323d27a6575c5475d96387c73f7ab38ba5a22bc4dacf",
  proof:"Hela anläggningen blir nu tillgänglighetsanpassad vilket den inte var fullt ut tidigare.",
  guidance:"Kommunen beskriver tillgänglighetsanpassningen vid den genomförda totalrenoveringen 2023, med nya omklädnings-, dusch- och toalettutrymmen. Återinvigningen genomfördes i juni 2023. Bassänglyft, rullstolsöverföring och individuella hjälpmedel är inte verifierade; kontakta badet före besök. Badet är säsongsstängt."
};
export function verifySmedstorpAccess153Text(pages){
  if(!Array.isArray(pages)||pages.length!==11)throw Error("Changed Smedstorp municipal edition");
  const text=normal(pages[3]);
  if(!text.includes("Smedstorpsbadet har totalrenoverats")||!text.includes(smedstorpAccess153Review.proof)||
     !text.includes("nya byggnader i modulform som även rymmer en offentlig toalett"))throw Error("Changed Smedstorp adaptation evidence");
  return text;
}
async function readSmedstorpAccess153(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>4_000_000||Buffer.from(bytes.subarray(0,5)).toString("ascii")!=="%PDF-")throw Error("Invalid Smedstorp municipal PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if(digest!==smedstorpAccess153Review.digest)throw Error("Changed Smedstorp municipal PDF");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifySmedstorpAccess153Text(pages)};
}
const smedstorpPdfAmenities=reviewedFilterArticles([smedstorpAccess153Review],(article,url)=>{
  if(url!==smedstorpAccess153Review.url||article?.digest!==smedstorpAccess153Review.digest||typeof article.text!=="string")throw Error("Unverified Smedstorp PDF review");
  return article;
},"swedishAmenities");
const conflictChecked="2027-01-01T15:17:42.900Z";
const conflictNote="Bokningsreglerna från 2024 kallar den högre hoppanordningen ett hopptorn (3 m). Kommunens aktuella simhallssida anger i stället sviktar på 1 och 3 m. Fast hoppplattform är därför inte verifierad; kontrollera aktuell utrustning och tillgång med simhallen.";
// Current named municipal page SHA256 21f29c47911fca0b6d0b16c9fdd729321cb520b222f9aefe31d67bdb427691e2.
// Do not promote the historically ambiguous hopptorn wording again.
function retireBollnasTower(facilities,previous,stamp) {
  const r=bollnasTowerReview;
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const f=facilities.find(f=>f.id===r.facilityId&&f.name===name&&f.operator===operator&&f.municipalityCode===municipalityCode);
  const fits=s=>s?.id===r.sectionId&&s.name===sName&&s.address===address&&s.environment===environment&&Boolean(s.reservationOnly)===reservationOnly&&s.website===r.website;
  const s=f?.sections.find(fits);
  if(!s)return false;
  const owned=a=>a?.available===true&&a.source?.url===r.url&&a.validTo===r.validTo&&
    Date.parse(a.source.checkedAt)>=Date.parse(r.checkedAt)&&Date.parse(a.source.checkedAt)<=Date.parse(stamp);
  const previousSection=previous?.get(s.id);
  const current=s.amenities?.divingTower,prior=fits(previousSection)?previousSection.amenities?.divingTower:undefined;
  if(current?.available!=null&&!owned(current))return false;
  // A stale reconstruction of our retired PDF cannot defeat a subsequent
  // independent, exact-site and still-effective observation from last run.
  if(owned(current)&&typeof prior?.available==="boolean"&&prior.source?.url&&prior.source.url!==r.url&&
    Date.parse(prior.source.checkedAt)>Date.parse(conflictChecked)&&Date.parse(prior.source.checkedAt)<=Date.parse(stamp)&&
    (!prior.validTo||prior.validTo>=stamp.slice(0,10))) {
    s.amenities.divingTower=structuredClone(prior);
    return true;
  }
  if(owned(current))s.amenities.divingTower={available:null};
  const notes=s.visit?.notes??[],links=s.visit?.links??[];
  if(!owned(current)&&!owned(prior)&&notes.includes(conflictNote))return false;
  s.visit={...s.visit,notes:[...new Set([...notes,conflictNote])],links:[...links,
    ...[{title:"Bokningsregler 2024",url:r.url},{title:"Aktuell simhallssida",url:r.website}].filter(l=>!links.some(x=>x.url===l.url))]};
  return true;
}
// Kioskvältaren (WWF and Beteendelabbet), May 2026. A direct municipal
// property-officer interview corroborates the exact three regular café leases.
// Native PDF 2027-01-02T10:57:29.449Z, SHA 00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7.
// Only individually listed active indoor public sections are eligible, and
// the reviewed result is limited to this winter. No summer or nearby-building
// inference, nor a claim about temporary kiosks.
export const stockholmWinterCafeReviews = [
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/beckomberga-simhall/ (2027-01-02T10:57:39.018Z raw SHA 2fc07388864e1ea85e8d4813fc70569226341a43e35c07e1093ace8aff191a87).
  {"market":"se","facilityId":"beckomberga-simhall","sectionId":"beckomberga-simhall","key":"cafe","available":false,"destination":["Beckomberga simhall","Stockholms stad","0180","Beckomberga simhall","Söderberga allé 80","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/beckomberga-simhall/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:39.018Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Beckomberga simhall är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/hogdalens-simhall/ (2027-01-02T10:57:49.758Z raw SHA 2c103c84462e9545cdbb1761ccb049624e4e15a093216823c9cd45803caed09d).
  {"market":"se","facilityId":"hogdalens-simhall","sectionId":"hogdalens-simhall","key":"cafe","available":false,"destination":["Högdalens simhall","Stockholms stad","0180","Högdalens simhall","Rangstaplan 2","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/hogdalens-simhall/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:49.758Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Högdalens simhall är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/husbybadet/ (2027-01-02T10:57:49.779Z raw SHA f2c2153f17bcaec2bb9d6d72c8b77bd5ce948e72398f55210921d22015e075f0).
  {"market":"se","facilityId":"husbybadet","sectionId":"husbybadet","key":"cafe","available":false,"destination":["Husbybadet","Stockholms stad","0180","Husbybadet","Edvard Griegsgången 30","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/husbybadet/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:49.779Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Husbybadet är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma. Egen matsäck är tillåten enligt badets besöksregler."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/sandsborgsbadet/ (2027-01-02T10:57:49.905Z raw SHA 1f515b115aa1086dc9e60dedf09d8bec0e6aba8d6ed3aa193292e8e1aba7797b).
  {"market":"se","facilityId":"sandsborgsbadet","sectionId":"sandsborgsbadet","key":"cafe","available":false,"destination":["Sandsborgsbadet","Stockholms stad","0180","Sandsborgsbadet","Dalens Allé 10","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/sandsborgsbadet/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:49.905Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Sandsborgsbadet är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/ (2027-01-02T10:57:49.921Z raw SHA 1c4cf72d1747afcd84ff3ab38eb87fdbd19ed5a08e4511dcfd5e831c8bbe0328).
  {"market":"se","facilityId":"skarholmens-simhall","sectionId":"skarholmens-simhall","key":"cafe","available":false,"destination":["Skärholmens simhall","Stockholms stad","0180","Skärholmens simhall","Bodholmsgången 10","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:49.921Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Skärholmens simhall är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/tensta-simhall/ (2027-01-02T10:57:50.057Z raw SHA 9227f11829aab1a93faef574f522c3baeed5ae1c261ca975dd589ca014473e6b).
  {"market":"se","facilityId":"tensta-simhall","sectionId":"tensta-simhall","key":"cafe","available":false,"destination":["Tensta simhall","Stockholms stad","0180","Tensta simhall","Hagstråket 9","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/tensta-simhall/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=11","checkedAt":"2027-01-02T10:57:50.057Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.","guidance":"Stockholms stad uppger i Kioskvältarens kartläggning 2026 vilka tre kommunala simhallar som har café året runt. Tensta simhall är inte en av dem och den aktuella kommunala besökssidan anger ingen servering. Uppgiften avser ordinarie café under vintern; tillfällig servering kan förekomma."},
  // Exact current municipal identity https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/ (2027-01-02T10:57:50.077Z raw SHA 41474800496a708b327d0b806b2c0fcf6604882d6da2664b3658a000cbdcf84a).
  {"market":"se","facilityId":"vastertorps-simhall","sectionId":"vastertorps-simhall","key":"cafe","available":false,"destination":["Västertorps simhall","Stockholms stad","0180","Västertorps simhall","Personnevägen 90","indoor",false],"website":"https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/","url":"https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=14","checkedAt":"2027-01-02T10:57:50.077Z","validFrom":"2027-01-02","validTo":"2027-03-31","digest":"00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7","proof":"Cafét på Västertorps simhall har exempelvis blivit tvungna att lägga ner eftersom det inte gick ihop ekonomiskt.","guidance":"Enligt Kioskvältarens kartläggning 2026 har Västertorps simhallscafé stängt; den aktuella kommunala sidan presenterar inget nytt café. Kontrollera på nytt inför sommaren."},
];
const stockholmCafeDigest="00188f4f35aade1e709cc32e5016ec6484ba30bce164b9b554268c8ec29c40f7";
const stockholmCafeListProof="Stockholms stad driver sina simhallar själva men hyr ut caféverksamheten i de tre simhallar som har café året runt till enskilda entreprenörer; det gäller Eriksdalsbadet, Åkeshovs simhall och Farsta simhall.";
const stockholmCafeClosedProof="Cafét på Västertorps simhall har exempelvis blivit tvungna att lägga ner eftersom det inte gick ihop ekonomiskt.";
export function verifyStockholmWinterCafeText(pages,url) {
  if (!Array.isArray(pages) || pages.length !== 31 || !normal(pages[0]).includes("KIOSK- VÄLTAREN")) throw Error("Changed Kioskvältaren PDF identity");
  const list=normal(pages[10]),officer=normal(pages[11]),closed=normal(pages[13]);
  if (!list.includes(stockholmCafeListProof) || !officer.includes("Mathias Uhrner, Kundförvaltare för idrottsfastigheter på Fastighetskontoret på Stockholms stad") || !officer.includes("hyreskontrakten som staden har med sina tre simhallscaféer") || !closed.includes(stockholmCafeClosedProof)) throw Error("Changed Stockholm café inventory or source scope");
  if (url === stockholmWinterCafeReviews[0].url) return list;
  if (url === stockholmWinterCafeReviews.at(-1).url) return closed;
  throw Error("Unreviewed Stockholm café PDF page");
}
async function readStockholmWinterCafePdf(bytes,url) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 || Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Kioskvältaren PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== stockholmCafeDigest) throw Error("Changed Kioskvältaren PDF; review scope and season");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyStockholmWinterCafeText(pages,url)};
}
const stockholmCafePdfAmenities=reviewedFilterArticles(stockholmWinterCafeReviews,(article,url)=>{
  if (!stockholmWinterCafeReviews.some(r=>r.url===url) || article?.digest!==stockholmCafeDigest || typeof article.text!=="string") throw Error("Unverified Stockholm café PDF review");
  return article;
},"swedishAmenities");
// Kristianstad's exact adopted 2025–2034 facility inventory, independently
// corroborated by the named Huaröd public swimming-facility record
// https://www.onlineresultat.se/arenas/258 and current municipal operator page.
// The municipal 2026 page names current association management; do not
// treat the plan's prior operator grouping as visitor access.
export const huarodPool156Review={
  market:"se",facilityId:"huarodsbadet",sectionId:"huarodsbadet",key:"hotTub",available:false,
  destination:["Huarödsbadet","Huaröds byalag","1290","Huarödsbadet","Skönabäcksvägen 22","outdoor",false],
  website:"https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/huarodsbadet.4928.html",
  url:"https://www.kristianstad.se/download/18.62f44a1c1961dfe2370535a3/1745414309730/Anl%C3%A4ggningsplan%20idrottsanl%C3%A4ggningar%202025-2034.pdf#page=37",
  checkedAt:"2027-01-02T12:12:00.000Z",validTo:"2027-05-31",
  digest:"70276f1b682a7129d7b825fa843f3bfcc138c1e29b68307ee1bb2a48cde66d65",
  proof:"Huarödsbadet Kantarellbadet 25-meters bassäng 25-meters bassäng Barnbassäng Undervisningsbassäng Omklädningsrumsbyggnad Barnbassäng Litet vattenland Omklädningsrumsbyggnad",
  guidance:"Kommunens anläggningsplan 2025–2034 anger en 25-metersbassäng och en barnbassäng för Huarödsbadet. Den separata simanläggningsförteckningen bekräftar samma två bassänger. Ingen separat varm bubbelpool ingår i det dokumenterade ordinarie badområdet. Badet drivs av Huaröds byalag; kontrollera aktuell säsong."
};
export function verifyHuarodPool156Text(pages){
  if(!Array.isArray(pages)||pages.length!==46||!normal(pages[0]).includes("Anläggningsplan idrottsanläggningar 2025-2034")) throw Error("Changed Kristianstad facility plan identity");
  const text=normal(pages[36]);
  if(!text.includes("De kommunala friluftsbaden innehåller följande faciliteter:")||!text.includes(huarodPool156Review.proof))throw Error("Changed exact Huaröd basin table");
  return text;
}
async function readHuarodPool156(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>4_000_000||Buffer.from(bytes.subarray(0,5)).toString("ascii")!=="%PDF-")throw Error("Invalid Kristianstad facility plan PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if(digest!==huarodPool156Review.digest)throw Error("Changed Kristianstad facility plan edition");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyHuarodPool156Text(pages)};
}
const huarodPdfAmenities=reviewedFilterArticles([huarodPool156Review],(article,url)=>{
  if(url!==huarodPool156Review.url||article?.digest!==huarodPool156Review.digest||typeof article.text!=="string")throw Error("Unverified exact Huaröd facility inventory");
  return article;
},"swedishAmenities");

export const swedishPdfAmenityPages=(...args)=>[...(args[2]<"2027-01-01"?pdfAmenities.pages(...args):[]),...storumanPdfAmenities.pages(...args),...overtorneaPdfAmenities.pages(...args),...ostraJokkmokkPdfAmenities.pages(...args),...smedstorpPdfAmenities.pages(...args),...stockholmCafePdfAmenities.pages(...args),...huarodPdfAmenities.pages(...args)];
export async function refreshSwedishPdfAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
  const b=Date.parse(stamp)<Date.parse(conflictChecked)?await pdfAmenities.refreshSweden(facilities,previousSections,async url => readBollnasPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today):retireBollnasTower(facilities,previousSections,stamp);
  const s=await storumanPdfAmenities.refreshSweden(facilities,previousSections,async url => readStorumanPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  const o=await overtorneaPdfAmenities.refreshSweden(facilities,previousSections,async url => readOvertorneaPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  const j=await ostraJokkmokkPdfAmenities.refreshSweden(facilities,previousSections,async url => readOstraJokkmokkPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  const sm=await smedstorpPdfAmenities.refreshSweden(facilities,previousSections,async url => readSmedstorpAccess153(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  const c=await stockholmCafePdfAmenities.refreshSweden(facilities,previousSections,async url => readStockholmWinterCafePdf(await fetchOfficial(url,"bytes"),url),trySource,stamp,today);
  const h=await huarodPdfAmenities.refreshSweden(facilities,previousSections,async url => readHuarodPool156(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  return b||s||o||j||sm||c||h;
}
