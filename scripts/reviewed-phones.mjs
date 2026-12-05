import phones from "../data/reviewed-phones.json" with { type: "json" };

export function applyReviewedPhones(facilities) {
  for (const facility of facilities) {
    const reviewedSections = phones[facility.id];
    for (const section of facility.sections) {
      const contact = section.contact;
      if (contact?.phone && !contact.phoneSource) continue;

      const reviewed = reviewedSections?.[section.id];
      if (reviewed) {
        section.contact = {
          ...contact,
          phone: reviewed.phone,
          source: contact?.source || reviewed.source,
          phoneSource: reviewed.source,
        };
      } else if (contact?.phoneSource) {
        section.contact = contact.email || contact.facebook
          ? { ...contact, phone: undefined, phoneSource: undefined }
          : undefined;
      }
    }
  }
}
