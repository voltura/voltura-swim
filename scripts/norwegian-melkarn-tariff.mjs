import {createHash} from "node:crypto";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// The openly published final municipal protocol, not the pre-vote
// 2027 proposal, explicitly retains EVERY swimming hall price at the
// 2026 level (case 92/2026, 16 December, point 7). The actual municipal
// facility article separately publishes these exact ordinary prices.
export const melkarnTariffUrl="https://prod01.elementscloud.no/publikum/Documents/ShowDmbHandlingDocument/cc01d0d9-ac1f-4a54-86f6-2efa8cd4ebae/4097/Protokoll";
const priceUrl="https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng/hva-koster-det-a-ga-i-basseng";
const decisionHash="80755dd01fd6cc80d548b2897776ee27422fa8a3a9adde0504cd0df7332eabc8";
const priceHash="4a0cbab9bf5e6eb089db8eecc50dbbbe428cf8381232d80961f089e5ea250580";
const proofs=["Svømmehallen, samtlige priser foreslås uendret til 2026 nivå","Priser oppdatert januar 2026:","Voksenbilletter: 60,- pr stk","Barnebilletter: 40,- pr stk","Honnør billett: 50,- pr stk"];
function reject(){throw Error("Melkarn approved unchanged tariff changed");}
export function melkarnTariffEvidence(url,decision,article){
  if(url!==melkarnTariffUrl||decision!==decisionHash||article!==priceHash)reject();
  return Buffer.from(JSON.stringify([url,decisionHash,priceUrl,priceHash,proofs]));
}
export async function readMelkarnTariff(url,fetchImpl=globalThis.fetch){
  if(url!==melkarnTariffUrl)reject();
  const get=(destination,options)=>fetchImpl(destination.href,options);
  const [pdf,response]=await Promise.all([
    readNordicVisitorDocument(url,get),fetchSourceResponse(priceUrl,{signal:AbortSignal.timeout(12000)},get),
  ]);
  if(response.status!==200||response.url!==priceUrl||response.headers.has("refresh")||
    !/^text\/html(?:;|$)/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();reject();
  }
  const page=reviewedArticleFingerprint(await readSourceResponse(response,"html"),priceUrl);
  if(!proofs.slice(1).every(p=>page.text.includes(p)))reject();
  return melkarnTariffEvidence(url,createHash("sha256").update(pdf).digest("hex"),page.digest);
}
