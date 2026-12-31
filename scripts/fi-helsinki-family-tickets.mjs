import { finnishTicketTables } from "./fi-ticket-tables.mjs";
import { finnishTicketReviews } from "./fi-reviewed-tickets.mjs";
import { yrjonkatu2027Ticket } from "./fi-yrjonkatu-2027-ticket.mjs";

const ids = ["fi-itakeskuksen-uimahalli", "fi-jakomaen-uimahalli", "fi-pirkkolan-uimahalli"];
const yrjo = finnishTicketReviews.find(row => row.section === "fi-yrjonkatu");
const sources = ids.map(section => {
  const old = finnishTicketTables.find(row => row.section === section && row.through === "2026-12-31");
  const next = finnishTicketTables.find(row => row.section === section && row.from === "2027-01-01");
  return { item: old, alternatives: [
    { url: old.previousUrl, offers: old.offers },
    { url: old.url, offers: old.updated ?? old.offers },
    { url: next.url, offers: next.updated },
  ] };
});
sources.push({ item: { ...yrjo, owner: "Yrjönkadun uimahalli", operator: "Helsingin kaupunki" },
  alternatives: [{url:yrjo.url,offers:yrjo.offers},{url:yrjonkatu2027Ticket.url,offers:yrjonkatu2027Ticket.updated}] });

// There is no 24-hour window wholly inside Pirkkola's single Easter
// opening day. Its March 29 offer remains in the operator link/guidance.
const windows = {
  christmas: ["2026-12-19", "2027-01-06"],
  winter: ["2027-02-20", "2027-02-28"],
  autumn: ["2027-10-16", "2027-10-24"],
  easter: ["2027-03-28", "2027-03-29"],
};
const url = "https://liikunta.hel.fi/fi/pages/hinnasto/uimahallien-perhelippu-lomakausille";
export const helsinkiFamilyTickets = sources.flatMap(({item, alternatives}) =>
  ["christmas", "winter", "autumn", ...(item.section === ids[0] ? ["easter"] : [])].map(period => ({
    section: item.section, owner: item.owner, operator: item.operator, code: item.code,
    name: item.name, website: item.website, address: item.address, environment: item.environment,
    url, checkedAt: "2026-12-31T10:48:03.729Z",
    digest: "c077432158e93ce4a7d76d744cce25cb35663d526a5b5f3976af19bc4f682041",
    evidence: [
      "10 euron hintaista perhelippua",
      "Itäkeskuksessa, Jakomäessä, Pirkkolassa sekä Yrjönkadun uimahallin 1. kerroksessa",
      "Joululoma 19.12.2026–6.1.2027", "Talviloma 20.–28.2.2027",
      "Pääsiäisenä Itäkeskuksen uimahalli auki 28.–29.3.2027 ja Pirkkolan uimahalli auki 29.3.2027",
      "Syysloma 16.–24.10.2027", "Jakomäessä näinä aikoina perhelippu ei ole käytössä",
    ],
    from:windows[period][0], through:windows[period][1],
    supplementalAdmission: alternatives[0], alternateSupplementalAdmissions:alternatives.slice(1),
    offers: [{
      title:"Lomakausien perhelippukokeilu 2026–2027",
      ...(item.section === "fi-yrjonkatu" && {scope:"Ensimmäinen kerros"}),
      prices:["1–2 aikuista ja 1–3 lasta (7–17 v.) 10 €"],
      terms:[
        "Lippu on voimassa vain ilmoitettuina lomakausina uimalan aukioloaikojen puitteissa. Seurueen ei tarvitse olla samaa perhettä; alle 7-vuotiaat maksutta.",
        "Joululoma 19.12.2026–6.1.2027, talviloma 20.–28.2.2027 ja syysloma 16.–24.10.2027.",
        ...(item.section === ids[0] ? ["Pääsiäinen 28.–29.3.2027."] : item.section === ids[2] ? ["Pääsiäinen 29.3.2027."] : []),
        ...(item.section === ids[1] ? ["Lippu ei käy naisten varattaville vuoroille ma klo 14–17.30 ja ti klo 14–20."] : []),
        ...(item.section === "fi-yrjonkatu" ? ["Vain 1. kerros; naisten ja miesten erilliset uintipäivät, vain uimataitoisille."] : []),
        "Tarkista poikkeusaukiolo ja turvallisuusohjeet kaupungilta.",
      ],
    }],
  })));
