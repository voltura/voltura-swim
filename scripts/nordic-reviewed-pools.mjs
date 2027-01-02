import {refreshMoaOwner139} from "./norwegian-moa-gullbring139.mjs";
import {refreshStrynMainRegistry138} from "./norwegian-stryn-inventory138.mjs";
import {recordAndebuDetail130} from "./norwegian-andebu-detail130.mjs";
import {recordRegisteredNominal129,recordRegisteredNominal130,recordRegisteredNominal131} from "./norwegian-registered-pools.mjs";
import {norwegianSpaInventory126,recordNorwegianSpaInventory126} from "./norwegian-spa-pool-inventory126.mjs";
import { recordRomskogNamedPartial121 } from "./norwegian-hitra-romskog-physical121.mjs";
import {recordKvinnheradNamedPool} from "./norwegian-kvinnherad-pool-inventory.mjs";
import {oelgodPermitReview,recordOelgodPermit,recordOelgodTemperatureReview} from "./danish-oelgod-permit.mjs";
import {saudahallenOutdoorGeometryReview,recordSaudahallenOutdoorGeometry} from "./norwegian-saudahallen-outdoor-geometry.mjs";
import {jesperhusGeometryReview,recordJesperhusGeometry,recordJesperhusTemperatureReview} from "./danish-jesperhus-geometry.mjs";
import {greatNorthernGeometryReview,recordGreatNorthernGeometry,recordGreatNorthernTemperatureReview} from "./danish-great-northern-geometry.mjs";
import {fjorubodinTemperatureReview,recordFjorubodinTemperature} from "./iceland-fjorubodin-temperature.mjs";
import {heidarborgGeometryReview,recordHeidarborgGeometry} from "./iceland-heidarborg-geometry.mjs";
import {hrunalaugGeometryReview,recordHrunalaugGeometry} from "./iceland-hrunalaug-geometry.mjs";
import {hellulaugGeometryReview,recordHellulaugGeometry} from "./iceland-hellulaug-geometry.mjs";
import { icelandDirectoryPoolBatch } from "./iceland-directory-visitor-batch.mjs";
import { alandPoolReviews } from "./aland-pool-reviews.mjs";
import {frederiksbergCompositeReviews,recordFrederiksbergLayout} from "./danish-frederiksberg-layout.mjs";
import { danishDestinationPools } from "./danish-destination-reviews.mjs";
import { icelandOperatorPools } from "./iceland-operator-reviews.mjs";
import { isDeepStrictEqual } from "node:util";
import { isNordicReviewDestination } from "./nordic-review-destination.mjs";
import { danishPoolReviews } from "./danish-pool-reviews.mjs";
import { norwegianPoolReviews } from "./norwegian-pool-reviews.mjs";
import { icelandPoolReviews } from "./iceland-pool-reviews.mjs";

export const nordicPoolReviews = Map.groupBy([...danishPoolReviews, oelgodPermitReview, greatNorthernGeometryReview, jesperhusGeometryReview, ...frederiksbergCompositeReviews, ...danishDestinationPools, ...norwegianPoolReviews, ...norwegianSpaInventory126, saudahallenOutdoorGeometryReview, ...icelandPoolReviews, ...icelandOperatorPools, hellulaugGeometryReview, hrunalaugGeometryReview, heidarborgGeometryReview, fjorubodinTemperatureReview, ...icelandDirectoryPoolBatch, ...alandPoolReviews],
  review => review.sectionId);

function sameBasin(pool, rule) {
  return pool.name === rule.name && pool.kind === rule.kind && pool.length === (rule.measuredLength ?? rule.length) &&
    pool.swimLength === undefined && pool.restricted === rule.restricted && !pool.quantity;
}

function measuredPool(rule, source) {
  const pool = { name: rule.name };
  if (rule.measuredLength !== undefined) pool.length = rule.measuredLength;
  for (const key of ["kind", "quantity", "width", "depth", "depthMaximum", "depthApproximate", "swimLength", "lanes", "temperature", "temperatureApproximate", "temperatureRangeApproximate", "temperatureMinimum"]) {
    if (rule[key] !== undefined) pool[key] = structuredClone(rule[key]);
  }
  if (pool.lanes !== undefined) pool.lanesSource = source;
  if (pool.temperature || pool.temperatureRangeApproximate || pool.temperatureApproximate !== undefined) pool.temperatureSource = source;
  if (pool.temperatureMinimum !== undefined) pool.temperatureMinimumSource = source;
  return pool;
}

// These nominal temperatures share their source with the weekly filter
// cleaning and booking limits. Never redate independent visitor guidance.
function recordOebroConditions(section, review, source) {
  if (section.id !== "dk-oebro-hallen-kurbad" ||
      source.url !== "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen/kurbad" ||
      review.digest !== "e1b3a086b61c0376ef1b163419cc4477f8f0a46a018eb004ff6c12687a560e92") return;
  const old = "Særskilt adgang til kurbadet. Tjek billetregler og ledige tider hos operatøren.";
  const notice = "Særskilt adgang fra 15 år. Om mandagen er spabassinet køligere end 38 °C indtil ca. kl. 16. " +
    "Relaxbassinet kan være køligere end 33 °C tirsdag formiddag og er kun tilgængeligt i udvalgte tidsrum. Tjek tiderne før booking.";
  const current = section.sources.visit;
  const links = section.visit?.links;
  if (!Array.isArray(links) || !(current
    ? current.url === source.url && Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) &&
      isDeepStrictEqual(section.visit.notes, [notice])
    : isDeepStrictEqual(section.visit.notes, [old]))) return;
  section.visit.notes = [notice];
  if (!links.some(link => link.url === source.url)) links.push({ title: "Temperaturer og adgangstider", url: source.url });
  section.sources.visit = source;
}

// The first measured inventory is a single operator observation. Recheck
// it as a unit so a changed depth, extra lane or renamed basin cannot
// silently acquire the date of the former measurements.
function recordFirstLayout(section, review, source, rechecked) {
  const current = section.sources.poolMeasurements;
  if (!review.pools.length || section.poolCount !== undefined ||
      section.id !== review.sectionId || source.url !== review.url ||
      !(Date.parse(source.checkedAt) >= Date.parse(review.checkedAt)) ||
      !review.pools.every(rule => rule.add && rule.name) ||
      new Set(review.pools.map(rule => rule.name)).size !== review.pools.length) return false;
  // Vesthimmerland already lists a warm pool with its own temperature
  // source but no dimensions. Never transfer that date to the new basins,
  // or replace the separate warm-pool evidence when the layout is updated.
  const prior = review.preservedTemperature;
  const preserved = prior ? section.pools[0] : undefined;
  if (prior) {
    const evidence = preserved?.temperatureSource;
    if (!evidence || evidence.url !== prior.source.url || !(Date.parse(evidence.checkedAt) >= Date.parse(prior.checkedAt)) ||
        !isDeepStrictEqual(preserved, { ...prior.basin, temperatureSource: evidence }) ||
        review.pools.some(pool => pool.name === preserved.name)) return false;
  }
  const layout = prior ? section.pools.slice(1) : section.pools;
  // An independently sourced lane count may be added after a first layout.
  // Preserve it on a geometry recheck; never attribute it to this page.
  const independentLanes = layout.map((pool, i) => {
    const rule = review.pools[i];
    const laneSource = pool.lanesSource;
    if (rule?.lanes === undefined && Number.isInteger(pool.lanes) && pool.lanes > 0 &&
        laneSource?.url && laneSource.url !== source.url && Number.isFinite(Date.parse(laneSource.checkedAt))) {
      return { lanes: pool.lanes, lanesSource: laneSource };
    }
  });
  const layoutGeometry = layout.map((pool,i) => {
    if (!independentLanes[i]) return pool;
    const { lanes: _lanes, lanesSource: _laneSource, ...geometry } = pool;
    return geometry;
  });
  if (layout.length || (prior ? !isDeepStrictEqual(current, prior.source) : current)) {
    const owned = current?.url === source.url && Date.parse(current.checkedAt) <= Date.parse(source.checkedAt);
    const sameEdition = owned && rechecked && Date.parse(current.checkedAt) >= Date.parse(review.checkedAt) &&
      isDeepStrictEqual(layoutGeometry, review.pools.map(rule => measuredPool(rule, current)));
    // An explicitly reviewed predecessor may be expanded only when the
    // entire previous layout is still exact and belongs to this source.
    const priorLayout = review.priorLayout;
    const priorEdition = owned && priorLayout && Date.parse(current.checkedAt) >= Date.parse(priorLayout.checkedAt) &&
      isDeepStrictEqual(layoutGeometry, priorLayout.pools.map(rule => measuredPool(rule, current)));
    // Older directory entries may contain one exact unproven size. An
    // explicit reviewed predecessor can expand that layout only if every
    // old basin remains identical in identity and measured length and
    // there is no independent measurement or temperature to overwrite.
    const unmeasured = review.unmeasuredPrior;
    const directoryEdition = !current && Array.isArray(unmeasured) && unmeasured.length &&
      isDeepStrictEqual(layoutGeometry, unmeasured) &&
      unmeasured.every((pool,i) => Object.keys(pool).every(key=>["name","kind","length"].includes(key)) &&
        pool.name===review.pools[i]?.name && pool.kind===review.pools[i]?.kind &&
        pool.length===review.pools[i]?.measuredLength);
    const nannestadCourseLayout = section.id === "no-nannestad-svommehall" &&
      current?.url === "https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/" &&
      Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) &&
      source.url === "https://www.nls-romerike.no/svommehaller/" &&
      review.digest === "7493c969ee3812955c4849417d8770c9c24aa8344f494cd7f062b43653d2400c" &&
      isDeepStrictEqual(layout, [{name:"25 m basseng",length:25,kind:"lap"}]);
    // The operator's former birthday page listed only unnamed warm and
    // children's pools. The current park overview identifies the distinct
    // 25 m competition basin. Upgrade only that exact unmeasured layout.
    const landalRonbjergLayout = section.id === "dk-landal-ronbjerg" &&
      current?.url === "https://www.landal.dk/park/ronbjerg/dagsgaester/boernefoedselsdag" &&
      current.checkedAt === "2026-12-11T04:04:00.000Z" &&
      source.url === "https://www.landal.dk/tema/badeland/badeland-danmark" &&
      review.digest === "f34c6b99686a0e023f41a5d6d078535bc8be51eab277c4a524882b23fac3ac72" &&
      isDeepStrictEqual(layout,[{name:"Varmtvandsbassin",kind:"leisure"},{name:"Børnebassin",kind:"leisure"}]) &&
      isDeepStrictEqual(review.pools.map(rule=>measuredPool(rule,source)),[
        ...layout,{name:"Konkurrencebassin",kind:"lap",length:25},
      ]);
    if (!sameEdition && !priorEdition && !directoryEdition && !nannestadCourseLayout && !landalRonbjergLayout) return false;
  }
  section.pools = review.pools.map((rule,i) => ({...measuredPool(rule, source), ...independentLanes[i]}));
  if (preserved) section.pools.unshift(preserved);
  section.sources.poolMeasurements = source;
  recordOebroConditions(section, review, source);
  return true;
}

// Upgrade an exact, previously unproven geometry inventory as one
// observation. Temperature and lane provenance remain independent; only
// an explicitly witnessed, previously unproven lane count may be added.
const geometryFields = ["name","kind","length","width","depth","depthMaximum","depthApproximate","swimLength","quantity","restricted"];
const geometryOf = pool => Object.fromEntries(geometryFields.filter(field => pool[field] !== undefined)
  .map(field => [field, pool[field]]));
function recordGeometryEdition(section, review, source, rechecked) {
  const prior = review.geometryPrior, current = section.sources.poolMeasurements;
  if (section.id !== review.sectionId || source.url !== review.url ||
      !(Date.parse(source.checkedAt) >= Date.parse(review.checkedAt)) ||
      section.poolCount !== undefined || !Array.isArray(prior) ||
      !prior.length || prior.length !== section.pools.length || review.pools.length !== prior.length ||
      new Set(prior.map(p => p.name)).size !== prior.length ||
      review.pools.some((p,i) => p.name !== prior[i].name || p.kind !== prior[i].kind)) return false;
  const before = section.pools.map(geometryOf);
  const next = review.pools.map(rule => geometryOf(measuredPool(rule, source)));
  if (prior.some((pool,i) => Object.keys(pool).some(field => next[i][field] === undefined) ||
      ["name","kind","quantity","restricted","swimLength"].some(field => pool[field] !== next[i][field]))) return false;
  // A geometry-only edition never removes metadata or touches a basin
  // with an independent, more recent proof.
  const blankPrior = review.geometryPriorSource && current &&
    isDeepStrictEqual(current,review.geometryPriorSource) &&
    Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) &&
    prior.every(pool=>Object.keys(pool).every(key=>key==="name"||key==="kind")) &&
    isDeepStrictEqual(before,prior);
  // A later verified edition of precisely the same source may fill missing
  // dimensions on an exact, dated predecessor inventory. Existing measured
  // values cannot be changed by this additive path.
  // Vesturbæjarlaug's original city facility page directly links its detailed
  // measurements. This one reviewed source transfer does not open a generic
  // cross-owner migration route.
  const vesturbaerTechnicalPage = section.id === "is-vesturbaejarlaug" &&
    current?.url === "https://reykjavik.is/vesturbaejarlaug" &&
    source.url === "https://reykjavik.is/vesturbaejarlaug/um-vesturbaejarlaug" &&
    review.digest === "77097e0a4a4b9503db1d3c1ca49f8ca6add9acbc96abcf16924d683b40606e44";
  // Höfn's municipality identifies the same 25 m pool and publishes
  // width 8.5 m; the prior directory publishes 8 m. The old structured
  // layout had no width. Prefer the direct municipal measurement only
  // for this exact prior geometry, leaving directory temperatures intact.
  const hofnMunicipalPage = section.id === "is-sundlaug-hafnar-i-hornafirdi" &&
    current?.url === "https://sundlaugar.is/en/sundlaugasafn/sundlaug-hafnar/" &&
    current.checkedAt === "2026-12-11T11:39:46.037Z" &&
    source.url === "https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar" &&
    review.digest === "2099955ae5fcbcbaad486af35c52117a15744f46c7906393eda750a5841fd34b";
  // Grottebadet's named 2026 federation event confirms the length of
  // its six-lane sports basin. Transfer only the exact old geometry
  // inventory; the other basins' temperatures retain their own source.
  const grottebadetFederationPage = section.id === "no-grottebadet" &&
    current?.url === "https://grottebadet.no/fasiliteter/" &&
    current.checkedAt === "2026-12-12T10:55:57.111Z" &&
    source.url === "https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HarstadSKGrottestevnetI.pdf" &&
    review.digest === "97bab466dbc45aad73674976bfd6c2b98c61504890a90e578da7f6dbf00a9c2e";
  // The exact incumbent Odder directory length remains unchanged; the
  // operator names all four basins and their additional dimensions.
  const odderOperatorPage = section.id === "dk-spektrum-odder-svoemmehal" &&
    current?.url === "https://svomning.dk/haller/haller_info.php?id=13&tilf=111" &&
    current.checkedAt === "2026-12-07T16:03:28.976Z" &&
    source.url === "https://spektrumodder.dk/svoemmehallen/" &&
    review.digest === "b765d1d60583f4c839c4e978b4f0d4a3c3ca37d66f05d0bf255a4160c17cf2f1";
  // The Grindsted operator's former hours page links its own detailed
  // pool inventory. Transfer only the exact old geometry source.
  const grindstedPoolPage = section.id === "dk-grindsted-svoemmehal" &&
    current?.url === "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/" &&
    source.url === "https://www.magion.dk/svoemmehallen/" &&
    review.digest === "e6b712eac6eaa98ca6ee86880cd24cecb0e164a83650a729faf9d70703380dd3";
  // These two operators publish exact missing geometry on dedicated
  // facility/basin articles. The previously proven complete inventory
  // and all independently sourced temperatures/lanes remain unchanged.
  const fjellhamarPhysicalPage = section.id === "no-fjellhamar" &&
    current?.url === "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/ofte-stilte-sporsmal/" &&
    source.url === "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/fasiliteter-pa-fjellhamar-arena/" &&
    review.digest === "23fdfecec922401811cacd1d9beac9903795a3ad54fc08d91624de3eff13f35a";
  const bjorkebadetTherapyPage = section.id === "no-bjorkebadet" &&
    current?.url === "https://www.bjorkebadet.no/fasiliteter/" &&
    source.url === "https://www.bjorkebadet.no/fasiliteter/varmtvannsbasseng/" &&
    review.digest === "b0824fcfb9a825f2d8310c813db7e068cde0469a6e9cb204c23b71f67b7283b0";
  const solabadetArchitectPage=section.id==="no-solabadet"&&section.website==="https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/solabadet/"&&
    section.address==="Kornbergvegen 24, 4055 Sola"&&current?.url==="https://rogalandkunstsenter.no/2025/12/04/kunstkonsulent-til-solabadet-sola-kommune/"&&
    source.url==="https://nunoarkitektur.no/prosjekter/bad/Sola-sv%C3%B8mmehall"&&review.digest==="6691481a1929aa89929cf0ba54559ba73685623318112b0e51a84497808b786c";
  const sameSourceExpansion = review.geometryPriorSource && (current?.url === source.url || solabadetArchitectPage || vesturbaerTechnicalPage || hofnMunicipalPage || grottebadetFederationPage || odderOperatorPage || grindstedPoolPage || fjellhamarPhysicalPage || bjorkebadetTherapyPage) &&
    isDeepStrictEqual(current, review.geometryPriorSource) &&
    Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) && isDeepStrictEqual(before, prior) &&
    prior.every((pool,i) => Object.entries(pool).every(([key,value]) => isDeepStrictEqual(next[i][key],value)));
  // The municipal public object-information catalogue independently
  // names the same hall, with the exact incumbent 25 m length. Permit
  // only this source transfer from the original guarded municipal rule
  // (whose ordinary rechecks may already have advanced its timestamp).
  const sorOdalMunicipalBookingPage = section.id === "no-sor-odal-svommehall" &&
    section.website === "https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/" &&
    section.address === "Skolevegen 8, 2100 Skarnes" &&
    current?.url === section.website && source.url === "https://booking.sor-odal.kommune.no/objektinformation.aspx?objekt=20" &&
    review.digest === "0ad6b109c82fd3d045ad500d1b22ce112072c94ea65929e4914bc0a7b2c5f4cb" &&
    Date.parse(current.checkedAt) >= Date.parse("2026-12-30T04:22:07.752Z") &&
    Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) &&
    isDeepStrictEqual(before,[{name:"Svømmebasseng",length:25}]) &&
    isDeepStrictEqual(prior,before) &&
    isDeepStrictEqual(next,[{name:"Svømmebasseng",length:25,width:12.5,depth:[0.9,2.35]}]);
  if (!blankPrior && !sameSourceExpansion && !sorOdalMunicipalBookingPage && (!current ? !isDeepStrictEqual(before, prior) : !rechecked || current.url !== source.url ||
      !(Date.parse(current.checkedAt) >= Date.parse(review.checkedAt)) ||
      !(Date.parse(current.checkedAt) <= Date.parse(source.checkedAt)) ||
      !isDeepStrictEqual(before, next))) return false;
  for (const [i,pool] of section.pools.entries()) {
    Object.assign(pool, structuredClone(next[i]));
    const lanes=review.pools[i].lanes, priorLane=pool.lanesSource;
    if(Number.isInteger(lanes)&&lanes>0&&(pool.lanes===undefined&&!priorLane||
        rechecked&&pool.lanes===lanes&&priorLane?.url===source.url&&
        Date.parse(priorLane.checkedAt)>=Date.parse(review.checkedAt)&&Date.parse(priorLane.checkedAt)<=Date.parse(source.checkedAt))){
      pool.lanes=lanes;pool.lanesSource=source;
    }
  }
  section.sources.poolMeasurements = source;
  return true;
}

// The old Lýsulaugar label embedded the usual temperature instead of
// the basin identity. The municipality separately gives the wider range of
// water temperature fluctuations. Retire only this exact historical label,
// not other basins or independently reviewed measurements.
function normalizeLysulaugarMainPool(section, review, source) {
  if (section.id !== "is-lysuholslaug" || section.website !== "https://lysulaugar.is/" ||
      section.address !== "Lýsuhóli, 356 Snæfellsbæ" || section.environment !== "outdoor" ||
      source.url !== "https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/lysulaugar" ||
      review.digest !== "3a03faad40d23e9bcbbdcbc5eb88bf0aa61caff75a1cc299df35964714bdde7c" ||
      Date.parse(source.checkedAt) < Date.parse(review.checkedAt) ||
      !isDeepStrictEqual(section.sources.poolMeasurements, {url:"https://lysulaugar.is/",checkedAt:"2026-12-10T21:30:00.000Z"}) ||
      !isDeepStrictEqual(section.pools.map(pool=>pool.name), ["Stóra laugin (28–34°C)","Heitur pottur 38–40°C","Heitur pottur 40–42°C","Kaldur pottur 4–6°C"]) ||
      !isDeepStrictEqual(section.pools[0], {name:"Stóra laugin (28–34°C)",kind:"leisure"})) return false;
  section.pools[0].name = "Stóra laugin";
  if (section.visit && Array.isArray(section.visit.notes) && Array.isArray(section.visit.links)) {
    const note = "Eldri skráning 10. desember 2026 nefndi 28–34 °C í stóru lauginni. Nú staðfestir sveitarfélagið að vatnshiti sveiflist á bilinu 24–35 °C; hitinn fer eftir aðstæðum.";
    if (!section.visit.notes.includes(note)) section.visit.notes.push(note);
    if (!section.visit.links.some(link=>link.url===source.url)) section.visit.links.push({title:"Sveiflur í vatnshita samkvæmt sveitarfélaginu",url:source.url});
  }
  return true;
}

// Comwell announced two additional outdoor basins on 28 December 2026.
// Their geometry belongs to the new article. Keep the two earlier pools and
// their separate temperature witnesses intact; refuse any other prior layout.
function recordKellersExpansion(section,review,source,rechecked){
  const previousUrl="https://www.comwell.com/hoteller/comwell-hotel-kellers-park/spa",
    expansionUrl="https://www.comwell.com/nyheder/comwell-kellers-park-aabner-nyt-udendoers-spaomraade-28122026",
    current=section.sources.poolMeasurements;
  if(section.id!=="dk-kellers-park"||review.url!==expansionUrl||source.url!==expansionUrl||
    review.digest!=="7b7801194b3e643ab8c4d98d00296e9e41b8d5c26258efe66ebe09cea1097711"||
    section.poolCount!==undefined||!(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||
    !current||!Number.isFinite(Date.parse(current.checkedAt))||Date.parse(current.checkedAt)>Date.parse(source.checkedAt)||
    ![2,4].includes(section.pools.length))return false;
  const prior=[["Varmvandspool",32],["Udendørs boblebad",38]];
  if(!prior.every(([name,temp],i)=>{const p=section.pools[i],s=p?.temperatureSource;return s?.url===previousUrl&&
    Date.parse(s.checkedAt)>=Date.parse("2026-12-30T04:23:15.253Z")&&Date.parse(s.checkedAt)<=Date.parse(source.checkedAt)&&
    isDeepStrictEqual(p,{name,kind:"leisure",temperature:[temp,temp],temperatureSource:s});}))return false;
  if(section.pools.length===2){
    if(current.url!==previousUrl||Date.parse(current.checkedAt)<Date.parse("2026-12-30T04:23:15.253Z"))return false;
  }else if(!rechecked||current.url!==expansionUrl||Date.parse(current.checkedAt)<Date.parse(review.checkedAt)||
    !isDeepStrictEqual(section.pools.slice(2),review.pools.map(rule=>measuredPool(rule,current))))return false;
  section.pools=[...section.pools.slice(0,2),...review.pools.map(rule=>measuredPool(rule,source))];
  section.sources.poolMeasurements=source;return true;
}

// Sole already measured Elverum main basin and distinct child basin
// mentioned by the same current regional venue source. Add the latter
// without reassigning the independently reviewed 27°C observation.
function recordElverumChildExpansion(section,review,source,rechecked){
  const url="https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/",current=section.sources.poolMeasurements;
  if(section.id!=="no-elverum-svommehall"||section.website!=="https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/"||
    section.address!=="Eivind Torps veg 6, 2408 Elverum"||section.environment!=="indoor"||section.reservationOnly||
    review.url!==url||source.url!==url||review.digest!=="ca45350545ea731c2d73e966fa82f38324a26177cdeb3c0a75d05943e1d3d155"||
    !isDeepStrictEqual(review.pools,[{name:"Barnebasseng",kind:"leisure",add:true,proof:"Elverum svømmehall har et svømmebasseng på 12,5 x 25 meter med stupetårn og barnebasseng."}])||
    section.poolCount!==undefined||current?.url!==url||
    !(Date.parse(current.checkedAt)>=Date.parse("2026-12-30T07:58:20.624Z"))||!(Date.parse(current.checkedAt)<=Date.parse(source.checkedAt))||
    !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||![1,2].includes(section.pools?.length))return false;
  const p=section.pools[0],temp=p.temperatureSource,main={name:"Svømmebasseng",length:25,width:12.5};
  if(!isDeepStrictEqual(p,main)&&!(temp?.url==="https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205ElverumSvOmmingJulesvOm2026I.pdf"&&
      Date.parse(temp.checkedAt)>=Date.parse("2027-01-01T13:36:49.717Z")&&Date.parse(temp.checkedAt)<=Date.parse(source.checkedAt)&&
      isDeepStrictEqual(p,{...main,temperatureApproximate:27,temperatureSource:temp})))return false;
  const child={name:"Barnebasseng",kind:"leisure"};
  if(section.pools.length===2&&(!rechecked||!isDeepStrictEqual(section.pools[1],child)||Date.parse(current.checkedAt)<Date.parse(review.checkedAt)))return false;
  section.pools=[p,child];section.sources.poolMeasurements=source;return true;
}

// Frøya's current municipal closure note establishes that the existing
// therapy basin is physically present, not that it is available. The
// independently sourced 25m main pool and measurement date stay intact.
function recordFroyaTherapyExpansion(section,review,source){
  const url="https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",current=section.sources.poolMeasurements;
  if(section.id!=="no-froya-svommehall"||section.website!==url||section.address!=="Rådhusgata 15, 7260 Sistranda"||
    section.environment!=="indoor"||section.reservationOnly||review.url!==url||source.url!==url||
    review.digest!=="a5d4df8a9fcb606b14a276d042f8958f34f9cd76bb3a675bef334f5abbb70bcb"||
    !isDeepStrictEqual(review.pools,[{name:"Terapibasseng",kind:"leisure",add:true,proof:"Terapi badet er for tiden stengt på ubestemt tid, men hoved bassenget er åpent."}])||
    section.poolCount!==undefined||current?.url!=="https://visitfroya.no/opplevelser/sv%C3%B8mmehallen"||
    !(Date.parse(current.checkedAt)>=Date.parse("2026-12-31T13:32:42.222Z"))||!(Date.parse(current.checkedAt)<=Date.parse(source.checkedAt))||
    !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||
    !isDeepStrictEqual(section.pools,[{name:"Hovedbasseng",kind:"lap",length:25}]))return false;
  section.pools.push({name:"Terapibasseng",kind:"leisure"});return true;
}

// Exactly two existing named basins; keep the already independently
// measured main basin and 2026 federation nominal observation untouched.
// Do not fill missing quantities, dimensions, temperatures, or transfer
// the planned future competition pool, and do not re-stamp measurements.
function recordFordeNamedExpansion116(section,review,source){
  const url="https://www.idrettsarena.no/33-fylke/vestland/288-fordehuset.html",current=section.sources.poolMeasurements;
  const proof="svømmehall med 25-meters basseng, stupebasseng, barnebasseng og badstue.";
  if(section.id!=="no-fordehuset-svommehall"||section.name!=="Førdehuset svømmehall"||
    section.website!=="https://fordehuset.no/symjehallen"||section.address!=="Angedalsvegen 5"||
    section.environment!=="indoor"||section.reservationOnly||review.url!==url||source.url!==url||
    review.digest!=="17258c1f669738d9327b442807faca8ed41975cb114348715acf885361f3e61c"||
    !isDeepStrictEqual(review.pools,[{name:"Stupebasseng",kind:"diving",add:true,proof},{name:"Barnebasseng",kind:"leisure",add:true,proof}])||
    section.poolCount!==undefined||current?.url!=="https://www.sunnfjord.kommune.no/_f/p1/i6f9a0d13-bb66-42dc-b99f-76cc912e0fb6/okonomiplan-2021-2024-ajourfort-i-samsvar-med-kommunestyrevedtak.pdf"||
    !(Date.parse(current.checkedAt)>=Date.parse("2026-12-31T13:15:01.216Z"))||!(Date.parse(current.checkedAt)<=Date.parse(source.checkedAt))||
    !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||section.pools?.length!==1)return false;
  const main=section.pools[0],temp=main.temperatureSource;
  const exact={name:"Svømmebasseng",length:25,kind:"lap",width:12.5};
  if(!isDeepStrictEqual(main,exact)&&!(temp?.url==="https://www.medley.no/dokumenter/innbydelser/2026/Juni/20260606FOrdeILSymjingMinisprintenI.pdf"&&
    Date.parse(temp.checkedAt)>=Date.parse("2027-01-01T13:49:16.410Z")&&Date.parse(temp.checkedAt)<=Date.parse(source.checkedAt)&&
    isDeepStrictEqual(main,{...exact,temperatureApproximate:27,temperatureSource:temp})))return false;
  section.pools.push({name:"Stupebasseng",kind:"diving"},{name:"Barnebasseng",kind:"leisure"});return true;
}

export function recordNordicPoolReview(section, review, source, rechecked = false) {
  if(review.registryNominal129===true)return recordRegisteredNominal129(section,review,source,rechecked);
  if(review.registryNominal131===true)return recordRegisteredNominal131(section,review,source,rechecked);
  if(review.registryNominal130===true)return recordRegisteredNominal130(section,review,source,rechecked);
  if(review.andebuDetail130===true)return recordAndebuDetail130(section,review,source,rechecked);
  if(review.norwegianSpaInventory126)return recordNorwegianSpaInventory126(section,review,source,rechecked);
  if(review.romskogPartialInventory121)return recordRomskogNamedPartial121(section,review,source,rechecked);
  if(review.fordehusetNamedExpansion116)return recordFordeNamedExpansion116(section,review,source);
  if(review.kvinnheradNamedTeaching===true)return recordKvinnheradNamedPool(section,review,source);
  if(review.geometryOelgodPermit)return recordOelgodPermit(section,review,source,rechecked);
  const oelgodTemperature=recordOelgodTemperatureReview(section,review,source,rechecked);
  if(oelgodTemperature!==undefined)return oelgodTemperature;
  if(review.saudahallenOutdoorGeometry)return recordSaudahallenOutdoorGeometry(section,review,source,rechecked);
  if(review.greatNorthernGeometry)return recordGreatNorthernGeometry(section,review,source,rechecked);
  const greatNorthernTemperature=recordGreatNorthernTemperatureReview(section,review,source,rechecked);
  if(greatNorthernTemperature!==undefined)return greatNorthernTemperature;
  if(review.jesperhusGeometry)return recordJesperhusGeometry(section,review,source,rechecked);
  const jesperhusTemperature=recordJesperhusTemperatureReview(section,review,source,rechecked);
  if(jesperhusTemperature!==undefined)return jesperhusTemperature;
  if(review.fjorubodinTemperature)return recordFjorubodinTemperature(section,review,source,rechecked);
  if(review.heidarborgPhysicalGeometry)return recordHeidarborgGeometry(section,review,source,rechecked);
  if(review.hrunalaugPhysicalGeometry)return recordHrunalaugGeometry(section,review,source,rechecked);
  if(review.hellulaugPhysicalGeometry)return recordHellulaugGeometry(section,review,source,rechecked);
  if(review.kellersExpansion)return recordKellersExpansion(section,review,source,rechecked);
  if(review.elverumChildExpansion)return recordElverumChildExpansion(section,review,source,rechecked);
  if(review.froyaTherapyExpansion)return recordFroyaTherapyExpansion(section,review,source);
  // The Nannestad source transfer combines a previously known municipal
  // measurement and an independently named course operator's fuller layout.
  // It is a live article review, not a timeless seed overwrite.
  if (review.liveOnly && !rechecked) return false;
  if(review.compositeFrederiksberg)return recordFrederiksbergLayout(section,review,source,rechecked);
  if (review.geometryPrior) return recordGeometryEdition(section, review, source, rechecked);
  if (refreshMoaOwner139(section,review,source,rechecked)) return true;
  if (refreshStrynMainRegistry138(section,review,source,rechecked)) return true;
  if (review.inventory?.length === 0) return recordFirstLayout(section, review, source, rechecked);
  // A new basin may be appended only to the reviewed layout. A renamed or
  // expanded inventory needs a fresh review to avoid counting the same pool twice.
  const current = section.sources.poolMeasurements;
  const extend = review.inventory && section.poolCount === undefined &&
    (!current || Date.parse(current.checkedAt) <= Date.parse(source.checkedAt)) &&
    section.pools.length === review.inventory.length &&
    section.pools.every((pool, n) => pool.name === review.inventory[n]);
  const same = old => rechecked && old?.url === source.url && Date.parse(old.checkedAt) >= Date.parse(review.checkedAt) &&
    Date.parse(old.checkedAt) <= Date.parse(source.checkedAt);
  let changed = normalizeLysulaugarMainPool(section, review, source);
  // A summer heating target is not a year-round water temperature.
  // Limit this retirement to the one unqualified, dated legacy value.
  const seasonal = review.seasonal;
  if (seasonal && extend && section.id === review.sectionId && source.url === review.url &&
      Date.parse(source.checkedAt) >= Date.parse(review.checkedAt) &&
      isDeepStrictEqual(current, seasonal.source) && isDeepStrictEqual(section.pools[seasonal.index], seasonal.basin)) {
    delete section.pools[seasonal.index].temperature;
    changed = true;
  }
  for (const rule of review.pools) {
    const matches = section.pools.filter(pool => pool.name === rule.name);
    if (!matches.length && rule.add && extend) {
      // The original lap-pool and lane-count references are independent of
      // this additional basin and its operator-published temperature.
      const addition = { name: rule.name, kind: rule.kind, ...(rule.restricted !== undefined && {restricted: rule.restricted}) };
      matches.push(addition);
      section.pools.push(matches[0]);
    }
    const [pool] = matches;
    if (matches.length !== 1) continue;
    // A name alone is not a measurement. Accept a different source
    // only for the one unchanged unmeasured basin, never for a layout
    // whose other measurements would inherit the new page's date.
    const blank = review.measurementPlaceholder;
    const unmeasured = blank && section.pools.length === 1 && section.poolCount === undefined &&
      isDeepStrictEqual(current, blank) && isDeepStrictEqual(pool, { name: rule.name, kind: rule.kind });
    if (rule.measuredLength !== undefined && pool.length === undefined &&
        (current?.url === source.url || unmeasured) && Date.parse(current.checkedAt) <= Date.parse(source.checkedAt) &&
        sameBasin({ ...pool, length: rule.measuredLength }, rule)) {
      pool.length = rule.measuredLength;
      section.sources.poolMeasurements = source;
      changed = true;
    }
    if (!sameBasin(pool, rule)) continue;
    if (rule.measuredLength !== undefined && same(current)) {
      section.sources.poolMeasurements = source;
      changed = true;
    }
    if (rule.lanes !== undefined && (pool.lanes === undefined && !pool.lanesSource ||
        pool.lanes === rule.lanes && same(pool.lanesSource))) {
      pool.lanes = rule.lanes;
      pool.lanesSource = source;
      changed = true;
    }
    const field = ["temperature", "temperatureApproximate", "temperatureRangeApproximate", "temperatureMinimum"].find(key => rule[key] !== undefined);
    if (!field) continue;
    const sourceKey = field === "temperatureMinimum" ? "temperatureMinimumSource" : "temperatureSource";
    if (same(pool[sourceKey]) && JSON.stringify(pool[field]) === JSON.stringify(rule[field])) {
      pool[sourceKey] = source;
      changed = true;
      continue;
    }
    // A few inventories recorded an operator's estimate or lower limit as
    // exact. Only correct the same number on the reviewed, unproven basin.
    const estimate = rule[field];
    if (rule.qualifiedPrior && (field === "temperatureApproximate" || field === "temperatureMinimum") &&
        section.id === review.sectionId &&
        source.url === review.url && Date.parse(source.checkedAt) >= Date.parse(review.checkedAt) &&
        Number.isFinite(estimate) && isDeepStrictEqual(pool.temperature, [estimate, estimate]) &&
        (!pool.temperatureSource || rule.qualifiedSourcePrior && isDeepStrictEqual(pool.temperatureSource,rule.qualifiedSourcePrior)) &&
        !pool.temperatureMinimumSource && pool.temperatureMinimum == null &&
        pool.temperatureApproximate == null && !pool.temperatureRangeApproximate &&
        (!current || Date.parse(current.checkedAt) <= Date.parse(source.checkedAt))) {
      delete pool.temperature;
      pool[field] = estimate;
      pool[sourceKey] = source;
      changed = true;
      continue;
    }
    // Some original inventories carry a temperature but no per-basin
    // evidence. Only a separate, identical, dated observation can supply it.
    if (rule.documentedTemperature && !pool.temperatureSource && !pool.temperatureMinimumSource &&
        isDeepStrictEqual(pool[field], rule[field]) &&
        ["temperature", "temperatureMinimum", "temperatureApproximate", "temperatureRangeApproximate"].every(k => k === field || pool[k] == null) &&
        (!current || Date.parse(current.checkedAt) <= Date.parse(source.checkedAt))) {
      pool[sourceKey] = source;
      changed = true;
      continue;
    }
    if (pool.temperatureSource || pool.temperatureMinimumSource || pool.temperature ||
        pool.temperatureApproximate !== undefined || pool.temperatureRangeApproximate || pool.temperatureMinimum !== undefined) continue;
    pool[field] = structuredClone(rule[field]);
    pool[sourceKey] = source;
    changed = true;
  }
  return changed;
}

export function applyNordicPoolReview(market, facility, section, entry, checkedAt) {
  let changed = false;
  for (const review of nordicPoolReviews.get(section.id) ?? []) {
    if (!isNordicReviewDestination(market, facility, section, entry, review, checkedAt)) continue;
    if(review.norwegianSpaInventory126&&review.from&&!(Date.parse(checkedAt)>=Date.parse(review.from)))continue;
    if (recordNordicPoolReview(section, review, { url: review.url, checkedAt: review.checkedAt })) changed = true;
  }
  return changed;
}
