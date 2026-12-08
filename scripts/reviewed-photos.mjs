import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

export function applyReviewedPhotos(facilities, sources = reviewedPhotos) {
  let added = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length) continue;

    const photos = section.photos ?? [];
    const known = new Set(photos.flatMap(photo => [photo.url, photo.preview].filter(Boolean)));
    const extra = [];
    for (const photo of additions) {
      if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
      known.add(photo.url);
      if (photo.preview) known.add(photo.preview);
      extra.push({ ...photo, cover: !photos.length && !extra.length });
    }
    if (!extra.length) continue;
    section.photos = [...photos, ...extra];
    added += extra.length;
  }
  return added;
}
