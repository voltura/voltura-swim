import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// A dated report explicitly credited to Fjallabyggð documents the completed
// ramp #550 at this pool's sports centre. Confirm the current municipality's
// same outdoor pool identity independently; this is only an entrance
// adaptation, not confirmed access into the water or to all facilities.
export const olafsfjordurRampUrl="https://trolli.is/rampur-numer-550-i-fjallabyggd/";
const operatorUrl="https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar";
const rampProof="Íþróttamiðstöð Fjallabyggðar í Ólafsfirði fékk þann heiður að fá ramp númer 550";
const historicProofs=[rampProof,"Vígsla rampsins fór fram miðvikudaginn 31. maí við Íþróttamiðstöðina.","02.06.2023","Myndir og heimild/Fjallabyggð"];
const identityProofs=["Íþróttamiðstöðvar eru í báðum byggðakjörnum, í Ólafsfirði er útisundlaug og líkamsrækt.","Sundlaugin í Ólafsfirði Tjarnarstíg 1 Sími: 464 9250"];

export function olafsfjordurRampEvidence(url,documents){
  if(url!==olafsfjordurRampUrl||!Array.isArray(documents)||documents.length!==2||
     documents.some(s=>typeof s!=="string"||!s.trim()||s.length>3_000_000))throw Error("Missing Ólafsfjörður ramp witnesses");
  const historic=nordicPageFingerprint(documents[0],url),current=nordicPageFingerprint(documents[1],operatorUrl);
  if(historic.canonical!==url||historic.title!=="Rampur númer 550 í Fjallabyggð | Trölli.is"||
     !historic.headings.includes("Rampur númer 550 í Fjallabyggð")||!historicProofs.every(x=>historic.text.includes(x))||
     current.canonical&&current.canonical!==operatorUrl||
     current.title!=="Íþróttamiðstöðvar / sundlaugar | Fjallabyggð"||
     !current.headings.includes("Íþróttamiðstöðvar Fjallabyggðar")||!identityProofs.every(x=>current.text.includes(x)))
    throw Error("Changed Ólafsfjörður ramp or current pool identity");
  return Buffer.from(JSON.stringify([url,historic.digest,operatorUrl,current.title,identityProofs]));
}

export async function readOlafsfjordurRamp(url,fetchImpl=globalThis.fetch){
  if(url!==olafsfjordurRampUrl)throw Error("Unexpected Ólafsfjörður ramp URL");
  const documents=[];
  for(const witness of [url,operatorUrl]){
    const response=await fetchSourceResponse(witness,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.url!==witness||response.headers.has("refresh")||
       response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="text/html"){
      await response.body?.cancel();throw Error("Unverified Ólafsfjörður witness");
    }
    documents.push(await readSourceResponse(response,"html"));
  }
  return olafsfjordurRampEvidence(url,documents);
}
export const olafsfjordurRampReview={
  sectionId:"is-sundlaug-olafsfjardar",
  destination:["Sundlaug Ólafsfjarðar","","6250","Sundlaug Ólafsfjarðar","Tjarnarstíg 1, 625 Ólafsfirði","outdoor",false],
  website:operatorUrl,url:olafsfjordurRampUrl,checkedAt:"2027-01-01T10:42:31.850Z",
  digest:"1f49459fdec7c97143606340c7cbabd35afc6806d6e41d8e73f85ad0f56c2ad1",
  olafsfjordurRamp:true,
  unknownPrior:{accessible:{url:operatorUrl,checkedAt:"2026-12-10T21:30:00.000Z"}},
  amenities:{accessible:rampProof},
  amenityGuidance:{accessible:"Íþróttamiðstöðin í Ólafsfirði fékk aðgengisramp nr. 550 í verkefninu Römpum upp Ísland, vígðan 31. maí 2023 samkvæmt frétt byggðri á upplýsingum Fjallabyggðar. Núverandi sundlaugarstaður er staðfestur hjá sveitarfélaginu. Vinsamlegast kannið núverandi aðgengi og aðstoð fyrir heimsókn; aðgengi í vatnið, sundklefa eða salerni fyrir hreyfihamlaða er ekki staðfest sérstaklega."},
  visitLinkTitle:"Aðgengisrampur við íþróttamiðstöð Ólafsfjarðar – vígður 2023",
  visitProof:rampProof,
};
