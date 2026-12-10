import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

// Gallery-only licensed images must not fill an empty card cover. Legacy
// collections keep their current cover precedence and empty-section fallback.
const coverEligible = photo => !photo.license || photo.cover !== false;

export function applyReviewedPhotos(facilities, sources = reviewedPhotos) {
  let changed = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length) continue;

    const previousPhotos = section.photos ?? [];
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
    if (!extra.length && !coverChanged && !attributionChanged) continue;
    section.photos = updated;
    changed += extra.length || 1;
  }
  return changed;
}
