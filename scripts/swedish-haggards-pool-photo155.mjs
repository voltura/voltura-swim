import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const haggardsPhotoArticle155="https://fisab.se/lediga-lokaler/hagg%C3%A5rdsbadet-42066979";
const photos=[
 ["https://files.builder.misssite.com/12/41/12417408-8aea-48d6-9776-4001862e33e6.jpg","7084fae61b5a698137ac2bb1c59a7a5ae327ae918389295cf98b259c2beaf107"],
 ["https://files.builder.misssite.com/1f/ba/1fba0147-6597-40db-afcd-581b17235d58.jpg","7df3a6c11b6f90d8d2f2018ce91d69463400abff57a488cd692bf772c9f9f54a"]
];
const digest=createHash("sha256").update(photos.map(p=>p[1]).join("\n")).digest("hex");
const proof="Hyr en simhall! Haggårdsbadet, behagligt 34 gradigt vatten för både allmänhet och gruppverksamheter.";
const guidance="Operatörens fortfarande publicerade bassängbilder från december 2018 visar från två håll samma varma undervisnings-/rehabiliteringsbassäng med stolhiss och trappa. Ingen fast hoppplattform eller separat bubbelpool syns i det inventerade badet. Fråga operatören om eventuella nyare förändringar vid bokning.";
export const haggardsPoolReviews155=["hotTub","divingTower"].map(key=>({
 market:"se",facilityId:"haggardsbadet",sectionId:"haggardsbadet",key,available:false,
 destination:["Haggårdsbadet","Förvaltning i Skönvik AB","2083","Haggårdsbadet","Dalvägen, Haggårdsområdet","indoor",true],
 website:haggardsPhotoArticle155,url:haggardsPhotoArticle155,checkedAt:"2027-01-02T11:44:00.000Z",validTo:"2027-04-30",digest,proof,guidance
}));
const normalize=s=>s.replace(/\s+/gu," ").trim();
export function verifyHaggardsGallery155(html){
 const $=load(html),titles=$("head title").toArray(),heading=$("h2").filter((_,n)=>normalize($(n).text())==="Haggårdsbadet");
 const hidden=n=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||
 n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
 const body=$(".js-text-content").filter((_,n)=>normalize($(n).text()).startsWith(proof));
 const gallery=$("ul.gallery__gallery-list.gallery--items-10");
 if(titles.length!==2||titles.some(n=>normalize($(n).text())!=="Haggårdsbadet | Förvaltning i Skönvik")||
 heading.length!==1||hidden(heading)||body.length!==1||hidden(body)||gallery.length!==1||hidden(gallery)||
 gallery.children("li.gallery__gallery-item").length!==10)throw Error("Changed Haggårdsbadet owner/gallery scope");
 const text=normalize(body.text());
 if(!text.includes("stolhiss, omklädningsrum, träningslokal")||!text.includes("Badanläggningen kan även bokas av privatpersoner för enstaka tider varje vecka."))throw Error("Changed Haggårdsbadet rental scope");
 for(const [url] of photos){
  const pic=gallery.find("img[src]").filter((_,n)=>[url,url.replace(/^https:/u,"")].includes($(n).attr("src")));if(pic.length!==1||hidden(pic))throw Error("Changed Haggårdsbadet photo binding");
 }
 return text;
}
export function verifiedHaggardsImage155(bytes,index){
 if(!(bytes instanceof Uint8Array)||bytes.length>2_000_000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||createHash("sha256").update(bytes).digest("hex")!==photos[index]?.[1])throw Error("Changed Haggårdsbadet photograph");
}
export async function readHaggardsPool155(url,fetchOfficial,fetchImpl=fetch){
 if(url!==haggardsPhotoArticle155)throw Error("Wrong Haggårdsbadet source");
 const text=verifyHaggardsGallery155(await fetchOfficial(url));
 for(const [i,[photo]] of photos.entries()){
  const r=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==photo||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){await r.body?.cancel();throw Error("Haggårdsbadet photo unavailable");}
  verifiedHaggardsImage155(await readSourceResponse(r,"bytes"),i);
 }
 return {digest,text};
}
