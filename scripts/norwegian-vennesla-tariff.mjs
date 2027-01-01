import {createHash} from "node:crypto";
import {load} from "cheerio";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Vennesla council case 94/26, December 17, 2026. The majority's
// adopted proposal is a difference table against the administrator's
// recommendation, not a separately printed tariff. Its only swimming item
// is an investment entry for a door; the exact published fee rows remain
// unchanged. Pin the three reviewed attachments and final vote edition.
const caseUrl="https://app.kaukus.no/vennesla/cases/45122";
export const venneslaTariffUrl=caseUrl+"/case_attachments/65721/download";
const proposalUrl=caseUrl+"/case_attachments/65725/download";
const motionUrl=caseUrl+"/case_attachments/65720/download";
const summaryUrl=caseUrl+"/summary";
const tariffHash="80ef0828d01e6987eb4d8782a7972d99488bc69e58cf4df3223e9a4b00d7a2d7";
const proposalHash="2663d2adb2b81c2b68939c8f54f5364b6acf088ecbdf4e2f52edcf40e3f108b3";
const motionHash="410005e0fcc445413a8bc28600586ddbc3e5aa603c4aa8796a1399e900a7f8fc";
const treatmentHash="8c0c56bd6801c7242982963f9eeab978f813ce41bab70ed5a53cf7a7bb9cd21a";
const decisionHash="cffd1e85059e10308bf6b0e52d2e7a69660e7259313f4688c5dddba1603f259d";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const normal=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const winner="Forslag til budsjett og økonomiplan fra KrF, H, FrP:";
const vote="Forslaget ble vedtatt. 17 stemte for og 10 stemte mot.";

export const venneslaTariffProofs=[
  "Vennesla kommunestyre 17.12.2026, sak 94/26",
  winner,vote,
  "Kommunale avgifter, gebyrer, betalingssatser og salgs- og leieinntekter fastsettes i henhold til kommunedirektørens innstilling (se gebyrliste).",
  "Vennesla svømmehall – Gebyr Enhet Sats 2026 Sats 2027",
  "Enkeltbillett barn (0-17 år) Pr person 70,00 75,00 5,00",
  "Enkeltbillett honnør Pr person 90,00 95,00 5,00",
  "Enkeltbillett voksen Pr person 120,00 125,00 5,00",
  "Klippekort barn (10 klipp) Stk 475,00 500,00 25,00",
  "Klippekort honnør (10 klipp) Stk 730,00 760,00 30,00",
  "Klippekort voksen (10 klipp) Stk 1 050,00 1 100,00 50,00",
  "Årskort barn Stk 1 600,00 1 700,00 100,00",
  "Årskort honnør Stk 2 450,00 2 600,00 150,00",
  "Årskort voksen Stk 3 800,00 4 000,00 200,00",
];

export function venneslaVoteProjection(html) {
  const $=load(html);
  if($("base,meta[http-equiv=refresh i]").length)throw Error("Unexpected Vennesla council summary");
  const section=title=>$(".quill-section").filter((_,e)=>normal($(e).prev().text())===title);
  const treatment=section("Behandling"),decision=section("Vedtak");
  const heading=treatment.children("h4").filter((_,e)=>normal($(e).text())===winner);
  const result=heading.next("p");
  const visible=node=>!$(node).closest(hidden).length&&
    !$(node).parents().addBack().toArray().some(n=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style")??""));
  if(treatment.length!==1||decision.length!==1||heading.length!==1||result.length!==1||
    ![treatment[0],decision[0],heading[0],result[0]].every(visible)||normal(result.text())!==vote||
    treatment.find(hidden).length||decision.find(hidden).length)throw Error("Missing exact Vennesla final vote");
  return {treatment:hash(normal(treatment.text())),decision:hash(normal(decision.text())),winner,vote};
}
export function venneslaTariffEvidence(url,hashes,voting) {
  if(url!==venneslaTariffUrl||hashes?.tariff!==tariffHash||hashes?.proposal!==proposalHash||hashes?.motion!==motionHash||
    voting?.treatment!==treatmentHash||voting?.decision!==decisionHash||voting?.winner!==winner||voting?.vote!==vote)
    throw Error("Vennesla adopted swimming tariff evidence changed");
  return Buffer.from(JSON.stringify([url,tariffHash,proposalUrl,proposalHash,motionUrl,motionHash,summaryUrl,treatmentHash,decisionHash,venneslaTariffProofs]));
}
export async function readVenneslaTariff(url,fetchImpl=globalThis.fetch) {
  if(url!==venneslaTariffUrl)throw Error("Wrong Vennesla adopted tariff");
  const fetcher=(destination,options)=>fetchImpl(destination.href,options);
  const reply=await fetchSourceResponse(summaryUrl,{headers:{accept:"text/html, application/xhtml+xml"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(reply.status!==200||reply.url!==summaryUrl||reply.redirected||reply.headers.has("refresh")||!/^text\/html\b/iu.test(reply.headers.get("content-type")??"")){
    await reply.body?.cancel();throw Error("Unverified Vennesla council summary source");
  }
  const voting=venneslaVoteProjection(await readSourceResponse(reply,"text"));
  // Fail before document fetches if the exact public council decision changed.
  if(voting.treatment!==treatmentHash||voting.decision!==decisionHash)throw Error("Vennesla vote changed");
  const [tariff,proposal,motion]=await Promise.all([url,proposalUrl,motionUrl].map(u=>readNordicVisitorDocument(u,fetcher)));
  return venneslaTariffEvidence(url,{tariff:hash(tariff),proposal:hash(proposal),motion:hash(motion)},voting);
}
