import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// A natural, unstaffed historic pool does not have an operator's tariff.
// Rangárþing eystra's own historical article explicitly states bathing is
// free at the visitor's risk (23 July 2013):
// https://www.hvolsvollur.is/is/frettir/gamla-seljavallalaugin-medal-10-bestu-sundlauga-heims
// Require three independent current exact-place sources explicitly stating
// no admission fee, not an inference from the absence of a ticket office.
// Keep transport, parking, private land and weather out of the price claim.
export const seljavallalaugAccessUrl="https://thegarage.is/is/seljavallalaug";
const witnesses=[
  {url:seljavallalaugAccessUrl,title:"Seljavallalaug: gamla laugin í fjallinu, frá næsta bæ | The Garage",
    proofs:["Laugin er ókeypis og það er engin miðasala.","ekkert starfsfólk","vegur 242"]},
  {url:"https://www.islandihnotskurn.is/place/seljavallalaug",title:"Seljavallalaug – Gömul sundlaug í náttúrunni",
    proofs:["ÓkeypisJá AðgangseyrirNei","Böð leyfð Ómönnuð laug.","Upplýsingar síðast staðfestar: 3 september 2026"]},
  {url:"https://guidetoiceland.is/nature-info/the-ultimate-guide-to-the-south-coast-of-iceland",
    title:"The Ultimate Guide to South Iceland: Attractions, Towns, & Hidden Gems",
    proofs:["Seljavallalaug Outdoor Pool","Seljavallalaug held the title until 1936.","it’s free to enter.","bathing in the pool is at their own risk"]},
];
export function seljavallalaugAccessEvidence(url,documents){
  if(url!==seljavallalaugAccessUrl||!Array.isArray(documents)||documents.length!==witnesses.length)throw Error("Missing Seljavallalaug evidence");
  const values=witnesses.map((w,i)=>{
    const html=documents[i];
    if(typeof html!=="string"||html.length>3_000_000)throw Error("Missing Seljavallalaug page");
    const page=nordicPageFingerprint(html,w.url);
    if(page.canonical!==w.url||page.title!==w.title||!w.proofs.every(p=>page.text.includes(p)))
      throw Error("Seljavallalaug current price or access conditions changed");
    return [w.url,page.digest];
  });
  return Buffer.from(JSON.stringify(values));
}
export async function readSeljavallalaugAccess(url,fetchImpl=globalThis.fetch){
  if(url!==seljavallalaugAccessUrl)throw Error("Unexpected Seljavallalaug URL");
  const documents=[];
  for(const w of witnesses){
    const response=await fetchSourceResponse(w.url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.url!==w.url||response.headers.has("refresh")||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="text/html"){
      await response.body?.cancel();throw Error("Unverified Seljavallalaug public source");
    }
    documents.push(await readSourceResponse(response,"html"));
  }
  return seljavallalaugAccessEvidence(url,documents);
}
export const seljavallalaugTicketReview={
  sectionId:"is-seljavallalaug",
  destination:["Seljavallalaug","","8613","Seljavallalaug","Seljavellir, Rangárþing eystra","outdoor",false],
  website:"https://visitguide.is/place/seljavallalaug",
  url:seljavallalaugAccessUrl,checkedAt:"2027-01-01T08:37:50.099Z",digest:"8ad978f0962e5a123666aa57c427b78e22898edccf17a8f6da8ac5b01c46d8a0",
  seljavallalaugAccess:true,
  proofs:["Laugin er ókeypis og það er engin miðasala.","ÓkeypisJá AðgangseyrirNei","Böð leyfð Ómönnuð laug.","it’s free to enter."],
  offer:{title:"Aðgangur að Seljavallalaug",scope:"Aðgangseyrir ómannaðrar laugar, ekki bílastæði eða ferð",
    prices:["Enginn aðgangseyrir (0 ISK)"],
    terms:["Sveitarfélagið lýsti aðgangi gjaldfrjálsum árið 2013. Þrjár aðskildar núverandi staðarlýsingar staðfesta að sundlaugargjald er ekki innheimt.",
      "Ómönnuð laug, böð á eigin ábyrgð. Virðið lokanir, leiðbeiningar og aðstæður á staðnum; ekki er fullyrt um aðgangsrétt á einkalandi, bílastæðagjöld eða flutninga."]}
};

export function matchesSeljavallalaugAccessSection(section){
  return section?.id==="is-seljavallalaug"&&section.name==="Seljavallalaug"&&
    section.address==="Seljavellir, Rangárþing eystra"&&section.website==="https://visitguide.is/place/seljavallalaug"&&
    section.environment==="outdoor"&&!section.reservationOnly&&!section.nonPublicAccess&&!section.closure&&
    !section.memberSwimming&&Array.isArray(section.location)&&section.location.length===2&&
    section.location.every((value,i)=>Number.isFinite(value)&&Math.abs(value-[63.566222,-19.607583][i])<0.000001);
}
