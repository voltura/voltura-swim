import {load} from "cheerio";
import {createHash} from "node:crypto";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
const checkedAt="2026-12-31T16:01:00.000Z";
const inventoryIndex="https://visitaland.com/info/tillgangliga-aland/inventerade-anlaggningar/";
const grona="https://visitaland.wntr.io/uploads/2022/06/grona-uddens-camping.pdf";
const savoy="https://visitaland.wntr.io/uploads/2022/06/hotell-savoy.pdf";
const inventories=new Map([[grona,"Gröna Uddens Camping"],[savoy,"Hotell Savoy"]]);
const normal=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const visible=($,el)=>el.length===1&&!el.closest("[hidden],[inert],[aria-hidden=true i],template").length&&
  ![el,...el.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??""));
async function readHtml(url,fetchImpl){
  const response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(response.status!==200||response.url!==url||response.headers.has("refresh")||!/^text\/html\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Unverified Åland evidence response");
  }
  return readSourceResponse(response,"text");
}
function linkConfirmed(html,url,caption,from){
  const $=load(html),link=$("a[href]").filter((_,e)=>$(e).attr("href")===url&&normal($(e).text())===caption);
  if(!visible($,link)||$("head meta[http-equiv=refresh i],head base").length||
    $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==from)
    throw Error("Missing or changed Åland evidence link");
}
// The two older inventories are still explicitly linked by Visit Åland.
// This does not imply a fresh on-site accessibility inspection: dates and
// exact limitations are stated in the notes, especially access into water.
export async function readAlandInventory(url,fetchImpl=globalThis.fetch){
  const caption=inventories.get(url);if(!caption)throw Error("Unknown Åland accessibility inventory");
  linkConfirmed(await readHtml(inventoryIndex,fetchImpl),url,caption,inventoryIndex);
  return readNordicVisitorDocument(url,fetchImpl);
}
export const alandInventoryReviews=[
  {sectionId:"ax-grona-udden-strandbastu",destination:["Gröna Udden – strandbastur","Gröna Uddens Camping","478","Gröna Udden – strandbastur","Östernäsvägen 1 A, 22100 Mariehamn","mixed",true],
    website:"https://www.gronaudden.com/aktiviteter/strandbastu",url:grona,digest:"b6520866b10ba8bb6786eff4b08dda381ea5a0ef365ec30dcffe38b5515dd48d",
    inventoryDocument:true,amenities:{accessible:"Bad & Bastu: en handikapptoalett i omklädningsrummet med dörr passagebredd på 90 cm"},
    visitLinkTitle:"Visit Ålands äldre tillgänglighetsinventering – bad och bastu",visitProof:"Bad & Bastu: ramplutning 7,5 %, handikapptoalett, träbrygga till bastuhusen",
    supplementalVisit:{prior:{url:"https://www.gronaudden.com/info/vanliga-fragor",checkedAt:"2026-12-31T13:27:30.419Z"},
      note:"Visit Åland länkar fortfarande till sin äldre tillgänglighetsinventering (PDF publicerad 2022). Vid bastun beskrivs handikapptoalett med 90 cm dörrbredd, en nivåskillnad på 6 cm med ramp (7,5 % lutning) och bastudörr 76 cm bred. Badstege leder ner i havet; tillgänglig vattenentré är inte verifierad. Kontrollera dagens förhållanden med campingen före bokning.",proof:"Bad & Bastu: ramplutning 7,5 %, handikapptoalett, träbrygga till bastuhusen"},
  },{
    sectionId:"ax-hotell-savoy",destination:["Hotell Savoy – bastu och pool","Ålandhotels","478","Hotell Savoy – bastu och pool","Nygatan 12, 22100 Mariehamn","indoor",true],
    website:"https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool",url:savoy,digest:"00132094415174a646252b8040280dfbef0b257c40382bd3b872f659903678a9",
    inventoryDocument:true,amenities:{accessible:"Från receptionen kommer man med hiss till rummen samt vidare till restaurangen, trapphuset mot rumsvåningarna, toalettutrymmen och pool/bastuavdelning."},
    visitLinkTitle:"Visit Ålands äldre tillgänglighetsinventering – hiss till poolavdelning",visitProof:"hiss till toalettutrymmen och pool/bastuavdelning",
    supplementalVisit:{prior:{url:"https://www.alandhotels.fi/sv/hotell-savoy",checkedAt:"2026-12-10T23:57:17.176Z"},
      note:"Visit Åland länkar till en äldre tillgänglighetsinventering (PDF publicerad 2022) som beskriver hiss till pool- och bastuavdelningen. Hissen är 120 × 107 cm med 80 cm dörrbredd. Tillgänglig omklädning och hjälpmedel ned i bassängen är inte verifierade. Fråga hotellet om nuvarande tillgänglighet före bokning.",proof:"hiss till toalettutrymmen och pool/bastuavdelning"},
  },
].map(rule=>({...rule,checkedAt}));

// The operator’s on-site dining information refers to its own address.
export const snackoVisitorReview={
  sectionId:"ax-snacko-canvas-bastuflotte",
  destination:["Snäckö Canvas – bastuflotte","Snäckö Canvas Hotell & Kajak","065","Snäckö Canvas – bastuflotte","Snäckövägen 100, 22340 Geta","mixed",true],
  website:"https://www.snackocanvashotell.com/blank",
  url:"https://www.snackocanvashotell.com/s%C3%A5-funkar-det",
  checkedAt:"2027-01-01T02:36:06.166Z",
  digest:"373e7873e926bf1ce8516fa66edb55777c37171fe003d3b570942efd3b0d8a1e",
  amenities:{cafe:"Dryck går ej att köpa på plats så ta med det ni önskar."},absent:["cafe"],
  amenityGuidance:{cafe:"Operatörens besöksinformation anger att dryck inte säljs på området och hänvisar till grannen Lolo’s Seaside Café för mat. Ta med egen dryck till bastuflotten. Glampinggästernas frukost är en separat boendetjänst."},
  visitLinkTitle:"Snäckö Canvas – mat och dryck inför besöket",
  visitProof:"Därför rekommenderar vi att äta hos vår granne Lolo´s Seaside Café.",
};

// The named sauna-raft page links the service list, not a separate hotel
// product. The price card links the matching wood-fired sauna service.
const raft="https://www.snackocanvashotell.com/blank";
const booking="https://www.snackocanvashotell.com/book-online";
const sauna="https://www.snackocanvashotell.com/booking-calendar/bastu-1-timme-1";
const raftDigest="9a10f232ec9b3485a30f1e54e4e3215b2da2f11fd26fb1f9412503961ab65df8";
const bookingDigest="ce42e5a4a3e48ea596415e3e9e4b9cf6975d444632ab81d336dbd88a5aba7ec5";
const saunaDigest="36c70a9518bc3c49d2017dab9084391b55c169cee3e6516e02574509901ab02a";
const composite=Buffer.from(JSON.stringify([[raft,raftDigest],[booking,bookingDigest],[sauna,saunaDigest]]));
const digest=createHash("sha256").update(composite).digest("hex");
export const snackoSaunaTicket={sectionId:"ax-snacko-canvas-bastuflotte",
  destination:["Snäckö Canvas – bastuflotte","Snäckö Canvas Hotell & Kajak","065","Snäckö Canvas – bastuflotte","Snäckövägen 100, 22340 Geta","mixed",true],
  website:raft,url:booking,digest,checkedAt,snackoComposite:true,
  proofs:["Bastu (1 timme) 1 h 30 euro Boka nu","Vedeldad bastu med badstege och dusch"],
  offer:{title:"Bokning av vedeldad bastu",scope:"Bokningslistans annonserade timpris",prices:["Bastu (1 timme): 30 €"],
    terms:["Bastuflottens sida länkar till bokningslistan. Priset anges för tjänsten, utan närmare enhetsvillkor; kontrollera pris och antal personer i bokningen. Inga fasta drop-in-tider anges."]},
  retiredPriceNote:"Kartpunkten avser anläggningens besöksadress, inte flottens exakta position. Kontakta operatören om bokningstid och pris.",
  remainingNote:"Kartpunkten avser anläggningens besöksadress, inte flottens exakta position. Bokningslistan visar 30 € för en timmes bastu; kontrollera slutligt pris, antal personer och lediga tider i bokningen.",
};
export async function readSnackoSaunaTicket(url,fetchImpl=globalThis.fetch){
  if(url!==booking)throw Error("Wrong Snäckö booking page");
  const [raftHtml,listHtml,saunaHtml]=await Promise.all([raft,booking,sauna].map(u=>readHtml(u,fetchImpl)));
  linkConfirmed(raftHtml,booking,"BOKA",raft);
  linkConfirmed(listHtml,sauna,"Bastu (1 timme)",booking);
  if([raftHtml,listHtml,saunaHtml].some((html,i)=>reviewedArticleFingerprint(html,[raft,booking,sauna][i]).digest!==[raftDigest,bookingDigest,saunaDigest][i]))
    throw Error("Changed Snäckö raft booking evidence");
  return composite;
}
