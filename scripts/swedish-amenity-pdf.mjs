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
const pdfAmenities=reviewedFilterArticles([bollnasTowerReview], (article,url) => {
  if (url !== bollnasTowerReview.url || article?.digest !== bollnasTowerReview.digest ||
      typeof article.text !== "string") throw Error("Unverified Bollnäs PDF review");
  return article;
}, "swedishAmenities");
export const swedishPdfAmenityPages=pdfAmenities.pages;
export function refreshSwedishPdfAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
  return pdfAmenities.refreshSweden(facilities,previousSections,async url => readBollnasPdf(await fetchOfficial(url,"bytes")),trySource,stamp,today);
}
