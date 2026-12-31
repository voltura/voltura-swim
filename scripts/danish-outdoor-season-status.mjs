import { load } from "cheerio";

const vejle = "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/";
const seasonSources = [
  {
    id: "dk-jelling-friluftsbad", url: vejle + "jelling-friluftsbad/", title: "Jelling Friluftsbad",
    claim: "Jelling Friluftsbad har i 2026 åbent fra den 30. maj - 30. august.", from: "2026-08-31",
  },
  {
    id: "dk-give-friluftsbad", url: vejle + "give-friluftsbad/", title: "Give Friluftsbad",
    claim: "Give Friluftsbad er i 2026 åbent fra 30. maj - 30. august.", from: "2026-08-31",
  },
  {
    id: "dk-friluftsbadet-badesoeen", url: "https://xn--badesen-u1a.albertslund.dk/priser-og-aabningstider-2026",
    title: "Priser og åbningstider 2026", claim: "Udvidet sæson 24. august til 13. september",
    from: "2026-09-14",
  },
];
const normalize = text => text.replace(/\s+/gu, " ").trim();
const endOfSeasonEdition = "2026-12-31";
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });

export const danishOutdoorSeasonStatus = seasonSources.map(entry => ({
  id: entry.id,
  url: entry.url,
  parse(html, source) {
    const $ = load(html);
    const today = localDate.format(new Date(source.checkedAt));
    if ($('link[rel="canonical"]').attr("href") !== entry.url || normalize($("main h1").text()) !== entry.title ||
        !normalize($("main").text()).includes(entry.claim) || today < entry.from || today > endOfSeasonEdition) {
      throw new Error("Outdoor pool season needs a fresh review: " + entry.url);
    }
    return { hours: [], closure: {
      from: entry.from, to: endOfSeasonEdition, url: entry.url, text: "Lukket for sæsonen.",
    } };
  },
}));

// The waterpark, not the wider amusement park, has its own published
// dated 2027 season. No daily bathing clocks are published on this page.
const djursUrl = "https://djurssommerland.dk/forlystelser/vandland/";
danishOutdoorSeasonStatus.push({
  id:"dk-djurs",url:djursUrl,
  parse(html,source) {
    const $=load(html);
    $("script,style,noscript").remove();
    const today=localDate.format(new Date(source.checkedAt));
    if(normalize($("title").text())!=="Vandland - Djurs Sommerland" ||
       normalize($("h1").text())!=="Vandland" ||
       !normalize($("body").text()).includes("Vandland åbent 5. juni - 22. august 2027.") ||
       today<"2026-12-31" || today>"2027-06-04") {
      throw new Error("Djurs Vandland season needs review");
    }
    return {hours:[],closure:{from:"2026-12-31",to:"2027-06-04",url:djursUrl,
      text:"Vandlandet er sæsonlukket. Operatøren angiver åbning fra 5. juni til 22. august 2027; daglige tider er ikke bekræftet."}};
  },
});
