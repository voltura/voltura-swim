import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";
const sources = {
  experium: "https://www.skistar.com/sv/experium/aventyrsbad-surf/aventyrsbad/",
  winery: "https://www.thewineryhotel.se/erbjudanden",
  wineryDetail: "https://www.thewineryhotel.se/erbjudanden/winery-daycation",
  strandbaden: "https://www.strandbaden.se/pool-club-spa/day-retreat/",
};
const open = (html, url, title) => {
  const $ = load(html);
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== url ||
      $("title").text() !== title) throw Error("Unexpected official resort product page");
  $(hidden).remove();
  return $;
};
const exact = ($, selector, text) => $(selector).filter((_, node) => normal($(node).text()) === text);

export function parseExperiumAnnualAdmission(html, rule) {
  if (rule.url !== sources.experium) throw Error("Unexpected Experium public product source");
  const $ = open(html, rule.url, "Experium Äventyrsbad i Sälen | För hela familjen");
  if (exact($, "main h1", "Experium äventyrsbad").length !== 1) throw Error("Missing Experium venue");
  const button = exact($, "button.c-collapse__toggle", "Experiumkort – badkort och priser");
  if (button.length !== 1 || !button.attr("aria-controls")) throw Error("Missing Experium public tariff accordion");
  const panel = $(".c-collapse__body").filter((_, node) => $(node).attr("id") === button.attr("aria-controls"));
  if (panel.length !== 1) throw Error("Missing Experium tariff panel");
  const rows = panel.find("p,h2,table").toArray();
  const start = rows.findIndex(node => $(node).is("p") && normal($(node).text()) === "Bada så mycket du vill under ett helt år!");
  const end = rows.findIndex(node => $(node).is("h2") && normal($(node).text()) === "Höstbadkort");
  if (start < 0 || end <= start) throw Error("Missing separate Experium annual and autumn tariff boundaries");
  const annual = rows.slice(start, end);
  const proof = phrase => annual.filter(node => $(node).is("p") && normal($(node).text()).includes(phrase)).length === 1;
  if (!proof("Med Experiumkortet har du tillgång till både äventyrsbadet och morgonsim.") ||
      !proof("Årsbadkortet är giltigt i 12 månader från inköpsdatum.") ||
      !proof("Folkbokförda i kommunen har 25 % rabatt på årsbadkortet.") ||
      !rows.some(node => $(node).is("p") && normal($(node).text()) === "Villkor: Experiumkortet köps på plats på Experium. Kortet är personligt och spa ingår inte. Alla besök måste förbokas med den kampanjkod du får vid köp. Du får ta del av fullständiga villkor i samband med köp.")) {
    throw Error("Missing Experium annual card visitor terms");
  }
  const tables = annual.filter(node => $(node).is("table"));
  if (tables.length !== 1) throw Error("Missing unique Experium annual table");
  const tr = $(tables[0]).find("tr").toArray();
  const header = ["Vuxen", "Senior (65+)", "Ungdom (7–17)", "Barn (3–6)", "Familj (två vuxna, två barn/ungdomar)"];
  const cells = (row, tag) => $(row).children(tag).toArray().map(node => normal($(node).text()));
  const amounts = tr.length === 2 ? cells(tr[1], "td") : [];
  if (JSON.stringify(cells(tr[0], "th")) !== JSON.stringify(header) || amounts.length !== header.length ||
      amounts.some(amount => !/^[1-9]\d{0,2}(?: \d{3})* SEK$/u.test(amount))) {
    throw Error("Missing complete Experium annual price columns");
  }
  return {
    prices: header.map((label, index) => "Årsbadkort " + label + " – " + amounts[index].replace(" SEK", " kr")),
    terms: ["Personligt 12-månaderskort för äventyrsbadet och morgonsim, köps på plats; besök förbokas. Folkbokförda i kommunen får 25 % rabatt vid uppvisat intyg. Spa ingår inte. Kontrollera pris för enstaka besök i bokningen."],
  };
}

export async function collectWineryDaycationAdmission(rule, fetchOfficial) {
  if (rule.url !== sources.winery) throw Error("Unexpected Winery day package source");
  const $ = open(await fetchOfficial(rule.url), rule.url, "Våra bästa hotellerbjudanden | The Winery Hotel");
  const card = $("a[href]").filter((_, node) => {
    try { return new URL($(node).attr("href"), rule.url).href === sources.wineryDetail &&
      $(node).find("p").toArray().some(p => /^Från \d+ kr\/pers$/u.test(normal($(p).text()))); }
    catch { return false; }
  });
  if (card.length !== 1 || !normal(card.text()).startsWith("Winery Daycation") ||
      !normal(card.text()).includes("Tillgång till vår rooftop pool och tvårätterslunch i vår italienska trattoria Gallo Nero ingår.")) {
    throw Error("Missing Winery day-use tariff card");
  }
  const prices = card.find("p").filter((_, node) => /^Från \d+ kr\/pers$/u.test(normal($(node).text())));
  const match = prices.length === 1 && /^Från ([1-9]\d{0,4}) kr\/pers$/u.exec(normal(prices.text()));
  if (!match) throw Error("Missing unique Winery package starting fee");
  const detail = open(await fetchOfficial(sources.wineryDetail), sources.wineryDetail, "Winery Daycation | The Winery Hotel");
  if (exact(detail, "h1", "Paketerbjudande: Winery Daycation").length !== 1 ||
      exact(detail, "li", "Tillgång till takterrass, rooftop pool och gym").length !== 1 ||
      exact(detail, "li", "Tvårätterslunch i vår italienska trattoria Gallo Nero (valfri varmrätt samt val av förrätt eller efterrätt)").length !== 1 ||
      exact(detail, "p", "NB: Barn är välkomna att bada i poolen varje dag fram till klockan 12.00. Därefter är poolen endast öppen för vuxna och ungdomar över 16 år.").length !== 1 ||
      exact(detail, "a", "BOKA WINERY DAYCATION").length !== 1) {
    throw Error("Missing Winery rooftop day-package access proof");
  }
  return {
    prices: ["Winery Daycation – från " + Number(match[1]).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr/person"],
    terms: ["Dagspaket med tvårätterslunch samt tillgång till rooftop pool och gym. Barn får bada till kl. 12; därefter endast vuxna och ungdomar över 16 år. Kontrollera valt datum och pris."],
  };
}

export function parseStrandbadenMorningAdmission(html, rule) {
  if (rule.url !== sources.strandbaden) throw Error("Unexpected Strandbaden morning pass source");
  const $ = open(html, rule.url, "Day Retreat | En härlig dag med poolhäng | Falkenberg Strandbad®");
  if (exact($, "h1", "Dagspa i Falkenberg").length !== 1) throw Error("Missing Strandbaden day-spa venue");
  const month = exact($, "span.title-text", "Månadskort på Morning Retreat");
  const morning = exact($, "span.title-text", "Morning Retreat");
  if (month.length !== 1 || morning.length !== 1) throw Error("Missing unique Strandbaden morning pass heading");
  const card = month.closest(".fusion-builder-row.inner-row");
  const day = morning.closest(".fusion-builder-row.inner-row");
  const proof = normal(day.text());
  if (card.length !== 1 || day.length !== 1 || !proof.includes("Starta dagen lugnt & stillsamt i vår Pool Club!") ||
      !proof.includes("Tid: 09:00 – 12:00") || !normal(card.text()).includes("Köp i receptionen")) {
    throw Error("Missing Strandbaden public morning pool access");
  }
  const row = card.find("p").filter((_, node) => normal($(node).text()).includes("Månadskort:"));
  const match = row.length === 1 && /Månadskort: ([1-9]\d{0,4}) kr \/ 30 dagar[.]$/u.exec(normal(row.text()));
  if (!match) throw Error("Missing Strandbaden month pass price");
  return { prices: ["Morning Retreat månadskort – " + match[1] + " kr/30 dagar"],
    terms: ["Månadskort för Morning Retreat med Pool Club kl. 09–12, köps i receptionen. Kontrollera enstaka dagspass och tillgänglighet i bokningen."] };
}

// The operator's new official website is client-rendered, but the public
// metadata explicitly advertises an external-guest minimum admission fee.
// Verify matching public metadata and the parent/hotel operator identity;
// never parse arbitrary application bundles or a hidden hotel-guest offer.
export async function collectSenseSpaPublicAdmission(rule, fetchOfficial) {
  const url="https://sensespa.se/", parent="https://hhgroup.se/en/sense-spa";
  const strawberry="https://www.strawberry.se/spa/sverige/lulea/sense-spa/";
  if(rule.url!==url || rule.format!=="senseSpaFrom" || rule.title!=="Dagspa – frånpris för externa gäster" || rule.requiredPriceRows!==1) throw Error("Unexpected Sense Spa fee owner");
  const $=load(await fetchOfficial(url)),company=load(await fetchOfficial(parent)),hotel=load(await fetchOfficial(strawberry));
  if($('link[rel="canonical"]').length!==1 || $('link[rel="canonical"]').attr("href")!==url ||
     normal($("title").text())!=="Sense Spa Luleå | Dagspa med relaxpool, bastur och lounge") throw Error("Unexpected Sense Spa venue identity");
  const unique=(page,selector)=>page(selector).length===1?page(selector).attr("content"):undefined;
  const desc=unique($,'meta[name="description"]'), og=unique($,'meta[property="og:description"]');
  const amount=desc&&desc===og&&/^2 timmars dagspa i Luleå från [1-9]\d{0,3} kr för hotellgäster och ([1-9]\d{0,3}) kr för externa gäster[.] 3 bastur, uppvärmd relaxpool och relaxlounge på Clarion Hotel Sense[.]$/u.exec(desc);
  const business=page=>page('script[type="application/ld+json"]').toArray().flatMap(node=>{
    try{const parsed=JSON.parse(page(node).text());return parsed["@graph"]??[parsed]}catch{return[]}
  }).filter(x=>x["@type"]==="DaySpa"&&x.name==="Sense Spa"&&x.address?.addressLocality==="Luleå"&&[url,url.slice(0,-1)].includes(x.url));
  if(!amount||business($).length!==1||business(company).length!==1 ||
      hotel('link[rel="canonical"]').length!==1 || hotel('link[rel="canonical"]').attr("href")!==strawberry ||
      hotel("p").toArray().filter(node=>normal(hotel(node).text()).includes("Sense Spa erbjuder spadagspaket för externa gäster")&&normal(hotel(node).text()).includes("Vi har en åldersgräns på 12 år i vårt spa")).length!==1) {
    throw Error("Missing current official Sense Spa external admission proof");
  }
  return {prices:["Externa gäster, två timmars dagspa – från "+amount[1]+" kr"],terms:["Frånpris för besökare som inte bor på hotellet; kontrollera aktuell avgift och boka tid före besöket. Åldersgränsen är 12 år; vissa lov finns särskilda tider från 6 år enligt hotellet."]};
}

const skistarCatalogueUrl="https://www.skistar.com/sv/boka-online/Events?r=1";
const frostAccessUrl="https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/frost-spa-access/";
const frostVenueUrl="https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/";
const skistarDaySpecs={
  "experium-aventyrsbad":{
    detail:sources.experium,detailTitle:"Experium Äventyrsbad i Sälen | För hela familjen",link:"Boka äventyrsbad",
    products:[{id:"11231134_43827",name:"Experium Äventyrsbad",area:1052,place:"Lindvallen",label:"Äventyrsbad",description:/^På Experium äventyrsbad i Lindvallen väntar ett vattenäventyr/u}],
    terms:["Publicerat frånpris i SkiStars aktuella aktivitetskatalog. Kontrollera vald besöksdag, ålderskategori och slutpris i bokningen."],
  },
  "frost-spa-hundfjallet":{
    detail:frostAccessUrl,detailTitle:"Frost Spa Access på Frost Spa",link:"Boka Frost Spa Access (Öppnas i nytt fönster)",
    products:[
      {id:"11231134_43467",name:"Frost Spa access",area:1023,place:"SkiStar Lodge Hundfjället",label:"Frost Spa Access, två timmar (dagtid)",description:/^Mellan 10-19 är det full aktivitet/u},
      {id:"11231134_53412",name:"Frost Spa access (16+ år)",area:1023,place:"SkiStar Lodge Hundfjället",label:"Frost Spa Access, två timmar (kväll, 16+)",description:/^På kvällen lugnar vi ner tempot något, med en åldersgräns på 16 år/u},
    ],
    terms:["Publicerade frånpriser för tvåtimmarspass. Dagtid 10–19 är alla åldrar välkomna; barn under 12 år måste ha betalande vuxen med sig. Kvällspasset har 16-årsgräns. Kontrollera vald dag och slutpris i bokningen."],
  },
};
const datePattern=/^20\d{2}-\d{2}-\d{2}$/u;
const validDate=value=>typeof value==="string"&&datePattern.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;

// SkiStar hydrates its public activity listing in a single events.run
// payload. The current published date range and exact active product rows
// bind the advertised minimum; never interpret an original product start
// date, unrelated offer, historical query, or opaque checkout total.
export async function collectSkistarPublicDayAdmission(rule,fetchOfficial,today) {
  const spec=skistarDaySpecs[rule.skistarVenue];
  if(!spec||rule.url!==skistarCatalogueUrl||rule.format!=="skistarPublicDay"||rule.requiredPriceRows!==spec.products.length) throw Error("Unexpected SkiStar public day admission rule");
  const detail=load(await fetchOfficial(spec.detail));
  const links=detail("a[href]").filter((_,e)=>{
    try {const u=new URL(detail(e).attr("href"),spec.detail);return normal(detail(e).text())===spec.link&&u.origin==="https://www.skistar.com"&&u.pathname.replace(/\/$/u,"")==="/sv/boka-online/Events"&&u.searchParams.get("e")===spec.products[0].id}catch{return false}
  });
  if(detail('link[rel="canonical"]').length!==1||detail('link[rel="canonical"]').attr("href")!==spec.detail||normal(detail("title").text())!==spec.detailTitle||links.length!==1) throw Error("Missing named SkiStar public product ownership");
  if(rule.skistarVenue==="frost-spa-hundfjallet"){
    const venue=load(await fetchOfficial(frostVenueUrl));
    if(venue('link[rel="canonical"]').length!==1||venue('link[rel="canonical"]').attr("href")!==frostVenueUrl||normal(venue("title").text())!=="Frost Spa på SkiStar Lodge Hundfjället"||!normal(venue("main").text()||venue("body").text()).includes("16+")) throw Error("Missing Frost evening access conditions");
  }
  const html=await fetchOfficial(rule.url);
  if(typeof html!=="string"||html.length>1_500_000) throw Error("Invalid SkiStar public activity payload");
  const $=load(html);
  if($('link[rel="canonical"]').length!==1||$('link[rel="canonical"]').attr("href")!==rule.url||normal($("title").text())!=="Boka aktivitet – Sälen – SkiStar"||$("#events-container").length!==1) throw Error("Wrong SkiStar current activity page");
  const scripts=$("script:not([src])").toArray().flatMap(e=>{
    const m=/^\s*events\.run\((\{[\s\S]*\}),\s*document\.getElementById\('events-container'\)\);\s*$/u.exec($(e).text());return m?[m[1]]:[];
  });
  if(scripts.length!==1) throw Error("Missing unique SkiStar public activity data");
  const body=JSON.parse(scripts[0]);
  const start=typeof body.Fp==="string"?body.Fp.slice(0,10):"",end=typeof body.Lp==="string"?body.Lp.slice(0,10):"";
  if(!validDate(today)||start!==today||!validDate(end)||end<today||body.Fp!==today+"T00:00:00"||body.Lp!==end+"T00:00:00"||!Array.isArray(body.Sr)||body.Sr.length>2000) throw Error("Stale SkiStar activity date range");
  const prices=spec.products.map(p=>{
    const found=body.Sr.filter(row=>row?.I===p.id);
    const item=found[0];
    if(found.length!==1||item.Dn!==p.name||item.Ri!==1||item.Rn!=="Sälen"||item.Ai!==p.area||item.Mp!==p.place||item.A!==true||item.Cu!=="SEK"||!Number.isInteger(item.Fp)||item.Fp<=0||item.Fp>10000||!p.description.test(item.Short??"")||!Array.isArray(item.Da)||!item.Da.some(date=>validDate(date?.D)&&date.D>=today&&date.D<=end)){
      throw Error("Missing current exact SkiStar public admission offer");
    }
    return p.label+" – från "+item.Fp+" kr";
  });
  return {prices,terms:[...spec.terms]};
}
