// Remove only a known obsolete price after its replacement was verified.
// The visit source and any unrelated or later edits keep their own date.
export function retirePriceNote(section, review, checkedAt) {
  const notes = section.visit?.notes;
  if (!review.retiredPriceNote || !notes || !Number.isFinite(Date.parse(checkedAt)) ||
      Date.parse(section.sources?.visit?.checkedAt) > Date.parse(checkedAt)) return;
  const index = notes.indexOf(review.retiredPriceNote);
  if (index >= 0) notes.splice(index, 1, ...(review.remainingNote ? [review.remainingNote] : []));
}
