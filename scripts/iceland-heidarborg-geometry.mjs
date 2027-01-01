import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

// The school's 2019–2020 report lists the existing indoor basin as 12.5 m.
// The 2026 municipal project explicitly excludes the swimming pool area
// from the rebuild of the old building. Neither source proves public opening
// after the recent renovation, so this rule only imports the physical length.
export const heidarborgGeometryUrl="https://skoli.hvalfjardarsveit.is/static/files/a-rssky-rsla-leik-og-grunnsko-la-hvalfjardarsveitar-2019-2020-29.08.2020.pdf";
export const heidarborgPlanUrl="https://www.hvalfjardarsveit.is/static/files/ithrottahus/samfelagsmidstodin-heidarborg-nidurstodur-samrads-og-tillogur-radgjafa.pdf";
const planDigest="4d945041b7177f678573fd5bc9c818d281cd686363c74c71e7ec06532ad6c904";
const digest="faea3963f90534316a6e5e17d9c91ca35bb25678705899a9c87e0da5fe90f14f";
const id="is-heidarborg",website="https://laug.is/laug/heidarborg",address="Skólastíg, 301 Akranesi (dreifbýli)";
const old={url:"https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-heidarborg",checkedAt:"2026-12-10T21:30:00.000Z"};
const name="Innisundlaug",prior={name,kind:"lap"},next={...prior,length:12.5};
const proof="Aðstaða Heiðarborgar er eftirfarandi; • 12,5m innisundlaug • Íþróttasalur • Tækjasalur";
const note="Ársskýrsla Leik- og grunnskóla Hvalfjarðarsveitar 2019–2020 skráði innilaugina í Heiðarborg 12,5 m langa. Samráðsskýrsla sveitarfélagsins 2026 undanskilur sundlaugarsvæðið frá endurbyggingu eldra svæðis. Stærðin er úr þeirri eldri skráningu, ekki ný mæling; hún staðfestir ekki opnun fyrir almenning.";
export const heidarborgGeometryReview={
  sectionId:id,destination:["Heiðarborg","","3511","Heiðarborg",address,"indoor",false],website,
  url:heidarborgGeometryUrl,checkedAt:"2027-01-01T04:46:24.181Z",digest,pdfPage:61,heidarborgPhysicalGeometry:true,
  pools:[{name,kind:"lap",measuredLength:12.5,proof}]
};
export async function readHeidarborgGeometry(url,fetchImpl){
  if(url!==heidarborgGeometryUrl)throw Error("Unreviewed Heiðarborg geometry document");
  const plan=await readNordicVisitorDocument(heidarborgPlanUrl,fetchImpl);
  if(createHash("sha256").update(plan).digest("hex")!==planDigest)throw Error("Heiðarborg swimming area project changed");
  return readNordicVisitorDocument(url,fetchImpl);
}
const geometry=p=>Object.fromEntries(Object.entries(p).filter(([k])=>["name","kind","length","width","depth","depthApproximate","depthMaximum","swimLength","quantity","restricted"].includes(k)));
export function recordHeidarborgGeometry(section,review,source,rechecked=false){
  if(section.id!==id||section.name!=="Heiðarborg"||section.website!==website||section.address!==address||
     section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||section.pools?.length!==1||
     !same(review,heidarborgGeometryReview)||source.url!==heidarborgGeometryUrl||
     !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt)))return false;
  const before=geometry(section.pools[0]),observed=section.sources?.poolMeasurements;
  const incumbent=same(observed,old)&&same(before,prior);
  const own=rechecked&&observed?.url===heidarborgGeometryUrl&&Date.parse(observed.checkedAt)>=Date.parse(review.checkedAt)&&
    Date.parse(observed.checkedAt)<=Date.parse(source.checkedAt)&&same(before,next);
  if(!incumbent&&!own||!Array.isArray(section.visit?.notes)||!Array.isArray(section.visit?.links))return false;
  Object.assign(section.pools[0],next);
  section.sources.poolMeasurements=structuredClone(source);
  if(!section.visit.notes.includes(note))section.visit.notes.push(note);
  for(const [url,title] of [[heidarborgGeometryUrl,"Ársskýrsla skólans 2019–2020, bls. 61 – 12,5 m innilaug"],[heidarborgPlanUrl,"Samráðsskýrsla sveitarfélagsins 2026, bls. 10 – sundlaugarsvæði undanskilið"]])
    if(!section.visit.links.some(x=>x.url===url))section.visit.links.push({url,title});
  return true;
}
