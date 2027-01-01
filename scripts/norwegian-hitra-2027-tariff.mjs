import {createHash} from "node:crypto";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

// Signed municipal case 95/2026, 10 December, adopts the 2027 tariff
// annex and explicitly confirms a special increase for the swimming hall.
export const hitra2027TariffUrl="https://prod01.elementscloud.no/publikum/Documents/ShowDocument/be7aac4d-7002-4e15-91fb-00c9573204a7/116398/217470";
const decisionUrl="https://prod01.elementscloud.no/publikum/Documents/ShowDmbHandlingDocument/be7aac4d-7002-4e15-91fb-00c9573204a7/8094/Protokoll";
const annexHash="a67a978a426c169da60a117e076bc2da72a7ab2a92278db271b9e5de1d45ba69";
const decisionHash="86cee03f793016d9c840f083272b2599fb054a2ad6b3a13452accd4b6a674fd6";
export const hitra2027TariffProofs=["Hitra kommunestyre 26s behandling av sak 95/2026 i møte den 10.12.2026",
  "Hitra kommunestyre vedtar Handlings- og økonomiplan 2027-2030, herunder betalingssatser og gebyrregulativ for 2027.",
  "Gebyrer innen svømmehallen økes utover deflator (se vedlegg)",
  "Svømmehall barn Kr 44 Kr 49 +11 %","Svømmehall familie Kr 151 Kr 179 +19 %",
  "Svømmehall honnør/student Kr 59 Kr 65 +10 %","Svømmehall voksen Kr 76 Kr 85 +12 %"];
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
export function hitra2027TariffEvidence(url,annex,decision){
  if(url!==hitra2027TariffUrl||annex!==annexHash||decision!==decisionHash)throw Error("Hitra adopted swimming tariff changed");
  return Buffer.from(JSON.stringify([url,annexHash,decisionUrl,decisionHash,hitra2027TariffProofs]));
}
export async function readHitra2027Tariff(url,fetchImpl=globalThis.fetch){
  if(url!==hitra2027TariffUrl)throw Error("Unexpected Hitra adopted tariff");
  const fetcher=(destination,options)=>fetchImpl(destination.href,options);
  const [annex,decision]=await Promise.all([readNordicVisitorDocument(url,fetcher),readNordicVisitorDocument(decisionUrl,fetcher)]);
  return hitra2027TariffEvidence(url,hash(annex),hash(decision));
}
