import { createHash } from "node:crypto";
import { extractText } from "unpdf";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";

// The municipality's adopted booking rules, TFN-2024-00135 (§31),
// contain an exact equipment inventory on PDF page 15. The validity
// date is a review horizon, not a promise of operational availability.
export const bollnasTowerReview = {
  market:"se",facilityId:"bollnas-simhall",sectionId:"bollnas-simhall",
  key:"divingTower",available:true,
  destination:["Bollnäs simhall","Bollnäs kommun","2183","Bollnäs simhall","Hedgatan 10","indoor",false],
  website:"https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",
  url:"https://bollnas.se/download/18.560286bd190a2659b0a1fdee/1722413542166/Regler%20f%C3%B6r%20lokaler%20och%20bokning%20inom%20Fritidsenheten%20%28inkl.%20bilagor%29.pdf#page=15",
  checkedAt:"2027-01-01T11:04:00.000Z",validTo:"2028-06-30",
  digest:"76db14740985d63b527c4af7f0deddac4efb5b5a21bb863ee683dd9576b93bff",
  proof:"I anslutning till stora bassängen finns hopptorn (3 m) samt enmeterssvikt",
  guidance:"Kommunens anläggningsförteckning i gällande bokningsregler anger ett fast hopptorn på 3 m och en separat enmeterssvikt vid stora bassängen. Kontrollera med simhallen när hoppning är tillåten; dokumentet bekräftar inte aktuella öppettider för hopptornet."
};
// Regional activity inventory Jan 15 2026 explicitly names this pool
// and its sauna. Municipal public advisory notes Sep 14 2026 corroborate
// the pool sauna, independently identified by the same published pool phone.
// https://www.storuman.se/contentassets/75e196c34c864dc58c4a32904e4dd034/minnesanteckningar-2026/motesanteckningar-14-september-2026-pdf.pdf#page=2
// Neither dated record establishes current access or a continuing FaR benefit.
export const storumanSaunaReview = {
  market:"se",facilityId:"storumans-simhall",sectionId:"storumans-simhall",
  key:"sauna",available:true,
  destination:["Storumans simhall","Storumans kommun","2421","Storumans simhall","Norrlandgatan 1","indoor",false],
  website:"https://www.storuman.se/kommun/kultur-fritid/idrott-friluftsliv-och-motion/simhallen-i-storuman/",
  url:"https://regionvasterbotten.se/VLL/Filer/Aktivitetslista%20f%C3%B6r%20S%C3%B6dra%20Lappland%20v%C3%A5ren%202026.pdf#page=8",
  checkedAt:"2027-01-01T11:14:00.000Z",validTo:"2027-03-31",
  digest:"0eeea20189bd112541e2f20f36fd3f1fae8b8eb4dd89726a7c599c66a08578ed",
  proof:"Storuman - simhall FaR-erbjudande Beskrivning Motionssim, vattengympa, bad-vattenlek. Bastu.",
  guidance:"Region Västerbottens aktivitetslista från 15 januari 2026 och kommunens mötesanteckningar från 14 september 2026 dokumenterar bastu vid Storumans simhall. Aktuell bastutillgång, ordinarie öppettider och särskilda FaR-erbjudanden är inte bekräftade. Ny granskning senast 31 mars 2027."
};
const normal = value => String(value??"").normalize("NFC").replace(/\s+/gu," ").trim();
export function verifyBollnasTowerText(pages) {
  if (!Array.isArray(pages) || pages.length !== 26) throw Error("Changed Bollnäs inventory page count");
  const cover=normal(pages[0]), text=normal(pages[14]);
  if (!cover.includes("TFN-2024-00135") ||
      !cover.includes("2024-05-21 § 31") ||
      !cover.includes("Dokumentet gäller till 2028-06-30") ||
      !text.includes("Bollnäs Sporthall Hedgatan 10") ||
      !text.includes("Simhall: I simhallen finns en stor bassäng som mäter 25 x 12 m") ||
      !text.includes(bollnasTowerReview.proof)) throw Error("Changed Bollnäs adopted equipment inventory");
  return text;
}
async function readBollnasPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Bollnäs inventory PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== bollnasTowerReview.digest) throw Error("Changed Bollnäs inventory PDF; review equipment and validity");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyBollnasTowerText(pages)};
}
export function verifyStorumanSaunaText(pages) {
  if (!Array.isArray(pages) || pages.length !== 12) throw Error("Changed Storuman activity inventory page count");
  const cover=normal(pages[0]), text=normal(pages[7]);
  if (!cover.includes("2026-01-15 Aktivitetslista Södra Lappland våren 2026") ||
      !text.includes(storumanSaunaReview.proof) ||
      !text.includes("Kontaktuppgifter 0951-141 50 Plats Ringvägen 2, Storuman") ||
      !text.includes("simhallenstoruman")) throw Error("Changed Storuman activity inventory identity");
  return text;
}
async function readStorumanPdf(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 4_000_000 ||
      Buffer.from(bytes.subarray(0,5)).toString("ascii") !== "%PDF-") throw Error("Invalid Storuman inventory PDF");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if (digest !== storumanSaunaReview.digest) throw Error("Changed Storuman inventory PDF; review sauna and date");
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return {digest,text:verifyStorumanSaunaText(pages)};
}
const pdfAmenities=reviewedFilterArticles([bollnasTowerReview], (article,url) => {
  if (url !== bollnasTowerReview.url || article?.digest !== bollnasTowerReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Bollnäs PDF review");
  return article;
}, "swedishAmenities");
const storumanPdfAmenities=reviewedFilterArticles([storumanSaunaReview], (article,url) => {
  if (url !== storumanSaunaReview.url || article?.digest !== storumanSaunaReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Storuman PDF review");
  return article;
}, "swedishAmenities");
export const swedishPdfAmenityPages=(...args)=>[...pdfAmenities.pages(...args),...storumanPdfAmenities.pages(...args)];
export async function refreshSwedishPdfAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
  const b=await pdfAmenities.refreshSweden(facilities,previousSections,async url => readBollnasPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  const s=await storumanPdfAmenities.refreshSweden(facilities,previousSections,async url => readStorumanPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
  return b||s;
}
