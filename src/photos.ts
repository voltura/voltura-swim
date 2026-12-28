import { stockholmOperator, type Facility, type Section } from "./model.ts";

export type Photo = NonNullable<Section["photos"]>[number];

// A publisher can be an archive or host, with a different credited creator.
// Preserve the full wording when the field already includes both.
export function photoAttribution(photo: Photo, fallback = "") {
  const creator = photo.credit?.trim();
  const publisher = photo.publisher?.trim() || fallback;
  if (!creator || publisher.split(/\s+[·/]\s+/u).includes(creator)) return publisher;
  if (!publisher || creator.split(/\s+[·/]\s+/u).includes(publisher)) return creator;
  return creator + " · " + publisher;
}

function photoIdentity(photo: Photo) {
  const url = new URL(photo.url);
  const path = url.pathname.replace(/^.*?(?=\/(?:siteassets|filer|uploads)\/)/u, "")
    .replace(/__[a-f0-9]+(?=\.[a-z]+$)/iu, "");
  // The Odense and Høje-Taastrup image endpoints select the original by
  // query string. Resizing the same original still counts as a shared cover.
  const identity = new URLSearchParams();
  for (const [key, value] of url.searchParams) {
    if (/^(?:id|image|filename|folderPath)$/iu.test(key)) identity.append(key, value);
  }
  identity.sort();
  return url.origin + path + (identity.size ? "?" + identity : "");
}

const aminnePhotoOrigin = "https://www.aminnefritid.se/";
const aminneHostedPhoto = "https://swim.voltura.se/photos/aminne-bassang";

function displayablePhotos(section: Section) {
  return (section.photos ?? []).flatMap(photo => {
    // Older catalogues can still point at the operator's image host.
    if (photo.url === aminnePhotoOrigin + "images/gallery/pool3.jpg") {
      return [{ ...photo, url: aminneHostedPhoto + ".jpg", preview: aminneHostedPhoto + "-thumb.jpg" }];
    }
    if (photo.url.startsWith(aminnePhotoOrigin) || photo.preview?.startsWith(aminnePhotoOrigin)) return [];
    return [photo];
  });
}

export function facilityThumbnails(facilities: Facility[]) {
  const owners = new Map<string, Set<string>>();
  // Gallery display may combine multiple URLs, but section covers retain
  // their original image URLs and ownership.
  for (const facility of facilities) for (const photo of facility.sections.flatMap(displayablePhotos)) {
    const key = photoIdentity(photo);
    const existing = owners.get(key) ?? new Set<string>();
    existing.add(facility.id);
    owners.set(key, existing);
  }
  const bySection = new Map<string, Photo>();
  for (const facility of facilities) for (const section of facility.sections) {
    const photos = displayablePhotos(section).filter(photo => photo.cover !== false
      && !/rendering|ritning|illustration|grafik|illustrat|reklam/iu.test(photo.caption));
    const candidates = photos.filter(photo => owners.get(photoIdentity(photo))?.size === 1);
    const photo = candidates.find(photo => photo.cover) ?? candidates.find(photo => /simbassäng|simhall|inomhuspool|utomhusbad|utomhuspool|fasad|entré|anläggning|byggnad/iu.test(photo.caption))
      ?? candidates.find(photo => !photo.caption || facility.operator === stockholmOperator)
      ?? photos.find(photo => photo.cover);
    if (photo) bySection.set(section.id, photo);
  }
  return bySection;
}

// Only canonicalize transformations we recognize. On other hosts a query
// parameter may be the image ID itself (for example Luleå's archive).
export function galleryIdentity(photo: Photo) {
  const url = new URL(photo.url);
  if (url.origin === "https://motionera.stockholm" &&
      /^\/(?:optimized\/[a-z\d_]+\/)?siteassets\//iu.test(url.pathname) &&
      [...url.searchParams.keys()].every(key => key === "format")) {
    return url.origin + url.pathname.replace(/^\/optimized\/[a-z\d_]+(?=\/siteassets\/)/iu, "");
  }
  if (url.origin === "https://cdn.medley.se" && !url.search &&
      /^\/uploads\/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}__[\da-f]{40}\.(?:jpe?g|png|webp)$/iu.test(url.pathname)) {
    return photoIdentity(photo);
  }
  if (url.origin === "https://www.visitkarlskrona.se" &&
      [...url.searchParams.keys()].every(key => key === "itok")) {
    const asset = /^\/sites\/cb_visitkarlskrona\/files\/styles\/[a-z\d_]+\/http\/images\.citybreak\.com\/(\d+\.jpe?g\.webp)$/iu.exec(url.pathname);
    if (asset) return url.origin + "/citybreak-image/" + asset[1];
  }
  return photo.url;
}

export function gallery(facility: Facility) {
  const photos = new Map<string, Photo>();
  for (const section of facility.sections) for (const photo of displayablePhotos(section)) {
    const key = galleryIdentity(photo);
    const previous = photos.get(key);
    if (!previous) {
      photos.set(key, photo);
      continue;
    }
    // Keep an explicit credit and license together. Otherwise preserve
    // the already preferred cover and its optimized preview.
    const replace = Boolean(photo.license) !== Boolean(previous.license) ? Boolean(photo.license)
      : (photo.cover === true && previous.cover !== true) || (previous.cover === false && photo.cover !== false);
    const [keeper, duplicate] = replace ? [photo, previous] : [previous, photo];
    photos.set(key, {
      ...keeper,
      caption: keeper.caption || duplicate.caption,
      ...(keeper.credit || !duplicate.credit ? {} : { credit: duplicate.credit }),
      ...(keeper.publisher || !duplicate.publisher ? {} : { publisher: duplicate.publisher }),
    });
  }
  return [...photos.values()];
}
