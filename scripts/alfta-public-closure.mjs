import { extractText } from "unpdf";
import { normal } from "./stockholm.mjs";

export const alftaClosureDecision = "https://www.ovanaker.se/download/18.60c7f61a1a23a89baa11af9/1796369441273/Protokoll%20kultur-%20och%20fritidsn%C3%A4mnden%202026-11-26.pdf";
const decisionPage = alftaClosureDecision + "#page=8";
const through = "2027-01-31";

export function reviewedAlftaClosure(text) {
  const page = normal(text);
  // Only the adopted decision counts. The staff recommendation below it proposed a later date.
  if (!/Sammanträdesdatum 2026-11-26\b/u.test(page) ||
      !/§ 58 Dnr KS 2026\/00907 Fortsatt besparingsåtgärd Alfta simhall Kultur- och fritidsnämndens beslut Att besluta om en förlängning av den tillfälliga stängningen av Alfta simhall för allmänheten till och med 31 januari 2027\. Protokollsanteckning/u.test(page)) {
    throw new Error("Missing adopted Alfta public swimming closure");
  }
  return { from: "2026-09-01", to: through, text: "Stängt för allmänheten.", url: decisionPage };
}

export async function collectAlftaClosure(section, previous, today, stamp, fetchOfficial, trySource) {
  if (today < "2026-11-26" || today > through) return;
  const decision = await trySource(alftaClosureDecision, async () => {
    const bytes = await fetchOfficial(alftaClosureDecision, "bytes");
    const { text } = await extractText(bytes.slice(), { mergePages: false });
    return reviewedAlftaClosure(text[7] ?? "");
  });
  const retained = previous?.closure?.url === decisionPage && previous.closure.to === through ? previous.closure : undefined;
  const closure = decision ?? retained;
  if (closure && (!section.closure || section.closure.to && section.closure.to <= closure.to)) {
    const unavailableAmenities = section.closure?.unavailableAmenities ?? previous?.closure?.unavailableAmenities ?? ["sauna","accessible"];
    section.closure = { ...closure, unavailableAmenities };
    section.sources ??= {};
    if (decision) section.sources.status = { url: decisionPage, checkedAt: stamp };
    else if (previous?.sources?.status?.url === decisionPage) section.sources.status = previous.sources.status;
  }
}
