import {createHash} from "node:crypto";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

// The 17 December 2026 council decision 105/2026 adopts the fee
// annex. Its only fee amendment concerns rental for 17 May events,
// not the named Folkebadet swimming rates on annex page 13.
export const senjaAdmissionUrl="https://prod01.elementscloud.no/publikum/Documents/ShowDocument/0f947f6b-b1b0-4470-840e-4226ef3244af/286327/559389";
const decisionUrl="https://prod01.elementscloud.no/publikum/Documents/ShowDmbHandlingDocument/0f947f6b-b1b0-4470-840e-4226ef3244af/12068/Protokoll";
const annexHash="8a81496f7c15f5b446cfb005d6b0e4232ec08a5666b4f4dbf07d133397478b56";
const decisionHash="8a4c4d6905fc4a061ad9914fb13eb41d753670434780b553c275e0b0204116f2";
export const senjaAdmissionProofs=["Offentlig svømming - folkebadet.","Barn Pr. billett 40 40 0%",
  "Honnør/student Pr. billett 60 60 0%","Klippekort barn u/16 år - 10 klipp pr.kort 310 310 0%",
  "Klippekort honnør/student - 10 klipp pr.kort 520 520 0%","Klippekort voksen - 10 klipp pr.kort 760 760 0%",
  "Voksne pr.kort 85 85 0%","Kommunale avgifter og gebyrer vedtas i henhold til eget vedlegg."];
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
export function senjaAdmissionEvidence(url,annex,decision){
  if(url!==senjaAdmissionUrl||annex!==annexHash||decision!==decisionHash)throw Error("Senja adopted swimming tariff changed");
  return Buffer.from(JSON.stringify([url,annexHash,decisionUrl,decisionHash,senjaAdmissionProofs]));
}
export async function readSenjaAdmission(url,fetchImpl=globalThis.fetch){
  if(url!==senjaAdmissionUrl)throw Error("Unexpected Senja adopted tariff");
  const fetcher=(destination,options)=>fetchImpl(destination.href,options);
  const [annex,decision]=await Promise.all([readNordicVisitorDocument(url,fetcher),readNordicVisitorDocument(decisionUrl,fetcher)]);
  return senjaAdmissionEvidence(url,hash(annex),hash(decision));
}
