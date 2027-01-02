import {exactFrederik160FourthPool} from "./danish-frederik160.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T23:23:00Z";
const rows=[
 {
 "sectionId": "dk-grindsted-svoemmehal",
 "website": "https://www.magion.dk/svoemmehallen/",
 "destination": [
  "Grindsted Svømmehal",
  "",
  "530",
  "Grindsted Svømmehal",
  "Tinghusgade 11A, 7200 Grindsted",
  "indoor",
  false
 ],
 "poolNames": [
  "25m bassin 25x12.5",
  "Legebassin 12x6",
  "Opvarmet børnebassin/soppeområde",
  "Varmtvandsbassin"
 ],
 "url": "https://www.netavisengrindsted.dk/2025/09/01/sanders-historiske-hjoerne-grindsted-ny-friluftsbad/",
 "validTo": "2027-04-30",
 "checkedAt": "2027-01-01T23:23:00Z",
 "pages": [
  [
   "https://www.magion.dk/svoemmehallen/",
   "e6b712eac6eaa98ca6ee86880cd24cecb0e164a83650a729faf9d70703380dd3"
  ],
  [
   "https://www.netavisengrindsted.dk/2025/09/01/sanders-historiske-hjoerne-grindsted-ny-friluftsbad/",
   "d2dc6e22d0821da3e9a8c672e2fe76fe885e22d3325a0e4619ff712c1be0da84"
  ],
  [
   "https://db.dk/bladartikel/bibliotek-med-bazargade-i-magion/",
   "2e2d2ecc7e9575124ef36558206141810c97a6936e70f2f8cbde2439585c7ae2"
  ],
  [
   "https://www.netavisengrindsted.dk/2022/10/04/den-18-oktober-fra-kl-07-13-afbrydes-al-stroem-til-magion-og-magion-biblioteket-og-borgerservice/",
   "0464264d7ffda644102dd1318b1bcac853d60dbe899b723ad3fa8e4a8087ec62"
  ]
 ],
 "amenities": {
  "hotTub": "Den aktuelle MAGION-beskrivelse gennemgår fire bassiner: 25-meterbassinet, legebassinet, det opvarmede børnebassin med soppeområde og varmtvandsbassinet til træning. Den beskriver også et separat dampbad med sæder. Lokalhistorisk gennemgang fra 2025 dokumenterer det oprindelige 25-meterbassin og undervisningsbassinet med soppeområde; en uafhængig omtale af det færdige MAGION fra 2012 dokumenterer to tilføjede varmtvandsbassiner. Operatørens meddelelse gengivet i lokalavisen 2022 identificerer varmtvandsbassinet og børnebassinet i den nye del. Det samlede billede svarer til de fire aktuelt dokumenterede bassiner."
 },
 "amenityGuidance": {
  "hotTub": "MAGIONs dokumenterede almindelige svømmehal i Grindsted har fire bassiner, herunder varmtvandsbassin til træning og opvarmet børnebassin, samt et separat dampbad med sæder. Der er ikke et særskilt varmt spabad i denne bassinbestand. Dette siger ikke noget om andre faciliteter eller om den aktuelle drift under vedligeholdelse."
 },
 "absent": [
  "hotTub"
 ]
},
 {
 "sectionId": "dk-frederikssund-svoemmehal",
 "website": "https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider",
 "destination": [
  "Frederikssund Svømmehal",
  "Frederikssund Idrætsanlæg",
  "250",
  "Frederikssund Svømmehal",
  "Kornvænget 2c, 3600 Frederikssund",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin",
  "Familiebassin",
  "Wellnessbassin"
 ],
 "url": "https://www.koebenhavnsautomatsalg.dk/cases",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T23:28:00Z",
 "pages": [
  [
   "https://idraet.frederikssund.dk/Svoemmehaller/boernefoedselsdag",
   "43e0c6d50eb657fbaab12322a49945e761387460d14bd637817c108f9e46916e"
  ],
  [
   "https://idraet.frederikssund.dk/Svoemmehaller/Faciliteter",
   "33b917610690e724b6a01d5497b5b08bf0b1a2f4aa62131a5dfc6f0c91a61b22"
  ],
  [
   "https://stadsarkivet.frederikssund.dk/media/dcb499d0-a3a5-4388-822a-75cc3055fc77/AdbC4Q/Diverse%20institutioner/Stadsarkivet%20for%20Frederikssund%20Kommune/Dokumenter/Kilder%20p%C3%A5%20nettet/Frederikssund%20Kommune%202007-/5.2.1_FR-Kom_2007-/4.1.2_Udvalg_raad_naevn/Kultur%20og%20fritidsudvalget%202007-2009%20og%202018-/2020/Fritids-%20og%20Kulturudvalget_2020-09-10_Referat.pdf",
   "05b3496b19b79b2d273b7c1704370f7ead4118bfc29a94c79ca54437f7a43fc9",
   "pdf",
   294940
  ],
  [
   "https://www.koebenhavnsautomatsalg.dk/cases",
   "8c8eea93bbec06073b2aa9cb42fa1cd0425a729edfddcce7c5f1e071586c0456"
  ]
 ],
 "amenities": {
  "cafe": "Kommunens åbningsorientering fra september 2020 dokumenterer, at den nye svømmehal ved åbningen ikke havde salg af mad eller drikke, og automater var under overvejelse; en fremtidig kiosk/café afhang af idrætsbyens udbygning og kundegrundlag. Den aktuelle kommunale side skelner udtrykkeligt mellem et loungelokale til medbragt mad i Frederikssund og caféen i Slangerup. Den nuværende facilitetsbeskrivelse nævner den tilknyttede café alene ved Slangerup. Den installerende leverandørs aktuelle case dokumenterer selvbetjente kaffe- og snackautomater i Frederikssund Svømmehal."
 },
 "amenityGuidance": {
  "cafe": "I den dokumenterede almindelige Frederikssund Svømmehal er der ikke en særskilt bemandet café. Der er leverandørdokumenterede selvbetjeningsautomater til kaffe, drikkevarer og snacks; tjek aktuel drift med hallen. Loungelokalet kan reserveres til medbragt mad ved børnefødselsdage. Slangerup Svømmehal har sin egen café, som ikke ligger i Frederikssund Svømmehal."
 },
 "absent": [
  "cafe"
 ]
},
{
 "sectionId": "dk-kastrup-sobad",
 "website": "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/kastrup-sobad/",
 "destination": [
  "Kastrup Søbad",
  "Tårnby Kommune",
  "185",
  "Kastrup Søbad",
  "Amager Strandvej 301, 2770 Kastrup",
  "outdoor",
  false
 ],
 "poolNames": [
  "Afgrænset søbad i Øresund"
 ],
 "url": "https://arkitekturitrae.dk/projekt/kastrup-sobad/",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T23:40:00Z",
 "pages": [
  [
   "https://www.oplevtaarnby.dk/brugbyen/kastrups%C3%B8bad/1350",
   "9583d096912f75ed870a295a0ca805562d18e8b17f1b228b0e68495ebc5935a4"
  ],
  [
   "https://arkitekturitrae.dk/projekt/kastrup-sobad/",
   "434e4c099abe89bc3328b19016183375b58cfd1c6a20587a01aec3384d4f95b4"
  ],
  [
   "https://eumiesawards.com/heritageobject/kastrup-sea-bath/",
   "3af20eccada8d144c6d2cc8e4a63acc55b88b43e28aaf73276c59c2b4c624310"
  ],
  [
   "https://www.taarnbybladet.dk/i-dag-aabner-ny-sauna-paa-kastrup-lystbaadehavn/",
   "f4b5cf6962583f9692450ef458aa3e57efd1f1299e89a4e62671427a435c3488"
  ],
  [
   "https://klubud.dk/vare/vinterbadning-primitiv-sauna-amager/",
   "ace9c200d26eb2730053c133111430c41ba9e95fdeb8f74bdb90ae49d3d683a3"
  ]
 ],
 "amenities": {
  "sauna": "Den aktuelle kommunale beskrivelse identificerer det cirkulære søbad med omklædning og toiletter. To uafhængige kilder til det færdige arkitektprojekt dokumenterer hele anlægget: cirkulært åbent bad, adgangsbro og servicebygning med toiletter og omklædning. Den kommunale pressemeddelelse fra november 2026 beskriver den nyåbnede, særskilte sauna i Kastrup Lystbådehavn. En tidligere arrangeret primitiv saunaaktivitet beskriver en selvbygget midlertidig teltsauna på stranden med mødested nord for søbadet."
 },
 "amenityGuidance": {
  "sauna": "Selve det dokumenterede cirkulære Kastrup Søbad har ikke en fast sauna. Kastrup Lystbådehavns særskilt beliggende sauna har egen adgang; dette er ikke en vurdering af strandens midlertidige, mobile eller foreningsdrevne saunaaktiviteter."
 },
 "absent": [
  "sauna"
 ]
},
{
 "sectionId": "dk-sydthy-svoemmebad",
 "website": "https://www.sydthy-svbad.dk/",
 "destination": [
  "Sydthy Svømmebad",
  "Sydthy Svømmebad",
  "787",
  "Sydthy Svømmebad",
  "Idrætsvej 5, 7760 Hurup",
  "indoor",
  false
 ],
 "poolNames": [
  "Det store svømme- og springbassin",
  "Varmtvandsbassin",
  "Babybassin",
  "Undervisnings-/børnebassin",
  "Grottebassin",
  "Koldtvandsbassin"
 ],
 "url": "https://cdn.ast.dk/ankestyrelsen/media/16226/260_Thisted_Kommune_-_Udtalelse_-_En_kommunes_drift_af_et_kurbad.pdf",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T23:45:00Z",
 "pages": [
  [
   "https://www.sydthy-svbad.dk/faciliteter-sydthy-svoemmebad",
   "18a951e2feaf9a52c50a54583dbfd18006675e13ce664d52fd5ab0ca9d2d19ad"
  ],
  [
   "https://godadgang.dk/faktaark/sydthy-svoemmebad-9804",
   "dadd232237dcf56f844bb5c51bb35e2fc773824e826780514c089bd53018d087"
  ],
  [
   "https://cdn.ast.dk/ankestyrelsen/media/16226/260_Thisted_Kommune_-_Udtalelse_-_En_kommunes_drift_af_et_kurbad.pdf",
   "bf33a1c2cb6499093a3eb00a7c40260cdead86507131c160632f45e1321b8d07",
   "pdf",
   219868
  ],
  [
   "https://sportogfitness.dk/jylland/hurup/",
   "753b368102878fa1778b9cba1e273de5a5f0c161a7668d7f3a4853ac9bf35702"
  ]
 ],
 "amenities": {
  "gym": "Den aktuelle operatør gennemgår de dokumenterede almindelige bassiner, sauna, dampbad og omklædning. Den uafhængige fysisk registrerede adgangsoversigt kortlægger billetområde med toiletter i forhallen, café, omklædning og bassiner. Ankestyrelsens tilsynsudtalelse fra januar 2024 afgrænser hele den kommunale svømmebadsdrift fra det særskilte Sydthy Kurbad og bekræfter bassin- og badefaciliteterne, inklusive de aktuelle grotte- og strandbadsbassiner. Det særskilte motionscenter Sport og Fitness Hurup ligger ifølge sin aktuelle operatør i Hurup Hallerne på Idrætsvej 7 med egen indgang og adgangsordning."
 },
 "amenityGuidance": {
  "gym": "Det dokumenterede almindelige Sydthy Svømmebad på Idrætsvej 5 har ikke et særskilt tørt fitnesscenter med træningsudstyr. Sport og Fitness Hurup i Hurup Hallerne på Idrætsvej 7 har egen adgang; dette gælder alene svømmebadets almindelige gæsteområde, ikke det særskilte Sydthy Kurbad eller andre nabofaciliteter."
 },
 "absent": [
  "gym"
 ]
}
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical128Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical128Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical128Tuples[r.sectionId])),danishScopedPhysical128ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
async function checkedPage(rule,fetchImpl){
 const [url,digest,type,size]=rule;
 if(type==="pdf"){const b=await readNordicVisitorDocument(url,fetchImpl);if(b.length!==size||hash(b)!==digest)throw Error("Changed exact physical document "+url);return b;}
 const html=await fetchNordicSource(url,{fetchImpl,retries:0});
 const p=nordicPageFingerprint(html,url);
 if(p.digest!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical128(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[];for(const page of r.pages){await checkedPage(page,fetchImpl);d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical128Readers=new Map(danishScopedPhysical128Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical128(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical128(section,review,source){
 const r=danishScopedPhysical128Reviews.find(x=>x.sectionId===section.id);
 // The established exact Grindsted identity binds the pool entrance (11A) to the centre postal address (15).
 const exactAddress=section.address===r?.destination[4]||(section.id==="dk-grindsted-svoemmehal"&&r?.destination[4]==="Tinghusgade 11A, 7200 Grindsted"&&section.address==="Tinghusgade 15, 7200 Grindsted");
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||!(section.website===r.website)||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if((section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)&&!exactFrederik160FourthPool(section))return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical128ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
