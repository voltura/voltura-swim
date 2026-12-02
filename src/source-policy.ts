export function accessWording(label: string) {
  return /(?:endast|enbart|bara|funktions|anpassad|simskola|kvinnor|kvinnosim|\b(?:dam|herr)(?:gym|omkläd|\b)|årsgräns|stäng|bokad|boknin|inpassering|tillträde|kräver|förköp|förening|privat)/iu.test(label);
}

const serviceLabels = new Set([
  "", "bad och gym", "entré & insläpp", "familjebad", "gym", "gym och reception", "gym och simhall", "gym, bastu och reception",
  "gymmet", "lilla undervisningsbassängen", "motionsbassäng, undervisningsbassäng", "multibassäng 1", "multibassäng 2",
  "multibassängen", "reception", "reception & café", "reception & entré", "reception och gym", "reception, entré & café",
  "receptionen", "simhall", "simhall & gym", "simhall och gym", "simhallen (25 m bassäng)", "simhallen (25m bassäng)",
  "stora bassängen", "undervisningsbassäng", "undervisningsbassängen", "undervisningsbassängerna",
  "äventyrsbad", "äventyrsbadet & rutschkana", "äventyrsplasken", "öppet för alla", "öppettider", "öppettider för alla",
]);

export function hoursLabelNeedsReview(label: string) {
  const service = label.trim().toLowerCase().replace(/ \(ordinarie tider\)$/u, "");
  return !serviceLabels.has(service) && !/^\d{1,2}\s?(?:-metersbassängen|m bassängen|-m motionssim|-m snabbsim)$/u.test(service);
}
