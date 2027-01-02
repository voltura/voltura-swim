import { createHash } from "node:crypto";
import { finnishTariffBaseline } from "./fi-tariff-slot-baseline.mjs";

const slotsPerHalfDay=24;
// New reviewed poster's hash lands in the already full document slot 0.
// Assign it once to the spare slot 2 before first release. The historical
// baseline and every existing future hash assignment remain unchanged.
// The new 2027 Jyväskylä PDF likewise hashes to full slot 9; keep both
// established sources there and assign the new URL once to spare slot 4.
// The approved 2027 Salo edition uses the prior Salo slot 10; their
// date-active windows are disjoint, so no existing assignment moves.
// The new Kuopio 2027 archive PDF is assigned to free future slot 21.
// The approved Lahdenperä 2027 PDF hashes to a full slot; pin to spare 13.
// The approved Järvenpää 2027 PDF hashes to full slot 13; pin to spare 0.
// The approved Imatra 2027 PDF hashes to full slot 21; pin to spare 2.
// The revised Finnish Oulu document replaces the English URL in its existing slot 20.
// The new Haapavesi annual PDF supersedes its expired 2026 edition in slot 11.
// The current Otanmäki standing document hashes to full slot 11; use spare
// slot 0 through its finite pre-season March review, no prior URL moves.
const newDocumentSlots = new Map([["UPxfr2yfaT8LZ34c",2],["ADE7qZyDmnyhu6pU",4],["QEyRMkXxSLCPV-hE",13],["Or2614_ivBlO8WEw",15],["tVN9qmgnnXRH-fsJ",10],["0WOR176fvTxP5KD9",21],["B4J4Y1vFh-tDNDt9",13],["C9MN88zJhj4TuO3a",0],["bU7bgss76kuiKtbW",2],["3OLPsT0a4zUZDwRf",20],["ox1Q0Y6-Kk_bVZib",11],["nuUItu75bNmYwUd1",0]]);
// The new Sinetän private tariff hashes to already-full page slot 16;
// pin only its new URL to spare slot 10 before first release.
const newPageSlots = new Map([["BjT6_r_hhDPJLCZC",10]]);
const baselines=new Map(Object.entries(finnishTariffBaseline).map(([kind,groups])=>{
  if(groups.length!==slotsPerHalfDay)throw Error("Invalid Finnish tariff baseline");
  const map=new Map();
  for(const [slot,keys] of groups.entries()){
    for(const key of keys.split(" ").filter(Boolean)){
      if(!/^[A-Za-z0-9_-]{16}$/u.test(key)||map.has(key))throw Error("Ambiguous Finnish tariff baseline");
      map.set(key,slot);
    }
  }
  return [kind,map];
}));

// Keep the old, balanced slots exactly. Future URL additions use a stable,
// independent hash (not their sort position); removing/re-adding a URL also
// leaves every other source's slot unchanged. No mutable cursor or registry
// rewrite is required. Only Finnish tariff schedules use this migration.
export function stableFinnishTariffSlots(urls,kind){
  const baseline=baselines.get(kind);
  if(!baseline)throw Error("Unknown Finnish tariff schedule");
  const slots=new Map(), fingerprints=new Map();
  for(const url of new Set(urls)){
    const hash=createHash("sha256").update(url).digest();
    const key=hash.subarray(0,12).toString("base64url");
    if(fingerprints.has(key)&&fingerprints.get(key)!==url)throw Error("Ambiguous Finnish tariff URL fingerprint");
    fingerprints.set(key,url);
    slots.set(url,baseline.get(key)??(kind==="document"?newDocumentSlots.get(key):kind==="page"?newPageSlots.get(key):undefined)??(hash.readUInt32BE(12)%slotsPerHalfDay));
  }
  return slots;
}
