import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

// Gallery-only licensed images must not fill an empty card cover. Legacy
// collections keep their current cover precedence and empty-section fallback.
const coverEligible = photo => !photo.license || photo.cover !== false;

// The operator's shared gallery places this exact old image under Mantereenpaa,
// not Pitkajarvi. Keep this single correction pinned to both venues' identities
// and to the exact old and correct image URLs; do not strip unrelated photos.
const raumaSaunaSource = "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/";
const wrongPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/mantereenpaan_sauna_rantaan.jpg";
const correctPitkajarviUrl = "https://www.rauma.fi/wp-content/uploads/2024/06/pitkajarvi-saunasivusta-928x575.jpg";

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

export function applyReviewedPhotos(facilities, sources = reviewedPhotos, destinationPolicy = () => "normal") {
  let changed = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length) continue;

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
      const changes = {};
      if (!photo.preview && preview) changes.preview = preview;
      if (review && (photo.license?.name !== review.license.name || photo.license?.url !== review.license.url ||
          photo.caption !== review.caption || photo.publisher !== review.publisher || photo.source !== review.source ||
          review.cover === false && photo.cover !== false)) {
        Object.assign(changes, { license: review.license, caption: review.caption, publisher: review.publisher, source: review.source,
          ...(review.cover === false && { cover: false }) });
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
      extra.push({ ...photo, cover: coverEligible(photo) && !preferredCover && !photos.some(coverEligible) && !extra.some(coverEligible) });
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
