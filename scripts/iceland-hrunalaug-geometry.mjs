import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

// A publicly archived archaeological field survey measured the original
// stone Laundry pool at approximately 5 by 3 metres and 80 cm deep.
// The current owner independently identifies the same surviving original
// pool by builder Stefán Jónsson; they describe the 2023 enlargement as
// the third, separate Tourists pool only. Both exact sources are checked
// before renewal; none of the other pools inherit the older dimensions.
export const hrunalaugGeometryUrl="https://skraning.minjastofnun.is/Verkefni_2285.pdf";
export const hrunalaugIdentityUrl="https://hrunalaug.is/about.html";
const digest="ff9394c2d8ce82b82ca6393a70948a766bf0451379ff10c4f828d39853f058ae";
const id="is-hrunalaug",website="https://hrunalaug.is/",address="Ás, Hrunamannahreppur, 845 Flúðir";
const old={url:"https://hrunalaug.is/faq.html",checkedAt:"2026-12-10T22:30:00.000Z"};
const name="Þvottapollur (Laundry pool, c.1890)";
const prior=[name,"Fjárpollur (Sheep pool, 1935)","Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)"].map(name=>({name,kind:"leisure"}));
const next=[{...prior[0],length:5,width:3,depthApproximate:0.8},...prior.slice(1)];
const historicalProof="Hrunalaug er grjóthlaðin laug sem er um 5x3m að stærð og snýr hún svo til alveg í austur- vestur . Vatnið í henni er um 80cm djúpt";
const note="Fornleifaskráning við Ás (vettvangsskoðun 2015) mældi upprunalega þvottapollinn um 5 × 3 m og um 0,8 m djúpan. Rekstraraðili auðkennir þessa laug enn sem elsta laugina; þetta eru áætlaðar stærðir hins sögulega hluta, ekki mælingar á hinum laugunum.";
export const hrunalaugGeometryReview={
  sectionId:id,destination:["Hrunalaug","Hrunalaug","8710","Hrunalaug",address,"outdoor",false],
  website,url:hrunalaugGeometryUrl,checkedAt:"2027-01-01T04:27:29.885Z",digest,pdfPage:39,hrunalaugPhysicalGeometry:true,
  pools:[{name,kind:"leisure",measuredLength:5,width:3,depthApproximate:0.8,proof:historicalProof}],
};
const normalize=x=>x.replace(/\s+/gu," ").trim();
const identityPhrases=[
  "Laundry The oldest part of the pool in its current form was built around 1890 by Stefán Jónsson (b.1857, d.1917), farmer at Ás and his family. This part of the pool was used for washing laundry and bathing the family members.",
  "Sheep The second pool was built in year 1935 by Steindór Eiríksson (b.1884, d.1967), also a farmer at Ás and grandfather of current owners.",
  "Tourists The third pool was constructed by the current owners in 2017 to meet the needs of the growing number of visitors eager to experience the uniqueness of this amazing place. In the summer of 2023, this section of the pool underwent a complete renovation, featuring the addition of an outer ring made of natural columnar basalt."
];
const visible=($,el)=>el.length===1&&!el.closest("[hidden],[inert],[aria-hidden=true i],template").length&&
  ![el,...el.parents().toArray().map(e=>$(e))].some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(e.attr("style")??""));
export function checkHrunalaugPoolIdentity(html){
  const $=load(html);
  if($("title").length!==1||$("title").text().trim()!=="HRUNALAUG"||$("meta[http-equiv=refresh i]").length)
    throw Error("Unexpected Hrunalaug identity reply");
  const heading=$("h1").filter((_,h)=>normalize($(h).text())==="Three different pools");
  const text=$("p").filter((_,p)=>normalize($(p).text()).includes(identityPhrases[0]));
  if(!visible($,heading)||!visible($,text)||heading.parent()[0]!==text.parent()[0]||
     text.find("[hidden],[inert],[aria-hidden=true i],template").length||
     text.find("[style]").toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))||
     !identityPhrases.every(x=>normalize(text.text()).includes(x)))
    throw Error("The current Hrunalaug pool layout or historic identity changed");
  return true;
}
export async function readHrunalaugGeometry(url,fetchImpl){
  if(url!==hrunalaugGeometryUrl)throw Error("Unreviewed Hrunalaug geometry document");
  // Check the lighter current source before undertaking the fixed archive download.
  const response=await fetchSourceResponse(hrunalaugIdentityUrl,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(response.status!==200||response.url!==hrunalaugIdentityUrl||response.headers.has("refresh")||
     !/^text\/html\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Unverified current Hrunalaug owner reply");
  }
  checkHrunalaugPoolIdentity(await readSourceResponse(response,"text"));
  return readNordicVisitorDocument(url,fetchImpl);
}
const geometry=pool=>Object.fromEntries(Object.entries(pool).filter(([key])=>[
  "name","kind","length","width","depth","depthApproximate","depthMaximum","swimLength","quantity","restricted"
].includes(key)));
export function recordHrunalaugGeometry(section,review,source,rechecked=false){
  if(section.id!==id||section.name!=="Hrunalaug"||section.website!==website||section.address!==address||
     section.environment!=="outdoor"||section.reservationOnly||section.poolCount!==undefined||section.pools?.length!==3||
     !same(review,hrunalaugGeometryReview)||source.url!==hrunalaugGeometryUrl||
     !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt)))return false;
  const before=section.pools.map(geometry),observed=section.sources?.poolMeasurements;
  const incumbent=same(observed,old)&&same(before,prior);
  const own=rechecked&&observed?.url===hrunalaugGeometryUrl&&Date.parse(observed.checkedAt)>=Date.parse(review.checkedAt)&&
    Date.parse(observed.checkedAt)<=Date.parse(source.checkedAt)&&same(before,next);
  if(!incumbent&&!own)return false;
  if(!Array.isArray(section.visit?.notes)||!Array.isArray(section.visit?.links))return false;
  Object.assign(section.pools[0],next[0]);
  section.sources.poolMeasurements=structuredClone(source);
  // Expose the age and approximate nature of the survey rather than
  // presenting the historical dimensions as a current precision measurement.
  if(!section.visit.notes.includes(note))section.visit.notes.push(note);
  for(const [url,title] of [[hrunalaugGeometryUrl,"Fornleifaskráning, bls. 39 – um 5 × 3 m þvottapollur"],[hrunalaugIdentityUrl,"Saga þriggja lauga samkvæmt rekstraraðila"]])
    if(!section.visit.links.some(x=>x.url===url))section.visit.links.push({url,title});
  return true;
}
