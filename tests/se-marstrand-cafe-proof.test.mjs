import {test} from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {refreshSpaAmenities} from "../scripts/visitor-amenities.mjs";

test("Marstrand café requires an in-spa bar on the exact day-spa card", async () => {
  const venue=venues.find(x=>x.id==="marstrands-havshotell-kontrasternas-spa");
  const url="https://booking.marstrands.se/se/extras";
  const stamp="2026-12-12T00:02:00Z";
  const fresh={amenities:{},sources:{facts:{checkedAt:stamp}}};
  const attempt=async (_label,fn)=>{try{return await fn();}catch{return undefined;}};
  const card=(title,text)=>'<div data-testid="standalone_addon_package"><h2>'+title+'</h2><p>'+text+'</p></div>';
  const booking="Kontrasternas Dagspa &amp; Räksmörgås";
  const bar="I Kontrasternas Spa finns en bar där du kan beställa.";
  const confirm=()=>refreshSpaAmenities(fresh,undefined,venue,async u=>u===url?card(booking,bar):"<main>Kontrasternas Spa</main>",attempt,stamp);
  const proof=await confirm();
  assert.deepEqual(proof.cafe,{available:true,source:{url,checkedAt:stamp}});
  const sibling=card("Hotellrestaurang",bar);
  const wrong=async u=>u===url?sibling:"<main>Kontrasternas Spa</main>";
  assert.equal((await refreshSpaAmenities(fresh,undefined,venue,wrong,attempt,stamp)).cafe,undefined);
  assert.deepEqual((await refreshSpaAmenities(fresh,{amenities:proof},venue,wrong,attempt,"2026-12-12T00:30:00Z")).cafe,proof.cafe);
});
