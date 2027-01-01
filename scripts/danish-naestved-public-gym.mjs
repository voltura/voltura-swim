import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

export const naestvedPublicGymUrl="https://www.naestved.dk/media/jsta143h/bilag-5-tegningsmateriale_forpagter_nksvoem.pdf";
export const naestvedPublicGymDigest="e4ad292a78f55f518283cb1af75eea47075e104c6f37cb3be40c0b83be6484f3";
export const naestvedPublicGymProof="Næstved Kommunes udførelsesprojekt for stueplan og 2025-ingeniørens beskrivelse af alle tre etager dokumenterer svømmehallens faciliteter uden særskilt offentligt motionscenter.";
export const naestvedFacilitiesUrl="https://www.naestvedsvoemmehal.dk/bassiner-og-faciliteter";
export const naestvedEngineerUrl="https://www.isc.dk/en/projects/n%C3%A6stved-swimming-hall";
export function inspectNaestvedFacilities(html){
 const p=nordicPageFingerprint(html,naestvedFacilitiesUrl);
 if(p.digest!=="3376deb8763cad388d3bddb156d77a1b06e94e7945897d6aceee3d14fd376b02"||
  !p.text.includes("Næstved Svømmehal har 7 bassiner")||
  !p.text.includes("Hele kælderen under Næstved Svømmehal rummer store mængder teknik"))
  throw Error("Changed Næstved public swimming facilities");
}
export function inspectNaestvedEngineer(html){
 const p=nordicPageFingerprint(html,naestvedEngineerUrl);
 if(p.digest!=="9296318d8e5299bcc8ea0b38193eaf97f356a281a164dd81e35d91804a8357c3"||
  !p.text.includes("a basement level housing technical rooms")||
  !p.text.includes("a technical upper floor accommodating the large ventilation systems"))
  throw Error("Changed Næstved completed engineering inventory");
}
export function inspectNaestvedPlan(bytes){
 if(bytes.length!==944129||Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-"||
  createHash("sha256").update(bytes).digest("hex")!==naestvedPublicGymDigest)
  throw Error("Changed Næstved municipal floor plan");
 return bytes;
}
// Reviewed whole ground floor execution drawing, completed project description
// of all three levels and current venue visitor inventory. These establish
// only the ordinary swimming hall facilities, not other nearby premises.
export async function readNaestvedPublicGym(url,fetchImpl=fetch){
 if(url!==naestvedPublicGymUrl)throw Error("Wrong Næstved municipal floor plan");
 inspectNaestvedFacilities(await fetchNordicSource(naestvedFacilitiesUrl,{fetchImpl,retries:0}));
 inspectNaestvedEngineer(await fetchNordicSource(naestvedEngineerUrl,{fetchImpl,retries:0}));
 return inspectNaestvedPlan(await readNordicVisitorDocument(url,fetchImpl));
}
