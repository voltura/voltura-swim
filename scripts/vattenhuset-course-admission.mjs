import { load } from "cheerio";

const url = "https://vattenhuset.com/priser-villkor";
const normalize = text => text.replace(/\s+/gu, " ").trim();
const venues = new Map([
  ["alvsjo", ["Älvsjö", "city", "north"]],
  ["bergshamra", ["Sfären", "solna", "solna"]],
  ["hammarby-sjostad", ["Hammarby", "city", "hammarby"]],
  ["ostermalm", ["Östermalm", "city", "hammarby"]],
  ["saltskog", ["Södertälje", "solna", "sodertalje"]],
  ["sickla", ["Sickla", "city", "north"]],
  ["tyreso", ["Tyresö", "solna", "solna"]],
  ["vasastan", ["Vasastan", "city", "north"]],
]);

// The current tariff names the summer-course groups and each water-exercise
// location separately. The summer course is not a general swimming ticket.
export function parseVattenhusetCourses(html, rule, today) {
  const spec = venues.get(rule.vattenhusetVenue);
  if (!spec || rule.url !== url) throw Error("Unknown Vattenhuset course destination");
  const $ = load(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
      normalize($("head title").text()) !== "Priser & Villkor | Vattenhuset") throw Error("Wrong Vattenhuset tariff");
  const article = $("#content-area article");
  if (article.length !== 1 || article.closest("[hidden],[aria-hidden=true i],[inert],template").length) throw Error("Missing Vattenhuset tariff");
  article.find("[hidden],[aria-hidden=true i],[inert],template,script,style").remove();
  const exact = (selector, text) => {
    const matches = article.find(selector).filter((_, node) => normalize($(node).text()) === text);
    if (matches.length !== 1) throw Error("Missing exact Vattenhuset heading: " + text);
    return matches;
  };
  const amount = "(\\d{2,5})\\s*kr";
  const one = (rows, pattern) => {
    const result = rows.map(row => pattern.exec(row)).filter(Boolean);
    if (result.length !== 1) throw Error("Missing or ambiguous Vattenhuset named course rate");
    return result[0];
  };
  const [name, dropGroup, summerGroup] = spec;
  const prices = [];
  if (today <= "2027-06-30") {
    const list = exact("p", "Vattengymnastiken kostar på våra anläggningar").next("ul");
    if (list.length !== 1) throw Error("Missing Vattenhuset water-exercise fees");
    const rows = list.children("li").toArray().map(node => normalize($(node).text()));
    const term = one(rows, new RegExp("^" + name + ": HT-26 18ggr för " + amount + ", VT-27 21ggr för " + amount + "[.]?$", "u"));
    const drop = one(rows, new RegExp("^Drop in " + amount + (dropGroup === "city"
      ? " i Sickla, Älvsjö, Östermalm, Vasastan, Hammarby[.]$"
      : " i Solna, Södertälje och Tyresö[.]$"), "u"));
    prices.push("Vattengymnastik VT 2027 – 21 tillfällen: " + term[2] + " kr",
      "Vattengymnastik – drop-in per pass: " + drop[1] + " kr");
  }
  if (today <= "2027-08-22") {
    const heading = exact("p", "Intensivkurser körs 2027 under vecka 25 och 26 samt 33:");
    const summer = heading.nextUntil("p:contains('Summercamp:')", "p").toArray().map(node => normalize($(node).text()));
    if (summer.length !== 3 || heading.nextAll("p:contains('Summercamp:')").length !== 1) throw Error("Missing complete Vattenhuset summer tariff");
    if (summerGroup === "solna" || summerGroup === "hammarby") {
      const row = one(summer, new RegExp("^Solna och Tyresö fyra tillfällen babysim " + amount +
        ", simskolan kostar " + amount + " utan förälder och med kostar " + amount +
        "[.] Hammarby och Östermalm sju tillfällen och kostar " + amount + "[.]$", "u"));
      if (summerGroup === "solna") prices.push("Intensivkurs sommaren 2027 – babysim, 4 tillfällen: " + row[1] + " kr",
        "Intensivkurs sommaren 2027 – simskola med förälder, 4 tillfällen: " + row[3] + " kr",
        "Intensivkurs sommaren 2027 – simskola utan förälder, 4 tillfällen: " + row[2] + " kr");
      else prices.push("Intensivkurs sommaren 2027 – 7 tillfällen: " + row[4] + " kr");
    } else if (summerGroup === "north") {
      const row = one(summer, new RegExp("^Norrtull, Sickla och Älvsjö fyra tillfällen babysim samt simskolor med förälder kostar " +
        amount + " och simskola kostar " + amount + " för fyra tillfällen[.]$", "u"));
      prices.push("Intensivkurs sommaren 2027 – babysim eller simskola med förälder, 4 tillfällen: " + row[1] + " kr",
        "Intensivkurs sommaren 2027 – simskola, 4 tillfällen: " + row[2] + " kr");
    } else {
      const row = one(summer, new RegExp("^Södertälje fyra tillfällen kostar " + amount + "[.]$", "u"));
      prices.push("Intensivkurs sommaren 2027 – 4 tillfällen: " + row[1] + " kr");
    }
  }
  return { prices, terms: prices.length ? ["Avgifter för planerade kurser och vattengymnastik hos Vattenhuset, inte ordinarie badentré. Kontrollera kursdatum, plats och lediga platser i bokningen."] : [] };
}
