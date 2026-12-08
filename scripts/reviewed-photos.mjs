import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

export function applyReviewedPhotos(facilities, sources = reviewedPhotos) {
  let changed = 0;
  for (const facility of facilities) for (const section of facility.sections) {
    const additions = sources[section.id];
    if (!Array.isArray(additions) || !additions.length) continue;

    const previousPhotos = section.photos ?? [];
    const previews = new Map(additions.filter(photo => photo.preview).map(photo => [photo.url, photo.preview]));
    let previewChanged = false;
    const photos = previousPhotos.map(photo => {
      const preview = previews.get(photo.url);
      if (photo.preview || !preview) return photo;
      previewChanged = true;
      return { ...photo, preview };
    });
    const preferredCover = additions.find(photo => photo.cover === true)?.url;
    const known = new Set(photos.flatMap(photo => [photo.url, photo.preview].filter(Boolean)));
    const extra = [];
    for (const photo of additions) {
      if (known.has(photo.url) || (photo.preview && known.has(photo.preview))) continue;
      known.add(photo.url);
      if (photo.preview) known.add(photo.preview);
      extra.push({ ...photo, cover: !preferredCover && !photos.length && !extra.length });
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
    if (!extra.length && !coverChanged && !previewChanged) continue;
    section.photos = updated;
    changed += extra.length || 1;
  }
  return changed;
}
