import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const kristinedalPoolPage = "https://kristinedal.nu/var-traning/simhall";
export const kristinedalCardPage = "https://kristinedal.goactivebooking.com/value-cards/7";
const bookingRoot = "https://kristinedal.goactivebooking.com/";
const api = "https://kristinedal.brpsystems.com/brponline/api/ver3/";
export const kristinedalCardCategory = api + "webcategories/7?allowMultipleCompaniesAndBusinessUnits=true";
export const kristinedalCardProducts = api + "products/valuecards?businessUnit=1&webCategory=7";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
const categoryText = "Här kan du köpa klippkort för träning, för simning i vår saltvattensbassäng, för personlig träning (PT) och för kostrådgivning. Alla klippkort har 12 månaders giltighetstid. För nya kunder tillkommer kostnad för kort/armband för inpassering.";
const extra = "För nya kunder tillkommer kostnad för kort/armband för inpassering.";
const ability = "Du måste vara simkunnig, dvs kunna simma 200 m utan hjälpmedel, för att använda vår bassäng. Detta då vår simhall är obemannad.";
const validity = "Giltighetstid 12 mån.";

const products = [
  { id:23, name:"Simning 10-klipp", proof:["Detta kort är för dig som vill ha enbart simning, ej H2O-pass. Kortet gäller för 10 besök i vår simhall.", validity, extra, ability] },
  { id:2190, name:"Träning 10-klipp", proof:["Kortet gäller för 10 besök i gym, på gruppträning eller i simhall (inkl. H2O-pass).", validity, extra, ability] },
  { id:2194, name:"Träning 10-klipp junior", proof:["För juniorer 11–15 år. Kortet gäller för 10 besök i gym, på gruppträning eller i simhall.", validity, "Juniorer tränar alltid med ansvarig vuxen."] },
];

function verifyPoolPage(html) {
  const $ = load(html);
  if ($("title").text() !== "Simhall | Kristinedal" || $("link[rel=canonical]").length !== 1 ||
      $("link[rel=canonical]").attr("href") !== kristinedalPoolPage || $("base,meta[http-equiv=refresh i]").length) {
    throw Error("Unexpected Kristinedal official pool page");
  }
  $(hidden).remove();
  if ($("h1").length !== 1 || normal($("h1").text()) !== "Simhall" ||
      $("a[href]").filter((_, node) => $(node).attr("href") === bookingRoot && normal($(node).text()) === "Bli medlem").length !== 1 ||
      $("p,li").filter((_, node) => normal($(node).text()) === "Notera att du behöver ett träningskort (dagkort, klippkort eller periodkort) på Kristinedals Träningscenter för att nyttja bassängen, vi säljer inte engångsbad.").length !== 1) {
    throw Error("Missing Kristinedal operator shop and pool access proof");
  }
}

// These are the anonymous public visitor catalogue's ordinary read endpoints,
// witnessed on the linked GoActive category. No account, basket, session
// parameter or optional-price item is accepted.
export async function collectKristinedalValueCards(rule, fetchOfficial) {
  if (rule.url !== kristinedalCardPage) throw Error("Unexpected Kristinedal card category");
  verifyPoolPage(await fetchOfficial(kristinedalPoolPage));
  const category = await fetchOfficial(kristinedalCardCategory, "json");
  if (category?.id !== 7 || category.name !== "Köp klippkort" || category.type !== "PRODUCT" ||
      normal(String(category.description)) !== categoryText) throw Error("Missing public Kristinedal card category");
  const inventory = await fetchOfficial(kristinedalCardProducts, "json");
  if (!Array.isArray(inventory) || inventory.length > 30) throw Error("Malformed Kristinedal public card catalogue");
  const prices = products.map(spec => {
    const matches = inventory.filter(row => row?.id === spec.id || row?.name === spec.name);
    const item = matches[0];
    if (matches.length !== 1 || item.id !== spec.id || item.name !== spec.name ||
        item.requiresMembership !== false || item.allowOptionalAmount !== false ||
        item.businessUnits?.length !== 1 || item.businessUnits[0]?.id !== 1 ||
        item.businessUnits[0]?.name !== "Kristinedals Träningscenter" ||
        item.price?.currency !== "SEK" || !Number.isSafeInteger(item.price.amount) ||
        item.price.amount < 10000 || item.price.amount > 500000 || item.price.amount % 100 !== 0 ||
        typeof item.description !== "string" || item.description.length > 1500) {
      throw Error("Missing exact Kristinedal public card identity and price");
    }
    const $ = load(item.description);
    if ($(hidden).length || !spec.proof.every(proof => normal($("body").text()).includes(proof))) {
      throw Error("Missing Kristinedal card access and validity terms");
    }
    return spec.name + " – " + (item.price.amount / 100).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr";
  });
  return { prices, terms: [
    "Alla tre klippkort gäller 10 besök under 12 månader. Simning 10-klipp gäller enbart simning, inte H2O-pass. Träning 10-klipp gäller även gym och gruppträning inklusive H2O.",
    "Juniorkort gäller 11–15 år och kräver ansvarig vuxen. Bassängen är obemannad och du måste kunna simma 200 meter utan hjälpmedel.",
    "För nya kunder tillkommer kostnad för kort/armband för inpassering. Dagkort kan ge tillgång till bassängen, men priset för dagkort framgår inte av denna webbshop. Engångsbad säljs inte.",
  ] };
}
