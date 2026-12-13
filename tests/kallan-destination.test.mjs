import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";

test("Källan corrects the obsolete destination without refreshing other facts", async () => {
  const section = {id:"kallan-hotell-spa",address:"Kallsjövägen 26",location:[64.9059,19.4795],
    hours:[{label:"Unchanged programme"}],sources:{hours:{url:"https://kallan-hotell.se/",checkedAt:"2026-12-12T22:38:00.679Z"}},
    admission:[{prices:["Unchanged"]}],amenities:{},photos:[{url:"https://www.kallan-hotell.se/wp-content/uploads/2025/01/Skarmavbild-2025-01-01-kl.-18.03.10.png",source:"https://www.kallan-hotell.se/spa-relax/",publisher:"Källan Hotel Spa & Konferens",caption:"Inomhuspoolen i relaxavdelningen",cover:true}]};
  const scan = async s => (await importRegistered(async () => { throw Error("offline"); },async (_, doSource) => {
    try { return await doSource(); } catch { return undefined; }
  },{facilities:[{id:s.id,sections:[s]}]},"2026-12-13T00:00:00Z","2026-12-13")).find(f=>f.id===s.id).sections[0];
  assert.deepEqual(await scan(section),{...section,address:"Åmliden 70",location:[65.0273426,19.0249268]});
  const other = {...section,address:"Other verified address",location:[60,16]};
  assert.deepEqual(await scan(other),other);
});
