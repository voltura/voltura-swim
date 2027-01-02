import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const origin="https://www.norrtalje.se";
const path="/info/kultur-och-fritid/bad/badhus/";
const hall=origin+path+"hallstavik-badhus/";
const rimbo=origin+path+"rimbo-badhus/";
export const hallstavikSeatingArticle160=hall+"fakta-om-hallstavik-badhus/";
export const rimboSeatingArticle160=rimbo;
const hallPhoto="/contentassets/d3a3245b1b8a42438d49f820c15db7a9/221017hallstavik6.jpg?format=jpeg&bgcolor=white&quality=75";
const rimboPhoto="/contentassets/15328412b1894d33969207763855f5f5/221017rimbo5.jpg";
const hallOther="https://www.trastad.se/projekt/hallstaviks-badhus-norrtalje/";
const rimboOther="https://visitroslagen.se/rimbo-badhus";
const rimboFact=rimbo+"fakta-om-rimbo-badhus/";

// Exact current image visually reviewed; immutable bytes only, no raw source markup.
// Hallstavik municipal source raw 278135efea63e5030637d83b57ad9a24e2e1479f94dc5cb39e3dd8177bb66de0; Trästad completed named hall raw 078ba347cfb8e1cb565991aa2963a8e907b160b8ab0cf44641eeb8bfd1417316.
// Rimbo municipal current source raw 2089d89df95682fcf1777961a8b2d73b193ed27c6f1d8f369b675e6abfd052b3; independent Roslagen native 257cdd7947f6bfb2039244074ef2d720bd9f126730f0e7a3bdfc0188d8f2e949; municipal café facts raw 626dbfac028c590d58ade2ddc1c29c129d050d330c2b00d8712d50c0a1e3a37d.
const photos=[
 {market:"se",facilityId:"hallstavik-badhus",sectionId:"hallstavik-badhus",key:"relaxArea",available:true,
 destination:["Hallstavik badhus","Norrtälje kommun","0188","Hallstavik badhus","Ansgarsvägen 20","indoor",false],
 website:hall,url:hallstavikSeatingArticle160,checkedAt:"2027-01-02T13:50:52.482Z",validTo:"2027-05-31",
 digest:"37fc32751818e6340055f25d65656e1fb1a795f5e091db7ab6050da18caa42f7",proof:"Det finns en cafeteria med enklare utbud.",
 guidance:"Norrtälje kommuns aktuella bild på Hallstavik badhus visar bord och stolar på bassängdäcket bakom barnpoolen. Kommunen anger dessutom en cafeteria med enklare utbud. Uppgiften avser vanlig besökssittyta i inomhusbadet, inte en separat spaavdelning eller sittplatser på det angränsande sommarbadet."},
 {market:"se",facilityId:"rimbo-badhus",sectionId:"rimbo-badhus",key:"relaxArea",available:true,
 destination:["Rimbo badhus","Norrtälje kommun","0188","Rimbo badhus","Krögaregången 3","indoor",false],
 website:rimbo,url:rimboSeatingArticle160,checkedAt:"2027-01-02T13:51:30.354Z",validTo:"2027-06-30",
 digest:"44efafee7a21a2307db04e655aeacf4dca9e80dd333bd693b6e4a833b90bf4c3",proof:"I anslutning till bassängerna finns ett café med ett enklare sortiment.",
 guidance:"Rimbo badhus aktuella kommunbild visar ett möblerat café med flera bord, stolar och en soffa. Kommunen bekräftar att caféet ligger i anslutning till bassängerna och att egen matsäck är tillåten. Uppgiften avser ordinarie besökssittyta i cafeterian, inte en separat spaavdelning."}
];
export const norrtaljeSeatingReviews160=photos;
export const isNorrtaljeSeating160=url=>photos.some(r=>r.url===url);
const invisible=($,n)=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const absolute=(src,url)=>{try{return new URL(src,url).href}catch{return ""}};
function article(html,url,title,canonical,proof,h1){
 const n=nordicPageFingerprint(html,url);
 if(n.title!==title||n.canonical!==canonical||!n.text.includes(proof)||n.headings.length!==1||n.headings[0]!==h1)throw Error("Changed Norrtälje exact seating identity");
 return n.text;
}
export function verifyNorrtaljeSeating160(url,own,other,facts){
 const $=load(own),hallMode=url===hallstavikSeatingArticle160;
 if(!hallMode&&url!==rimboSeatingArticle160)throw Error("Unknown Norrtälje seating source");
 if($("base,meta[http-equiv=refresh i]").length)throw Error("Unverified Norrtälje article URL");
 const photo=hallMode?hallPhoto:rimboPhoto;
 const n=$("img[src]").filter((_,e)=>absolute($(e).attr("src"),url)===origin+photo);
 if(hallMode){
  // This precise Hallstavik facts page repeats the same source image in two
  // separate navigation wrappers. Both must link to the named facts page.
  if(n.length!==2||n.toArray().some(e=>{
   const p=$(e),nav=p.closest("nav.navigationblockWrapper");
   return p.attr("class")!=="blockImage show-desktop-navigationBlock"||(p.attr("alt")??"")!==""||invisible($,p)||nav.length!==1||
    nav.find("a[href]").filter((_,a)=>absolute($(a).attr("href"),url)===url&&$(a).text().trim()==="Fakta om Hallstavik badhus").length!==1;
  })||new Set(n.toArray().map(e=>$(e).closest("nav.navigationblockWrapper").get(0))).size!==2)
   throw Error("Changed Hallstavik duplicated venue photo binding");
  const text=article(own,url,"Fakta om Hallstavik badhus - Kultur & fritid | Norrtälje kommun","",photos[0].proof,"Fakta om Hallstavik badhus");
  article(other,hallOther,"Hallstaviks badhus, Norrtälje | Trästad Sverige",hallOther,"25-metersbassäng, bubbelzon och barnpool.","Hallstaviks badhus, Norrtälje");
  return text;
 }
 if(n.length!==1||n.attr("alt")!=="Rimbo BadhusFoto: Per Groth"||invisible($,n)||n.closest("main").length!==1||
  absolute(n.closest("a.linkBox").attr("href"),url)!==rimbo+"priser-rimbo-badhus/")
  throw Error("Changed Rimbo café photo binding");
 const text=article(own,url,"Rimbo badhus - Kultur & fritid | Norrtälje kommun","","Rimbo badhus är ett bad för alla åldrar.","Välkommen till Rimbo badhus");
 article(other,rimboOther,"Rimbo badhus | Visit Roslagen","","Rimbo badhus Aktivitet i Rimbo.","Rimbo badhus");
 const fact=article(facts,rimboFact,"Fakta om Rimbo badhus - Kultur & fritid | Norrtälje kommun","",photos[1].proof,"Fakta om Rimbo badhus");
 return text+" "+fact;
}
export function verifiedNorrtaljeSeatingBytes160(url,bytes){
 const row=photos.find(r=>r.url===url),size=url===hallstavikSeatingArticle160?54539:86216;
 if(!row||!(bytes instanceof Uint8Array)||bytes.byteLength!==size||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||
    createHash("sha256").update(bytes).digest("hex")!==row.digest)throw Error("Changed Norrtälje seating photo bytes");
 return row.digest;
}
export async function readNorrtaljeSeating160(url,fetchOfficial,fetchImpl=fetch){
 if(!isNorrtaljeSeating160(url))throw Error("Unknown Norrtälje seating source");
 const hallMode=url===hallstavikSeatingArticle160;
 const [own,other,facts]=await Promise.all([fetchOfficial(url),fetchOfficial(hallMode?hallOther:rimboOther),hallMode?undefined:fetchOfficial(rimboFact)]);
 const text=verifyNorrtaljeSeating160(url,own,other,facts),photo=origin+(hallMode?hallPhoto:rimboPhoto),size=hallMode?54539:86216;
 const r=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==photo||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!=="image/jpeg"||(r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==size)){
  await r.body?.cancel();throw Error("Norrtälje seating photo unavailable or changed");
 }
 return {digest:verifiedNorrtaljeSeatingBytes160(url,await readSourceResponse(r,"bytes")),text};
}
