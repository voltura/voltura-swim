import {createHash} from "node:crypto";
import {getDocumentProxy} from "unpdf";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

export const aalborgPublicSaunaUrl="https://apps.aalborgkommune.dk/aakReferater/Pdf.aspx?pdfid=24712&pdfnavn=2024-04-10+15.00.pdf&type=moede";
export const aalborgPublicHallUrl="https://www.aalborg.dk/mit-liv/fritid-og-oplevelser/sport-og-idraet/svoemmehaller-med-offentlig-aabningstid/";
const publicHallDigest="c585ac7cc9935ed8f2e2ff28cc89ed9029ff4e807b1657277cf984880140fa34";
const minuteDigests=["c970521fa6949c80c75d58d852a9175f7490fd142740c50835acdf5b2b9505a0","52712cfa1f21e7dbf00f38fbb0e3bbfcef5f1e8de16ffc60808825541d1493ff"];
export const aalborgPublicSaunaDigest="4bf6fd39cb9e99a031f1f514f5baae178391c6ea8fb43b8db07153bb82b4c643";
export const aalborgPublicSaunaProof="Derudover er der en eller flere saunaer i alle kommunale svømmehaller på nær Gl. Lindholm. I forbindelse med besparelsen blev det besluttet at undlade lukning af saunaer i de offentligt åbne svømmehaller";
export const aalborgPublicSaunaIds=["dk-nibe-svoemmebad","dk-vadum-svoemmehal"];
const hash=x=>createHash("sha256").update(x).digest("hex");
const norm=x=>x.normalize("NFC").replace(/\s+/gu," ").trim();

export function inspectAalborgPublicHalls(html){
 const p=nordicPageFingerprint(html,aalborgPublicHallUrl);
 if(p.canonical!==aalborgPublicHallUrl||p.title!=="Svømmehaller med offentlig åbningstid - Aalborg Kommune"||
  !p.text.includes("Gigantium Haraldslund Vand- og Kulturhus Nibe Svømmebad Skansen Vadum Svømmehal")||
  p.digest!==publicHallDigest)throw Error("Changed Aalborg public swimming hall list");
 return p.digest;
}

// This minutes endpoint regenerates PDF metadata on each request. Preserve
// the full normalized text of the exact decision and case description pages,
// rather than declaring the response byte-identical. Both pages must match.
// No other historic proposals or general group pages establish these facts.
export function inspectAalborgSaunaMinutes(pages,total){
 if(total!==30||pages.length!==2||pages.some((p,i)=>typeof p!=="string"||hash(norm(p))!==minuteDigests[i])||
  !pages[1].includes("alle kommunale svømmehaller på nær Gl. Lindholm")||
  !pages[1].includes("undlade lukning af saunaer i de offentligt åbne svømmehaller"))
  throw Error("Changed Aalborg adopted sauna minutes");
 return [...minuteDigests];
}

export async function readAalborgPublicSauna(url,fetchImpl=fetch){
 if(url!==aalborgPublicSaunaUrl)throw Error("Wrong Aalborg sauna minutes");
 const p=inspectAalborgPublicHalls(await fetchNordicSource(aalborgPublicHallUrl,{fetchImpl,retries:0}));
 const bytes=await readNordicVisitorDocument(url,fetchImpl);
 if(bytes.length!==406030||Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-")throw Error("Changed Aalborg sauna minutes size or media");
 const doc=await getDocumentProxy(new Uint8Array(bytes),{verbosity:0,isEvalSupported:false});
 try{
  if(doc.numPages!==30)throw Error("Changed Aalborg sauna minutes page count");
  const pages=[];
  for(const n of [19,20]){
   const page=await doc.getPage(n);
   const ct=await page.getTextContent();
   pages.push(norm(ct.items.map(x=>x.str??"").join(" ")));
  }
  return Buffer.from(JSON.stringify([p,...inspectAalborgSaunaMinutes(pages,doc.numPages)]));
 }finally{await doc.loadingTask.destroy();}
}
