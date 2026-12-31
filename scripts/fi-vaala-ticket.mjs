import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const website = "https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2";
const shop = "https://seniortek.asio.fi/onlinekalenteri/vaala/guest.php";
const product = shop + "?cat=Avantouinti&jn=%25";
const checkedAt = "2026-12-31T15:15:00.000Z";
const venueProof = "872de798229c9857e0c758e8f0676a56bf52586137a5de14bad3b31922601427";
const shopProof = "c67cc280c2fdccdb40e208c5448b26a80083d25c83ccad93104359ecf58cf610";
const productProof = "392cf205df3a8e09ee3a586c1b539b5d39ce3c3e5c15030ad43c27a9438eb01d";
const normalize = text => text.replace(/\s+/gu," ").trim();
const hidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike";
const hiddenStyle = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;

export function vaalaProduct(html) {
  const $ = load(html);
  const form = $("form#main_form");
  const row = form.find(".enroll-form table.shop tr.product");
  const visible = node => node.length === 1 && !node.closest(hidden).length &&
    !node.parents().addBack().toArray().some(el => hiddenStyle.test($(el).attr("style") ?? ""));
  if (form.length !== 1 || form.attr("method") !== "post" || row.length !== 1 || $("tr.product").length !== 1 || !visible(row) ||
      !visible(row.find(".product-name")) || normalize(row.find(".product-name").text()) !== "Avantouinti Kausimaksu" ||
      !visible(row.find(".product-description")) || normalize(row.find(".product-description").text()) !== "Voimassa 12kk ostohetkestä.") throw Error("Vaalan winter swimming product changed");
  // The actual public rendered page computes a 30 EUR total from this
  // mandatory, selected quantity-one product. The initial text placeholders
  // say 0 EUR before the site’s public client script updates them; never use
  // those placeholders or a neighboring facility price as admission.
  const fields = { "data-category-index":"0", "data-selected-quantity":"1", "data-nom-quantity":"1", "data-unit-price-type":"",
    "data-unit-price2-limit":"", "data-unit-price":"30", "data-unit-price2":"0", "data-unit-vat":"3.568282", "data-unit-vat2":"0",
    "data-vat-percent":"13.5", "data-discount-percent":"", "data-discount-eur":"", "data-person":"", "data-person-per-purchase":"1",
    "data-product-code":"AVANTO", "data-product-class":"TAP", "data-product-order-class":"" };
  if (!Object.entries(fields).every(([key,value]) => row.attr(key) === value) ||
      row.find('input[type="checkbox"][checked][disabled]').length !== 1 || row.find('input[type="checkbox"]').length !== 1 ||
      row.find('input[type="hidden"][checked][name="d[tuotteet][X][]"][value="18"]').length !== 1 ||
      nordicPageFingerprint(html, product).digest !== productProof) throw Error("Vaalan winter swimming tariff changed");
  return true;
}

async function read({url,html,checkedAt:checked,ordinaryDownload,canStartSource,readPage}) {
  if (url !== website || !ordinaryDownload || typeof readPage !== "function" || !(Date.parse(checked) >= Date.parse(checkedAt)) || !canStartSource())
    throw Error("Unexpected Vaalan winter swimming request");
  const venue = nordicPageFingerprint(html, website).digest;
  if (venue !== venueProof || load(html)('a[href="' + shop + '?"]').length !== 1 || !canStartSource())
    throw Error("Vaalan municipal winter swimming link changed");
  const landing = await readPage(shop);
  const listing = nordicPageFingerprint(landing, shop).digest;
  if (listing !== shopProof || load(landing)('a[href="?jn=%&cat=Avantouinti"]').length !== 1 || !canStartSource())
    throw Error("Vaalan municipal winter swimming shop changed");
  vaalaProduct(await readPage(product));
  return {checkedAt:checked,venue,listing,product:productProof};
}

export const vaalaWinterSwimTicket = {
  section:"fi-saraisniemen-avantouintipaikka-vaala",owner:"Säräisniemen avantouintipaikka",operator:"Vaalan kunta",code:"785",
  name:"Säräisniemen avantouintipaikka",website,address:"Ruunutörmäntie 1, 91760 Säräisniemi",environment:"outdoor",
  url:website,checkedAt,read,initialAdmission:[],offers:[],
  verify(proof,checked) { return proof?.checkedAt === checked && proof.venue === venueProof && proof.listing === shopProof && proof.product === productProof; },
  updated:[{title:"Avantouinnin kausimaksu",prices:["Kausimaksu 30 € (voimassa 12 kk ostohetkestä)"],
    terms:["Osta käyttöoikeus Vaalan kunnan tilavarauspalvelusta. Pukuhuoneisiin kuljetaan Bitwards-sovelluksella; rekisteröidy samalla sähköpostiosoitteella.","Kausimaksu on sitova eikä maksua palauteta."]}],
};
