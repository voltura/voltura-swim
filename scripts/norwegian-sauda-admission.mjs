import {createHash} from "node:crypto";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

// Case 122/2026, 9 December, adopts the municipal fee annex for
// 2027. The amendments concern other fees and investment; the named
// Saudahallen ordinary public-swim tariff (annex page 19) is unchanged.
export const saudaAdmissionUrl="https://prod02.elementscloud.no/publikum/Documents/ShowDocument/50bfe631-b1fc-41e9-9ab3-68b5b74984ef/2213/4208";
const decisionUrl="https://prod02.elementscloud.no/publikum/Documents/ShowDmbHandlingDocument/50bfe631-b1fc-41e9-9ab3-68b5b74984ef/155/Protokoll";
const annexHash="39babfd7d0c4f8eb0ee0460a78aff93e19d4ec38cb7cd9db4cc4db40272a8ffd";
const decisionHash="c343ddb5de6f5008282867b53099e3de0a49a93fa05838b9bdcc0797a898b6e5";
export const saudaAdmissionProofs=["11. Saudahallen","Regulativet gjelder fra og med 1. januar 2027",
  "11.1 Billettprisene svømmehallen (offentlig bading).","2027 2026 2025 Voksen 165kr 150kr 150kr",
  "Skoleungdom/honnør 120kr 110kr 110kr","Barn 95kr 85kr 85kr","Familiebilletter (inntil 5 personer) 350kr 330kr 330kr",
  "Årsbudsjett for 2027 og økonomiplan for 2027 - 2030, samt avgifter, gebyr og betalingssatser for 2027 (vedlegg 2) vedtas."];
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
export function saudaAdmissionEvidence(url,annex,decision){
  if(url!==saudaAdmissionUrl||annex!==annexHash||decision!==decisionHash)throw Error("Sauda adopted swimming tariff changed");
  return Buffer.from(JSON.stringify([url,annexHash,decisionUrl,decisionHash,saudaAdmissionProofs]));
}
export async function readSaudaAdmission(url,fetchImpl=globalThis.fetch){
  if(url!==saudaAdmissionUrl)throw Error("Unexpected Sauda adopted tariff");
  const fetcher=(destination,options)=>fetchImpl(destination.href,options);
  const [annex,decision]=await Promise.all([readNordicVisitorDocument(url,fetcher),readNordicVisitorDocument(decisionUrl,fetcher)]);
  return saudaAdmissionEvidence(url,hash(annex),hash(decision));
}
