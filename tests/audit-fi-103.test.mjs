import assert from "node:assert/strict";
import test from "node:test";

import fi from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { applyDecemberReview } from "../scripts/fi-december-review.mjs";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const now = "2026-12-31T12:00:00.000Z";

function snapshot(review) {
  const facility = structuredClone(fi.facilities.find(f => f.id === (review.facility ?? review.section)));
  const section = facility.sections.find(s => s.id === review.section);
  // Older published catalogues carry blank notes and a previous official URL.
  // Piispala's current public LIPAS identity is independently verified.
  // Keep the original seed alias explicit; the dedicated paired-source
  // tests reject any other owner and never promise access to the water.
  if(section.id==="fi-piispalan-uimahalli"){
    assert.equal(facility.operator,"Nuorisokeskus Piispala");
    assert.equal(section.website,"https://www.snk.fi/en/nuorisokeskukset/piispala-2/");
    assert.equal(review.website,"https://api.lipas.fi/v1/sports-places/505942");
    facility.operator="Kannonkoski";
  }
  section.website = review.website;
  // The actual current listing is the narrow public sauna itself, not the
  // historical Marina Cafe Laituri whole-business label.
  if(section.id==="fi-caf-laiturin-sauna-kotka"){
    assert.equal(section.name,"Marina Cafe Laituri");
    assert.equal(section.address,"Meriniementie 1, 48100 Kotka");
    assert.equal(review.name,"Café Laiturin sauna");
    assert.equal(review.address,null);
    assert.deepEqual(section.location,[60.45859,26.95117]);
    section.name=review.name;
    delete section.address;
  }

  if (section.id === "fi-lohja-spa") section.name = "Lohja Spa";
  if (section.id === "fi-oulun-saunalautta-hehku") section.name = "Oulun Saunalautta Hehku";
  if (section.id === "fi-satamosaaren-sauna-lappeenranta") section.name = "Satamosaaren sauna";
  if (section.id === "fi-pielaveden-rantasauna-pielavesi") section.name = "Pielaveden rantasauna";
  if (section.id === "fi-lainesauna") {
    section.reservationOnly = false;
    if(review.entries.some(e=>e.scoped151Source))section.address="Nissiläntie 21, 90650 Oulu";
  }
  // The current BASE public bathhouse admission requires advance booking.
  // Its archived seed predates the exact current reservation-only rule.
  if (section.id === "fi-base-eat-heat-kuusamo") {
    assert.equal(section.reservationOnly,undefined);
    assert.equal(review.reservationOnly,true);
    section.reservationOnly=true;
  }
  // Koivuranta has two deliberately disjoint reviewed editions: the
  // old reserved/no-address relaxation and the current public adaptation.
  if (section.id === "fi-koivurannan-saunalautta-oulu") section.reservationOnly = Boolean(review.reservationOnly);
  // The actual current Lauteet rental and both Kiulu access modes have
  // separate exact physical inventory guards; exercise the recorded mode.
  if (["fi-lauteet-hameenlinna","fi-kiulu-rantasauna-vihti"].includes(section.id))
    section.reservationOnly = Boolean(review.reservationOnly);
  // The current Lauteet physical review pins the actual reservation-only
  // row, which has no coordinate in the published snapshot. Do not use
  // the archived independent seed's different coordinate as a proxy.
  if(section.id==="fi-lauteet-hameenlinna"&&review.entries.some(e=>e.scoped150Source))delete section.location;

  // The current public winter programme is prebooked; the historical
  // static seed predates the exact runtime reservation-mode adjustment.
  if(section.id==="fi-jyvaskylan-saunakyla"){
    assert.equal(section.reservationOnly,undefined);
    assert.equal(review.reservationOnly,true);
    assert.equal(section.website,"https://saunakyla.fi/fi/talvisaunat-2026-2027/");
    assert.equal(section.address,"Saunakylä, Jämsä");
    section.reservationOnly=true;
  }
  // Solvalla's historical seed omitted the current exact prebooked
  // public programme mode; the separate event is not walk-in pool access.
  if(section.id==="fi-solvallan-rantasaunat"&&review.entries.some(e=>e.scopedNote)){
    assert.equal(section.reservationOnly,undefined);
    assert.equal(review.reservationOnly,true);
    assert.equal(review.address,"Nuuksiontie 82, 02820 Espoo");
    assert.equal(review.website,"https://saunat.fi/lippu/solvallan-rantasaunat/");
    section.reservationOnly=true;
  }
  // Current independently verified Lehtimäki pool is restricted to arranged school/therapy sessions.
  if (section.id === "fi-lehtimaen-opiston-uimahalli") section.reservationOnly = true;
  if (section.id === "fi-oulun-saunalautta-hehku") delete section.reservationOnly;
  if (section.id === "fi-paasauna-ahtari" && review.entries.some(e => e.scoped109Amenity)) {
    assert.equal(review.address,null);
    assert.equal(section.address,"Karhunkierros 167, 63920 Ähtäri");
    assert.equal(section.sources.address,undefined);
    assert.deepEqual(section.pools,[]);
    // The historical admission rule intentionally permits an addressless
    // listing, whereas the new independent physical proof pins the address.
  } else if (section.id === "fi-teivaan-hehku-lahti" && review.entries.some(e => e.scoped109Amenity)) {
    assert.equal(review.address,null);
    assert.equal(section.address,"Jalkarannantie 19, 15900 Lahti");
    assert.equal(section.sources.address,undefined);
    assert.deepEqual(section.pools,[]);
  } else if (section.id === "fi-rantasauna-iitti" && review.entries.some(e => e.scoped119Amenity)) {
    assert.equal(review.address,null);
    assert.equal(section.address,"Uimarintie 1, 47400 Iitti");
    assert.equal(section.sources.address,undefined);
    assert.deepEqual(section.pools,[]);
    // The historical accessible-WC rule accepts the old addressless
    // review; the precise ordinary shore-sauna scope requires the actual
    // independently established native seed address.
  } else if (review.address === null) delete section.address;
  else section.address = review.address;
  if (section.id === "fi-muukonsaaren-sauna-lappeenranta" && review.entries.some(e => e.correctMuukonsaariPierVisit)) {
    assert.equal(facility.operator, "Etelä-Karjalan virkistysaluesäätiö");
    const prior = "Muukonsaaren (Lappeenranta/Joutseno) puulämmitteinen sauna, tilaa hyvin kymmenelle; saunanlaiturilta pääsee uimaan Saimaaseen. Vain vuokrauksella.";
    assert.equal(section.visit.notes.filter(n => n === prior).length, 1);
    assert.deepEqual(section.sources.facts, {url:"https://ekvas.fi/saunat/",checkedAt:"2026-12-12T00:00:00.000Z"});
    assert.equal(section.sources.visit, undefined);
  } else if(section.id==="fi-solvallan-rantasaunat"&&review.entries.some(e=>e.scopedNote)){
    assert.deepEqual(section.visit.notes,["Yleisiä vuoroja voi varata verkosta. Naisten ja miesten vuorot ovat eri saunoissa."]);
    assert.equal(section.sources.visit,undefined);
  } else if (section.id==="fi-regatta-spa" && review.entries.some(e=>e.withdrawRegattaTerraceCafe)) {
    assert.deepEqual(section.visit.notes,["Kuntosali hotellivieraiden ja osakkaiden käytössä veloituksetta.","Lauantaisin yleisölle klo 10-14; klo 14-20 vain hotellivieraille ja osakkeenomistajille."]);
    // The correction supplements the independent existing visitor notes.
  } else if (!review.entries.some(e => e.retireNotes && !e.priorVisitDate)) section.visit.notes = [];
  delete section.sources.visit;
  for (const entry of review.entries) {
    if (entry.priorListing === true) {
      // Ahvenisto's boolean is a narrowly pinned website alias, not a
      // source object. Keep the actual independent seed facts intact.
      assert.equal(section.id, "fi-ahveniston-maauimala");
      assert.equal(entry.url, "https://www.appara.fi/ahveniston-maauimala");
      assert.deepEqual(section.sources.facts,fi.facilities.find(f=>f.id===section.id).sections[0].sources.facts);
    } else if (entry.priorListing) section.sources.facts = { ...entry.priorListing };
    if (entry.admission) section.admission = entry.priorAdmission ? [structuredClone(entry.priorAdmission)] : [];
    if (entry.priorNote) section.visit.notes = [entry.priorNote];
    if (entry.retireNotes && entry.priorVisitDate && section.id !== "fi-katinkullan-kylpyla") {
      section.visit.notes = [...entry.retireNotes, "Riippumaton käyntitieto säilyy."];
      section.sources.visit = { url: entry.url, checkedAt: entry.priorVisitDate };
    }
    for (const key of Object.keys(entry.amenities ?? {})) section.amenities[key] = { available: null };
    if(section.id==="fi-bodom-bar-sauna"&&entry.scoped150Source&&entry.priorUnknownAmenities?.cafe){
      // The exact current café determination consumes the already
      // published cautious note, not a blank unknown or older beer-tap fact.
      section.amenities.cafe=structuredClone(entry.priorUnknownAmenities.cafe);
    }
    // Kruunupuisto's completed reconstruction and fourth named basin are
    // partial enrichments of the exact old three independently measured pools,
    // not replacement inventory. Keep all existing temperature provenance.
    if (section.id === "fi-kruunupuiston-kylpyla" && (entry.geometryPrior || entry.inventory)) {
      assert.deepEqual(section.pools.map(p=>p.name), ["Monitoimiallas","Kylmäallas","Lasten kahluuallas"]);
      continue;
    }
    if(entry.namedPhysicalInventory && section.id==="fi-lylyn-pisara") {
      // The immutable seed already has the cold basin; normal runtime
      // omitted only this exact suffix, so exercise the restorative path.
      assert.deepEqual(section.pools,[{name:"Pääallas",length:18},{name:"Lastenallas",length:4.5,kind:"leisure"},{name:"Kylmävesiallas",kind:"leisure"}]);
      section.pools=section.pools.slice(0,2);
    } else if(entry.namedPhysicalInventory && section.id==="fi-norrvallan-uimahalli") {
      assert.deepEqual(section.pools.slice(1),[{name:"Pienempi allas",kind:"leisure"},{name:"Kylmäallas",kind:"leisure"}]);
      assert.deepEqual(section.pools[0],{name:"Pääallas",length:16.6,lanes:4,lanesSource:{url:"https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/",checkedAt:"2026-12-12T08:41:00.000Z"}});
      section.pools=section.pools.slice(0,1);
    }
    if (entry.newPool || entry.inventory) {
      section.pools = [];
      delete section.poolCount;
      delete section.sources.poolMeasurements;
    } else if (entry.pools) {
      // The current normal collection has a single measured Kämp basin
      // after its catalogue normalisation. The archived pilot instead
      // includes bilingual labels and an independently named cold plunge;
      // the new exact prior-geometry review must not rewrite that layout.
      if (section.id === "fi-kamp-spa" && entry.geometryPrior) section.pools = structuredClone(entry.geometryPrior);
      if (section.id === "fi-linnanmaan-uimahalli") section.pools[3].name = "Lastenallas";
      // The released copy still has the old generic main-pool label.
      if (section.id === "fi-matinkylan-uimahalli") {
        section.pools = [{ name: "Pääallas", kind: "lap", length: 50 }, { name: "Allas 2", length: 6 }];
      }
      for (const pool of section.pools) {
        delete pool.temperature;
        delete pool.temperatureSource;
      }
    }
  }
  if (section.id === "fi-katinkullan-kylpyla") {
    section.visit.notes = [
      "Jouluaaton 2026 aukioloajat poikkeavat toisistaan kylpylän sivulla ja jouluohjelmassa. Tarkista sisäänpääsy ennen lähtöä.",
      "Ulkoallas, lastenallas, paljut, lampi ja savusaunat on ilmoitettu suljetuiksi toistaiseksi. Sisäaltaat ovat käytössä.",
      "Kuntouintialtaan ratavuorot voivat poiketa kylpylän yleisistä aukioloajoista.",
    ];
    section.sources.visit = {
      url: "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/katinkulta/kylpyla-ja-hoidot/",
      checkedAt: "2026-12-10T21:32:29.526Z",
    };
  }
  // The archived Kakola seed predates the independently verified current
  // four-basin inventory. Exercise that exact scope rather than granting
  // a separate-whirlpool negative to an empty historical catalogue.
  if (section.id === "fi-kakola-spa" && review.entries.some(e => e.scoped123Amenity && e.amenities?.hotTub === false)) {
    assert.deepEqual(section.pools, []);
    section.pools = ["Pääallas", "Suola-allas", "Kylmävesiallas", "Lämminvesiallas"].map(name => ({name,kind:"leisure"}));
  }
  const catalogue = { ...fi, facilities: [facility], cardThumbnails: undefined };
  return { facility, section, catalogue };
}

test("reviewed Finnish visitor facts fill only the identified section, with the original proof date", () => {
  // Review each venue just after its latest reviewed source, without moving
  // independent historical date-boundary tests into the future.
  const ids = new Set();
  for (const review of finnishVisitorReviews) {
    const reviewedAt = new Date(Math.max(Date.parse("2026-12-31T23:59:59.999Z"), ...review.entries.map(entry => Date.parse(entry.checkedAt) + 1))).toISOString();
    const now = review.section === "fi-lenkkisauna-asikkala" ? "2027-01-11T12:00:00.000Z" : reviewedAt;
    const { facility, section, catalogue } = snapshot(review);
    // Rukatonttu's current scoped gym fact is pinned to the exact migrated
    // street address; the historical missing-address tariff fixture stays.
    if(section.id==="fi-rukatonttu-kuusamo"&&review.address===null){
      assert.equal(section.address,undefined);
      assert.equal(review.address,null);
      assert.ok(review.entries.some(e=>e.scoped123Amenity&&e.amenities?.gym===false));
      section.address="Hiihtostadionintie 1, 93825 Rukatunturi";
    }
    // A site may have two independently reviewed sections. Hold the
    // sibling's own review here to verify this section cannot change it.
    for (const other of facility.sections) {
      if (other !== section && finnishVisitorReviews.some(r => r.section === other.id)) other.website += "?changed";
    }
    const others = structuredClone(facility.sections.filter(s => s !== section));
    const links = structuredClone(section.visit.links);
    const notes = [...section.visit.notes];
    let reviewId=section.id;
    if(section.id==="fi-rukatonttu-kuusamo"){
      const current=review.entries.some(e=>e.scoped153Source);
      assert.equal(review.address,current?"Hiihtostadionintie 1, 93825 Rukatunturi":null);
      if(current)assert.deepEqual(review.entries.find(e=>e.scoped153Source).amenities,{hotTub:false,divingTower:false});
      reviewId+=current?":exact-address":":historical-addressless";
    }
    if(["fi-rautalammin-uimahalli","fi-vihdin-uimahalli","fi-sysman-uimahalli"].includes(section.id)){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const proof=review.entries.find(e=>e.scoped153Source);
      assert.ok(proof);
      assert.deepEqual(modes[0].entries.find(e=>e.scoped153Source),modes[1].entries.find(e=>e.scoped153Source));
      assert.deepEqual(proof.amenities,section.id==="fi-rautalammin-uimahalli"?{hotTub:false,divingTower:false}:section.id==="fi-vihdin-uimahalli"?{divingTower:false}:{sauna:true});
      reviewId+=":"+review.website;
    }
    if(section.id==="fi-vapaa-aikakeskus-rysan-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(["https://merikarvia.fi/","https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/uimahalli/"]));
      assert.deepEqual(modes[0].entries.find(e=>e.scoped154Source),modes[1].entries.find(e=>e.scoped154Source));
      assert.deepEqual(review.entries.find(e=>e.scoped154Source).amenities,{divingTower:false});
      reviewId+=":"+review.website;
    }
    if(["fi-mynamaen-uimahalli","fi-pyhajarven-uimahalli","fi-teuvan-uimahalli"].includes(section.id)){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.website.startsWith("https://api.lipas.fi/")),owner=modes.find(r=>!r.website.startsWith("https://api.lipas.fi/"));
      assert.deepEqual(old.entries.find(e=>e.scoped154Source),owner.entries.find(e=>e.scoped154Source));
      assert.deepEqual(review.entries.find(e=>e.scoped154Source).amenities,section.id==="fi-teuvan-uimahalli"?{divingTower:false,hotTub:false}:{divingTower:false});
      reviewId+=review.website===old.website?":lipas":":owner";
    }
    if(section.id==="fi-naisvuoren-uimahalli"){
      const proof=review.entries.find(e=>e.scoped153Source);
      if(proof)assert.deepEqual(proof.amenities,{babysim:false});
      reviewId+=review.website.startsWith("https://api.lipas.fi/")?":lipas":":owner";
    }
    if(section.id==="fi-ilmajoen-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.website.startsWith("https://api.lipas.fi/")),owner=modes.find(r=>!r.website.startsWith("https://api.lipas.fi/"));
      assert.deepEqual(old.entries.find(e=>e.scoped152Source),owner.entries.find(e=>e.scoped152Source));
      assert.deepEqual(owner.entries.find(e=>e.scoped152Source).amenities,{accessible:true});
      reviewId+=review.website===old.website?":lipas":":owner";
    }
    if(section.id==="fi-teivaan-hehku-lahti"){
      const current=review.entries.some(e=>e.scoped152Source);
      assert.equal(review.address,current?"Jalkarannantie 19, 15900 Lahti":null);
      reviewId+=current?":exact-address":":historical-addressless";
    }
    if(["fi-teuvan-uimahalli","fi-padasjoen-uimahalli-jokihelmi","fi-mynamaen-uimahalli"].includes(section.id)){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.website.startsWith("https://api.lipas.fi/")),owner=modes.find(r=>!r.website.startsWith("https://api.lipas.fi/"));
      assert.deepEqual(old.entries.find(e=>e.scoped151Source),owner.entries.find(e=>e.scoped151Source));
      assert.deepEqual(owner.entries.find(e=>e.scoped151Source).amenities,{accessible:true});
      reviewId+=review.website===old.website?":lipas":":owner";
    }
    if(section.id==="fi-lainesauna"){
      const current=review.entries.some(e=>e.scoped151Source);
      assert.equal(review.address,current?"Nissiläntie 21, 90650 Oulu":"Nissilänsilta 21, Oulu");
      reviewId+=current?":exact-address":":historical-address";
    }
    if(section.id==="fi-koivurannan-saunalautta-oulu"){
      if(review.reservationOnly){
        assert.equal(review.address,null);
        assert.equal(review.entries.length,1);
        assert.deepEqual(review.entries[0].amenities,{relaxArea:true});
        reviewId+=":reserved";
      }else{
        assert.equal(review.address,"Kasarmintie 31, 90230 Oulu");
        assert.equal(review.entries.length,2);
        const access=review.entries.filter(e=>e.amenities?.accessible===true),gym=review.entries.filter(e=>e.amenities?.gym===false);
        assert.equal(access.length,1);assert.equal(gym.length,1);
        assert.deepEqual(access[0].amenities,{accessible:true});
        assert.deepEqual(gym[0].amenities,{gym:false});
        assert.equal(gym[0].checkedAt,"2027-01-01T16:43:00.000Z");
        assert.equal(gym[0].negativeProofThrough,"2027-06-30");
        assert.equal(gym[0].url,"https://www.rantapallo.fi/suomen-matkailu/koe-kesan-parhaat-loylyt-keskella-jokea-oulun-tunnelmallinen-saunalautta-on-todellinen-suomi-kesan-elamys/");
        reviewId+=":public";
      }
    }
    // Kurikka has a legacy LIPAS identity and a current official owner URL
    // for the two exact same outdoor venues. Verify the disjoint versions
    // individually without weakening the duplicate-section rule elsewhere.
    if(section.id==="fi-sarvijoen-maauimala"){
      const variants=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.deepEqual(variants.map(r=>r.website),["https://api.lipas.fi/v1/sports-places/98166","https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/"]);
      assert.deepEqual(variants[0].entries,variants[1].entries);
      assert.equal(review.entries.length,2);
      assert.deepEqual(review.entries[1].amenities,{divingTower:false});
      assert.equal(review.entries[1].negativeProofThrough,"2027-06-30");
      assert.equal(review.entries[1].checkedAt,"2027-01-02T05:24:23.337Z");
      assert.deepEqual(review.entries[0].amenities,{hotTub:false});
      assert.equal(review.entries[0].checkedAt,"2027-01-01T16:39:00.946Z");
      assert.equal(review.entries[0].negativeProofThrough,"2027-06-30");
      reviewId+=":"+review.website;
    }
    if (section.id === "fi-niemenkylan-maauimala") {
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      const oldAddress="Uimalantie 18, 66320 Niemenkylä",currentAddress="Uimalantie 14, 66300 Jurva";
      const registry="https://api.lipas.fi/v1/sports-places/98178",municipal="https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/";
      assert.equal(modes.length,3);
      assert.deepEqual(new Set(modes.map(r=>r.address+"|"+r.website)),new Set([oldAddress+"|"+registry,currentAddress+"|"+registry,currentAddress+"|"+municipal]));
      const receipts=modes.filter(r=>r.address===currentAddress).map(r=>r.entries.find(e=>e.scoped158Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:17:10.514Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      assert.ok(modes.find(r=>r.address===oldAddress).entries.some(e=>e.amenities?.classes===true));
      assert.ok(modes.every(r=>r.entries.some(e=>e.amenities?.hotTub===false)));
      reviewId += review.address===oldAddress?":historical-address":review.website===registry?":current-registry":":current-municipal";
    } else if (section.id === "fi-narvijoen-maauimala") {
      assert.ok(["https://api.lipas.fi/v1/sports-places/98169", "https://www.narvijoki.com/vapaa-ajanalue/"].includes(review.website));
      reviewId += ":" + review.website;
    }
    if (section.id === "fi-saariselan-sauna") {
      const entry=review.entries[0];
      if (entry.inventory) {
        assert.equal(review.entries.length,3);
        const gym=review.entries[1];
        assert.equal(gym.url,entry.url);
        assert.equal(gym.digest,entry.digest);
        assert.equal(gym.checkedAt,"2027-01-01T18:05:00.000Z");
        assert.equal(gym.negativeProofThrough,"2027-06-30");
        assert.deepEqual(gym.amenities,{gym:false});
        const tower=review.entries[2];
        assert.equal(tower.url,entry.url);
        assert.equal(tower.digest,entry.digest);
        assert.equal(tower.checkedAt,entry.checkedAt);
        assert.equal(tower.negativeProofThrough,"2027-06-30");
        assert.deepEqual(tower.amenities,{divingTower:false});

        assert.equal(entry.checkedAt,"2027-01-01T12:47:28.952Z");
        assert.deepEqual(entry.inventory,[]);
        assert.deepEqual(entry.pools.map(p=>p.name),["Drop-poreallas","Kylmäallas ulkona"]);
        assert.equal(entry.admission,undefined);
        reviewId+=":inventory";
      } else {
        assert.equal(review.entries.length,1);
        assert.equal(entry.checkedAt,"2026-12-30T04:26:03.433Z");
        assert.equal(entry.admission.title,"Saunapassi");
        assert.deepEqual(entry.admission.prices,["8 saunakertaa 160 €"]);
        assert.equal(entry.pools,undefined);
        reviewId+=":pass";
      }
    }
    if(section.id==="fi-aurajarvi-sastamala"){
      if(review.address===null){
        assert.equal(review.entries.length,2);
        assert.equal(review.entries[0].correctedAddress,"Aurajärventie 757, 32740 Sastamala");
        reviewId+=":historical";
      }else{
        assert.equal(review.address,"Aurajärventie 757, 32740 Sastamala");
        assert.equal(review.entries.length,2);
        assert.deepEqual(review.entries[0].amenities,{accessible:true});
        assert.equal(review.entries[1].scoped149Second,true);
        assert.deepEqual(review.entries[1].amenities,{gym:false,hotTub:false,cafe:false});
        reviewId+=":adapted";
      }
    }
    if(section.id==="fi-merimaskun-rantamakasiini-naantali"){
      // The former addressless visitor listing and the exact addressed
      // physical inventory remain distinct; neither widens the other.
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>r.address),[null,"Paltteentie 13, 21130 Merimasku"]);
      assert.equal(review.entries.length,1);
      if(review.address===null){
        assert.deepEqual(review.entries[0].amenities,{cafe:true,relaxArea:true});
        reviewId+=":historical";
      }else{
        assert.equal(review.entries[0].scoped149Second,true);
        assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false});
        reviewId+=":addressed";
      }
    }
    if (section.id === "fi-loyly-helsinki") {
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>r.address),["Hernesaarenranta 4, Helsinki","Hernesaarenranta 4, 00150 Helsinki"]);
      if (review.address==="Hernesaarenranta 4, Helsinki") {
        assert.equal(review.entries.length,2);
        assert.equal(review.entries[0].correctedAddress,"Hernesaarenranta 4, 00150 Helsinki");
        assert.deepEqual(review.entries[1].amenities,{accessible:false});
        reviewId+=":historical";
      } else {
        assert.equal(review.address,"Hernesaarenranta 4, 00150 Helsinki");
        assert.equal(review.entries.length,2);
        assert.deepEqual(review.entries[1].amenities,{hotTub:false,divingTower:false});
        assert.equal(review.entries[1].checkedAt,"2027-01-02T10:56:28.086Z");
        assert.deepEqual(review.entries[0].amenities,{gym:false});
        assert.equal(review.entries[0].checkedAt,"2027-01-01T15:55:29.289Z");
        reviewId+=":current";
      }
    }
    if (section.id === "fi-lonnan-sauna") {
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>Boolean(r.reservationOnly)),[false,true]);
      assert.equal(review.address,"Lonnan saari, Helsinki");
      assert.equal(review.website,"https://www.lonna.fi/saaren-palvelut/sauna/");
      assert.equal(review.entries.length,1);
      assert.deepEqual(modes[0].entries,modes[1].entries);
      assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false});
      assert.equal(review.entries[0].url,"https://oopeaa.com/portfolio/lonna-sauna/");
      assert.equal(review.entries[0].checkedAt,"2027-01-01T15:54:40.114Z");
      assert.equal(review.entries[0].negativeProofThrough,"2027-04-30");
      reviewId += review.reservationOnly ? ":reserved" : ":public";
    }
    if (section.id==="fi-luoto-kuopio"||section.id==="fi-lauteet-hameenlinna") {
      const luoto=section.id==="fi-luoto-kuopio";
      const historical=luoto?"Kuopio":"Tervaniemen uimaranta, Hämeenlinna";
      const current=luoto?"Makasiininkatu 5, 70100 Kuopio":"Loimalahdentie 80, 13500 Hämeenlinna";
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>r.address),[historical,current]);
      assert.equal(review.entries.length,luoto&&review.address===current?2:!luoto&&review.address===current&&review.entries.some(e=>e.scoped150Source)?4:1);
      if(luoto&&review.address===current)assert.deepEqual(review.entries[1].amenities,{accessible:true});
      const entry=review.entries[0];
      if(!luoto&&review.address===current&&review.entries.some(e=>e.scoped150Source)){
        assert.deepEqual(review.entries.slice(1).map(e=>e.amenities),[{divingTower:false},{cafe:false},{relaxArea:true}]);
      }
      if(review.address===historical){
        assert.equal(entry.correctedAddress,current);
        assert.equal(Boolean(review.reservationOnly),false);
        assert.equal(entry.checkedAt,luoto?"2026-12-30T04:25:16.183Z":"2026-12-30T04:25:11.146Z");
        reviewId+=":historical";
      }else{
        assert.equal(review.address,current);
        assert.equal(Boolean(review.reservationOnly),!luoto);
        assert.deepEqual(entry.amenities,{gym:false,hotTub:false});
        assert.equal(entry.checkedAt,luoto?"2027-01-01T16:12:16.000Z":"2027-01-01T16:16:56.000Z");
        assert.equal(entry.negativeProofThrough,"2027-06-30");
        assert.equal(entry.url,luoto?"https://studiopuisto.fi/work/sauna-restaurant-luoto-2/":"https://www.epressi.com/tiedotteet/kaupungit-ja-kunnat/tervaniemen-saunan-toimijaksi-on-valittu-lauteet-hameenlinna-oy.html");
        reviewId+=":current";
      }
    }
    if(section.id==="fi-sataman-viilu-sauna-jyvaskyla"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>r.address),[null,"Satamakatu 10, 40100 Jyväskylä"]);
      if(review.address===null){
        assert.equal(review.entries.length,1);
        assert.deepEqual(review.entries[0].amenities,{accessible:true});
        assert.equal(review.entries[0].checkedAt,"2026-12-30T06:51:13.056Z");
        assert.equal(review.entries[0].url,"https://satamanviilu.fi/saunainfo/");
        reviewId+=":historical";
      }else{
        assert.equal(review.address,"Satamakatu 10, 40100 Jyväskylä");
        assert.equal(review.entries.length,3);
        assert.deepEqual(review.entries[0].amenities,{gym:false});
        assert.equal(review.entries[0].checkedAt,"2027-01-01T16:12:16.000Z");
        assert.equal(review.entries[0].negativeProofThrough,"2027-06-30");
        assert.equal(review.entries[0].url,"https://www.alonenoy.fi/referenssit/sataman-viilu");
        assert.equal(review.entries[1].checkedAt,"2027-01-01T16:14:00.000Z");
        assert.equal(review.entries[1].url,"https://satamanviilu.fi/saunaan/");
        assert.deepEqual(review.entries[1].pools,[{name:"Järvivesiallas (Jyväsjärven vesi)",kind:"leisure",add:true},{name:"Porealtaat",kind:"leisure",quantity:2,add:true}]);
        assert.equal(review.entries[2].scoped161Source,true);
        assert.equal(review.entries[2].checkedAt,"2027-01-02T14:13:13.849Z");
        assert.equal(review.entries[2].url,"https://satamanviilu.fi/saunaan/");
        assert.equal(review.entries[2].negativeProofThrough,"2027-02-28");
        assert.deepEqual(review.entries[2].amenities,{divingTower:false});
        reviewId+=":current";
      }
    }
    if(section.id==="fi-kiulu-rantasauna-vihti"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>Boolean(r.reservationOnly)),[false,true]);
      assert.equal(review.address,"Rantatie 14, Otalampi");
      // Both access modes retain exactly the same earlier gym/tub proof.
      // Only the independently reviewed ordinary public mode acquires a
      // separate current café determination; private reservations remain
      // unchanged rather than transferring the public visitor scope.
      assert.equal(modes[0].entries.length,2);
      assert.equal(modes[1].entries.length,1);
      assert.deepEqual(modes[0].entries[0],modes[1].entries[0]);
      const cafe=modes[0].entries[1];
      assert.equal(cafe.scoped119Amenity,true);
      assert.deepEqual(cafe.amenities,{cafe:false});
      assert.equal(cafe.checkedAt,"2027-01-01T20:01:00.000Z");
      assert.equal(cafe.negativeProofThrough,"2027-06-30");
      assert.equal(cafe.url,"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/");
      assert.equal(review.entries.length,review.reservationOnly?1:2);
      assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false});
      assert.equal(review.entries[0].checkedAt,"2027-01-01T16:12:16.000Z");
      assert.equal(review.entries[0].negativeProofThrough,"2027-06-30");
      assert.equal(review.entries[0].url,"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/");
      reviewId+=review.reservationOnly?":reserved":":public";
    }
    if(section.id==="fi-sinetan-saunahuone-rovaniemi"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address===null),current=modes.find(r=>r.address==="Jaarasenharjuntie 5, 97220 Sinettä");
      assert.ok(old.entries.some(e=>e.withdrawSinetaKioskCafe));
      assert.deepEqual(current.entries[0].amenities,{divingTower:false});
      reviewId+=review.address===null?":addressless":":addressed";
    }
    if(section.id==="fi-kairosmaja-sauna-pelkosenniemi"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address===null),current=modes.find(r=>r.address==="Kappelitie 2, 98530 Pyhätunturi");
      assert.deepEqual(old.entries.find(e=>e.scoped152Source),current.entries[0]);
      assert.deepEqual(current.entries[0].amenities,{divingTower:false});
      reviewId+=review.address===null?":addressless":":addressed";
    }
    if(section.id==="fi-kokemaen-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address==="Haapionkatu 13, 32800 KOKEMÄKI");
      const current=modes.find(r=>r.address==="Koulupolku 5, 32800 Kokemäki");
      assert.equal(old.entries[0].correctedAddress,current.address);
      assert.deepEqual(current.entries[0].amenities,{gym:false});
      reviewId+=review.address===old.address?":old-address":":corrected-address";
    }
    if(section.id==="fi-pitkajarven-sauna-kokemaki"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(modes.map(r=>r.address),[null,"Urheilutie 15, 32810 Peipohja"]);
      assert.deepEqual(modes[0].entries,modes[1].entries);
      assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false,divingTower:false});
      reviewId+=review.address===null?":addressless":":addressed";
    }
    if(section.id==="fi-ouluntullin-avantosaunat"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address==="Kokkokankaantie 414, Kempele"),current=modes.find(r=>r.address==="Kokkokankaantie 414, 90450 Kempele");
      assert.equal(old.entries[0].checkedAt,"2026-12-30T04:25:37.902Z");
      assert.equal(old.entries[0].correctedAddress,current.address);
      assert.equal(current.entries[0].checkedAt,"2027-01-02T02:30:05.446Z");
      assert.deepEqual(current.entries[0].amenities,{gym:false,hotTub:false});
      assert.equal(current.entries[0].negativeProofThrough,"2027-04-30");
      reviewId+=review.address===old.address?":old-address":":corrected-address";
    }
    if(section.id==="fi-keitelen-avantouintipaikka"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address==="Laituritie 2, 72600 Keitele"),current=modes.find(r=>r.address==="Laituritie 4, 72600 Keitele");
      assert.equal(old.entries[0].checkedAt,"2026-12-30T04:26:03.080Z");
      assert.equal(old.entries[0].correctedAddress,current.address);
      assert.equal(old.entries[1].amenities.sauna,true);
      assert.equal(old.entries[2].amenities.relaxArea,true);
      assert.equal(current.entries[0].checkedAt,"2027-01-02T03:08:26.054Z");
      assert.deepEqual(current.entries[0].amenities,{gym:false,hotTub:false,cafe:false});
      reviewId+=review.address===old.address?":old-address":":corrected-address";
    }
    if(section.id==="fi-palojarven-sauna-vihti"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.address)),new Set([null,"Palojärven ranta, Vihti"]));
      assert.deepEqual(modes[0].entries,modes[1].entries);
      assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false});
      reviewId+=review.address===null?":retained-addressless":":exact-seed-address";
    }
    if(section.id==="fi-savusauna-alavieska"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      const old=modes.find(r=>r.address===null),current=modes.find(r=>r.address==="Taluskyläntie 660, 85230 Talus");
      assert.deepEqual(old.entries[0].amenities,{hotTub:true});
      assert.deepEqual(current.entries.map(e=>e.amenities),[{cafe:false},{gym:false}]);
      reviewId+=review.address===null?":historical-addressless":":exact-address";
    }
    if (["fi-suolahden-uimahalli","fi-aanekosken-uimahalli-vesivelho","fi-valkeakosken-uimahalli","fi-paimion-uimahalli-solina"].includes(section.id)) {
      const expected = {
        "fi-suolahden-uimahalli": ["https://api.lipas.fi/v1/sports-places/505968","https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti"],
        "fi-aanekosken-uimahalli-vesivelho": ["https://api.lipas.fi/v1/sports-places/506032","https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski"],
        "fi-valkeakosken-uimahalli": ["https://api.lipas.fi/v1/sports-places/505994","https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/"],
        "fi-paimion-uimahalli-solina": ["https://api.lipas.fi/v1/sports-places/505932","https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli-solina/"],
      }[section.id];
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(expected));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped157Source));
      assert.deepEqual(receipts[0],receipts[1]);
      assert.deepEqual(receipts[0].amenities,{divingTower:false});
      if(section.id==="fi-suolahden-uimahalli")assert.deepEqual(modes[0].entries[0].amenities,{classes:true});
      if(section.id==="fi-aanekosken-uimahalli-vesivelho")assert.deepEqual(modes[0].entries[0].amenities,{hotTub:true,classes:true});
      reviewId += review.website===expected[0]?":lipas":":municipal";
    }
    if(section.id==="fi-muuramen-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.address)),new Set(["Mäkeläntie 10, 40950 Muurame","Nisulantie 5, 40950 Muurame"]));
      assert.equal(modes[0].website,modes[1].website);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped157Source));
      assert.deepEqual(receipts[0],receipts[1]);
      assert.deepEqual(receipts[0].amenities,{divingTower:false});
      assert.ok(modes.every(r=>r.entries.some(e=>e.amenities?.hotTub===false&&e.checkedAt==="2027-01-01T15:38:06.648Z")));
      reviewId += review.address.startsWith("Mäkeläntie")?":historical-address":":current-address";
    }
    if (["fi-lieksan-uimahalli","fi-vetelin-uimahalli","fi-saarijarven-uimahalli"].includes(section.id)) {
      const expected={
        "fi-lieksan-uimahalli":["https://api.lipas.fi/v1/sports-places/505890","https://lieksa.fi/uimahalli"],
        "fi-vetelin-uimahalli":["https://api.lipas.fi/v1/sports-places/506006","https://veteli.fi/vapaa-aika-ja-matkailu/liikuntakeskus/"],
        "fi-saarijarven-uimahalli":["https://api.lipas.fi/v1/sports-places/505960","https://saarijarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/aarresaari/"]
      }[section.id];
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(expected));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped158Source));
      assert.deepEqual(receipts[0],receipts[1]);
      assert.deepEqual(receipts[0].amenities,{divingTower:false});
      if(section.id==="fi-lieksan-uimahalli")assert.deepEqual(modes[0].entries[0].amenities,{hotTub:true});
      if(section.id==="fi-vetelin-uimahalli")assert.deepEqual(modes[0].entries[0].amenities,{hotTub:false});
      reviewId += review.website===expected[0]?":lipas":":municipal";
    }
    if(section.id==="fi-alavuden-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.address)),new Set(["Kautunkuja 5, 63300 Alavus","Kirkkotie 12 B, 63300 Alavus"]));
      assert.equal(modes[0].website,modes[1].website);
      const old=modes.find(r=>r.address.startsWith("Kautunkuja")),current=modes.find(r=>r.address.startsWith("Kirkkotie"));
      assert.equal(old.entries[0].checkedAt,"2026-12-30T04:23:28.020Z");
      assert.deepEqual(current.entries.find(e=>e.scoped158Source).amenities,{divingTower:false});
      reviewId += review.address===old.address?":historical-address":":current-address";
    }
    if(section.id==="fi-mustasaaren-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(["https://korsholm.fi/valfard/simhall","https://mustasaari.fi/hyvinvointi/uimahalli"]));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped158Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:12:20.743Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      assert.deepEqual(modes[0].entries[1].amenities,{classes:true});
      assert.deepEqual(modes[0].entries[2].amenities,{gym:false});
      reviewId += review.website===modes[0].website?":swedish-owner":":finnish-owner";
    }
    if(section.id==="fi-savitaipaleen-uimahalli"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>new URL(r.website).pathname)),new Set(["/media/ajankohtaista/kuntatiedote-2-26.pdf","/uimahalli"]));
      assert.ok(modes.every(r=>new URL(r.website).hostname.replace(/^www\./,"")==="savitaipale.fi"));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped159Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:26:51.813Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      assert.ok(modes.every(r=>r.entries.some(e=>e.amenities?.hotTub===false)));
      reviewId += new URL(review.website).pathname.endsWith(".pdf")?":municipal-pdf":":municipal-page";
    }
    if(section.id==="fi-virkistyskylpyla-kiannon-kuohut"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(["https://suomussalmi.fi:443/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut","https://suomussalmi.fi/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut/aukioloajat"]));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped159Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:24:22.025Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      reviewId += review.website.endsWith("/aukioloajat")?":hours":":municipal";
    }
    if(section.id==="fi-viihdeuimala-rantakeidas"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(["https://rantakeidas.fi/","https://mikkeli.fi/kulttuuri-ja-vapaa-aika/liikunta-2/sisaliikunta/viihdeuimala-rantakeidas/"]));
      assert.equal(modes[0].address,modes[1].address);
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped159Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:29:31.658Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      assert.deepEqual(modes[0].entries[0].amenities,{classes:true});
      reviewId += review.website===modes[0].website?":original-owner":":municipal-owner";
    }
    if(section.id==="fi-lohja-spa"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.name)),new Set(["Lohja Spa","Lohja Spa & Resort"]));
      assert.ok(modes.every(r=>r.website==="https://www.lohjaspa.fi/"&&r.address==="Ylhäntie 1, 09120 Karjalohja"));
      const receipts=modes.map(r=>r.entries.find(e=>e.scoped159Source));
      assert.ok(receipts.every(e=>e.checkedAt==="2027-01-02T13:34:52.244Z"));
      assert.deepEqual(receipts.map(e=>e.amenities),[{divingTower:false},{divingTower:false}]);
      assert.ok(modes.find(r=>r.name==="Lohja Spa").entries.some(e=>e.amenities?.classes===true));
      reviewId += review.name==="Lohja Spa"?":spa":":resort";
    }
    if(section.id==="fi-nivalan-uimahalli-uikko"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.address)),new Set(["Kalliotie 59, 85500 Nivala","Kalliontie 59, 85500 Nivala"]));
      assert.equal(modes[0].website,modes[1].website);
      const old=modes.find(r=>r.address.startsWith("Kalliotie")),current=modes.find(r=>r.address.startsWith("Kalliontie"));
      assert.equal(old.entries[0].correctedAddress,current.address);
      assert.ok(modes.every(r=>r.entries.some(e=>e.amenities?.hotTub===false)));
      assert.deepEqual(current.entries.find(e=>e.scoped159Source).amenities,{divingTower:false});
      reviewId += review.address===old.address?":historical-address":":current-address";
    }
    if(section.id==="fi-simpukka-sauna-tuuri"){
      const modes=finnishVisitorReviews.filter(r=>r.section===section.id);
      assert.equal(modes.length,2);
      assert.deepEqual(new Set(modes.map(r=>r.website)),new Set(["https://en.tuuriresorts.fi/about-1","https://www.tuuriresorts.fi/about-1"]));
      assert.ok(modes.every(r=>r.address==="Riihontie 200, 63610 Tuuri"));
      const previous=modes.find(r=>r.website.startsWith("https://en.")),current=modes.find(r=>r.website.startsWith("https://www."));
      assert.equal(previous.entries.length,2);
      assert.equal(current.entries.length,1);
      assert.deepEqual(previous.entries[0].amenities,{gym:false});
      assert.deepEqual(previous.entries[1],current.entries[0]);
      assert.equal(current.entries[0].scoped161Source,true);
      assert.equal(current.entries[0].checkedAt,"2027-01-02T14:19:02.575Z");
      assert.deepEqual(current.entries[0].amenities,{divingTower:false});
      reviewId += ":"+review.website;
    }
    assert.ok(!ids.has(reviewId), reviewId);
    ids.add(reviewId);
    const pierBefore = section.id === "fi-muukonsaaren-sauna-lappeenranta" && review.entries.some(e => e.correctMuukonsaariPierVisit) ? structuredClone(section) : null;
    if (section.id === "fi-paasauna-ahtari") {
      const prior=review.entries.find(e=>e.admission), next=review.entries.find(e=>e.scoped109Amenity);
      assert.equal(prior.checkedAt,"2026-12-30T04:25:21.589Z");
      assert.equal(next.checkedAt,"2027-01-01T17:14:00.000Z");
      assert.deepEqual(next.amenities,{gym:false,hotTub:false});
      for (const address of [undefined,"Different address"]) {
        const old=structuredClone(catalogue), oldSection=old.facilities[0].sections.find(s=>s.id===section.id);
        if(address===undefined)delete oldSection.address;else oldSection.address=address;
        applyDecemberReview(old,fi,address===undefined?"2026-12-31T12:00:00.000Z":now);
        if(address===undefined)assert.deepEqual(oldSection.admission[0],{...prior.admission,url:prior.url,checkedAt:prior.checkedAt});
        else assert.deepEqual(oldSection.admission,[]);
        assert.deepEqual(oldSection.amenities.gym,{available:null});
        assert.deepEqual(oldSection.amenities.hotTub,{available:null});
      }
    }
    if (section.id === "fi-teivaan-hehku-lahti" && !review.entries.some(e=>e.scoped152Source)) {
      const prior=review.entries.find(e=>e.pools),next=review.entries.find(e=>e.scoped109Amenity);
      assert.equal(prior.checkedAt,"2026-12-30T04:25:58.780Z");
      assert.deepEqual(prior.pools,[{name:"Lämminvesiallas",kind:"leisure",add:true,temperature:[34,34]}]);
      assert.equal(next.checkedAt,"2027-01-01T17:14:00.000Z");
      assert.deepEqual(next.amenities,{gym:false});
      for (const address of [undefined,"Different address"]) {
        const old=structuredClone(catalogue),oldSection=old.facilities[0].sections.find(s=>s.id===section.id);
        if(address===undefined)delete oldSection.address;else oldSection.address=address;
        applyDecemberReview(old,fi,address===undefined?"2026-12-31T12:00:00.000Z":now);
        if(address===undefined)assert.deepEqual(oldSection.pools,[{name:"Lämminvesiallas",kind:"leisure",temperature:[34,34],temperatureSource:{url:prior.url,checkedAt:prior.checkedAt}}]);
        else assert.deepEqual(oldSection.pools,[]);
        assert.deepEqual(oldSection.amenities.gym,{available:null});
      }
    }
    if(section.id==="fi-sotainvalidien-sauna-helsinki"){
      // Archived seed was reservation-only; actual normal collection at
      // 18:55 has the exact ordinary listing. Never accept the old mode.
      assert.equal(section.reservationOnly,true);
      assert.equal(Boolean(review.reservationOnly),false);
      assert.equal(section.address,"Länsiulapanpolku 29, Helsinki");
      assert.equal(section.website,"https://www.soke.fi/kesasaunat");
      assert.deepEqual(section.pools,[]);
      assert.equal(review.entries.length,1);
      assert.deepEqual(review.entries[0].amenities,{gym:false,hotTub:false,cafe:false});
      const old=structuredClone(catalogue),oldSection=old.facilities[0].sections.find(s=>s.id===section.id);
      const oldAmenities=structuredClone(oldSection.amenities);
      assert.equal(applyDecemberReview(old,fi,now),false);
      assert.deepEqual(oldSection.amenities,oldAmenities);
      assert.equal(oldSection.reservationOnly,true);
      // Exercise the precise current ordinary identity in the generic
      // positive test as well as dedicated scope/expiry/actual tests.
      delete section.reservationOnly;
    }
    if(section.id==="fi-lenkkisauna-asikkala"){
      // The exact published spring programme is not current on its Jan2
      // proof date; the existing unknown must remain untouched until Jan11.
      assert.equal(review.entries.length,1);
      assert.equal(review.entries[0].courseValidFrom,"2027-01-11");
      assert.equal(review.entries[0].positiveProofThrough,"2027-04-30");
      assert.deepEqual(review.entries[0].amenities,{classes:true});
      assert.equal(review.entries[0].url,"https://asikkala.fi/wp-content/uploads/2026/08/Terveysliikuntaryhmat-2026-2027.pdf");
      for(const clock of [reviewedAt,"2027-01-10T12:00:00.000Z"]){
        const prior=structuredClone(catalogue);
        assert.equal(applyDecemberReview(catalogue,fi,clock),false);
        assert.deepEqual(catalogue,prior);
      }
    }
    assert.equal(applyDecemberReview(catalogue, fi, now), true, section.id);
    for (const entry of review.entries) {
      const { url, checkedAt } = entry;
      assert.equal(new URL(url).protocol, "https:");
      assert.ok(Date.parse(checkedAt) < Date.parse(now));
      if(section.id==="fi-solvallan-rantasaunat"&&entry.scopedNote){
        const prior=fi.facilities.find(f=>f.id===section.id).sections[0];
        assert.equal(entry.url,"https://www.solvalla.fi/fi/lux-noux-2027");
        assert.equal(entry.checkedAt,"2027-01-01T17:56:32.904Z");
        assert.match(entry.scopedNote,/5\.2\.2027.*6\.2\.2027.*14 €\/hlö/);
        assert.deepEqual(section.visit.notes,[...prior.visit.notes,entry.scopedNote]);
        assert.deepEqual(section.visit.links,[...prior.visit.links,{title:"Käyntitiedot",url:entry.url}]);
        assert.equal(section.sources.visit,undefined);
        assert.deepEqual(section.admission,prior.admission);
        const wrong=structuredClone(catalogue),w=wrong.facilities[0].sections.find(s=>s.id===section.id);
        w.reservationOnly=false;w.visit=structuredClone(prior.visit);
        applyDecemberReview(wrong,fi,now);assert.deepEqual(w.visit,prior.visit);
      }
      if (entry.correctMuukonsaariPierVisit) {
        assert.equal(section.id, "fi-muukonsaaren-sauna-lappeenranta");
        assert.ok(pierBefore);
        const oldNote = "Muukonsaaren (Lappeenranta/Joutseno) puulämmitteinen sauna, tilaa hyvin kymmenelle; saunanlaiturilta pääsee uimaan Saimaaseen. Vain vuokrauksella.";
        const newNote = "Muukonsaaren puulämmitteinen vuokrasauna, tilaa hyvin kymmenelle. EKVAS ilmoitti 30.10.2026 lossin poistetuksi talveksi käytöstä ja saunan sekä mökkien seuraavan vuokrauskauden alkavan suunnitellusti toukokuussa 2027. Saunan uintilaituri rikkoutui kesällä 2026; tavoitteena on saada se käyttökuntoon kesäkaudelle 2027. Korjauksen valmistumista, turvallista veteenmenoa tai tarkkaa avauspäivää ei ole vahvistettu. Tarkista tilanne ylläpitäjältä ennen käyntiä.";
        assert.deepEqual(section.visit.notes, pierBefore.visit.notes.map(n => n === oldNote ? newNote : n));
        assert.deepEqual(section.visit.links.slice(0,-1), pierBefore.visit.links);
        assert.equal(section.visit.links.at(-1).url, url);
        const independent = review.entries.find(e => e.scoped106Amenity && e.checkedAt === "2027-01-01T15:40:08.872Z");
        assert.ok(independent);
        assert.equal(independent.url, "https://ekvas.fi/saunat/");
        assert.equal(independent.negativeProofThrough, "2027-04-30");
        assert.deepEqual(independent.amenities, {gym:false,hotTub:false});
        const historical = structuredClone(section);
        for (const key of ["gym","hotTub"]) {
          assert.deepEqual(section.amenities[key], {available:false,source:{url:independent.url,checkedAt:independent.checkedAt},
            validTo:"2027-04-30",note:independent.amenityNotes[key],guidance:independent.amenityNotes[key]});
          historical.amenities[key]=structuredClone(pierBefore.amenities[key]);
        }
        const cafe=review.entries.find(e=>e.scoped116Amenity&&e.checkedAt==="2027-01-01T19:09:00.000Z");
        assert.ok(cafe);
        assert.equal(cafe.url,"https://ekvas.fi/saunat/");
        assert.equal(cafe.negativeProofThrough,"2027-04-30");
        assert.deepEqual(cafe.amenities,{cafe:false});
        assert.deepEqual(section.amenities.cafe,{available:false,source:{url:cafe.url,checkedAt:cafe.checkedAt},
          validTo:"2027-04-30",note:cafe.amenityNotes.cafe,guidance:cafe.amenityNotes.cafe});
        historical.amenities.cafe=structuredClone(pierBefore.amenities.cafe);
        assert.deepEqual({...historical,visit:pierBefore.visit}, pierBefore);
      }
      if (entry.retireNotes && !entry.priorVisitDate) {
        assert.ok(entry.retireNotes.every(note => notes.includes(note)));
        assert.deepEqual(section.visit.notes, notes.filter(note => !entry.retireNotes.includes(note)));
        assert.equal(section.sources.visit, undefined);
      } else if (entry.retireNotes) {
        assert.ok(entry.retireNotes.every(note => notes.includes(note)), section.id);
        assert.deepEqual(section.visit.notes, notes.filter(note => !entry.retireNotes.includes(note)), section.id);
        assert.deepEqual(section.sources.visit, {url, checkedAt: entry.priorVisitDate});
      }
      if (entry.correctedAddress) {
        assert.equal(section.address, entry.correctedAddress, section.id);
        assert.deepEqual(section.sources.address, { url, checkedAt });
      }
      if (entry.admission) {
        const [price, previous] = section.admission;
        assert.deepEqual(price, { ...entry.admission, url, checkedAt }, section.id);
        assert.ok(price.prices.length && !price.prices.includes(""), section.id);
        if (entry.retainTerms) {
          assert.deepEqual(previous, { ...entry.priorAdmission, terms: entry.retainTerms });
        } else assert.equal(previous, undefined);
      }
      for (const [key, available] of Object.entries(entry.amenities ?? {})) {
        const superseding = review.entries.find(later => later.priorAmenities?.[key]?.source?.url === url &&
          later.priorAmenities[key].source.checkedAt === checkedAt);
        if (superseding) {
          // A genuine amendment must pin the complete superseded proof,
          // not merely reuse a source URL or silently discard its assertions.
          assert.deepEqual(superseding.priorAmenities[key], {
            available, source: {url, checkedAt}, note: entry.amenityNotes?.[key],
            guidance: key === "classes" ? entry.classGuidance : entry.amenityNotes?.[key],
          }, section.id);
          assert.ok(Date.parse(superseding.checkedAt)>Date.parse(checkedAt));
        }
        const expected = superseding ?? entry;
        // This archived fixture deliberately strips Saari's independent
        // temperature to test geometry alone, while Karhula still has the
        // old 7°C cold pool. Neither matches the new exact cool inventory.
        // The separate current-configuration tests prove both negative
        // answers with the current independent basin temperatures.
        if (key === "hotTub" && expected.negativeProofThrough === "2027-06-30" &&
            ((section.id === "fi-saaren-uimahalli" && expected.checkedAt === "2027-01-01T11:52:01.116Z") ||
             (section.id === "fi-karhulan-uimahalli" && expected.url === "https://www.suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f"))) {
          if (section.id === "fi-saaren-uimahalli") {
            assert.equal(section.pools[0].name, "Pääallas");
            assert.equal(section.pools[0].length, 12.5);
            assert.equal(section.pools[0].temperature, undefined);
            assert.equal(section.pools[0].temperatureSource, undefined);
          } else {
            const cold = section.pools.find(p => p.name === "Kylmävesiallas");
            assert.deepEqual(cold.temperature, [7,7]);
            assert.deepEqual(cold.temperatureSource, {url:"https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/",checkedAt:"2026-12-12T12:25:00.000Z"});
          }
          assert.deepEqual(section.amenities[key], {available:null}, section.id);
          continue;
        }
        // The historical Salla fixture deliberately reconstructs only
        // the independently measured main pool. The later exact whole-spa
        // scope requires all three named existing pools; preserve refusal
        // on this incomplete fixture and the dedicated complete-scope test.
        if(section.id==="fi-holiday-club-salla"&&key==="gym"&&expected.scoped112Amenity){
          assert.equal(expected.url,"https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/");
          assert.equal(expected.checkedAt,"2027-01-01T18:05:00.000Z");
          assert.equal(expected.negativeProofThrough,"2027-06-30");
          assert.deepEqual(section.pools,[{name:"Kuntoallas",kind:"lap",length:16}]);
          assert.deepEqual(section.amenities.gym,{available:null});
          continue;
        }
        if(section.id==="fi-aisti-sauna-spa"&&key==="divingTower"&&expected.spaPhysical121Extra===true){
          // This historical geometry-only fixture intentionally removes
          // the independent original pool temperature. The precise current
          // tower scope must not apply until that complete prior is present;
          // the dedicated spa-towers test exercises both current layouts.
          assert.deepEqual(section.pools,[{name:"Lämmitetty ulkoallas",kind:"leisure",length:8,width:4}]);
          assert.deepEqual(section.sources.poolMeasurements,{url:"https://hmpools.fi/referenssi/lehmonkarki-resort/",checkedAt:"2027-01-01T09:26:39.767Z"});
          assert.deepEqual(section.amenities.divingTower,{available:null});
          continue;
        }
        if(section.id==="fi-sinetan-saunahuone-rovaniemi"&&expected.scoped123Amenity===true&&["gym","hotTub"].includes(key)){
          // The historical seed deliberately clears the pool inventory.
          // The exact independently reviewed geometry is installed by
          // the first pass, then the narrow amenity review can apply.
          assert.deepEqual(section.pools,[{name:"Kylmäallas (lämpötila vaihtelee sään mukaan)",kind:"leisure",depth:[1.5,1.5],temperature:[4,10],temperatureSource:{url:expected.url,checkedAt:"2026-12-30T04:25:57.997Z"}}]);
          assert.equal(expected.negativeProofThrough,"2027-06-30");
          if(section.amenities[key].available===null){
            assert.equal(review.address,null);
            assert.equal(section.address,undefined);
            assert.equal(fi.facilities.find(f=>f.id===section.id).sections[0].address,"Jaarasenharjuntie 5, 97220 Sinettä");
            // The first pass retains unknowns on the historical addressless
            // variant. Run the exact current address once it is restored.
            section.address="Jaarasenharjuntie 5, 97220 Sinettä";
            const old=structuredClone(section);
            assert.equal(applyDecemberReview(catalogue,fi,now),true);
            // The already-recorded self-service-kiosk correction also
            // requires the restored address; verify it separately.
            assert.deepEqual(old.amenities.cafe,{available:true,source:{url:expected.url,checkedAt:"2026-12-12T17:25:00.000Z"}});
            assert.deepEqual(section.amenities.cafe,{available:null,note:"Itsepalvelukioskissa on jääkaapissa kivennäisvesiä. Saunavuoron yhteydessä voi itse keittää kahvia tai teetä; erillistä kahvilapalvelua ei ole nykyisissä omistajan palvelukuvauksissa vahvistettu."});
            assert.deepEqual({...section,amenities:{...section.amenities,gym:old.amenities.gym,hotTub:old.amenities.hotTub,cafe:old.amenities.cafe}},old);
          }
          assert.deepEqual(section.amenities[key],{available:false,source:{url:expected.url,checkedAt:expected.checkedAt},validTo:"2027-06-30",note:expected.amenityNotes[key],guidance:expected.amenityNotes[key]});
          continue;
        }
        if(key==="divingTower"&&(expected.spaPhysical121Extra===true||expected.spaPhysical121==="xoTower"||expected.spaPhysical121==="regattaTower")){
          assert.equal(section.amenities[key].available,false,section.id);
          assert.deepEqual(section.amenities[key],{available:false,source:{url:expected.url,checkedAt:expected.checkedAt},validTo:"2027-06-30",note:expected.amenityNotes[key]},section.id);
          continue;
        }
        // These exact current physical reviews intentionally refuse a legacy
        // seed whose pool inventory or official address predates the current
        // proof. The batch 147 dedicated tests exercise the precise published
        // configurations and independently reject mutated identities.
        const current147HistoricalScope = key === "hotTub" && expected.negativeProofThrough === "2027-06-30" &&
          ((expected.checkedAt === "2027-01-02T08:03:00.000Z" && ["fi-haapaveden-uimahalli","fi-ilmajoen-uimahalli","fi-savitaipaleen-uimahalli","fi-sysman-uimahalli"].includes(section.id)) ||
           (expected.checkedAt === "2027-01-02T08:06:00.000Z" && ["fi-rajamaen-uimahalli","fi-tuusulan-uimahalli"].includes(section.id)) ||
           (expected.checkedAt === "2027-01-02T08:09:00.000Z" && section.id === "fi-salon-uimahalli"));
        const current147HistoricalGym = key === "gym" && expected.checkedAt === "2027-01-02T08:06:00.000Z" && expected.scoped123Amenity && ["fi-mustasaaren-uimahalli","fi-vierumaen-uimahalli"].includes(section.id);
        if ((current147HistoricalScope || current147HistoricalGym) && section.amenities[key]?.available == null) {
          assert.equal(expected.amenities[key],false);
          assert.deepEqual(section.amenities[key],{available:null});
          assert.ok(expected.digest && expected.sectionId === section.id);
          continue;
        }
        if(section.id==="fi-holiday-club-salla"&&key==="divingTower"&&expected.scoped154Source){
          // This legacy audit rewrites the older inventory to one named
          // basin before replay. The current four-/three-basin shapes
          // are tested in the dedicated exact-scope regression.
          assert.deepEqual(section.pools,[{name:"Kuntoallas",kind:"lap",length:16}]);
          assert.equal(expected.amenities.divingTower,false);
          assert.deepEqual(section.amenities.divingTower,{available:null});
          continue;
        }
        assert.equal(section.amenities[key].available, expected.amenities[key], section.id);
        assert.equal(section.amenities[key].note, expected.amenityNotes?.[key], section.id);
        assert.equal(section.amenities[key].guidance, key === "classes" ? expected.classGuidance : expected.amenityNotes?.[key], section.id);
        assert.deepEqual(section.amenities[key].source, { url: expected.url, checkedAt: expected.checkedAt }, section.id);
      }
      if (entry.newPool) {
        assert.equal(section.pools[0].length, entry.newPool.length, section.id);
        assert.deepEqual(section.sources.poolMeasurements, { url, checkedAt }, section.id);
      }
      for (const rule of entry.pools ?? []) {
        // The current complete Matinkylä owner inventory supersedes the
        // old unidentified LIPAS label but preserves this exact 50m
        // main-basin lane and temperature proof.
        const restoredMatinkyla=section.id==="fi-matinkylan-uimahalli"&&rule.name==="Pääallas"&&review.entries.some(e=>e.matinkylaPoolScope139);
        if(restoredMatinkyla)assert.deepEqual(section.pools.map(p=>p.name),
          ["Iso allas","Opetusallas 14×10 m","Monitoimi- ja kuntoutusallas 15×10 m","Kahluuallas","Kylmävesiallas"]);
        const pool = section.pools.find(p => p.name === (restoredMatinkyla?"Iso allas":rule.name));
        assert.ok(pool, section.id + " " + rule.name);
        if (section.id === "fi-kruunupuiston-kylpyla" && entry.geometryPrior) {
          const prior = fi.facilities.find(f=>f.id===section.id).sections[0].pools.find(p=>p.name===rule.name);
          assert.deepEqual(pool, {...prior,...(rule.measuredLength?{length:rule.measuredLength}:{}),...(rule.width?{width:rule.width}:{})});
          assert.deepEqual(section.sources.poolMeasurements,{url,checkedAt});
          continue;
        }
        // The catalogue can distinguish exact, approximate, ranged and
        // minimum-only temperatures. Their provenance must match their own
        // field rather than treating every non-exact measurement as absent.
        const temperatures = ["temperature", "temperatureApproximate", "temperatureRangeApproximate"];
        for (const key of temperatures)
          assert.deepEqual(pool[key], rule[key], section.id + " " + key);
        if (temperatures.some(key => rule[key] !== undefined)) {
          assert.deepEqual(pool.temperatureSource, { url, checkedAt }, section.id);
        } else {
          assert.equal(pool.temperatureSource, undefined, section.id);
        }
        assert.deepEqual(pool.temperatureMinimum, rule.temperatureMinimum, section.id);
        assert.deepEqual(pool.temperatureMinimumSource, rule.temperatureMinimum === undefined ? undefined : { url, checkedAt }, section.id);
        if (rule.lanes) {
          assert.equal(pool.lanes, rule.lanes);
          assert.deepEqual(pool.lanesSource, { url, checkedAt });
        }
      }
      if (entry.note && section.id==="fi-regatta-spa" && review.entries.some(e=>e.withdrawRegattaTerraceCafe)) {
        const correction=review.entries.find(e=>e.withdrawRegattaTerraceCafe);
        const exactNote="Kylpylän näköalaterassilla tarjoillaan juomia. Brasserie Regatta ja hotellin Sun Terrace sijaitsevat erikseen hotellin yhteydessä osoitteessa Torikatu 2; kylpylä on Merikatu 2. Kylpylän oma erillinen kahvilapalvelu ei ole vahvistettu (1.1.2027).";
        assert.deepEqual(section.visit.notes,[...notes,exactNote]);
        assert.deepEqual(section.amenities.cafe,{available:null,note:exactNote});
        assert.equal(section.sources.visit,undefined);
        assert.ok(section.visit.links.some(l=>l.url===correction.url));
        // The independent old rental note is still verified before the
        // new observation when the visitor note is empty; it is not
        // allowed to erase existing guidance after that observation.
        const older=snapshot(review);older.section.visit.notes=[];
        applyDecemberReview(older.catalogue,fi,"2026-12-31T12:00:00Z");
        assert.deepEqual(older.section.visit.notes,[entry.note]);
        assert.deepEqual(older.section.sources.visit,{url,checkedAt});
      } else if (entry.note) {
        const expectedNotes=section.id==="fi-pikisaaren-sauna-masku"?[
          entry.note,
          "Pikisaaren alue siirtyi yksin Maskun kunnan omistukseen 28.9.2026 (kunnan tiedote 29.9.2026). Kunta haluaa säilyttää uimaranta-alueen avoimessa virkistyskäytössä, mutta ei vahvistanut uuden saunan rakentamista tai nykyisiä saunavuoroja.",
          "Vanha saunarakennus vaurioitui tulipalossa 3.7.2025 ja poistettiin käytöstä. Vakka-Suomen Sanomat kertoi 9.9.2025 Nousiaisten kunnanhallituksen päätöksestä olla korjaamatta vanhaa saunaa. Tieto ei koske rannalla nyt ilmoitettua väliaikaista saunaa.",
        ]:section.id==="fi-scandic-aulangon-kylpyla"?[
          entry.note,
          "Palmuaseman 13.12.2020 julkaistussa omakohtaisessa esteettömyysarviossa Aulangon monitoimialtaassa ja kuntouintialtaassa oli levyallasnostimet suihkupyörätuolia varten. Naisten pukutiloissa oli esteetön wc, ja suihkupyörätuoleja oli lainattavana. Molemmat altaat löytyvät myös nykyisestä kylpyläkuvauksesta. Nostinten ja apuvälineiden nykyistä saatavuutta tai toimintaa ei ole vahvistettu; kysy kylpylästä ennen käyntiä.",
        ]:section.id==="fi-saunatemppeli-tampere"&&entry.url==="https://talviuimarit.fi/saunominen-2/"?[
          entry.note,review.entries.find(e=>e.culturalProgrammeNote).scopedNote,
        ]:section.id==="fi-kumpeli-spa"?[
          entry.note,review.entries.find(e=>e.sectionId==="fi-kumpeli-spa"&&e.scopedNote?.includes("2.1.2027")).scopedNote,
        ]:section.id==="fi-matinkylan-uimahalli"&&review.entries.some(e=>e.matinkylaPoolScope139)?[
          entry.note,"Espoon kaupungin nykyisessä allasluettelossa on viisi allasta. LIPASin aiempaa nimeämätöntä 6 metrin allasmerkintää ei ole yksiselitteisesti kohdistettu kaupungin nimeämiin altaisiin; merkinnästä ei ole päätelty erillistä kuudetta allasta. Kahluu- ja kylmävesialtaan pituutta ei ole vahvistettu.",
        ]:[entry.note];
        assert.deepEqual(section.visit.notes, expectedNotes, section.id);
        assert.deepEqual(section.sources.visit, { url, checkedAt });
        assert.ok(section.visit.links.some(l => l.url === url), section.id);
      }
    }
    for (const link of links) {
      const replacement = review.entries.find(e => e.priorListing?.url === link.url);
      assert.ok(section.visit.links.some(l => l.url === (replacement?.url ?? link.url)));
    }
    if(["fi-lylyn-pisara","fi-norrvallan-uimahalli"].includes(section.id)&&review.entries.some(e=>e.namedPhysicalInventory)) {
      const expected=fi.facilities.find(f=>f.id===section.id).sections[0];
      assert.deepEqual(section.pools,expected.pools,section.id);
      assert.deepEqual(section.sources.poolMeasurements,expected.sources.poolMeasurements,section.id);
    }
    assert.deepEqual(facility.sections.filter(s => s !== section), others);
    if(section.id==="fi-ahveniston-maauimala")assert.deepEqual(section.sources.facts,fi.facilities.find(f=>f.id===section.id).sections[0].sources.facts);
    validateMarketCatalogue("fi", catalogue);
    const applied = structuredClone(catalogue);
    // The historical Saariselän pass review predates the new named pool
    // inventory; its repeated application must still be identical before the
    // separately evidenced January edition. All other rules keep the usual
    // post-publication idempotence check.
    if(reviewId==="fi-saariselan-sauna:inventory") {
      assert.equal(section.admission.filter(a=>a.title==="Saunapassi").length,1);
      assert.deepEqual(section.admission.find(a=>a.title==="Saunapassi").prices,["8 saunakertaa 160 €"]);
    }
    applyDecemberReview(catalogue, fi, reviewId==="fi-saariselan-sauna:pass"?"2027-01-01T12:47:28.951Z":
      reviewId==="fi-aurajarvi-sastamala:historical"?"2027-01-01T14:04:39.879Z":
      reviewId==="fi-loyly-helsinki:historical"?"2027-01-01T15:55:29.288Z":
      reviewId==="fi-luoto-kuopio:historical"?"2027-01-01T16:12:15.999Z":
      reviewId==="fi-teivaan-hehku-lahti:historical-addressless"?"2027-01-02T10:09:22.070Z":
      reviewId==="fi-rukatonttu-kuusamo:historical-addressless"?"2027-01-02T10:52:41.546Z":
      reviewId==="fi-lainesauna:historical-address"?"2027-01-02T09:44:00.000Z":
      reviewId==="fi-sinetan-saunahuone-rovaniemi:addressless"?"2027-01-02T10:31:48.522Z":
      reviewId==="fi-kokemaen-uimahalli:old-address"?"2027-01-02T10:28:00.532Z":
      reviewId==="fi-ouluntullin-avantosaunat:old-address"?"2027-01-02T02:30:05.445Z":
      reviewId==="fi-keitelen-avantouintipaikka:old-address"?"2027-01-02T03:08:26.053Z":
      reviewId==="fi-alavuden-uimahalli:historical-address"?"2027-01-02T12:53:05.905Z":
      reviewId==="fi-niemenkylan-maauimala:historical-address"?"2027-01-02T13:17:10.513Z":
      reviewId==="fi-nivalan-uimahalli-uikko:historical-address"?"2027-01-02T13:41:00.213Z":
      ["fi-kotkan-uimala-katariina","fi-katariinan-maauimala"].includes(reviewId)?"2027-01-01T16:48:07.770Z":"2027-01-02T18:00:00Z");
    assert.deepEqual(catalogue, applied, section.id);
    if(reviewId==="fi-nivalan-uimahalli-uikko:historical-address"){
      const successor=finnishVisitorReviews.find(r=>r.section===section.id&&r.address.startsWith("Kalliontie")).entries.find(e=>e.scoped159Source);
      assert.equal(section.address,"Kalliontie 59, 85500 Nivala");
      assert.deepEqual(section.amenities.divingTower,{available:null});
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      const actual=section.amenities.divingTower;
      assert.equal(actual.available,false);
      assert.deepEqual(actual.source,{url:successor.url,checkedAt:successor.checkedAt});
      dest.amenities.divingTower=structuredClone(actual);
      assert.deepEqual(catalogue,expected,section.id);
    }
    if(reviewId==="fi-niemenkylan-maauimala:historical-address"){
      const successor=finnishVisitorReviews.find(r=>r.section===section.id&&r.address.startsWith("Uimalantie 14")).entries.find(e=>e.scoped158Source);
      assert.equal(section.address,"Uimalantie 14, 66300 Jurva");
      assert.deepEqual(section.amenities.divingTower,{available:null});
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      const actual=section.amenities.divingTower;
      assert.equal(actual.available,false);
      assert.deepEqual(actual.source,{url:successor.url,checkedAt:successor.checkedAt});
      dest.amenities.divingTower=structuredClone(actual);
      assert.deepEqual(catalogue,expected,section.id);
    }
    if(reviewId==="fi-alavuden-uimahalli:historical-address"){
      const successor=finnishVisitorReviews.find(r=>r.section===section.id&&r.address.startsWith("Kirkkotie")).entries.find(e=>e.scoped158Source);
      assert.equal(section.address,"Kirkkotie 12 B, 63300 Alavus");
      assert.deepEqual(section.amenities.divingTower,{available:null});
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      const actual=section.amenities.divingTower;
      assert.equal(actual.available,false);
      assert.deepEqual(actual.source,{url:successor.url,checkedAt:successor.checkedAt});
      dest.amenities.divingTower=structuredClone(actual);
      assert.deepEqual(catalogue,expected,section.id);
    }

    if(["fi-kotkan-uimala-katariina","fi-katariinan-maauimala"].includes(reviewId)){
      // The independent typed LIPAS indoor/outdoor measurement was
      // verified after the original operator visitor entries. Preserve
      // historical idempotence above, then assert the precise successor.
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      const indoor=reviewId==="fi-kotkan-uimala-katariina";
      const proof=review.entries.find(e=>e.katariinaPoolScope);
      assert.equal(proof.checkedAt,indoor?"2027-01-01T16:38:46.084Z":"2027-01-01T16:38:46.018Z");
      const note=indoor
        ?"Sisäaltaat ovat 25 metrin uima-allas, 12 metrin terapia-allas ja kaksi lastenallasta. LIPASin sisäaltaiden opetus- ja lastenallas on rekisterissä 10 ja 5 metriä, mutta mittoja ei ole yksiselitteisesti kohdistettu kaupungin käyttämiin kahteen lastenaltaan nimeen. Ulkoalueen 50 metrin allas ja ulkolastenallas eivät kuulu sisäaltaisiin."
        :"Maauimalan 50 metrin uima-altaan lisäksi ulkoalueella on erillinen 10 metrin lastenallas. Tieto ei vahvista tulevaa kesäaukioloa tai veden lämpötilaa.";
      if(indoor){
        assert.deepEqual(dest.pools.map(p=>[p.name,p.length,p.temperature]),[["Pääallas",25,27],["Terapia-allas",undefined,27],["Lasten allas",undefined,29],["Pienten lasten allas",undefined,29]]);
        dest.pools[1].length=12;
      }else{
        assert.deepEqual(dest.pools,[{name:"Pääallas",length:50,kind:"lap"}]);
        dest.pools.push({name:"Lastenallas",length:10,kind:"leisure"});
      }
      dest.sources.poolMeasurements={url:"https://api.lipas.fi/v2/sports-sites/505859",checkedAt:"2027-01-01T16:48:07.771Z"};
      dest.visit.notes.push(note);
      if(!dest.visit.links.some(l=>l.url===proof.url))dest.visit.links.push({title:"Kunnan allastiedot",url:proof.url});
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      assert.deepEqual(catalogue,expected,section.id);
    }
    if(reviewId==="fi-luoto-kuopio:historical"){
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      const later=finnishVisitorReviews.find(r=>r.section===section.id&&r.address==="Makasiininkatu 5, 70100 Kuopio").entries[0];
      assert.equal(dest.address,"Makasiininkatu 5, 70100 Kuopio");
      for(const field of ["gym","hotTub"]){
        assert.equal(dest.amenities[field].available,null);
        dest.amenities[field]={available:false,source:{url:later.url,checkedAt:later.checkedAt},validTo:"2027-06-30",
          note:later.amenityNotes[field],guidance:later.amenityNotes[field]};
      }
      const access=finnishVisitorReviews.find(r=>r.section===section.id&&r.address==="Makasiininkatu 5, 70100 Kuopio").entries.find(e=>e.scoped154Source);
      assert.equal(access.checkedAt,"2027-01-02T11:14:39.347Z");
      assert.deepEqual(access.amenities,{accessible:true});
      assert.equal(dest.amenities.accessible.available,null);
      dest.amenities.accessible={available:true,source:{url:access.url,checkedAt:access.checkedAt},validTo:"2027-06-30",note:access.amenityNotes.accessible,guidance:access.amenityNotes.accessible};
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      assert.deepEqual(catalogue,expected,section.id);
    }
    if (reviewId==="fi-loyly-helsinki:historical") {
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      const later=finnishVisitorReviews.find(r=>r.section===section.id&&r.address==="Hernesaarenranta 4, 00150 Helsinki").entries[0];
      assert.equal(dest.address,"Hernesaarenranta 4, 00150 Helsinki");
      assert.equal(dest.amenities.accessible.available,false);
      assert.equal(dest.amenities.gym.available,null);
      assert.equal(later.url,"https://tpr.hel.fi/TPRalusta/notification/info/2541/");
      assert.equal(later.checkedAt,"2027-01-01T15:55:29.289Z");
      assert.equal(later.negativeProofThrough,"2027-06-30");
      dest.amenities.gym={available:false,source:{url:later.url,checkedAt:later.checkedAt},validTo:"2027-06-30",
        note:later.amenityNotes.gym,guidance:later.amenityNotes.gym};
      applyDecemberReview(catalogue,fi,"2027-01-02T10:56:28.085Z");
      assert.deepEqual(catalogue,expected,section.id);
      const newer=finnishVisitorReviews.find(r=>r.section===section.id&&r.address==="Hernesaarenranta 4, 00150 Helsinki").entries.find(e=>e.scoped153Source);
      assert.deepEqual(newer.amenities,{hotTub:false,divingTower:false});
      for(const field of ["hotTub","divingTower"]){
        assert.equal(dest.amenities[field].available,null);
        dest.amenities[field]={available:false,source:{url:newer.url,checkedAt:newer.checkedAt},validTo:"2027-06-30",note:newer.amenityNotes[field],guidance:newer.amenityNotes[field]};
      }
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      assert.deepEqual(catalogue,expected,section.id);
    }
    if(reviewId==="fi-aurajarvi-sastamala:historical"){
      // The separate current male-door corroboration appears only after
      // its own review. The previous address and visitor note stay exact.
      const expected=structuredClone(applied),dest=expected.facilities[0].sections.find(s=>s.id===section.id);
      const note="Miesten saunaosaston puku- ja pesutilan sekä pesutilan ja saunan väliset ovet levennettiin keväällä 2025 ja turvallisuutta lisättiin kaiteilla. Äetsän Kunto 81 ry vahvistaa nykyisellä sivullaan miesten saunaosaston toteutuneen remontin. Varmista juuri sinulle sopiva kulkureitti ja tilojen nykyinen saatavuus ylläpitäjältä; naisten tilojen, koko rakennuksen tai veteenmenon esteettömyyttä ei ole tällä tiedolla vahvistettu.";
      dest.amenities.accessible={available:true,source:{url:"https://aetsankunto81.fi/aurajarven-rantasauna/",checkedAt:"2027-01-01T14:04:39.880Z"},note,guidance:note};
      applyDecemberReview(catalogue,fi,"2027-01-01T14:04:39.881Z");
      assert.deepEqual(catalogue,expected,section.id);
      // The next dated whole-sauna evidence adds three independent fields;
      // neither the original migration nor the accessibility proof changes.
      const later=finnishVisitorReviews.find(r=>r.section===section.id&&r.address==="Aurajärventie 757, 32740 Sastamala").entries.find(e=>e.scoped149Second);
      assert.equal(later.checkedAt,"2027-01-02T09:07:06.675Z");
      assert.deepEqual(later.amenities,{gym:false,hotTub:false,cafe:false});
      for(const field of ["gym","hotTub","cafe"]){
        assert.equal(dest.amenities[field].available,null);
        dest.amenities[field]={available:false,source:{url:later.url,checkedAt:later.checkedAt},validTo:"2027-06-30",note:later.amenityNotes[field],guidance:later.amenityNotes[field]};
      }
      applyDecemberReview(catalogue,fi,"2027-01-02T18:00:00Z");
      assert.deepEqual(catalogue,expected,section.id);
    }
  }
  assert.ok(ids.size);
  assert.ok(ids.has("fi-koivurannan-saunalautta-oulu:reserved"));
  assert.ok(ids.has("fi-koivurannan-saunalautta-oulu:public"));
  assert.ok(ids.has("fi-saariselan-sauna:pass"));
  assert.ok(ids.has("fi-saariselan-sauna:inventory"));
  assert.ok(ids.has("fi-aurajarvi-sastamala:historical"));
  assert.ok(ids.has("fi-aurajarvi-sastamala:adapted"));
  for(const id of ["fi-luoto-kuopio","fi-lauteet-hameenlinna","fi-sataman-viilu-sauna-jyvaskyla"]){
    assert.ok(ids.has(id+":historical"));assert.ok(ids.has(id+":current"));
  }
  assert.ok(ids.has("fi-kiulu-rantasauna-vihti:public"));
  assert.ok(ids.has("fi-kiulu-rantasauna-vihti:reserved"));

});

test("Finnish visit reviews do not overwrite other guidance, mismatched venues or future data", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-bomba-spa");
  for (const mutate of [
    ({ section }) => { section.visit.notes = ["Oma ohje"]; },
    ({ section }) => { section.sources.visit = {url: section.website, checkedAt: now}; },
    ({ section }) => { section.website += "?other"; },
    ({ section }) => { section.name += " B"; },
    ({ section }) => { section.address += " B"; },
    ({ section }) => { section.environment = "outdoor"; },
    ({ facility }) => { facility.id = "fi-eri-halli"; },
    ({ facility }) => { facility.municipalityCode = "091"; },
    ({ catalogue }) => { catalogue.market = "ax"; },
    "2026-12-30T00:01:00Z",
  ]) {
    const data = snapshot(review);
    data.section.amenities.classes = { available: true, source: { url: data.section.website, checkedAt: now } };
    if (typeof mutate === "function") mutate(data);
    const before = structuredClone(data.section);
    applyDecemberReview(data.catalogue, fi, typeof mutate === "string" ? mutate : now);
    assert.deepEqual(data.section, before);
  }
});

test("address corrections only replace the precise old address without a newer source", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-alavuden-uimahalli");
  for (const mutate of [
    section => { section.address += " 2"; },
    section => { delete section.address; },
    section => { section.sources.address = { url: section.website, checkedAt: now }; },
  ]) {
    const { section, catalogue } = snapshot(review);
    mutate(section);
    const previous = structuredClone(section);
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section, previous);
  }
});

test("Katinkulta keeps later and independently sourced notices", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-katinkullan-kylpyla");
  for (const change of [{checkedAt: now}, {url: review.website}]) {
    const { section, catalogue } = snapshot(review);
    Object.assign(section.sources.visit, change);
    const before = structuredClone(section.visit);
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section.visit, before);
  }
});

test("Finnish rates replace only the exact old disclaimer and preserve new evidence", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-kruunupuiston-kylpyla");
  const current = snapshot(review);
  applyDecemberReview(current.catalogue, fi, now);
  assert.equal(current.section.admission[0].prices[0], "Aikuinen 19 €");
  for (const mutate of [
    rows => { rows[0].prices = ["Aikuinen 22 €"]; },
    rows => { rows[0].terms = ["Vain ryhmille."]; },
    rows => { rows[0].checkedAt = now; },
    rows => { rows[0].url += "?new"; },
    rows => { rows.push(structuredClone(rows[0])); },
  ]) {
    const { section, catalogue } = snapshot(review);
    mutate(section.admission);
    const previous = structuredClone(section.admission);
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section.admission, previous);
  }
});

test("Rukatonttu accepts its reviewed street address after a place migration", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-rukatonttu-kuusamo");
  for (const [street, expected] of [["Hiihtostadionintie 1", true], ["Hiihtostadionintie 10", false]]) {
    const { section, catalogue } = snapshot(review);
    section.address = street + ", 93825 Rukatunturi";
    applyDecemberReview(catalogue, fi, now);
    assert.equal(section.admission[0].prices.includes("18 € henkilöltä"), expected);
  }
});

test("Heikinhalli retains independently reported closures", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-uimahalli-heikinhalli");
  for (const mutate of [
    s => { s.visit.notes.push("Huoltotauko."); },
    s => { s.sources.visit = { url: s.website, checkedAt: now }; },
  ]) {
    const { section, catalogue } = snapshot(review);
    mutate(section);
    const previous = structuredClone(section.visit);
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section.visit, previous);
  }
});

test("operator article identity, visible conditions and amounts are part of the proof", () => {
  const url = "https://example.fi/kylpyla/";
  const article = '<title>Uimahalli</title><link rel="canonical" href="/kylpyla/">' +
    '<header><h1>Päivälippu</h1></header><main><p>Aikuinen 19 €</p><p>Ma–pe</p>' +
    '<div style="display: none">Vanha hinta 17 €</div><span aria-hidden="true">Piilossa</span></main>';
  const before = nordicPageFingerprint(article, url);
  assert.equal(before.text, "Aikuinen 19 € Ma–pe");
  for (const old of ["<s>17 €</s>", "<del>17 €</del>", "<strike>17 €</strike>",
    '<span style="text-decoration: red line-through">17 €</span>',
    '<span style="text-decoration-line: underline line-through">17 €</span>']) {
    assert.equal(before.digest, nordicPageFingerprint(article.replace("</main>", old + "</main>"), url).digest);
  }
  assert.throws(() => nordicPageFingerprint('<meta http-equiv=" Refresh " content="0;url=/other">' + article, url));
  assert.deepEqual(before.headings, ["Päivälippu"]);
  assert.equal(before.canonical, url);
  assert.equal(before.digest, nordicPageFingerprint(article.replace("17 €", "18 €") + "<script>1</script>", url).digest);
  for (const edit of [
    ["Uimahalli", "Sauna"],
    ["Päivälippu", "Sarjalippu"],
    ["/kylpyla/", "/muu/"],
    ["Ma–pe", "Ma–to"],
    ["19 €", "20 €"],
    ["display: none", "display: block"],
  ]) assert.notEqual(before.digest, nordicPageFingerprint(article.replace(...edit), url).digest);
  assert.notEqual(before.digest, nordicPageFingerprint(article, url + "hinnasto/").digest);
  assert.throws(() => nordicPageFingerprint("<main>Tariff</main>", url));
  assert.throws(() => nordicPageFingerprint("<title>Tariff</title><main hidden>19 €</main>", url));
  assert.throws(() => nordicPageFingerprint(article, "http://example.fi/"));
});

test("Finnish tariff renewal runs twice daily and keeps changed prices intact", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-kruunupuiston-kylpyla");
  const { facility, section, catalogue } = snapshot(review);
  const routes = finnishVisitorPages("fi", facility, now, true);
  const page = routes.find(p => p.keys.includes("admission"));
  assert.ok(page);
  assert.deepEqual(finnishVisitorPages("ax", facility, now, true), []);
  let runs = 0;
  for (let halfHour = 0; halfHour < 336; halfHour++) {
    const checkedAt = new Date(Date.parse(now) + 1_800_000 * halfHour).toISOString();
    if (finnishVisitorPages("fi", facility, checkedAt).some(p => p.url === page.url)) runs++;
  }
  assert.equal(runs, 14);
  applyDecemberReview(catalogue, fi, now);
  const html = '<title>Kylpylä</title><main>Pääsyliput Aikuinen 19 €<div class="dg-accordion-item">' +
    '<div class="dg-accordion-item-header"><button>Esteettömyys</button></div>' +
    '<div class="dg-accordion-item-body" style="display: none">Henkilönostin</div></div></main>';
  const fixture = { ...page, entry: { ...page.entry, digest: finnishAccordionArticle(html, page.url, page.entry.panel).digest } };
  const previous = structuredClone(section);
  assert.throws(() => applyFinnishVisitorPage(fixture, section, html.replace("19 €", "20 €"), now), /changed/);
  assert.deepEqual(section, previous);
  applyFinnishVisitorPage(fixture, section, html, now);
  assert.equal(section.admission[0].checkedAt, now);
  section.admission[0].prices = ["Aikuinen 20 €"];
  applyFinnishVisitorPage(fixture, section, html, "2027-01-03T09:00:00Z");
  assert.equal(section.admission[0].checkedAt, now);
  assert.deepEqual(section.admission[0].prices, ["Aikuinen 20 €"]);
  section.website += "?other";
  assert.deepEqual(finnishVisitorPages("fi", facility, now, true), []);
});

test("a contradictory or more recent pool record wins over Finnish reviews", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-holiday-club-salla");
  const data = snapshot(review);
  applyDecemberReview(data.catalogue, fi, now);
  assert.deepEqual(data.section.pools, [{ name: "Kuntoallas", kind: "lap", length: 16 }]);
  for (const mutate of [
    s => { s.poolCount = 3; },
    s => { s.pools.push({ name: "Lastenallas", length: 5 }); },
    s => { s.sources.poolMeasurements = { url: s.website, checkedAt: now }; },
  ]) {
    const { section, catalogue } = snapshot(review);
    mutate(section);
    const previous = structuredClone(section.pools);
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section.pools, previous);
  }
  const fontanella = finnishVisitorReviews.find(v => v.section === "fi-fontanella-kylpyla");
  const { section, catalogue } = snapshot(fontanella);
  section.amenities.classes = { available: true, source: { url: section.website, checkedAt: now } };
  section.amenities.hotTub = { available: false, source: { url: section.website, checkedAt: now } };
  const prior = structuredClone(section.amenities);
  applyDecemberReview(catalogue, fi, now);
  assert.deepEqual(section.amenities, prior);
});

test("official Finnish price documents renew only the verified tariff edition", async () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-katariinan-maauimala");
  const { facility, section, catalogue } = snapshot(review);
  const page = finnishVisitorPages("fi", facility, now, true).find(p => p.entry.pdf);
  const pdf = new TextEncoder().encode("%PDF-reviewed-summer-2026");
  const receive = (url, status, type) => async () => Object.defineProperty(new Response(pdf, {
    status, headers: { "content-type": type },
  }), "url", { value: url });
  const read = fetchImpl => page.readDocument(page.url, fetchImpl);
  await assert.rejects(read(receive(page.url, 200, "text/html")));
  await assert.rejects(read(receive(page.url + "?other", 200, "application/pdf")));
  await assert.rejects(read(receive(page.url, 503, "application/pdf")));
  applyDecemberReview(catalogue, fi, now);
  const before = structuredClone(section);
  const data = await read(receive(page.url, 200, "application/pdf"));
  assert.deepEqual(data, pdf);
  assert.throws(() => applyFinnishVisitorPage(page, section, data, now), /changed/);
  assert.deepEqual(section, before);
});

test("Kotka browser recovery is limited to the exact HTML or PDF issuer failure", async () => {
  const { finnishBrowserFallback, finnishTariffFallback } = await import("../scripts/fi-browser-source.mjs");
  const issuer = { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } };
  const read = url => url;
  for (const id of ["fi-karhulan-uimahalli", "fi-kotkan-uimala-katariina", "fi-katariinan-maauimala"]) {
    const { url, pdf } = finnishVisitorReviews.find(v => v.section === id).entries.find(e => e.admission);
    assert.equal(finnishBrowserFallback(url, issuer, read), pdf ? undefined : url);
    assert.equal(finnishTariffFallback(url, issuer, read), pdf ? url : undefined);
    const recover = pdf ? finnishTariffFallback : finnishBrowserFallback;
    assert.equal(recover(url, { status: 403 }, read), undefined);
    assert.equal(recover(url, { name: "TimeoutError" }, read), undefined);
    assert.equal(recover(url + "?other", issuer, read), undefined);
    assert.equal(recover(url.replace("https:", "http:"), issuer, read), undefined);
  }
});

import ax from "../public/pilots/ax/catalog.v1.json" with { type: "json" };
import { mariebad, mariebadExceptions, previousMariebad, parseMariebad } from "../scripts/mariebad.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { mariebadDocuments, verifyMariebadDocument } from "../scripts/aland-mariebad-documents.mjs";
import { sourceChecks } from "../scripts/source-response.mjs";
import { applyMariebadTariff, mariebadTariffPage } from "../scripts/aland-mariebad-tariff.mjs";

const mariebadSite = ax.facilities.find(f => f.id === "ax-mariebad");
const mariebadClock = "2026-12-30T12:00:00.000Z";
const timetable = [
  ["Måndagar", "12.00–21.00"], ["Tisdagar", "10.00–21.00"], ["Onsdagar", "06.30–08.30 och 10.00–21.00"],
  ["Torsdagar", "10.00–21.00"], ["Fredagar", "06.30–08.30 och 10.00–21.00"],
  ["Lördagar", "10.00–18.00"], ["Söndagar", "12.00–16.00"],
];
const tableRows = rows => rows.map(cells => "<tr><td>" + cells.join("</td><td>") + "</td></tr>").join("");
const regular = [
  "<title>Badhuset Mariebad | Mariehamns stad</title><main><h1>Badhuset Mariebad</h1>",
  "<table><thead><tr><th>Dag</th><th>Öppettider</th></tr></thead><tbody>", tableRows(timetable), "</tbody></table>",
  "<p>Kassan stänger en timme före badhusets stängning och bassängerna 30 minuter före stängning.</p>",
  "<p>På onsdagar och fredagar är det morgonsimning kl. 06.30–08.30. Biljetten behöver köpas i förväg.</p>",
  "<p>Följande delar har öppet precis som vanligt på Mariebad:</p>",
  "<ul><li>Motionsbassängen</li><li>Terapibassängen</li><li>Relaxavdelningen</li></ul>",
  "<p>Hela äventyrsdelen är stängd under reparationsarbetet, även barnbassängen och bubbelpoolen.</p></main>",
].join("");
function exceptionTable(year, rows) {
  return "<table><caption>" + year + "</caption><thead><tr><th>Datum</th><th>Dag</th><th>Avvikande öppettid</th></tr></thead>" +
    "<tbody>" + tableRows(rows) + "</tbody></table>";
}
const calendar = [
  "<title>Öppettider för Mariebad vid helgdagar | Mariehamns stad</title><main><h1>Öppettider för Mariebad vid helgdagar</h1>",
  exceptionTable(2026, [["24 december", "Julafton", "Stängt"], ["31 december", "Nyårsafton", "12.00-16.00"]]),
  exceptionTable(2027, [["1 januari", "Nyårsdagen", "Stängt"], ["6 januari", "Trettondagen", "12.00-16.00"],
    ["31 december", "Nyårsafton", "12.00-16.00"]]), "</main>",
].join("");

test("Mariebad moved weekly and holiday tables preserve separate admissions and closures", () => {
  for (const website of [previousMariebad, mariebad]) {
    const facility = structuredClone(mariebadSite);
    facility.sections[0].website = website;
    const route = nordicRoute("ax", facility, new Date(mariebadClock));
    assert.equal(route.url, mariebad);
    assert.equal(route.supplementaryUrl, mariebadExceptions);
    assert.equal(amenityPages("ax", facility).length, 4);
    facility.sections[0].address = "Other venue";
    assert.equal(nordicRoute("ax", facility, new Date(mariebadClock)), undefined);
  }
  const { hours, exceptions, notices, source } = parseMariebad(regular, calendar, mariebadClock);
  assert.deepEqual(source, { url: mariebad, checkedAt: mariebadClock });
  assert.equal(hours[0].validTo, "2027-12-31");
  for (const i of [2, 4]) {
    assert.equal(hours[0].week[i][0].restricted, true);
    assert.equal(hours[0].week[i][0].end, 510);
    assert.deepEqual(hours[1].week[i], [{ start: 600, end: 1200 }]);
  }
  assert.deepEqual(hours[0].week[6], [{ start: 720, end: 930 }]);
  assert.deepEqual(exceptions.find(e => e.from === "2027-01-01" && e.kind === "swim").intervals, []);
  assert.deepEqual(exceptions.find(e => e.from === "2026-12-31" && e.kind === "entry").intervals, [{ start: 720, end: 900 }]);
  assert.deepEqual(notices[0].unavailableAmenities, ["hotTub"]);
  assert.ok(notices[0].ongoing);
  for (const changed of [regular.replace("Onsdagar", "Fredagar"), regular.replace("06.30", "06.31"),
    regular.replace("Biljetten behöver", "Biljetten kan"), regular.replace("Motionsbassängen", "Café"),
    regular.replace("<table>", "<table hidden>"), regular.replace("30 minuter", "10 minuter")]) {
    assert.throws(() => parseMariebad(changed, calendar, mariebadClock));
  }
  for (const changed of [calendar.replace("31 december", "31 november"), calendar.replace("24 december", "31 december"),
    calendar.replace("2027", "2026"), calendar.replace("Stängt", "Kontakta kassan"), calendar.replace("1 januari", "3 januari")]) {
    assert.throws(() => parseMariebad(regular, changed, mariebadClock, exceptions));
  }
});

test("Åland resumed operator pages require the correct venue and visible evidence", () => {
  const cases = [
    [mariebadSite, "sauna", "badhusets bassänger, bastu, ångbastu", "Bad, bassänger och sandstrand"],
    [mariebadSite, "hotTub", "Här finns massagestrålar, bubbelpool", "Bad, bassänger och sandstrand"],
    [mariebadSite, "relaxArea", "På relaxavdelningen finns bubbelpool, bastu, ångbastu", "Relaxavdelning"],
    [mariebadSite, "cafe", "Thai Orchid Restaurang & Café finns inne i Mariebad.", "Badhuset Mariebad"],
    [ax.facilities.find(f => f.id === "ax-karingsund-resort"), "gym",
      "Njut av vårt eget gym som ligger i receptionsbyggnaden.", "Hitta din sport hos oss!"],
  ];
  for (const [site, key, proof, heading] of cases) {
    const page = amenityPages("ax", site).find(p => p.keys.includes(key));
    const section = structuredClone(site.sections[0]);
    delete section.amenities[key];
    const html = "<title>" + page.title + "</title><main><h1>" + heading + "</h1><p>" + proof + "</p></main>";
    assert.throws(() => applyAmenityPage(page, section, html.replace("<h1>", "<h1>Other "), mariebadClock));
    applyAmenityPage(page, section, html.replace("<p>", "<p hidden>"), mariebadClock);
    assert.equal(section.amenities[key], undefined);
    applyAmenityPage(page, section, html, mariebadClock);
    assert.deepEqual(section.amenities[key], { available: true, source: { url: page.url, checkedAt: mariebadClock } });
  }
});

test("Mariebad checks the reviewed price article every twelve hours without renewing changed tickets", () => {
  const slots = Array.from({ length: 96 }, (_, i) => new Date(Date.parse(mariebadClock) + i * 1_800_000).toISOString());
  const due = slots.filter(t => mariebadTariffPage("ax", mariebadSite, t));
  assert.equal(due.length, 4);
  assert.ok(due.slice(1).every((time, i) => Date.parse(time) - Date.parse(due[i]) === 43_200_000));
  const section = structuredClone(mariebadSite.sections[0]);
  const page = mariebadTariffPage("ax", mariebadSite, due[0]);
  assert.throws(() => applyMariebadTariff(page, section, "<title>Biljetter och avgifter | Mariehamns stad</title>" +
    "<main>Enkelbiljett 10,30 6,15 6,15</main>", due[0]));
  assert.deepEqual(section, mariebadSite.sections[0]);
});

test("Mariebad reports a successful conditional check only for an unchanged strong PDF validator", async () => {
  const outcomes = [];
  const listener = event => outcomes.push(event);
  sourceChecks.subscribe(listener);
  try {
    const page = mariebadDocuments("ax", mariebadSite).find(p => p.key === "accessible");
    const reply = etag => async url => Object.defineProperty(new Response(null, { status: 304, headers: { etag } }),
      "url", { value: String(url) });
    await assert.rejects(verifyMariebadDocument(page, reply("W/" + page.etag)));
    assert.equal(outcomes.at(-1).ok, false);
    await verifyMariebadDocument(page, reply(page.etag));
    assert.deepEqual(outcomes.at(-1), { key: page.url, status: 304, ok: true });
  } finally {
    sourceChecks.unsubscribe(listener);
  }
});

import { publicFilters } from "../scripts/fi-public-filters.mjs";
import { municipalFilters } from "../scripts/fi-municipal-filters.mjs";
import { applyFinnishPoolFilters } from "../scripts/finnish-pool-filters.mjs";

test("Finnish revised source layouts require the exact canonical page, document title and visible proof", () => {
  const cases = [
    ["fi-hannukuru-sauna-enontekio", "sauna", "Hannukurussa on avoin sauna, joka on kaikkien käytössä"],
    ["fi-valvatin-sauna-perho", "sauna", "Sauna on kaikkien retkeilijöiden yhteiskäytössä"],
    ["fi-kyron-maauimala", "sauna", "Päärakennuksesta löytyvät tupa sekä kahdet saunatilat (pukuhuone, suihkut, wc ja sauna)."],
    ["fi-olkkolan-rantasauna-savitaipale", "sauna", "SAUNAMAAILMAT AVANTOSAUNAN viikottainen saunavuoro keskiviikkoisin"],
    ["fi-salon-uimahalli", "babysim", "Vauva- ja perheuinnit jakso 1: viikot 2–10"],
    ["fi-sompasauna", "accessible", "The Sompasauna is not accessible, but there is a wheelchair ramp for the Temppeli sauna if needed"],
    ["fi-tornion-uimahalli-kylpyla", "divingTower", "viiden metrin hyppytaso"],
    ["fi-uimahalli-pikkusaimaa", "sauna", "Saunoja on naisten puolella yksi iso ja miesten puolella kaksi pienempää"],
    ["fi-kopparon-saunat-raasepori", "sauna", "General sauna hours are included in the fees"],
  ];
  for (const [id, key, proof] of cases) {
    const [, venue] = [...publicFilters, ...municipalFilters].find(([site]) => site === id);
    const page = [venue, ...(venue.extraSources ?? [])].find(p => p.revisedIdentity);
    const { title, headings, noCanonical, scope } = page.revisedIdentity;
    const canonical = noCanonical ? "" : '<link rel="canonical" href="' + page.url + '">';
    const heading = headings.map(value => "<h1>" + value + "</h1>");
    const body = scope ? "<main>" + heading[0] + '</main><section class="l-visual-editor">' + heading[1]
      : "<main>" + heading.join("");
    const html = "<title>" + title + "</title>" + canonical + body + "<p>" + proof + "</p>" + (scope ? "</section>" : "</main>");
    const section = { id, amenities: {} };
    const apply = article => applyFinnishPoolFilters(page, section, article, now);
    assert.throws(() => apply(html.replace("<title>", "<title>Another site ")), /identity changed/);
    assert.throws(() => apply(html.replace("<h1>", "<h1>Another site ")), /identity changed/);
    assert.throws(() => apply('<link rel="canonical" href="https://example.com/">' + html), /identity changed/);
    apply(html.replace("<p>", "<p hidden>"));
    assert.equal(section.amenities[key], undefined);
    apply(html);
    assert.deepEqual(section.amenities[key], { available: key !== "accessible", source: { url: page.url, checkedAt: now } });
    if (id === "fi-hannukuru-sauna-enontekio") {
      apply(html.replace(proof, "Hannukurun sauna on vaativa erämainen kohde. Kohde ei ole saavutettavissa kelirikon aikaan."));
      assert.equal(section.amenities.accessible, undefined);
    }
  }
});

import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";

test("reviewed Åland and Finnish ticket articles only renew the exact service and offer twice per day", () => {
  for (const item of finnishTicketReviews) {
    const section = {
      id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
      reservationOnly: item.reservationOnly, admission: [
        ...item.offers.map(row => ({ ...structuredClone(row), url: item.url, checkedAt: item.checkedAt })),
        { title: "Other", prices: ["95 €"], terms: [], checkedAt: item.checkedAt, url: "https://example.com/" },
      ],
    };
    const f = { id: item.facility ?? item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
    const market = item.section.slice(0, 2);
    const yearEndTariff = ["fi-haukiputaan-uimahalli-vesi-jatuli", "fi-raatin-uimahalli", "fi-yrjonkatu"].includes(item.section) && item.through === "2026-12-31";
    const firstSlot = Math.ceil((yearEndTariff ? Date.parse(item.checkedAt) : Math.max(Date.parse(now), Date.parse(item.checkedAt))) / 1_800_000) * 1_800_000;
    const stamps = Array.from({ length: 48 }, (_, i) => new Date(firstSlot + 1_800_000 * i).toISOString());
    const due = stamps.filter(stamp => finnishTicketPages(market, f, stamp).some(page => page.item === item));
    if (yearEndTariff) {
      assert.ok(due.length >= 1 && due.length <= 2, section.id);
      assert.ok(due.every(stamp=>Date.parse(stamp)<Date.parse("2026-12-30T22:00:00Z")));
      assert.ok(!finnishTicketPages(market,f,"2026-12-30T22:00:00Z",true).some(page=>page.item===item));
    } else assert.equal(due.length, 2, section.id);
    if(due.length===2)assert.equal(Date.parse(due[1]) - Date.parse(due[0]), 43_200_000);
    assert.deepEqual(finnishTicketPages(market, { ...f, municipalityCode: "wrong" }, due[0]), []);
    if (item.through) {
      const after = new Date(Date.parse(item.through) + 86_400_000).toISOString();
      assert.deepEqual(finnishTicketPages(market, f, after, true), []);
    }
    const page = finnishTicketPages(market, f, due[0]).find(candidate => candidate.item === item);
    assert.ok(page);
    const html = "<title>Operator</title><main>" + item.evidence.join(" ") + "</main>";
    const testPage = { ...page, item: { ...item, digest: nordicPageFingerprint(html, item.url).digest } };
    const before = structuredClone(section);
    assert.throws(() => applyFinnishTicketPage(page, section, html, due[0]));
    assert.throws(() => applyFinnishTicketPage(testPage, section, html.replace("<main>", "<main>Restrictions changed "), due[0]));
    assert.deepEqual(section, before);
    applyFinnishTicketPage(testPage, section, html, due[0]);
    assert.equal(section.admission[0].checkedAt, due[0]);
    assert.deepEqual(section.admission.at(-1), before.admission.at(-1));
    section.admission[0].terms.push("Different service");
    applyFinnishTicketPage(testPage, section, html, due[1] ?? new Date(Date.parse(due[0])+1).toISOString());
    assert.equal(section.admission[0].checkedAt, due[0]);
  }
});

test("Eura, Kurikka and Merimasku derive amenities from current operator wording", () => {
  for (const [id, key, proof] of [
    ["fi-euran-uimahalli", "classes", "Uimahallissa on ajoittain aukioloaikoina vesiliikunta- ja uimaopetustoimintaa"],
    ["fi-kurikan-uimahalli-molskis", "classes", "Ohjatuissa jumpissa peritään uintimaksun lisäksi 1,50 euron ohjaus- ja välinemaksu."],
    ["fi-merimaskun-rantamakasiini-naantali", "sauna", "Satamassa wc, sauna, suihku. Veneilijöille erilliset saunat miehille ja naisille."],
  ]) {
    const [, venue] = [...publicFilters, ...municipalFilters].find(([site]) => site === id);
    const headings = (venue.headings ?? [venue.h1]).map(h => "<h1>" + h + "</h1>").join("");
    const section = { id, amenities: {} };
    applyFinnishPoolFilters(venue, section, headings + "<main>Info <p hidden>" + proof + "</p></main>", now);
    assert.deepEqual(section.amenities, {});
    applyFinnishPoolFilters(venue, section, headings + "<main>" + proof + "</main>", now);
    assert.deepEqual(section.amenities[key], { available: true, source: { url: venue.url, checkedAt: now } });
  }
});

import { publicSaunaHours, saunaDocument, saunaHours, saunaTimetableKey } from "../scripts/fi-sauna-hours.mjs";
import { saunaReviews } from "../scripts/fi-reviewed-sauna-hours.mjs";

test("Finnish public sauna shifts preserve entry cutoffs, session scope and holiday gaps", () => {
  const html = "<title>Kauhtuan saunat</title><p>YLEISET SAUNAVUOROT AVOIMENA KAIKILLE</p><p>Kyrösjärven avanto</p><p>MAANANTAI klo.15.30-20.30</p><p>Kassa klo 20</p>";
  const review = saunaReviews.find(row => row.id === "fi-kauhtuan-sauna-hameenkyro");
  const route = saunaHours({ ...review, proof: saunaDocument(html).digest });
  const source = { url: route.url, checkedAt: now };
  const result = route.parse(html, source, route.id);
  const [session, gate] = result.hours;
  assert.equal(session.facilityOnly, undefined); // paid public sauna and avanto now explicitly verified
  assert.equal(session.kind, "swim");
  assert.equal(gate.kind, "entry");
  assert.equal(session.week[0][0].end, 1230);
  assert.equal(gate.week[0][0].end, 1200);
  assert.equal(session.week[5][0].end, 1050);
  assert.equal(gate.week[5][0].end, 1020);
  assert.deepEqual(result.exceptions, [{ from: "2027-01-01", to: "2027-01-01", intervals: [] }]);
  assert.throws(() => route.parse(html + "<p>Tilapäisesti suljettu</p>", source, route.id));
  assert.throws(() => route.parse(html.replace("klo 20", "klo 19"), source, route.id));
  assert.throws(() => route.parse(html.replace("<p>", "<p hidden>"), source, route.id));
  assert.throws(() => route.parse(html.replace("klo 20", "<del>klo 20</del>"), source, route.id));
  assert.throws(() => route.parse(html, { ...source, url: source.url + "other" }, route.id));
  assert.throws(() => route.parse(html, { ...source, checkedAt: "2027-02-01T10:00:00Z" }, route.id));
  const section = { ...structuredClone(result), sources: { hours: source } };
  assert.ok(route.ownsPrevious(section, result, now));
  section.exceptions.push({ from: "2027-01-04", to: "2027-01-04", intervals: [] });
  assert.equal(route.ownsPrevious(section, result, now), false);
});

test("Finnish sauna schedules do not invent last admission, holiday times or walk-in places", () => {
  const html = "<title>Arajärvi</title><main>Alasauna KE ja SU klo 14-20. Avantokausi 3.1.-31.3.2027, 26 saunakertaa.</main>";
  const supplement = "<title>Uusivuosi</title><p>Uudenvuodenaattona klo 14-20</p>";
  const review = saunaReviews.find(row => row.id === "fi-arajarven-sauna-akaa");
  const route = saunaHours({ ...review, proof: saunaDocument(html).digest,
    supplement: { url: review.url + "uusivuosi", proof: saunaDocument(supplement).digest } });
  const source = { url: route.url, checkedAt: now };
  assert.throws(() => route.parse(html, source, route.id));
  assert.throws(() => route.parse(html, source, route.id, supplement.replace("14-20", "14-18")));
  const result = route.parse(html, source, route.id, supplement);
  assert.deepEqual(result.hours[1].week, Array(7).fill(null));
  assert.deepEqual(result.exceptions.find(day => day.from === "2026-12-31").intervals, [{ start: 840, end: 1200 }]);
  // Jan6 is one of the 26 explicitly published Wednesday/Sunday sessions;
  // the normal water programme is known but the last-entry gate is not.
  assert.equal(result.exceptions.some(day => day.from === "2027-01-06"), false);
  assert.deepEqual(result.hours[0].week[2], [{ start: 840, end: 1200 }]);
  assert.equal(result.hours[0].validTo, "2027-03-31");
  const noHolidayProof = saunaHours({ ...review, proof: saunaDocument(html).digest, normal: [] });
  assert.ok(noHolidayProof.parse(html, source, route.id).exceptions.find(day => day.from === "2027-01-06").unconfirmed);
  assert.equal(result.hoursSupplement.url, route.extraUrl);
  const site = saunaReviews.find(r => r.id === "fi-aulanko-ulkoilumajan-sauna");
  const checked = publicSaunaHours.find(r => r.id === site.id);
  const section = { id: site.id, name: site.name, environment: site.environment, website: site.website ?? site.url,
    reservationOnly: true, sources: { hours: { url: site.url } } };
  const facility = { id: site.id, municipalityCode: site.code, sections: [section] };
  assert.ok(checked.matches(facility, section));
  assert.equal(checked.matches(facility, { ...section, reservationOnly: false }), false);
  assert.equal(checked.matches(facility, { ...section, name: "Other" }), false);
  assert.equal(checked.matches(facility, { ...section, closure: { ongoing: true } }), false);
  assert.notEqual(saunaTimetableKey({ hours: [], exceptions: [] }), saunaTimetableKey(result));
});

test("Ruissalo public areas, Visulahti steam sauna and seasonal pool temperatures remain individually sourced", () => {
  const destination = structuredClone(fi);
  applyDecemberReview(destination, fi, now);
  const section = id => destination.facilities.find(f => f.id === id).sections[0];
  const ruissalo = section("fi-ruissalon-kylpyla").amenities.accessible;
  assert.equal(ruissalo.available, true);
  assert.match(ruissalo.note, /yleisissä tiloissa/u);
  const water = section("fi-visulahden-vesipuisto");
  assert.match(water.amenities.sauna.note, /Höyrysauna/u);
  assert.deepEqual(water.pools.find(p => p.kind === "leisure").temperature, [20, 27]);
  assert.notEqual(water.amenities.sauna.source.url, water.pools[0].temperatureSource.url);
});


import { spaAdditions } from "../scripts/fi-spa-additions.mjs";

test("Simpukka migrates only its blank English listing and the exact older Finnish edition", () => {
  const id = "fi-simpukka-sauna-tuuri";
  const route = spaAdditions.find(item => item.id === id);
  const facility = structuredClone(fi.facilities.find(f => f.id === id));
  const [section] = facility.sections;
  const parsed = { hours: [], exceptions: [] };
  assert.ok(route.matches(facility, section));
  assert.ok(route.ownsPrevious(section, parsed, now));
  section.exceptions.push({ from: "2027-01-03", to: "2027-01-03", intervals: [] });
  assert.equal(route.ownsPrevious(section, parsed, now), false);
  section.website = "https://en.tuuriresorts.fi/about-1";
  section.sources.hours = { url: section.website };
  assert.equal(route.matches(facility, section), false);
  section.hours = [];
  section.exceptions = [];
  assert.ok(route.matches(facility, section));
  assert.ok(route.ownsPrevious(section, parsed, now));
  assert.equal(route.matches(facility, { ...section, website: route.url + "/other" }), false);
  assert.equal(route.matches(facility, { ...section, reservationOnly: true }), false);
  assert.equal(route.matches(facility, { ...section, closure: { ongoing: true } }), false);
  section.sources.hours.checkedAt = now;
  assert.equal(route.matches(facility, section), false);
});

test("Rauha carries New Year's Eve into the next day and Väinölänniemi preserves Saturday access rules", () => {
  const html = "<title>Sauna</title><p>Vuodenvaihde</p>";
  const parse = id => {
    const review = saunaReviews.find(row => row.id === id);
    const route = saunaHours({ ...review, proof: saunaDocument(html).digest });
    return route.parse(html, { url: route.url, checkedAt: now }, route.id);
  };
  const rauha = parse("fi-rauha-sauna-lounge-pori");
  assert.deepEqual(rauha.exceptions.find(e => e.from === "2026-12-31").intervals, [{ start: 720, end: 1440 }]);
  assert.deepEqual(rauha.exceptions.find(e => e.from === "2027-01-01").intervals,
    [{ start: 0, end: 30 }, { start: 720, end: 1380 }]);
  const kuopio = parse("fi-vainolanniemen-sauna-kuopio").hours[0].week;
  assert.deepEqual(kuopio[5], [{ start: 840, end: 1260, restricted: true, note: "Vain jäsenen seurassa" }]);
  assert.deepEqual(kuopio[1], [{ start: 840, end: 1260 }]);
});


test("Retired sauna announcements cannot remove newer visitor advice or independent access information", () => {
  const id = "fi-tohlopin-tynnyrisauna-tampere";
  const facility = fi.facilities.find(f => f.id === id);
  const review = finnishVisitorReviews.find(r => r.section === id);
  const saved = facility.sections[0].visit.notes;
  for (const kind of ["intact", "newer", "wrong-link"]) {
    const catalogue = { market: "fi", facilities: [structuredClone(facility)] };
    const [section] = catalogue.facilities[0].sections;
    if (kind === "newer") section.sources.visit = { url: review.website, checkedAt: now };
    if (kind === "wrong-link") section.visit.links = [{ title: "Muuta", url: review.website + "/other" }];
    applyDecemberReview(catalogue, fi, now);
    assert.deepEqual(section.visit.notes, kind === "intact" ? saved.slice(1) : saved);
    assert.equal(section.amenities.accessible.available, false);
    assert.match(section.amenities.accessible.note, /portaita/u);
  }
});


test("Lampila holiday attributes and the Forssa accordion are part of the reviewed sauna page", () => {
  const lampila = saunaReviews.find(r => r.id === "fi-lampila-jyvaskyla");
  const lamp = "<title>Lampila</title><main><p>Sauna</p><ul>" +
    '<li data-exception-line="Torstaina 31.12. 14-20"><span data-formatted-text></span></li></ul></main>' +
    "<script>item.getAttribute('data-exception-line')</script>";
  const digest = saunaDocument(lamp, lampila).digest;
  assert.notEqual(saunaDocument(lamp.replace("14-20", "Suljettu"), lampila).digest, digest);
  assert.throws(() => saunaDocument(lamp.replace("data-formatted-text", "hidden"), lampila));
  assert.throws(() => saunaDocument(lamp.replace("data-exception-line", "data-ignore"), lampila));
  const review = saunaReviews.find(r => r.id === "fi-lamminrannan-sauna-forssa");
  const panels = ["Sauna sessions", "Use of the changing rooms", "Exceptional opening hours"].map((label, i) =>
    '<a class="foxy-accordion-link" id="foxy-accordionlink_' + i + '_12" href="' +
    review.url + '?accordionid=' + i + '">' + label + '</a><div class="foxy-accordion" style="display:none;" ' +
    'id="foxy-accordion_' + i + '_12">Monday 15:00–21:00</div>').join("");
  const html = "<title>Lamminranta</title><main>" + panels + "</main>";
  const doc = saunaDocument(html, review);
  assert.match(doc.text, /Monday 15:00/u);
  assert.notEqual(doc.digest, saunaDocument(html.replace("15:00", "16:00"), review).digest);
  assert.throws(() => saunaDocument(html.replace("Sauna sessions", "Archived sessions"), review));
  assert.throws(() => saunaDocument(html.replace("accordionid=1", "accordionid=2"), review));
  const empty = '<del class="wc-block-components-product-price__regular" data-wp-text="state.priceWithoutDiscount"></del>';
  assert.ok(saunaDocument(lamp + empty));
  assert.throws(() => saunaDocument(lamp + empty.replace("</del>", "Closed</del>")));
});


test("The older Rantala holiday review cannot reinsert admission hours over the current sauna sessions", () => {
  const id = "fi-rantalan-sauna-lempaala";
  const facility = structuredClone(fi.facilities.find(f => f.id === id));
  const [section] = facility.sections;
  const html = "<title>Rantalan Sauna</title><p>Ma–pe klo 16–22</p>";
  const review = saunaReviews.find(r => r.id === id);
  const route = saunaHours({ ...review, proof: saunaDocument(html).digest });
  const source = { url: route.url, checkedAt: now };
  section.sources.hours = source;
  const result = route.parse(html, source, route.id);
  Object.assign(section, structuredClone(result));
  applyDecemberReview({ market: "fi", facilities: [facility] }, fi, now);
  assert.deepEqual(section.exceptions, result.exceptions);
  assert.ok(route.ownsPrevious(section, result, now));
});


test("Dated sauna nights do not become weekly promises, and identical Rääkkylä titles require the right shore", () => {
  const evenings = saunaReviews.find(r => r.id === "fi-revontulen-saunamaailma-hankasalmi");
  const html = "<title>Revontuli</title><p>Sauna Hopping</p>";
  const route = saunaHours({ ...evenings, proof: saunaDocument(html).digest });
  const result = route.parse(html, { url: route.url, checkedAt: now }, route.id);
  assert.deepEqual(result.hours[0].week, Array(7).fill(null));
  assert.deepEqual(result.exceptions.map(e => e.from), ["2026-12-31", "2027-01-09", "2027-01-16", "2027-01-23"]);
  assert.ok(result.exceptions.every(e => e.kind === "swim" && e.intervals[0].start === 1020));
  const review = saunaReviews.find(r => r.id === "fi-paksuniemen-maauimala-raakkyla");
  const page = '<title>Uimarannat - Rääkkylä</title><link rel="canonical" href="' + review.url +
    '"><title>Uimarannat - Rääkkylä</title><h1>Uimarannat</h1><p>Paksuniemi</p>';
  assert.ok(saunaDocument(page, review).text.includes("Paksuniemi"));
  assert.throws(() => saunaDocument(page.replace("Rääkkylä", "Other"), review));
  assert.throws(() => saunaDocument(page.replace(review.url, review.url + "else"), review));
});


test("Moved Finnish pool and sauna sources keep exact venue identity, layout and previous proof", () => {
  const cases = [
    ["fi-kiteen-uimahalli-vespeli", 0, "Urheilutalo-uimahalli VesPeli - Kiteen kaupunki",
      ["Urheilutalo-uimahalli VesPeli"], "viihtyisä kah­vio. Virtuaali — vesitreenisovellus maksutta asiakkaiden käytössä",
      ["cafe", "classes"]],
    ["fi-ulvilan-uimahalli", 0, "Uimahalli Kaskelotti - Ulvila",
      ["Uimahalli Kaskelotti", "Uimahalli Kaskelotti"], "Monitoimi- ja isoon altaaseen on käytettävissä allasnostin.",
      ["accessible"]],
    ["fi-ulvilan-uimahalli", 1, "Liikuntaryhmät - Ulvila", ["Liikuntaryhmät", "Liikuntaryhmät"],
      "Vauhdikas vesijumppa Aihe: Liikunta Ajankohta 17.00–17.30 Paikka Kaskelotti Monitoimiallas", ["classes"]],
    ["fi-harjun-portti-saunaranta-savonlinna", 1, "Sauna Beach | Harjun Portti", [],
      "In addition, there is a hot tub that is heated occasionally for public shifts.", ["hotTub"]],
    ["fi-tupaswillan-savusauna-laukaa", 0, "Tupaswilla | The world’s largest smoke sauna",
      ["The world’s largest smoke sauna – Tupaswilla in Laukaa"], "PUBLIC EVENTS. There is a cozy campfire at the sauna porch.",
      ["sauna", "relaxArea"]],
    ["fi-tupaswillan-savusauna-laukaa", 1, "Maailman suurin savusauna Laukaassa | Tupaswilla", ["Sauna"],
      "Kylpytynnyri on mukava lisä takkatuvan edustalla.", ["hotTub"]],
    ["fi-herralan-kylasauna", 0, "KYLMÄRINKI - kylmarinki", [],
      "Ilmajoen Omakotiyhdistyksen Herralan Kyläsaunalla ja katetulla ulkoaltaalla. Sauna on lämpimänä klo 17-21.", ["sauna"]],
  ];
  for (const [id, index, title, headings, proof, fields] of cases) {
    const [, primary] = [...publicFilters, ...municipalFilters].find(([site]) => site === id);
    const venue = index === 0 ? { ...primary, h1: primary.h1 ?? primary.name } : primary.extraSources[index - 1];
    const section = { id, amenities: {} };
    const previous = { url: venue.formerUrl ?? venue.url, checkedAt: "2026-12-10T00:00:00Z" };
    const canonical = venue.revisedIdentity?.noCanonical ? "" : '<link rel="canonical" href="' + venue.url + '">';
    const head = canonical + ("<title>" + title + "</title>").repeat(id === "fi-kiteen-uimahalli-vespeli" ? 2 : 1);
    const page = head + headings.map(h => "<h1>" + h + "</h1>").join("") + "<main><p>" + proof + "</p></main>";
    assert.throws(() => applyFinnishPoolFilters(venue, section, page.replace(title, "Another venue"), now), id);
    applyFinnishPoolFilters(venue, section, page.replace("<p>", "<p hidden>Welcome</p><p>Info</p><p hidden>"), now);
    assert.deepEqual(section.amenities, {});
    for (const key of fields) if (venue.formerUrl) section.amenities[key] = { available: true, source: previous };
    applyFinnishPoolFilters(venue, section, page, now);
    for (const key of fields) {
      assert.equal(section.amenities[key].available, true, id + " " + key);
      assert.deepEqual(section.amenities[key].source, { url: venue.url, checkedAt: now });
      if (venue.amenityNotes?.[key]) assert.equal(section.amenities[key].note, venue.amenityNotes[key]);
      section.amenities[key].source = { ...previous, checkedAt: "2027-01-01T00:00:00Z" };
    }
    const untouched = structuredClone(section);
    applyFinnishPoolFilters(venue, section, page, now);
    assert.deepEqual(section, untouched);
  }
});


import { skyPool, skyPoolDocument } from "../scripts/fi-sky-pool.mjs";

function skyFixture({ heading = "SKY POOL SAUNA & SWIM", marks = [], first = "Ma 10-18", copies = 1 } = {}) {
  const titles = ["Aukioloajat", "Hinnasto", "Altaan tiedot", "Maksu liikuntaeduilla",
    "Lapset & ikäraja", "Saapuminen", "Pyyhkeet", "Pukukaapit", "Säännöt ja ehdot"];
  const items = titles.map((title, i) => ({
    _type: "accordionItem", title, content: [{ _type: "block", style: "normal",
      children: [{ _type: "span", text: i ? "Test text " + i : first, marks }] }],
  }));
  const faq = ["$", "div", null, { additionalFields: { blockId: "ukk" }, title: "Usein kysyttyä", items }];
  const raw = "c:" + JSON.stringify(["$", "div", null, { children: [null, Array(copies).fill(faq)] }]) + "\n";
  const parts = [raw.slice(0, 347), raw.slice(347)];
  return '<title>Sky Pool Sauna &amp; Swim</title><link rel="canonical" href="' + skyPool.url + '">' +
    "<main><h1>" + heading + "</h1><h2>Usein kysyttyä</h2>" +
    titles.map(text => "<p>" + text + "</p>").join("") + "</main>" +
    parts.map(part => "<script>self.__next_f.push(" + JSON.stringify([1, part]) + ");</script>").join("");
}

test("Sky Pool reads only a single JSON-backed, visible FAQ and includes changed marks in the review", () => {
  const html = skyFixture();
  const result = skyPoolDocument(html);
  assert.deepEqual(result.answers[0], ["Ma 10-18"]);
  assert.notEqual(skyPoolDocument(skyFixture({ first: "Ma 10-16" })).digest, result.digest);
  assert.notEqual(skyPoolDocument(skyFixture({ marks: ["strike-through"] })).digest, result.digest);
  for (const bad of [skyFixture({ heading: "Hype" }), skyFixture({ copies: 2 }),
    html.replace(skyPool.url, skyPool.url + "/other"), html.replace("<p>Hinnasto", "<p hidden>Hinnasto"),
    html.replace("push(", "push(alert(1),"), html.replace('"Aukioloajat"', '"Other"').replace("accordionItem", "invalid")]) {
    assert.throws(() => skyPoolDocument(bad));
  }
});

test("Sky Pool guards the original timetable, seasonal expiry, destination and tariff independently", () => {
  const facility = structuredClone(fi.facilities.find(f => f.id === skyPool.id));
  const section = facility.sections[0];
  const [page] = finnishVisitorPages("fi", facility, now, true);
  assert.equal(page.url, skyPool.url);
  assert.deepEqual(page.keys, ["dimensions", "temperature", "babysim", "divingTower", "admission"]);
  const backup = structuredClone(section);
  assert.throws(() => applyFinnishVisitorPage(page, section, skyFixture(), now), /changed/u);
  assert.deepEqual(section, backup);
  assert.throws(() => skyPool.parse(skyFixture(), { url: page.url, checkedAt: "2027-02-01T10:00:00Z" }, section.id), /winter/u);
  assert.throws(() => skyPool.parse(skyFixture(), { url: page.url, checkedAt: now }, "other"), /destination/u);
  assert.ok(!finnishVisitorPages("fi", facility, "2027-02-01T10:00:00Z", true).some(p => p.skyPool));
  assert.ok(skyPool.matches(facility, section));
  section.closure = { from: "2027-01-04", to: "2027-01-07", url: page.url, text: "Closed" };
  assert.ok(!skyPool.matches(facility, section));
  assert.ok(!finnishVisitorPages("fi", facility, now, true).some(p => p.skyPool));
  section.exceptions.push({ from: "2027-01-05", to: "2027-01-05", intervals: [] });
  assert.ok(!skyPool.ownsPrevious(section, { hours: [], exceptions: [] }, now));
});

import { finnishAccordionArticle } from "../scripts/fi-visitor-accordion.mjs";

test("Finnish accessibility evidence must have a visible and unambiguous expand control", () => {
  const panel = { button: "Esteettömyys", id: "content-6" };
  const button = '<button aria-controls="content-6" aria-expanded="false">Esteettömyys</button>';
  const content = '<section id="content-6" aria-hidden="true"><p>Allashissi.</p><del>Ei hissiä.</del></section>';
  const html = "<title>Uimahalli</title><main>" + button + content + "</main>";
  const parse = text => finnishAccordionArticle(text, "https://example.fi/uimahalli/", panel);
  const known = parse(html);
  assert.match(known.text, /Allashissi/u);
  assert.doesNotMatch(known.text, /Ei hissiä/u);
  assert.notEqual(parse(html.replace("Allashissi", "Ei hissiä")).digest, known.digest);
  for (const broken of [
    html.replace(button, button.repeat(2)), html.replace(content, content.repeat(2)),
    html.replace("<button ", "<button disabled "), html.replace("<button ", "<button hidden "),
    html.replace(button, "<aside inert>" + button + "</aside>"),
    html.replace("content-6", "content-5"), html.replace("Esteettömyys", "Muu ohje"),
    html.replace("<section ", '<section aria-labelledby="unknown" '),
    html.replace("<section ", '<section style="display:none" '),
  ]) assert.throws(() => parse(broken));
});

test("Sveitsi keeps indoor ticket deadlines and the outdoor section's shared café evidence separate", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-hyvinkaan-sveitsin-uimala");
  const { facility, section, catalogue } = snapshot(review);
  const outdoor = facility.sections.find(s => s.id === "fi-hyvinkaan-sveitsin-ulkouimala");
  outdoor.amenities.cafe = { available: null };
  const existing = structuredClone(outdoor.visit);
  const indoorCafe = structuredClone(section.amenities.cafe);
  applyDecemberReview(catalogue, fi, now);
  assert.deepEqual(outdoor.visit, existing);
  assert.deepEqual(section.amenities.cafe, indoorCafe);
  assert.equal(outdoor.amenities.cafe.available, true);
  assert.match(outdoor.amenities.cafe.source.url, /harjoitusvuorot/u);
  assert.equal(section.sources.visit.url, section.website);
});

test("Paljakka restores the published winter tariff without overwriting independent visitor guidance", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-paljakka-saunapiha");
  const first = snapshot(review);
  applyDecemberReview(first.catalogue, fi, now);
  assert.equal(first.section.admission[0].prices[0], "Kertakäynti 2 h 12,50 €");
  assert.doesNotMatch(first.section.visit.notes.join(" "), /hintaa ei ole julkaistu/u);
  assert.match(first.section.visit.notes[0], /Talvella/u);
  const custom = snapshot(review);
  custom.section.visit.notes = ["Muuttunut ohje"];
  applyDecemberReview(custom.catalogue, fi, now);
  assert.deepEqual(custom.section.visit.notes, ["Muuttunut ohje"]);
});

import { fetchFinnishPage } from "../scripts/fi-browser-source.mjs";

test("Scandic retries only the three rejected Finnish spa pages with their verified HTML headers", async () => {
  const sources = finnishVisitorReviews.filter(r => r.website?.startsWith("https://www.scandichotels.com/"));
  assert.equal(sources.length, 3);
  const response = (url, status = 200, headers = { "content-type": "text/html" }) =>
    Object.defineProperty(new Response("<title>Kylpylä</title>", { status, headers }), "url", { value: url });
  const read = async (url, responses) => {
    let calls = 0;
    try {
      return await fetchFinnishPage(url, { retries: 0, fetchImpl: async (target, options) => {
        assert.equal(target, url);
        assert.equal(options.redirect, "manual");
        assert.ok(options.signal instanceof AbortSignal);
        if (calls === 0) assert.equal(options.headers["Accept-Language"], undefined);
        else assert.equal(options.headers["Accept-Language"], "fi-FI,fi;q=0.9,en;q=0.8");
        return responses[calls++];
      } });
    } finally { assert.equal(calls, responses.length); }
  };
  for (const { website: url } of sources) {
    assert.equal(await read(url, [response(url)]), "<title>Kylpylä</title>");
    assert.equal(await read(url, [response(url, 403), response(url)]), "<title>Kylpylä</title>");
    for (const status of [404, 429, 500]) await assert.rejects(read(url, [response(url, status)]), /HTTP/u);
    for (const other of [url + "?alt", url.replace("/kylpyla", "/ravintola")]) {
      await assert.rejects(read(other, [response(other, 403)]), /HTTP 403/u);
    }
    for (const bad of [response(url, 403), response(url + "/other"),
      response(url, 302, { location: "/other" }), response(url, 200, { "content-type": "text/plain" }),
      response(url, 200, { "content-type": "text/html", refresh: "0" })]) {
      await assert.rejects(read(url, [response(url, 403), bad]), /Unexpected Scandic/u);
    }
  }
});

test("Finnish resort prices keep each spa's distinct daytime and school holiday rates", () => {
  for (const [id, weekday, peak, july] of [
    ["fi-nokian-kylpylahotelli-eden", "17,50 €", "31,50 €", true],
    ["fi-scandic-aulangon-kylpyla", "15 €", "18 €", true],
    ["fi-kylpyla-scandic-laajavuori", "21,80 €", "16 €", false],
  ]) {
    const review = finnishVisitorReviews.find(r => r.section === id);
    const { facility, section, catalogue } = snapshot(review);
    const route = finnishVisitorPages("fi", facility, now, true).find(p => p.entry?.admission);
    assert.ok(route.keys.includes("visitor"));
    applyDecemberReview(catalogue, fi, now);
    const [offer] = section.admission;
    assert.ok(offer.prices[1].includes(weekday));
    assert.ok(offer.prices.at(-2).includes(peak));
    assert.equal(offer.terms[0].includes("heinäkuussa"), july);
    assert.match(offer.terms[0], /25\.12\.–6\.1\./u);
    assert.match(offer.terms[1], /Alle 10-vuotias/u);
    assert.equal(offer.checkedAt, route.entry.checkedAt);
    const prior = structuredClone(section);
    assert.throws(() => applyFinnishVisitorPage(route, section, "<title>Scandic</title><p>19,50 €</p>", now), /changed/u);
    assert.deepEqual(section, prior);
  }
});

import { finnishPoolFilterSource } from "../scripts/finnish-pool-filters.mjs";

test("Nakkila replaces only the expired municipal listing and restores its directly verified sauna details", () => {
  const review = finnishVisitorReviews.find(r => r.section === "fi-nakkilan-verstaan-avantosauna");
  const { facility, section, catalogue } = snapshot(review);
  const oldSite = section.website;
  const before = finnishPoolFilterSource("fi", facility, section);
  const listing = section.sources.facts;
  assert.equal(before.formerUrl, oldSite);
  const next = before.url;
  assert.equal(next, "https://www.nakkilanverstas.fi/savusauna");
  section.visit.links.push({ title: "Muut tiedot", url: next });
  applyDecemberReview(catalogue, fi, now);
  assert.equal(section.website, next);
  assert.equal(section.visit.links.filter(l => l.url === next).length, 1);
  assert.ok(!section.visit.notes.some(t => t.includes("lähteissä ristiriita")));
  assert.deepEqual(section.sources.facts, listing);
  assert.deepEqual(section.admission[0].prices, ["Sekavuoro 10 €/hlö, enintään 10 henkilöä"]);
  assert.match(section.amenities.hotTub.note, /Yksityisvaraukseen/u);
  assert.equal(finnishPoolFilterSource("fi", facility, section).url, next);
  const proof = '<title>VERSTAS | Savusauna</title><link rel="canonical" href="' + next + '"><h1>' +
    before.h1 + '</h1><main>Verstaalta löydät tunnelmallisen maanalaisen holvisaunan. ' +
    'Järjestämme avantosaunavuoroja joulukuun alusta maaliskuun asti. ' +
    'Verstas Ravintolamme palvelee avantosaunavuorojen aikana. ' +
    'Savusaunan läheisyydestä löydät tunnelmallisen takkatuvan.</main>';
  for (const key of ["sauna", "cafe", "relaxArea"]) {
    section.amenities[key] = { available: true, source: { ...listing } };
  }
  for (const changed of [proof.replace("VERSTAS", "Muu"), proof.replace(next, oldSite)]) {
    assert.throws(() => applyFinnishPoolFilters(before, section, changed, now), /identity changed/u);
  }
  applyFinnishPoolFilters(before, section, proof, now);
  for (const key of ["sauna", "cafe", "relaxArea"]) {
    assert.deepEqual(section.amenities[key].source, { url: next, checkedAt: now });
  }
  const newer = snapshot(review);
  newer.section.sources.facts.checkedAt = now;
  const links = structuredClone(newer.section.visit.links);
  applyDecemberReview(newer.catalogue, fi, now);
  assert.equal(newer.section.website, oldSite);
  assert.deepEqual(newer.section.visit.links, links);
});

test("Finnish resort school and baby swimming proofs stay with the two participating spas", () => {
  for (const [id, keys] of [
    ["fi-nokian-kylpylahotelli-eden", ["babysim"]],
    ["fi-scandic-aulangon-kylpyla", ["babysim", "classes"]],
    ["fi-kylpyla-scandic-laajavuori", ["classes"]],
  ]) {
    const review = finnishVisitorReviews.find(r => r.section === id);
    const { facility, section, catalogue } = snapshot(review);
    const page = finnishVisitorPages("fi", facility, now, true).find(p => p.entry?.admission);
    assert.deepEqual(page.keys.filter(k => ["babysim", "classes"].includes(k)), keys);
    applyDecemberReview(catalogue, fi, now);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true);
      assert.equal(section.amenities[key].source.url, review.website);
    }
  }
});

test("The Vammala Tuesday rate stays separate from other clubs and the Hellnäs operator supplies the street address", () => {
  const sauna = snapshot(finnishVisitorReviews.find(r => r.section === "fi-vammalan-rantasauna-sastamala"));
  const retained = sauna.section.admission[0];
  applyDecemberReview(sauna.catalogue, fi, now);
  const [offer, prior] = sauna.section.admission;
  assert.match(offer.title, /Vammalan Retkeilijöiden tiistaivuoro/u);
  assert.match(offer.prices[0], /4,00/u);
  assert.match(offer.prices[1], /Alle 15/u);
  assert.match(offer.terms[0], /tiistain klo 16–20/u);
  assert.equal(prior.terms.length, 1);
  assert.equal(prior.checkedAt, retained.checkedAt);
  assert.equal(prior.url, retained.url);
  const marina = snapshot(finnishVisitorReviews.find(r => r.section === "fi-hellnas-marina-sauna-voyri"));
  applyDecemberReview(marina.catalogue, fi, now);
  assert.equal(marina.section.address, "Hamnvägen 15, 66710 Kaitsor");
  assert.match(marina.section.sources.address.url, /hellnas-marina-bastu/u);
});

test("sauna reviews retain dated captions while ignoring only verified counters and consent text", () => {
  const review = saunaReviews.find(r => r.id === "fi-pereensaaren-sauna-pirkkala");
  const post = '<div class="sbi_item">Monday 12–18<div class="sbi_meta">' +
    '<span class="sbi_likes">3</span><span class="sbi_comments">0</span></div></div>';
  const html = '<title>Sauna</title><main><div id="sb_instagram">' + post.repeat(8) + '</div></main>';
  const digest = saunaDocument(html, review).digest;
  assert.equal(saunaDocument(html.replace(">3<", ">104<"), review).digest, digest);
  assert.notEqual(saunaDocument(html.replace("Monday 12–18", "Closed"), review).digest, digest);
  assert.throws(() => saunaDocument(html.replace(">3<", ">Closed<"), review));
  assert.throws(() => saunaDocument(html.replace("sbi_likes", "other"), review));
  const tarvola = saunaReviews.find(r => r.id === "fi-tarvolan-talviuintipaikka");
  assert.throws(() => saunaDocument(html + '<div id="cookie-notice" role="dialog">Closed</div>', tarvola));
  assert.notEqual(saunaDocument(html, tarvola).digest, saunaDocument(html.replace(">3<", ">104<"), tarvola).digest);
});

import { load } from "cheerio";
import { helsinkiFilterDocument } from "../scripts/fi-helsinki-filters.mjs";
import { finnishPoolFilterSources } from "../scripts/finnish-pool-filters.mjs";

const helsinkiPage = data => '<html lang="fi"><body><script id="__NEXT_DATA__" type="application/json">' +
  JSON.stringify({ locale: "fi", gsp: true, isFallback: false, ...data }) + "</script></body></html>";

test("Helsinki uses only the exact venue record and the matching inventory, never the navigation or another unit", () => {
  const facility = fi.facilities.find(f => f.id === "fi-itakeskuksen-uimahalli");
  const section = structuredClone(facility.sections[0]);
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  const venue = { __typename: "Venue", id: "kaupunkialusta:41835", dataSource: "kaupunkialusta",
    name: "Itäkeskuksen uimahalli", postalCode: "00900", addressLocality: "Helsinki", streetAddress: "Olavinlinnantie 6",
    providerType: "SELF_PRODUCED", description: "Indoor swimming", connections: [
      { __typename: "VenueConnection", sectionType: "OTHER_INFO", name: "Altaat: main pool" },
      { __typename: "VenueConnection", sectionType: "CONTACT", name: "Contact for group lessons" },
    ] };
  const page = { page: "/venues/[venueId]", query: { venueId: "tprek:41835" },
    props: { pageProps: { locale: "fi", loading: false, venue, headerMenu: { other: "Hydrohex" } } } };
  const html = helsinkiPage(page);
  const proof = doc => helsinkiFilterDocument(load(doc), source, section);
  const body = proof(html);
  assert.equal(body.text, "Indoor swimming\nAltaat: main pool");
  assert.notEqual(body.digest, proof(html.replace("main pool", "closed")).digest);
  assert.equal(body.digest, proof(html.replace("Hydrohex", "Kahvila")).digest);
  for (const bad of [html.replace("tprek:41835", "tprek:40774"), html.replace("Olavinlinnantie 6", "Other street"),
    html.replace("kaupunkialusta:41835", "lipas:41835"), html.replace("OTHER_INFO", "CONTACT"),
    html.replace("application/json", "text/javascript"), html.replace('"isFallback":false', '"isFallback":true'),
    html.replace("</body>", '<script id="__NEXT_DATA__">{}</script></body>')]) assert.throws(() => proof(bad));
  const before = structuredClone(section);
  assert.throws(() => applyFinnishPoolFilters(source, section, html, now), /need review/u);
  assert.deepEqual(section, before);
});

test("Helsinki service map proof requires the visible H3, address and the single inventory for this hall", () => {
  const f = fi.facilities.find(f => f.id === "fi-pirkkolan-uimahalli");
  const section = f.sections[0];
  const [route] = finnishPoolFilterSources("fi", f, section);
  const html = '<html lang="fi"><head><meta property="og:url" content="' + route.url +
    '"><meta property="og:title" content="' + route.h1 + '"></head><body><h1>Palvelukartta</h1>' +
    "<main><h3>" + route.h1 + "</h3><p>" + section.address + "</p><p>Altaat: main pool</p>" +
    "<p hidden>Altaat: other</p></main></body></html>";
  const proof = doc => helsinkiFilterDocument(load(doc), route, section);
  assert.equal(proof(html).text, "Altaat: main pool");
  for (const bad of [html.replace("<h3>", "<h3 hidden>"), html.replace('property="og:url"', 'property="ignored"'),
    html.replace("40774", "41835"), html.replace(section.address, "Other street"),
    html.replace("<p hidden>", "<p>"), html.replace("<p>Altaat:", "<p style='display:none'>Altaat:")]) {
    assert.throws(() => proof(bad));
  }
});

test("Jakomäki spring classes require a dated swim lesson at this venue and ignore the gym block", () => {
  const f = fi.facilities.find(f => f.id === "fi-jakomaen-uimahalli");
  const section = f.sections[0];
  const [route] = finnishPoolFilterSources("fi", f, section);
  const heading = "<strong>Jakomäen uimahalli, Somerikkopolku 6</strong>";
  const course = "<br>9.3.–20.4. <br>ti 17.30–18.15 Alkeisuimakoulu, Naiset";
  const page = { __typename: "Page", id: "cG9zdDozOTA0", title: "Aikuisten liikuntakurssit",
    language: { locale: "fi" }, uri: "/fi/pages/ohjattu-liikunta/aikuisten-liikuntakurssit/",
    content: "<h2>Kevätkauden 2027 ohjattu liikunta aikuisille</h2><h2>Kuntosali</h2><p>" + heading +
      "</p><h2>Uimakoulut</h2><p>" + heading + course + "<strong>Other pool</strong>Other venue</p>" };
  const html = helsinkiPage({ page: "/pages/[...slug]", query: { slug: ["ohjattu-liikunta", "aikuisten-liikuntakurssit"] },
    props: { pageProps: { locale: "fi", page } } });
  const proof = doc => helsinkiFilterDocument(load(doc), route, section);
  assert.equal(proof(html).validTo, "2027-04-20");
  assert.doesNotMatch(proof(html).text, /Other pool|Kuntosali/u);
  for (const bad of [html.replace("Uimakoulut", "Gym"), html.replace("Alkeisuimakoulu", "Training"),
    html.replace(course, "<strong>Other pool</strong>" + course), html.replace("2027", "2026")]) assert.throws(() => proof(bad));
});


test("Finnish municipal sites use verified HTML headers only on their four documented server errors", async () => {
  const allSources = ["fi-riihimaen-maauimala", "fi-riihimaen-uimahalli", "fi-valkeakosken-uimahalli"].flatMap(id => {
    const f = fi.facilities.find(candidate => candidate.id === id);
    return [finnishPoolFilterSource("fi", f, f.sections[0]), ...finnishPoolFilterSources("fi", f, f.sections[0])];
  });
  const expected = new Set([
    "https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/ulkoliikuntapaikat/maauimala/",
    "https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/sisaliikuntapaikat/uimahalli/",
    "https://www.riihimaki.fi/asukaslehti/10-saunaa-ja-yhdeksan-muuta-faktaa-riihimaen-uimahallista/",
    "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/",
  ]);
  const sources = allSources.filter(({url}) => expected.has(url));
  const other = allSources.filter(({url}) => !expected.has(url));
  assert.equal(sources.length, 4);
  assert.deepEqual(new Set(sources.map(({url}) => url)), expected);
  assert.deepEqual(other.map(({url}) => url),["https://vammaiskortti.fi/Vammaiskorttikohteet/valkeakosken-uimahalli/"]);
  const read = async (url, statuses, final = url, type = "text/html") => {
    const calls = [];
    try {
      return await fetchFinnishPage(url, { retries: 0, fetchImpl: async (target, options) => {
        assert.equal(target, url);
        assert.equal(options.redirect, "manual");
        assert.ok(options.signal instanceof AbortSignal);
        const status = statuses[calls.length];
        calls.push(target);
        assert.equal(options.headers["Accept-Language"], calls.length === 1 ? undefined : "fi-FI,fi;q=0.9,en;q=0.8");
        const response = new Response("<title>Uimahalli</title>", { status, headers: { "content-type": type } });
        return Object.defineProperty(response, "url", { value: calls.length > 1 ? final : url });
      } });
    } finally { assert.equal(calls.length, statuses.length); }
  };
  for (const { url } of sources) {
    assert.equal(await read(url, [200]), "<title>Uimahalli</title>");
    assert.equal(await read(url, [500, 200]), "<title>Uimahalli</title>");
    for (const failure of [403, 404, 429, 503]) await assert.rejects(read(url, [failure]));
    await assert.rejects(read(url + "?alt", [500]));
    await assert.rejects(read(url, [500, 500]));
    await assert.rejects(read(url, [500, 200], url + "?alt"));
    await assert.rejects(read(url, [500, 200], url, "application/json"));
  }
  for (const {url} of other) {
    assert.equal(await read(url,[200]),"<title>Uimahalli</title>");
    await assert.rejects(read(url,[500]));
  }
  const { finnishBrowserFallback } = await import("../scripts/fi-browser-source.mjs");
  const url = "https://www.turku.fi/en/impivaara-swimming-centre/pools-water-games-and-diving-times-impivaara";
  const timeout = { name: "TimeoutError" };
  assert.equal(finnishBrowserFallback(url, timeout, value => value), url);
  assert.equal(finnishBrowserFallback(url + "?alt", timeout, value => value), undefined);
  assert.equal(finnishBrowserFallback(url, { status: 500 }, value => value), undefined);
});

test("Riihimäki's article retains the outdoor sauna location under its new article title", () => {
  const f = fi.facilities.find(candidate => candidate.id === "fi-riihimaen-maauimala");
  const [route] = finnishPoolFilterSources("fi", f, f.sections[0]);
  const section = structuredClone(f.sections[0]);
  section.amenities.sauna = { available: null };
  const title = "10 saunaa ja yhdeksän muuta faktaa Riihimäen uimahallista";
  const html = '<head><title>' + title + ' - Riihimäki</title><link rel="canonical" href="' + route.url +
    '"></head><main><h1>' + title + '</h1><p>maauimalan saunassa löylyä heitetään perinteiseen tapaan</p></main>';
  for (const bad of [html.replace("Riihimäki</title>", "Other city</title>"),
    html.replace(route.url, route.url + "?other"), html.replace("<h1>", "<h1>Another ")]) {
    assert.throws(() => applyFinnishPoolFilters(route, section, bad, now));
  }
  applyFinnishPoolFilters(route, section, html, now);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.amenities.sauna.source.url, route.url);
});

test("St. George's 18+ Moonlight Swim offer stays separate and expires at the last spring 2027 event", () => {
  const review = finnishVisitorReviews.find(v => v.section === "fi-st-george-care");
  const entry = review.entries.find(e => e.admission);
  const { section, catalogue, facility } = snapshot(review);
  applyDecemberReview(catalogue, fi, now);
  const [event, usual] = section.admission;
  assert.equal(event.url, "https://www.stgeorgehelsinki.com/journal/moonlight-swim");
  assert.match(event.scope, /15\.1\., 19\.2\., 19\.3\. ja 16\.4\.2027.*18 vuotta/u);
  assert.match(event.prices.join(" "), /45 €.*66 €/u);
  assert.deepEqual(usual.terms, entry.priorAdmission.terms.slice(0, 2));
  assert.equal(usual.checkedAt, entry.priorAdmission.checkedAt);
  const end = entry.lastAdmission;
  const before = "2027-04-16T18:14:59Z";
  const route = () => finnishVisitorPages("fi", facility, before, true).find(p => p.entry?.admission);
  assert.ok(route());
  applyDecemberReview(catalogue, fi, before);
  assert.deepEqual(section.admission, [event, usual]);
  applyDecemberReview(catalogue, fi, end);
  assert.deepEqual(section.admission, [usual]);
  assert.ok(!finnishVisitorPages("fi", facility, end, true).some(p => p.entry?.admission));
  applyDecemberReview(catalogue, fi, end);
  assert.deepEqual(section.admission, [usual]);
  const custom = { ...event, prices: ["New offer"] };
  section.admission.unshift(custom);
  applyDecemberReview(catalogue, fi, end);
  assert.deepEqual(section.admission, [custom, usual]);
});

test("Tahmela preserves caption identity and absolute timestamp despite relative date and engagement changes", () => {
  const review = saunaReviews.find(r => r.id === "fi-tahmelan-huvilan-sauna-tampere");
  const posts = Array.from({length:5}, (_, i) =>
    '<div class="cff-item author-tahmelan-huvilan-sauna" id="cff_100680352254729_151351679763817' + i +
    '" data-page-id="100680352254729" data-cff-from="100680352254729" data-cff-timestamp="179864280' + i +
    '"><div class="cff-date">14 hours ago</div><p>31.12. saunat auki normaalisti.</p>' +
    '<span class="cff-likes"><span class="cff-count">1</span></span>' +
    '<span class="cff-shares"><span class="cff-count">2</span></span>' +
    '<span class="cff-comments"><span class="cff-count">3</span></span></div>').join("");
  const html = '<title>Sauna</title><main><div class="cff-posts-wrap">' + posts + "</div></main>";
  const digest = saunaDocument(html, review).digest;
  assert.equal(saunaDocument(html.replaceAll("14 hours ago","1 day ago").replaceAll(">1<",">101<"),review).digest,digest);
  assert.notEqual(saunaDocument(html.replace("1798642800","1798642900"),review).digest,digest);
  assert.notEqual(saunaDocument(html.replace("31.12. saunat auki normaalisti.","31.12. sauna suljettu."),review).digest,digest);
  assert.throws(() => saunaDocument(html.replace("data-page-id=\"100680352254729\"","data-page-id=\"100680352254728\""),review));
  assert.throws(() => saunaDocument(html.replace(">1<",">closed<"),review));
});
