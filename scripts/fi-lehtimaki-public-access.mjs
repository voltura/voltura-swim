import { isDeepStrictEqual as same } from "node:util";
import { dateIn,hoursEntry } from "./finnish-pool-hours-shared.mjs";
import {createHash} from "node:crypto";
import {load} from "cheerio";
const url="https://www.lehtimaenopisto.fi/palvelut/";
const flat=(v)=>v.replace(/\s+/gu," ").trim();
export function lehtimakiProof(html){
 const $=load(html);
 if($("title").length!==1||flat($("title").text())!=="Palvelut"||
    $('link[rel=canonical]').length!==1||$('link[rel=canonical]').attr("href")!==url||
    $("meta[http-equiv=refresh i],[role=alert]").length)throw Error("Lehtimäen Opisto identity/alert changed");
 $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
 $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
 const main=$("main#pkwrapper"), scope=$("aside#palvelubannerit-wrapper > section > article > div#solu8151");
 const heading=scope.find("table h2").filter((_,n)=>flat($(n).text())==="Uimahalli");
 if(main.length!==1||scope.length!==1||heading.length!==1||heading.closest("table").find("h2").length!==1||
    heading.parent().is("td")!==true||heading.parent().children("p").length!==7||
    $("h2").filter((_,n)=>flat($(n).text())==="Uimahalli").length!==1)throw Error("Lehtimäen Opisto pool scope changed");
 const m=main.clone(),t=heading.closest("table").clone();
 for(const x of [m,t])x.find("p,h1,h2,h3,h4,h5,h6,div,article,li,td,th,tr,br,section,dt,dd").each((_,n)=>$(n).before(" ").after(" "));
 const mainText=flat(m.text()),poolText=flat(t.text());
 if(!mainText.includes("Opiston uimahalli ja uusittu saunaosasto, kuntosali tai juhlasali ovat vuorattavissa.")||
    !poolText.includes("Uimahalli on tällä hetkellä lähinnä opiston omassa käytössä. Yleisöuinteja ei toistaiseksi ole tarjolla."))throw Error("Lehtimäen Opisto public access changed");
 return {digest:createHash("sha256").update(JSON.stringify([url,"Palvelut",mainText,poolText])).digest("hex"),mainText,poolText};
}

const id="fi-lehtimaen-opiston-uimahalli",name="Lehtimäen Opiston uimahalli";
const from="2026-12-31",through="2027-01-31";
const oldNote="Varaa uimahalli opistolta etukäteen. Yleisöuintivuoroja ei tällä hetkellä järjestetä.";
const note="Uimahalli on toistaiseksi pääasiassa opiston omassa käytössä; yleisöuintivuoroja ei ole tarjolla. Uimahallin vuokrauksesta ja saatavuudesta voi tiedustella opistolta. Yleisöuinnin alkamispäivää ei ole ilmoitettu.";
const booking=[{title:"Varaa uintivuoro",url}];
const factUrl="https://api.lipas.fi/v1/sports-places/505923";
function programme(source){
  // Verified public swim is unavailable, not a closure of the institution's
  // pool or a bookable private hire session. The cap is a review deadline,
  // not a published reopening date.
  return {hours:[{...hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),from,through,source),notes:[note]}],exceptions:[]};
}
export const lehtimakiPublicAccess={
  id,url,through,reviewedFrom:from,
  matches(f,s){
    return f.id===id&&f.name===name&&f.operator==="Lehtimäen Opisto"&&f.municipalityCode==="005"&&f.sections.length===1&&
      s.id===id&&s.name===name&&s.website===url&&s.address==="Opistotie 1, 63500 Lehtimäki"&&s.environment==="indoor"&&
      s.sources?.facts?.url===factUrl&&Array.isArray(s.location)&&s.location.length===2&&
      s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[62.8198535935414,23.9459280979934][i])<0.0001)&&
      s.reservationOnly===true&&!s.nonPublicAccess&&!s.memberSwimming&&!f.upcoming;
  },
  parse(html,source,key){
    const checked=dateIn(source);
    if(key!==id||source.url!==url||checked<from||checked>through||
      lehtimakiProof(html).digest!=="d9bca1b5f1785ff0401c1a09642ce9172e47e782295c9c61c3c2e531c01a15ab")
      throw Error("Lehtimäen Opisto public access edition changed");
    return programme(source);
  },
  ownsPrevious(s,result,now){
    const h=s.sources?.hours;
    if(s.holidays?.length||s.exceptions?.length||s.closure||s.sources.hoursSupplement||s.sources.specialHours||
      !same(s.booking,booking)||h?.url!==url||!same(result.exceptions,[]))return false;
    if(h.checkedAt===""&&!s.hours.length&&!s.sources.status&&same(s.visit?.notes,[oldNote]))return true;
    return Number.isFinite(Date.parse(h.checkedAt))&&Date.parse(h.checkedAt)<=+new Date(now)&&
      same(s.hours,programme(h).hours)&&same(s.visit?.notes,[note])&&
      s.sources.status?.url===url&&Date.parse(s.sources.status.checkedAt)<=+new Date(now);
  },
  visitor(s,source){
    return {fields:{visit:{...s.visit,notes:[note],links:s.visit?.links??[]}},sources:{status:source,visit:source}};
  }
};
