import {load} from "cheerio";
import {ersbodabadetHoursUrl} from "./ersbodabadet.mjs";

const title = "Priser för allmänbad och motionssim";
const scope = "Allmänbad och motionssim – engångsentré";
const booking = "Alla som vill bada bokar plats i förväg för att garantera tillgång. Drop-in går bra i mån av plats.";
const seats = "Alla som badar bokar sig, boka antalet platser på alla som ska bada även barnen.";
const terms = [booking,seats];
const norm = value => value.replace(/\s+/gu," ").trim();
const adult = /^Vuxna \(18 år och uppåt\): ([1-9]\d{0,3}) kr$/u;
const child = /^Barn och ungdomar \(under 18 år\): ([1-9]\d{0,3}) kr$/u;
const adultPrice = /^Vuxna 18 år och uppåt – [1-9]\d{0,3} kr$/u;
const childPrice = /^Barn och ungdomar under 18 år – [1-9]\d{0,3} kr$/u;
const current = (stamp,today) => /^2027-\d\d-\d\d$/u.test(today) && Number.isFinite(Date.parse(stamp))
  && new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Stockholm",dateStyle:"short"}).format(new Date(stamp))===today;

export function parseErsbodaAdmission(html,stamp,today) {
  if(!current(stamp,today)) throw Error("Ersbodabadet admission review edition");
  const $=load(html);
  $("script,style,noscript,template,nav,header,footer,[hidden],[aria-hidden=true],[style*='display:none'],[style*='display: none']").remove();
  const identity=$("h2").filter((_,node)=>norm($(node).text())==="Välkommen till Ersbodabadet, Umeå simsällskap.");
  if(norm($("title").first().text())!=="Boka tid hos Ersbodabadet"||identity.length!==1)throw Error("Ersbodabadet admission identity");
  const content=identity.parent();
  const paragraphs=content.children("p");
  const unique=value=>paragraphs.filter((_,el)=>norm($(el).text())===value);
  const pricesHeading=unique("Priser"),rulesHeading=unique("Bokning & regler");
  if(pricesHeading.length!==1||rulesHeading.length!==1||unique(seats).length!==1
    ||!paragraphs.toArray().some(el=>/^Torsdag motionssim\b/u.test(norm($(el).text())))
    ||!paragraphs.toArray().some(el=>/^Fredagar allmänbad\b/u.test(norm($(el).text()))))throw Error("Ersbodabadet public admission scope");
  const rows=pricesHeading.next("ul").children("li").toArray().map(el=>norm($(el).text()));
  const ruleRows=rulesHeading.next("ul").children("li").toArray().map(el=>norm($(el).text()));
  const a=adult.exec(rows[0]??""),c=child.exec(rows[1]??"");
  if(rows.length!==2||!a||!c||ruleRows.length!==4||ruleRows[0]!==booking)throw Error("Ersbodabadet admission prices or terms changed");
  return {title,scope,url:ersbodabadetHoursUrl,checkedAt:stamp,prices:[`Vuxna 18 år och uppåt – ${a[1]} kr`,`Barn och ungdomar under 18 år – ${c[1]} kr`],terms:[...terms]};
}

// Consume only this run's registered-import evidence; never read the booking
// endpoint again or renew a former offer from a previous snapshot.
export function currentErsbodaAdmission(facility,section,rule,stamp,today) {
  if(facility.id!=="ersbodabadet"||section.id!=="ersbodabadet"||rule.url!==ersbodabadetHoursUrl
    ||rule.title!==title||rule.scope!==scope||rule.requiredPriceRows!==2||!current(stamp,today)
    ||section.sources?.hours?.url!==ersbodabadetHoursUrl||section.sources.hours.checkedAt!==stamp)throw Error("Ersbodabadet current admission evidence missing");
  const offers=section.admission?.filter(offer=>offer.url===rule.url&&offer.title===title)??[];
  const item=offers[0];
  if(offers.length!==1||item.checkedAt!==stamp||item.scope!==scope||item.prices.length!==2
    ||!adultPrice.test(item.prices[0])||!childPrice.test(item.prices[1])
    ||item.terms.length!==terms.length||item.terms.some((term,i)=>term!==terms[i]))throw Error("Ersbodabadet current admission evidence missing");
  return item;
}
