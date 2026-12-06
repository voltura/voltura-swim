import { stockholmOperator, type Facility, type Section } from "./model.ts";

export type Photo = NonNullable<Section["photos"]>[number];

function photoIdentity(photo: Photo) {
  const url = new URL(photo.url);
  const path = url.pathname.replace(/^.*?(?=\/(?:siteassets|filer|uploads)\/)/u, "")
    .replace(/__[a-f0-9]+(?=\.[a-z]+$)/iu, "");
  return url.origin + path;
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
  for (const facility of facilities) for (const photo of gallery(facility)) {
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

export function gallery(facility: Facility) {
  return [...new Map(facility.sections.flatMap(displayablePhotos).map(photo => [photo.url, photo])).values()];
}
