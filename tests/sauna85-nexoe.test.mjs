import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {validateMarketCatalogue,marketInventoryDigest} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {sauna85NexoeFingerprint,sauna85NexoeUrl,sauna85NexoeAgeUrl} from "../scripts/sauna85-nexoe-source.mjs";

test("Nexø is a separate verified sauna venue with no invented public bathing schedule",()=>{
 const seed=structuredClone(catalogue),current=structuredClone(seed);
 current.facilities=current.facilities.filter(f=>f.id!=="dk-sauna85-nexoe");
 const before=structuredClone(current.facilities);
 assert.equal(addReviewedVenues(current,seed),true);
 assert.deepEqual(current.facilities.slice(0,-1),before);
 const f=current.facilities.at(-1),s=f.sections[0];
 assert.equal(f.id,"dk-sauna85-nexoe");
 assert.equal(f.municipalityCode,"400");
 assert.equal(s.reservationOnly,true);
 assert.equal(s.amenities.sauna.available,true);
 assert.equal(s.amenities.babysim.available,false);
 assert.deepEqual(s.hours,[]);
 assert.deepEqual(s.pools,[]);
 assert.ok(s.admission[0].terms.some(t=>t.includes("kun for medlemmer")));
 assert.equal(marketInventoryDigest(current),marketInventoryDigest(seed));
 validateMarketCatalogue("dk",current,true);
 assert.equal(addReviewedVenues(current,seed),false);
});

test("Nexø normal tariff ignores only the detached intro block and checks the named public venue",()=>{
 const html='<title>Saunagus Bornholm - Sauna85</title><link rel="canonical" href="'+sauna85NexoeUrl+'"><main><p>Intropris 100 kr. til 31 december</p><p>Fast medlemskab · 250 kr. om måneden</p><p>Normalpris 160 kr.; medlemmer 100 kr.</p><p>Køb Bornholmeren medlemskab</p><p>Saunaen har plads til 18 gæster, adgang til havet og enkle omklædningsfaciliteter. Adressen er Sdr. Hammer 3, 3730 Nexø.</p><p>Book saunagus i vores almindelige booking, ligesom på Amager og i Nordvest.</p></main>';
 const a=sauna85NexoeFingerprint(html,sauna85NexoeUrl);
 assert.equal(a.digest,sauna85NexoeFingerprint(html.replace("Intropris 100 kr. til 31 december",""),sauna85NexoeUrl).digest);
 assert.notEqual(a.digest,sauna85NexoeFingerprint(html.replace("Normalpris 160","Normalpris 180"),sauna85NexoeUrl).digest);
 assert.throws(()=>sauna85NexoeFingerprint(html.replace("3730 Nexø","3700 Rønne"),sauna85NexoeUrl));
 const age='<title>Billetter og klippekort - Sauna85</title><link rel="canonical" href="'+sauna85NexoeAgeUrl+'"><main>Copenhagen vouchers can be used on Amager and in Nordvest. Bornholm vouchers can only be used in Nexø. Minimum age: 15 years. COPENHAGEN BORNHOLM</main>';
 assert.notEqual(sauna85NexoeFingerprint(age,sauna85NexoeAgeUrl).digest,sauna85NexoeFingerprint(age.replace("15 years","16 years"),sauna85NexoeAgeUrl).digest);
});
