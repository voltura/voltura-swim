import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Native signed municipal decision §45, 2025-09-17, p7 (exact bytes
// SHA256 below). The current municipality course page and local club
// independently retain the Iggesund-only allocation and refer younger
// swimmers to that municipal programme; its separate pool is now paused.
const source="https://hudiksvall.se/rest-api/graph-service/preview?currentPageId=4.3622320515aa42f89705f32&documentId=01BIVRHKECVOFCCVJLLVAKA75RAMGKWXQW&fileType=pdf&name=KFN+2025-09-17.pdf#page=7";
const programme="https://hudiksvall.se/Sidor/Uppleva-och-gora/Bada/Aktiviteter-pa-badhusen/Babysim-och-minisim.html";
const club="https://www.hudiksim.com/sida/?ID=448734";
const checkedAt="2027-01-02T14:30:00.000Z",validTo="2027-03-31";
const normal=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const rows=[
 ["delsbo-simhall","Delsbo simhall","Finngatan 2","Delsbo-simhall.html"],
 ["hudik-bad-relax","Hudik bad & relax","Kyrkogatan 9 B","Hudik-bad--relax.html"]
];
const base="https://hudiksvall.se/Sidor/Uppleva-och-gora/Bada/Vara-badhus/";
const guidance="Kommunens kultur- och fritidsnämnd avslog förslaget om babysim i Delsbo 17 september 2025 (§45) och anger att kommunens baby- och minisim är samlat på Iggesundsbadet. Den aktuella kommunala kursinformationen och Hudiksvalls Simsällskap hänvisar yngre barn till den kommunala verksamheten; Iggesunds lilla bassäng är för närvarande stängd. Uppgiften avser det dokumenterade ordinarie kursutbudet, inte ett förbud mot familjebad eller privat bokning.";
const matches=(f,s,row)=>f?.id===row[0]&&s?.id===row[0]&&f.name===row[1]&&f.operator==="Hudiksvalls kommun"&&f.municipalityCode==="2184"&&s.name===row[1]&&s.address===row[2]&&s.website===base+row[3]&&s.environment==="indoor"&&!s.reservationOnly;
const owned=x=>x?.available===false&&x.source?.url===source&&x.validTo===validTo&&x.guidance===guidance&&Date.parse(x.source.checkedAt)>=Date.parse(checkedAt);
export function verifyHudikDecision161(pages){
 if(!Array.isArray(pages)||pages.length!==15)throw Error("Changed Hudik municipal decision page count");
 const page=normal(pages[6]);
 if(!["Sammanträdesdatum 2025-09-17","§ 45","Dnr KOF-2025-000049 - 035",
 "Medborgarförslag - Babysim i Delsbo badhus","Kultur- och fritidsnämnden beslutar att avslå medborgarförslaget.",
 "verksamheten är koncentrerad till Iggesundsbadet","Det är det enda badhus i kommunen som både har en stor bassäng och en barnbassäng"].every(t=>page.includes(t)))throw Error("Changed exact Hudik municipal babysim decision");
 return true;
}
export function verifyHudikCourse161(a,b){
 const municipal=nordicPageFingerprint(a,programme),swimClub=nordicPageFingerprint(b,club);
 if(municipal.title!=="Babysim och minisim"||municipal.canonical!==programme||
  !municipal.text.includes("Lilla bassängen på Iggesunds badhus är för närvarande stängd på grund av en skada som behöver åtgärdas. Babysimmet är därför pausat.")||
  swimClub.title!=="Information — Hudiksvalls Simsällskap"||swimClub.canonical!==club||
  !swimClub.text.includes("Simskolan är för barn från 4 år fyllda. Yngre barn hänvisas till kommunens baby- och minisim."))throw Error("Changed current Hudik municipal or club programme");
 return true;
}
async function verifySources(pdf,a,b){
 if(!(pdf instanceof Uint8Array)||pdf.byteLength>1_000_000||Buffer.from(pdf.subarray(0,5)).toString()!=="%PDF-"||
 createHash("sha256").update(pdf).digest("hex")!=="4d845897449ed236c389eadc3d92c4e4442d77f38bc79338918db44828bbeacd")throw Error("Changed Hudik municipal decision edition");
 const {text}=await extractText(pdf.slice(),{mergePages:false});verifyHudikDecision161(text);verifyHudikCourse161(a,b);
}
export function hudikBabyPages161(f,s,today){return rows.some(r=>matches(f,s,r))&&today>=checkedAt.slice(0,10)&&today<=validTo?[{url:source,keys:["babysim"],validTo}]:[]}
export async function refreshHudikBaby161(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 let changed=false,work=[];
 for(const row of rows){
  const f=facilities.find(x=>x.id===row[0]),s=f?.sections?.find(x=>x.id===row[0]);if(!matches(f,s,row)||!s.amenities)continue;
  const a=s.amenities.babysim,p=previous?.get(s.id)?.amenities?.babysim;
  if([a,p].some(x=>Date.parse(x?.source?.checkedAt)>now))continue;
  if(today>validTo){if(owned(a)){s.amenities.babysim={available:null};changed=true}continue}
  if(f.babysim&&(!f.babysim.validTo||f.babysim.validTo>=today)||[a,p].some(x=>typeof x?.available==="boolean"&&!owned(x)))continue;
  const at=[a,p].filter(owned).map(x=>x.source.checkedAt).sort().at(-1)??checkedAt;
  work.push({s,a,at});
 }
 if(!work.length)return changed;
 let mismatch=false,verified=false;
 if(work.some(x=>now-Date.parse(x.at)>=7*86400000)){
  const result=await trySource(source,async()=>{
   const [pdf,a,b]=await Promise.all([fetchOfficial(source,"bytes"),fetchOfficial(programme),fetchOfficial(club)]);
   try{await verifySources(pdf,a,b);return true}catch{mismatch=true;throw Error("Changed Hudik exact decision or current programme")}
  });verified=result===true;
 }
 for(const {s,a,at} of work){
  if(mismatch){if(owned(a)){s.amenities.babysim={available:null};changed=true}continue}
  const next={available:false,source:{url:source,checkedAt:verified?stamp:at},validTo,guidance};
  if(JSON.stringify(a)!==JSON.stringify(next)){s.amenities.babysim=next;changed=true}
 }
 return changed;
}
export const hudikReceipt161={source,programme,club,checkedAt,validTo,guidance};
