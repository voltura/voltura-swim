import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// The regional destination authority's exact bathing listing explicitly
// names a separate adapted changing room at Aksdalsvegen 157. Its live
// calendar is not an authoritative timetable. The venue's own facilities
// and ticket pages corroborate actual bathing and building access.
// No in-water entry aid, wheelchair suitability or lift is asserted.
export const tysvertunetAccessUrl="https://www.fjordnorway.com/no/se-og-gjore/tysvaertunet-badeanlegg";
export const tysvertunetTicketUrl="https://www.tysvertunet.kulturhus.no/info-om-billettkjop";
export const tysvertunetFacilitiesUrl="https://www.tysvertunet.kulturhus.no/om-vare-tilbud";
export const tysvertunetAccessProof="Her er det gode forhold for barn og voksne samt egen handikappgarderobe.";

const witnesses=[
  {url:tysvertunetAccessUrl,title:"Tysværtunet Badeanlegg - Fjord Norway",heading:"Tysværtunet Badeanlegg",
    proofs:[tysvertunetAccessProof,"I Tysværtunet badeanlegg er det to basseng","Adresse: Aksdalsvegen 157 5570 AKSDAL",
      "Nettside: www.tysvertunet.kulturhus.no"]},
  {url:tysvertunetTicketUrl,title:"Tysværtunet kulturhus | Info om billettkjøp",heading:"Informasjon om billettkjøp",
    proofs:["Billetter til bading kjøpes på nett - i appen eBillett eller på vår nettside: www.tysvertunet.kulturhus.no/bad",
      "Det er tilgang for rullestoler i alle våre lokaler, men begrenset med plasser for dette i kinosalene."]},
  {url:tysvertunetFacilitiesUrl,title:"Tysværtunet kulturhus | Om våre tilbud",heading:"Tysværtunet badeanlegg",
    proofs:["25 meter basseng - 30 grader Barnebasseng med strandsone - 34 grader",
      "Garderober er delt i dame, herre og familiegarderobe.","Dette er en badetid som er åpen for alle aldre."]},
];

export function tysvertunetAccessProjection(url,documents){
  if(url!==tysvertunetAccessUrl||!Array.isArray(documents)||documents.length!==witnesses.length)throw Error("Missing Tysværtunet accessibility evidence");
  const values=witnesses.map((w,i)=>{
    const html=documents[i];
    if(typeof html!=="string"||html.length>600_000)throw Error("Unexpected Tysværtunet source");
    const page=nordicPageFingerprint(html,w.url);
    if(page.canonical!==w.url||page.title!==w.title||page.headings.length!==1||page.headings[0]!==w.heading||
      !w.proofs.every(p=>page.text.split(p).length===2))throw Error("Changed Tysværtunet named source or access statement");
    return [w.url,w.title,w.heading,...w.proofs];
  });
  return Buffer.from(JSON.stringify(values));
}
export async function readTysvertunetAccess(url,fetchImpl=globalThis.fetch){
  if(url!==tysvertunetAccessUrl)throw Error("Unexpected Tysværtunet accessibility URL");
  const documents=await Promise.all(witnesses.map(async w=>{
    const r=await fetchSourceResponse(w.url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
    if(r.status!==200||r.url!==w.url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
      await r.body?.cancel();throw Error("Unverified Tysværtunet source");
    }
    return readSourceResponse(r,"text");
  }));
  return tysvertunetAccessProjection(url,documents);
}
