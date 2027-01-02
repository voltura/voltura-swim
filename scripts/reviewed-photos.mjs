import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

// Gallery-only licensed images must not fill an empty card cover. Legacy
// collections keep their current cover precedence and empty-section fallback.
const coverEligible = photo => !photo.license || photo.cover !== false;

// The operator's shared gallery places this exact old image under Mantereenpaa,
// not Pitkajarvi. Keep this single correction pinned to both venues' identities
// and to the exact old and correct image URLs; do not strip unrelated photos.
const raumaSaunaSource = "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/";
const wrongPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/mantereenpaan_sauna_rantaan.jpg";
const correctPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/pitkajarvi-saunasivusta.jpg";

function correctRaumaSaunaPhoto(facility, section, photos, additions) {
  const fix = additions.find(photo => photo.url === correctPitkajarviUrl && photo.source === raumaSaunaSource);
  const wrong = photo => photo.url === wrongPitkajarviUrl && photo.source === raumaSaunaSource;
  if (!fix || facility.municipalityCode !== "684" || facility.id !== "fi-pitkajarven-rantasauna-rauma" ||
      section.id !== facility.id || !photos.some(wrong)) return photos;
  const hasCorrect = photos.some(photo => photo.url === fix.url);
  const hasGoodCover = photos.some(photo => !wrong(photo) && photo.cover);
  const moveCover = !hasGoodCover && photos.some(photo => wrong(photo) && photo.cover);
  if (hasCorrect) return photos.filter(photo => !wrong(photo)).map(photo =>
    moveCover && photo.url === fix.url ? { ...photo, cover: true } : photo);
  let replaced = false;
  return photos.flatMap(photo => {
    if (!wrong(photo)) return [photo];
    if (replaced) return [];
    replaced = true;
    return [{ ...fix, cover: moveCover }];
  });
}

// Covers rejected in Leo's 2026-12-13 PR #148 provenance review: the exact
// files do not appear on their claimed source pages, so they must not return
// from a published baseline on refresh. Pinned to section id + exact URL.
const rejectedCoverUrls = new Map([
  ["fi-saariselan-sauna", "https://3efa8cf074.clvaw-cdnwnd.com/95907b044271236e1ca02ad04e9fd0e6/200000444-18f4018f42/700/Sauna-9.jpeg?ph=3efa8cf074"],
  ["fi-kalikan-talviuintipaikka", "https://www.ylane.fi/wp-content/uploads/2020/02/kalikka.jpg"],
  ["fi-kallijarven-avantouintipaikka", "https://www.keminmaa.fi/wp-content/uploads/2026/07/kallijarvi-2.jpg"],
  ["fi-ojutjarven-avantouintipaikka", "https://kauhava.fi/wp-content/uploads/2025/08/Ojutjarvi_juhannus2023.jpg"],
]);

// The shared operator price-page social image depicts Esbjerg, not
// Bramming. The current Destination Vadehavskysten exact venue article
// credits and explicitly labels the verified replacement "Vippe i Bramming
// Svømmehal". Native image read Jan2 reviewed 1024x576, SHA256
// ff4277689c9a999f4a7403571fd48d513ea00c70f068982f44a53853fafa75d4.
// The new sourced image does not replace an independent existing cover.
function matchesBrammingPhoto(facility, section){
  return facility.id === "dk-bramming-svoemmehal" && facility.municipalityCode === "561" &&
      facility.name === "Bramming Svømmehal" && facility.operator === "Svømmestadion Danmark" &&
      section.id === facility.id && section.name === facility.name &&
      section.address === "Idræts Allé 10, 6740 Bramming" &&
      section.website === "https://svdk.dk/priser-bramming/";
}
function stripBrammingCover(facility, section, photos) {
  if (!matchesBrammingPhoto(facility,section)) return photos;
  const rejected = photo => photo.url === "https://svdk.dk/wp-content/uploads/2026/02/486748164_28944603351821424_2974522925731005710_n.jpg" &&
    photo.source === "https://svdk.dk/priser-bramming/";
  return photos.some(rejected) ? photos.filter(photo => !rejected(photo)) : photos;
}

// Exact municipal source pages currently display these named pool photographs.
// Native bytes visually reviewed Jan2 (no generic/advertising image).
// no-revetal-svommehall 768x512 SHA256 864b4178ce3abf308b359ec42d5eaaeb61b9d3ae371ecc9a419dfa25c00de5ac
// no-engerdal-svommehall 700x467 SHA256 24747fe3effd138da844c13f1329d194475d4c04b898c6f84ee90fd372ff492e
// no-as-svommehall 1170x658 SHA256 1976ee4f816106099ff520783c4b240abb1df89c9e918c97f1ae6d404ed371bf
// no-haraldshallen-svommehall 1200x900 SHA256 ea8d8628e652ca4165ab39c3e16cd81d33327cacf407f949c8d295039d50bf0e
const municipalPoolPhotoDestinations = {
  "no-revetal-svommehall": [
    "Revetal svømmehall",
    "Tønsberg kommune",
    "3905",
    "Revetal svømmehall",
    "Kåpeveien 24, 3174 Revetal",
    "indoor",
    false,
    "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/"
  ],
  "no-engerdal-svommehall": [
    "Engerdal svømmehall",
    "Engerdal kommune",
    "3425",
    "Engerdal svømmehall",
    "Skoleveien 17, 2440 Engerdal",
    "indoor",
    false,
    "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/"
  ],
  "no-as-svommehall": [
    "Ås svømmehall",
    "Ås kommune",
    "3218",
    "Ås svømmehall",
    "Langbakken 45, 1434 Ås",
    "indoor",
    false,
    "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall"
  ],
  "no-haraldshallen-svommehall": [
    "Haraldshallen svømmehall",
    "Haugesund kommune",
    "1106",
    "Haraldshallen svømmehall",
    "Hanne Hauglands veg 8, 5519 Haugesund",
    "indoor",
    false,
    "https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/"
  ]
};
function matchesMunicipalPoolPhoto(facility,section){
  const destination=municipalPoolPhotoDestinations[section.id];
  if(!destination)return true;
  return facility.id===section.id&&facility.sections.length===1&&JSON.stringify([
    facility.name,facility.operator,facility.municipalityCode,section.name,section.address,
    section.environment,Boolean(section.reservationOnly),section.website
  ])===JSON.stringify(destination);
}

function stripRejectedCover(section, photos) {
  const rejected = rejectedCoverUrls.get(section.id);
  if (!rejected || !photos.some(photo => photo.url === rejected)) return photos;
  return photos.filter(photo => photo.url !== rejected);
}

export function applyReviewedPhotos(facilities, sources = reviewedPhotos, destinationPolicy = () => "normal") {
  let changed = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const baselinePhotos = section.photos ?? [];
    const stripped = stripBrammingCover(facility, section, stripRejectedCover(section, baselinePhotos));
    if (stripped !== baselinePhotos) { section.photos = stripped; changed++; }
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length ||
        (section.id==="dk-bramming-svoemmehal"&&!matchesBrammingPhoto(facility,section))||
        !matchesMunicipalPoolPhoto(facility,section)) continue;

    const policy = destinationPolicy(facility,section);
    if (policy === "skip") continue;
    const baseline = section.photos ?? [];
    if (policy === "append-only") {
      const known = new Set(baseline.flatMap(photo => [photo.url,photo.preview].filter(Boolean)));
      const newPhotos = [];
      for (const photo of additions) {
        if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
        known.add(photo.url);
        if (photo.preview) known.add(photo.preview);
        newPhotos.push({...photo,cover:baseline.length===0 && coverEligible(photo) && !newPhotos.some(existing => existing.cover)});
      }
      if (newPhotos.length) section.photos = [...baseline,...newPhotos];
      changed += newPhotos.length;
      continue;
    }
    const previousPhotos = correctRaumaSaunaPhoto(facility, section, baseline, additions);
    const previews = new Map(additions.filter(photo => photo.preview).map(photo => [photo.url, photo.preview]));
    const licensed = new Map(additions.filter(photo => photo.license).map(photo => [photo.url, photo]));
    let attributionChanged = false;
    const photos = previousPhotos.map(photo => {
      const preview = previews.get(photo.url);
      const review = licensed.get(photo.url);
      // Yle retired this host. Its article now embeds the same photograph at a new URL.
      if (section.id === "fi-isonkyron-uimahalli" &&
          photo.url === "https://img.yle-cdn.fi/image/upload/c_crop,f_auto,h_628,w_1200/13-8713001" &&
          preview === "https://img.img-cdn.yle.fi/crop_fill,w_1200,h_628/f_auto/13-3-8713001") {
        attributionChanged = true;
        return { ...photo, url: preview };
      }
      const changes = {};
      if (!photo.preview && preview) changes.preview = preview;
      if (review && (photo.license?.name !== review.license.name || photo.license?.url !== review.license.url ||
          photo.caption !== review.caption || photo.publisher !== review.publisher || photo.source !== review.source ||
          review.credit && photo.credit !== review.credit ||
          review.cover === false && photo.cover !== false)) {
        Object.assign(changes, { license: review.license, caption: review.caption, publisher: review.publisher, source: review.source,
          ...(review.credit && { credit: review.credit }), ...(review.cover === false && { cover: false }) });
      }
      if (!Object.keys(changes).length) return photo;
      attributionChanged = true;
      return { ...photo, ...changes };
    });
    const preferredCover = additions.find(photo => photo.cover === true)?.url;
    const known = new Set(photos.flatMap(photo => [photo.url, photo.preview].filter(Boolean)));
    const extra = [];
    for (const photo of additions) {
      if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
      known.add(photo.url);
      if (photo.preview) known.add(photo.preview);
      extra.push({ ...photo, cover: photo.cover !== false && coverEligible(photo) && !preferredCover && !photos.some(coverEligible) && !extra.some(coverEligible) });
    }
    let updated = [...photos, ...extra];
    let coverChanged = false;
    if (preferredCover && updated.some(photo => photo.url === preferredCover)) {
      updated = updated.map(photo => {
        const cover = photo.url === preferredCover;
        if (cover === Boolean(photo.cover)) return photo;
        coverChanged = true;
        return { ...photo, cover };
      });
    }
    if (previousPhotos === baseline && !extra.length && !coverChanged && !attributionChanged) continue;
    section.photos = updated;
    changed += extra.length || 1;
  }
  return changed;
}
