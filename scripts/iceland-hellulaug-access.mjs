import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// A natural unstaffed pool does not have an operator's tariff.
// Iceland's Environment Agency 2019 ranger report, paper page 34/PDF page 35,
// describes an optional contribution box at exact Hellulaug in Vatnsfjörður:
// https://ust.is/library/Skrar/Einstaklingar/Fridlyst-svaedi/Landvarsla%20vi%C3%B0%20Brei%C3%B0afj%C3%B6r%C3%B0%202019.pdf
// Require independent current exact-place sources explicitly stating no mandatory
// admission fee, not an inference from absence of a conventional ticket office.
// Separate parking, transport and weather/road conditions from this price claim.
export const hellulaugAccessUrl="https://www.islandshotel.is/explore-iceland/blog/discover-iceland-s-hellulaug-hot-spring/";
const witnesses=[
  {url:hellulaugAccessUrl,title:"Discover Iceland’s Hellulaug Hot Spring - Íslandshótel",
    proofs:["Hellulaug is unspoiled and completely free to visit.","outside of a small village called Flókalundur."]},
  {url:"https://www.islandihnotskurn.is/place/hellulaug",title:"Hellulaug – Heit laug við strandlengju",
    proofs:["Aðgangur að Hellulauginni er ókeypis.","ÓkeypisJá AðgangseyrirNei","Upplýsingar síðast staðfestar: 11 september 2026"]},
  {url:"https://guidetoiceland.is/travel-iceland/drive/hellulaug",title:"Hellulaug Hot Spring Travel Guide | Guide to Iceland",
    proofs:["The pool is open all year, and there's no entry fee.","there's a cash box in the parking lot, and small donations are encouraged"]},
];
export function hellulaugAccessEvidence(url,documents){
  if(url!==hellulaugAccessUrl||!Array.isArray(documents)||documents.length!==witnesses.length)throw Error("Missing Hellulaug evidence");
  const values=witnesses.map((w,i)=>{
    const html=documents[i];
    if(typeof html!=="string"||html.length>3_000_000)throw Error("Missing Hellulaug page");
    const page=nordicPageFingerprint(html,w.url);
    if(page.canonical!==w.url||page.title!==w.title||!w.proofs.every(p=>page.text.includes(p)))
      throw Error("Hellulaug current price or access conditions changed");
    return [w.url,page.digest];
  });
  return Buffer.from(JSON.stringify(values));
}
export async function readHellulaugAccess(url,fetchImpl=globalThis.fetch){
  if(url!==hellulaugAccessUrl)throw Error("Unexpected Hellulaug URL");
  const documents=[];
  for(const w of witnesses){
    const response=await fetchSourceResponse(w.url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.url!==w.url||response.headers.has("refresh")||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="text/html"){
      await response.body?.cancel();throw Error("Unverified Hellulaug public source");
    }
    documents.push(await readSourceResponse(response,"html"));
  }
  return hellulaugAccessEvidence(url,documents);
}
export const hellulaugTicketReview={
  sectionId:"is-hellulaug",
  destination:["Hellulaug við Flókalund","","4604","Hellulaug við Flókalund","Vatnsfjörður við Flókalund, 451 Patreksfjörður","outdoor",false],
  website:"https://www.westfjords.is/en/place/hellulaug",
  url:hellulaugAccessUrl,checkedAt:"2027-01-01T08:43:59.479Z",digest:"a13568729e0b4cad73197d40973e0208fdda8835edcf034ce4ae0cfa6ffacf08",
  hellulaugAccess:true,
  proofs:["Hellulaug is unspoiled and completely free to visit.","Aðgangur að Hellulauginni er ókeypis.","there's no entry fee.","small donations are encouraged"],
  offer:{title:"Aðgangur að Hellulaug",scope:"Aðgangseyrir náttúrulaugar, ekki bílastæði eða ferð",
    prices:["Enginn skyldubundinn aðgangseyrir (0 ISK)"],
    terms:["Þrjár óháðar staðarlýsingar staðfesta að aðgangur að Hellulaug við Flókalund sé ókeypis. Frjáls framlög til viðhalds voru skráð í landvörsluskýrslu Umhverfisstofnunar 2019 og eru einnig nefnd í núverandi staðarlýsingu.",
      "Ómönnuð náttúrulaug; athugið færð og virðið lokanir, leiðbeiningar og aðstæður á staðnum. Ekki er fullyrt um aðgangsrétt á einkalandi, bílastæðagjöld eða flutninga."]}
};
export function matchesHellulaugAccessSection(section){
  return section?.id==="is-hellulaug"&&section.name==="Hellulaug við Flókalund"&&
    section.address==="Vatnsfjörður við Flókalund, 451 Patreksfjörður"&&section.website==="https://www.westfjords.is/en/place/hellulaug"&&
    section.environment==="outdoor"&&!section.reservationOnly&&!section.nonPublicAccess&&!section.closure&&
    !section.memberSwimming&&Array.isArray(section.location)&&section.location.length===2&&
    section.location.every((value,i)=>Number.isFinite(value)&&Math.abs(value-[65.577155731,-23.159701407][i])<0.000001);
}
