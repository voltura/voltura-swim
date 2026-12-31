import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { arcticForestSpaTicket } from "./fi-arctic-forest-spa-ticket.mjs";

const lake = "https://www.appara.fi/ahveniston-rantasauna";
const appara = "https://verkkokauppa.appara.fi/tuotteet/saunavuoro-kertavaraus";
const product = "https://verkkokauppa.appara.fi/api/Pages/appara/tuotteet/saunavuoro-kertavaraus";
const harriniva = "https://harriniva.fi/en/arctic-sauna-world/";
const channel = "8e257c5b-fc54-4242-a659-5a51941d9ba8";
const arctic = "https://widgets.bokun.io/online-sales/" + channel + "/experience/240249";
const activity = "https://widgets.bokun.io/widgets/" + channel + "/activity/240249";
const through = "2027-04-11";
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const sha256 = value => createHash("sha256").update(value).digest("hex");

function exactSource(url, type, fetchImpl) {
  return fetchNordicSource(url, { retries: 0, timeoutMs: 8000, fetchImpl: async (target, options) => {
    if (target !== url) throw Error("Unexpected Finnish booking redirect");
    const result = await fetchImpl(target, options);
    if (result.url === url && !result.redirected && result.status === 200 && !result.headers.has("refresh") &&
        result.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === type) return result;
    await result.body?.cancel();
    throw Error("Unexpected response from " + url + " (HTTP " + result.status + ")");
  } });
}

// Appara's public shop downloads this same-site product as JSON. It contains
// both the visible age and reservation terms and the actual EUR price variants.
async function readAppara({ url, html, checkedAt, canStartSource, fetchImpl, ordinaryDownload, readPage }) {
  if (url !== appara || !ordinaryDownload || typeof fetchImpl !== "function" ||
      !(Date.parse(checkedAt) >= Date.parse(apparaChecked)) || typeof html !== "string" || html.length > 300000)
    throw Error("Unexpected Appara ticket request");
  const $ = load(html);
  $("script,style").remove();
  if ($("title").text() !== "Liikuttajat" || $("body > app-root").length !== 1 || $("body").text().trim() ||
      $('link[rel~="canonical" i],meta[http-equiv="refresh" i]').length || !canStartSource())
    throw Error("Unconfirmed Appara booking page");
  const official = readPage ? await readPage(lake) : await exactSource(lake, "text/html", fetchImpl);
  const operator = nordicPageFingerprint(official, lake).digest;
  const links = load(official);
  links("nav,header,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  if (operator !== lakeArticle || !links('a[href="' + appara + '"]').length || !canStartSource())
    throw Error("Appara sauna timetable or product link changed");
  const text = await exactSource(product, "application/json", fetchImpl);
  if (text.length > 100000) throw Error("Oversized Appara product");
  const { product: ticket, isAvailable } = JSON.parse(text);
  if (!isAvailable || ticket?.productId !== "40a77b44-2b5b-4090-8603-0dbdf54f14e0" ||
      ticket.productName !== "Rantasauna - kertavaraus" || ticket.outOfStock !== false ||
      ticket.productReservable?.timeSlot !== 60) throw Error("Unexpected Appara sauna product");
  return { checkedAt, operator, digest: sha256(text), variants: ticket.productVariants };
}

const lakeArticle = "fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f";
const apparaChecked = "2026-12-30T13:54:06.207Z";
function verifyAppara(proof, checkedAt) {
  // Pin the complete response, including the HTML and text descriptions, fees,
  // purchase limits and availability. Never use the loyalty-credit or hire rows.
  if (proof?.checkedAt !== checkedAt || proof?.operator !== lakeArticle || !(Date.parse(checkedAt) >= Date.parse(apparaChecked)) ||
      proof?.digest !== "d480327a8c6a8c2f8812ab580a34f49b5c4cbece86e85ab7a79c7127bec9d159" ||
      !Array.isArray(proof.variants)) return false;
  return [["aikuinen", 990], ["lapsi", 690]].every(([kind, cents]) => {
    const rows = proof.variants.filter(v => v?.name === "Kertalippu " + kind + " (yleinen vuoro)");
    const [row] = rows;
    return rows.length === 1 && row.currency === "EUR" && row.forSale === true && row.isAvailable === true &&
      row.unitCost === cents && row.startingPrice === cents && row.showStartingPrice === false &&
      row.reservableResourceLimit?.simultaneouslyReservationAmount === 12;
  });
}

// Sample the next two weeks in Helsinki civil time. Keep the example
// strictly ahead of the entire 24-hour publication window and in season.
const resortArticle = "731a04b88e296ccd83091ab3b33e149f76a0b6b71210f23a10e51a42e9de0e14";
const arcticChecked = "2026-12-30T13:59:44.477Z";
function sampleDays(checkedAt) {
  const ms = Date.parse(checkedAt);
  if (!(ms >= Date.parse(arcticChecked)) || day.format(ms + 86400000) > through) return [];
  const today = Date.parse(day.format(ms));
  const result = [];
  for (let i = 2; i <= 14; i++) {
    const date = new Date(today + i * 86400000);
    if (date.toISOString().slice(0, 10) > through) break;
    result.push(date);
  }
  return result;
}

const arcticRate=1252798, adultId=176639, childId=15981;
const eur=(value,amount)=>value?.amount===amount&&value.currency==="EUR";
const pair='{"pricingCategories":[{"id":176639,"quantity":1},{"id":15981,"quantity":1}]}';

function validArcticActivity(a){
  return a?.id===240249&&a.actualId===240249&&a.title===" Arctic Sauna World"&&
    a.vendor?.id===2513&&a.vendor.title==="Harriniva Hotels & Safaris"&&a.privateActivity===false&&
    a.bookingType==="DATE_AND_TIME"&&a.minAge===0&&a.duration===2&&a.durationType==="HOURS"&&
    a.defaultRateId===arcticRate&&a.rates?.length===1&&a.rates[0].id===arcticRate&&
    a.pricingCategories?.length===2&&a.pricingCategories.every((p,i)=>i===0
      ? p.id===adultId&&p.title==="Adults"&&p.defaultCategory===true&&p.minAge===12&&p.maxAge===0
      : p.id===childId&&p.title==="Children"&&p.defaultCategory===false&&p.minAge===4&&p.maxAge===11)&&
    a.nextDefaultPrice===45&&eur(a.nextDefaultPriceMoney,45);
}
function verifyArctic(proof,checkedAt){
  const dates=sampleDays(checkedAt);
  const a=proof?.activity,c=proof?.calendar;
  if(!dates.length||proof?.checkedAt!==checkedAt||proof.operator!==resortArticle||!validArcticActivity(a)||
    c?.rateInfos?.length!==1||c.rateInfos[0].rateId!==arcticRate||c.rateInfos[0].available!==true||!Array.isArray(c.weeks))return false;
  const allowed=new Set(dates.filter(d=>d.getUTCFullYear()===c.year&&d.getUTCMonth()+1===c.month).map(d=>d.valueOf()));
  const days=c.weeks.flatMap(w=>w?.days??[]);
  return days.some(d=>{
    if(!d||!allowed.has(d.dateObj)||days.filter(x=>x?.dateObj===d.dateObj).length!==1||
      d.activityAvailabilityStatus!=="AVAILABLE"||d.totalPriceByRate?.length!==1||!Array.isArray(d.availabilities))return false;
    const p=d.totalPriceByRate[0];
    return p.rateId===arcticRate&&p.price==="€72.00"&&eur(p.priceDetails,72)&&
      p.originalPrice==="€72.00"&&p.hasDiscount===false&&eur(p.additionalItemsPriceDetails,0)&&
      p.priceByPricingCategory?.length===2&&p.priceByPricingCategory.every((v,i)=>i===0
        ? v.pricingCategoryId===adultId&&v.categoryPrice==="€45.00"&&v.categoryTotalPrice==="€45.00"
        : v.pricingCategoryId===childId&&v.categoryPrice==="€27.00"&&v.categoryTotalPrice==="€27.00")&&
      d.availabilities.some(v=>{
        const x=v.activityAvailability;
        return v.closed===false&&v.availabilityCount>=2&&x?.activityId===240249&&x.availabilityStatus==="AVAILABLE"&&
          x.minParticipants===1&&x.minParticipantsToBookNow===1&&x.ratesAvailable?.includes(arcticRate);
      });
  });
}
async function arcticJson(url,options,fetchImpl){
  const r=await fetchSourceResponse(url,{...options,signal:AbortSignal.timeout(6000),headers:{
    "User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)",...options.headers,
  }},(target,init)=>{
    if(target.href!==url)throw Error("Unexpected Arctic Sauna World API redirect");
    return fetchImpl(target.href,init);
  });
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||
    r.headers.get("content-type")?.split(";")[0].trim()!=="application/json"||Number(r.headers.get("content-length"))>2000000){
    await r.body?.cancel();throw Error("Unexpected Arctic Sauna World API response");
  }
  const text=await readSourceResponse(r,"text");
  if(text.length>2000000)throw Error("Oversized Arctic Sauna World availability");
  return JSON.parse(text);
}

// The same public Bókun product/calendar JSON that powers the displayed
// booking quote. No browser, client credentials, cart or checkout. At most
// one product GET and two monthly read-only availability POSTs.
export async function fetchArcticAvailability(checkedAt,fetchImpl,canStartSource){
  const dates=sampleDays(checkedAt);
  if(!dates.length||!canStartSource())throw Error("Missing Arctic Sauna World review budget");
  const {activity:a}=await arcticJson(activity+"?availabilityRequired=true&currency=EUR&lang=EN",{},fetchImpl);
  if(!validArcticActivity(a))throw Error("Arctic Sauna World product changed");
  const months=new Set(dates.map(d=>d.getUTCFullYear()+"/"+(d.getUTCMonth()+1)));
  for(const month of months){
    if(!canStartSource())throw Error("Arctic Sauna World review budget reached");
    const {calendar}=await arcticJson(activity+"/"+month+"?currency=EUR&lang=EN",{
      method:"POST",headers:{"content-type":"application/json"},body:pair,
    },fetchImpl);
    const proof={checkedAt,operator:resortArticle,activity:a,calendar};
    if(verifyArctic(proof,checkedAt))return proof;
  }
  throw Error("No matching Arctic Sauna World nearby two-person price");
}

async function readArctic({ url, html, checkedAt, canStartSource, fetchImpl, ordinaryDownload, readPage }) {
  const dates = sampleDays(checkedAt);
  if (url !== arctic || !ordinaryDownload || typeof fetchImpl !== "function" || !dates.length ||
      typeof html !== "string" || html.length > 200000 ||
      nordicPageFingerprint(html, url).digest !== "ff51fc828805dc061b607078729b9549dbff8a1926663669f8b8f6c5de0a0250" ||
      !canStartSource()) throw Error("Unexpected Arctic Sauna World ticket page");
  // The operator, not the widget, gives the winter dates and free ages.
  const official = readPage ? await readPage(harriniva) : await exactSource(harriniva, "text/html", fetchImpl);
  const operator = nordicPageFingerprint(official, harriniva).digest;
  if (!load(official)('a[href="' + arctic + '"]').length ||
      operator !== resortArticle ||
      !canStartSource()) throw Error("Arctic Sauna World terms or booking link changed");
  return { ...await fetchArcticAvailability(checkedAt, fetchImpl, canStartSource), operator };
}

const originalAppara = { title: "Kertalippu", prices: ["Kertalippu 8,90 €/hlö (1 h, sama aikuisille ja lapsille, max 12 hlö/vuoro; etusivulla alk. 8,90 €)"], terms: ["Sauna lämpimänä keskiviikosta sunnuntaihin; yleiset sekasaunavuorot kaikille halukkaille, paikka varataan etukäteen varauskalenterista.", "Varauskalenterista saa koodin sähkölukkoon ja alakerran pukuhuoneisiin; saunalla ei ole henkilökuntaa.", "Tarkat vuoroajat ja hinnat varauskalenterissa.", "5 ja 10 kerran sarjaliput edullisemmin (hintoja ei julkaistu sivulla).", "Vuoroajat vain varauskalenterissa — aukioloajat tuntemattomat, tarkista 20.–22.12."] };

export const finnishBookingTickets = [
  {
    section: "fi-apparan-rantasauna-hameenlinna",
    owner: "Apparan rantasauna",
    operator: "Appara",
    code: "109",
    name: "Apparan rantasauna",
    website: lake,
    address: "Olympiakatu 18-20, 13130 Hämeenlinna",
    environment: "mixed",
    reservationOnly: true,
    previousUrl: lake,
    previousBooking: { title: "Varaa yleinen saunavuoro", url: "https://verkkokauppa.appara.fi/tuotteet/yleinen-saunavuoro" },
    url: appara,
    checkedAt: apparaChecked,
    read: readAppara,
    recoveryRead: "direct",
    verify: verifyAppara,
    offers: [originalAppara],
    seedOffers: [{ ...originalAppara, terms: [...originalAppara.terms,
      "Sarjalipun etupisteet voimassa 12 kuukautta ostohetkestä (verkkokaupan ehdot); sarjalipputilaus sitova, ei palautusta."] }],
    updated: [{
      title: "Kertalippu",
      prices: ["Aikuinen 9,90 €", "Alle 16-vuotias 6,90 €"],
      terms: ["Sauna lämpenee keskiviikosta sunnuntaihin. Yleinen vuoro kestää tunnin, ja mukaan mahtuu 12 henkilöä.",
        "Varaa paikka etukäteen. Saat pukuhuoneiden PIN-koodin sähköpostitse maksun jälkeen."],
    }],
  },
  {
    section: "fi-arctic-sauna-world",
    owner: "Arctic Sauna World",
    operator: "Harriniva Hotels & Safaris",
    code: "498",
    name: "Arctic Sauna World",
    website: harriniva,
    address: "Jerisjärventie 91, 99300 Muonio",
    environment: "indoor",
    previousUrl: "https://harriniva.fi/en/package/best-of-northern-lights-muonio/",
    url: arctic,
    checkedAt: arcticChecked,
    from: "2026-11-28",
    through,
    read: readArctic,
    verify: verifyArctic,
    offers: [{ title: "Liput", prices: ["Aikuiset ja yli 12-vuotiaat 45 €", "Alle 4-vuotiaat maksutta"], terms: ["Lippu voimassa 2 tuntia; ennakkovaraus suositeltu.", "Lasten 4–11 v. ja perhelipun hinta vain varausjärjestelmässä, ei julkaistu sivulla.", "Talvikausi 28.11.2026–11.4.2027."] }],
    updated: [{
      title: "Esimerkkihinnat (2 h)",
      prices: ["12 vuotta täyttänyt 45 €", "4–11-vuotias 27 €", "Alle 4-vuotiaat maksutta"],
      terms: ["Hinnat on tarkistettu yhdelle aikuiselle ja yhdelle lapselle. Tarkista oman vuorosi hinta ja saatavuus varauskalenterista.",
        "Uima-asu on pakollinen. Pyyhe sisältyy hintaan.", "Talvikausi 28.11.2026–11.4.2027."],
    }],
  },
  arcticForestSpaTicket,
];
