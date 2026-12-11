import { load } from "cheerio";

// Each rule belongs to one identified public page. A changed or absent
// statement never turns into a negative answer or replaces contrary proof.
const pages = new Map([
  ["no-lambertseter-bad", {
    url:"https://www.lsvk.no/publikumsbading-2/", title:"Publikum – LAMBERTSETER SVØMMEKLUBB",
    heading:"Publikumsbading", proof:{
      sauna:"Badstue: Ja",
      accessible:"Bevegelseshemmede: God fremkommelighet for rullestolbrukere",
    },
  }],
  ["no-brattvag-svommehall", {
    url:"https://bra-svom.com/", title:"Brattvåg Svømmeklubb",
    proof:{classes:"Vi tilbyr også svømmekurs hver torsdag, med enkel påmelding via Spond"},
  }],
  ["is-sundlaugin-hrafnagili", {
    url:"https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
    title:"Sundlaug | Eyjafjarðarsveit", heading:"Íþróttamiðstöð Eyjafjarðarsveitar",
    proof:{gym:"Kort gilda fyrir sund og líkamsrækt"},
  }],
]);

export function amenityPages(market, facility) {
  const page = pages.get(facility.id);
  if (!page || !facility.id.startsWith(market + "-") || facility.sections[0].id !== facility.id ||
      facility.sections[0].website !== page.url) return [];
  return [{...page,sectionId:facility.id,keys:Object.keys(page.proof)}];
}

export function applyAmenityPage(page, section, html, checkedAt) {
  const $ = load(html);
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  const text = node => node.text().replace(/\s+/gu," ").trim();
  if (section.id !== page.sectionId || text($("title")) !== page.title || $("meta[http-equiv=refresh i]").length ||
      (page.heading && ($("h1").length !== 1 || text($("h1")) !== page.heading))) throw Error("Amenity page identity changed");
  const content = text($("main").length ? $("main") : $("body"));
  for (const [key,phrase] of Object.entries(page.proof)) {
    if (!content.includes(phrase)) continue;
    const old = section.amenities[key];
    if (old?.available != null || (old?.source && old.source.url !== page.url)) continue;
    section.amenities[key] = {available:true,source:{url:page.url,checkedAt}};
  }
}
