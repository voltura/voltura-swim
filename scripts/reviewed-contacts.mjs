import phones from "../data/reviewed-phones.json" with { type: "json" };
import emails from "../data/reviewed-emails.json" with { type: "json" };

function mergeReviewedField(contact, field, reviewed) {
  const sourceKey = field + "Source";
  if (contact[field] && !contact[sourceKey]) return;
  if (reviewed) {
    contact[field] = reviewed[field];
    contact[sourceKey] = reviewed.source;
    contact.source ||= reviewed.source;
  } else {
    delete contact[field];
    delete contact[sourceKey];
  }
}

export function applyReviewedContacts(facilities) {
  for (const facility of facilities) {
    for (const section of facility.sections) {
      const phone = phones[facility.id]?.[section.id];
      const email = emails[facility.id]?.[section.id];
      if (!phone && !email && !section.contact?.phoneSource && !section.contact?.emailSource) continue;
      const contact = { ...section.contact };
      mergeReviewedField(contact, "phone", phone);
      mergeReviewedField(contact, "email", email);
      section.contact = contact.phone || contact.email || contact.facebook ? contact : undefined;
    }
  }
}
