const patterns = {
  divingTower: /\b(?:(?:med|ett) hopptorn|(?:har|finns) (?:ett )?hopptorn|hopptornet är öppet)\b/iu,
  cafe: /^(?:café|kafé|cafeteria)$|\b(?:finns (?:också )?|har )(?:(?:ett|en) )?(?:café|kafé|cafeteria)(?!\p{L})|\b(?:caféet|kaféet|kafeterian) (?:har öppet|är öppet|serverar)\b/iu,
  accessible: /\b(?:simhallen|badhuset|anläggningen|lokalerna) är (?:handikappanpassad\p{L}*|tillgänglighetsanpassad\p{L}*|anpassad\p{L}* för (?:dig|personer) med (?:funktions|rörelse)nedsättning\p{L}*)/iu,
  relaxArea: /^(?:boka )?relaxavdelning(?:en)?$|\b(?:en|vår|med) relax(?:avdelning|område)\b|\brelaxavdelningen (?:har|är öppen)\b|\b(?:åldersgräns|åldersgränsen) för relaxavdelningen\b/iu,
};
const unavailable = /\b(?:ingen|inget|inga|saknar|utan|tillfälligt stängd\p{L}*|permanent stängd\p{L}*|stängd tills vidare|finns inte)\b/iu;

export function visitorAmenities(entries) {
  const available = entries.filter(entry => typeof entry === "string" && !unavailable.test(entry));
  return Object.fromEntries(Object.entries(patterns).flatMap(([key, pattern]) =>
    available.some(entry => pattern.test(entry.trim())) ? [[key, { available: true }]] : []));
}
