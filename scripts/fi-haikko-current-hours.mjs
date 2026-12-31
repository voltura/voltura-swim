import {createHash} from "node:crypto";
import {load} from "cheerio";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";

const id="fi-haikon-kylpyla",url="https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla";
const extraUrl="https://www.haikko.fi/fi/tarjoukset-ja-hotellipaketit/juhlapyhat/uusivuosi";
const from="2026-12-31",through="2027-01-31";
const prior=["0db27db3dfca6c28bf0f0701eeb398002c776478e8db6a5fe71fa0b154f26670",
  "db7596fdb9d245f7017eedfd80d930507bc0e02b0bbcf6ab4ff3a69934edb077"];
const titles=["Haikko Spa – Rentouttava kylpyläelämys Porvoossa","Uusivuosi Haikossa | Kartano & Kylpylähotelli Haikko, Porvoo"];
const proofs={main:"44a0ff169c68b54c8499253d8fad2631c8423cd2dfb232c7a5b1511c40e391f6",
  extra:"c09f98bc0c57fc94b03c27a68ce22156bf3aabf965cd0468b4a47e2889a9c9b0",
  runtime:"4009527b06902e2fcd3c2ce78c0652caf43bda1783d1577198d0c3919782c607"};
const span=(start,end)=>({start,end});
const reserved=(start,end)=>({...span(start,end),restricted:true,note:"Varaus vaaditaan"});

// The site's React streaming root is initially hidden until its exact
// B:0/S:0 replacement runs. Inspect that sole reviewed root, not arbitrary
// hidden content, and bind the actual replacement script without executing it.
export function haikkoRenderedDocument(html,address,title,runtime) {
  const $=load(html),root=$('body > div[hidden][id="S:0"]'),placeholder=$('template[id="B:0"]');
  const script=$("script").filter((_,e)=>$(e).text().includes('$RC("B:0","S:0")'));
  const hiddenSelector="[hidden],[inert],[aria-hidden=true i]";
  if($("head title").text().trim()!==title||$('link[rel=canonical]').length!==1||
      $('link[rel=canonical]').attr("href")!==address||root.length!==1||$('[id="S:0"]').length!==1||
      Object.keys(root.attr()).length!==2||root.children("main").length!==1||$("main").length!==1||
      placeholder.length!==1||$('[id="B:0"]').length!==1||placeholder.closest(hiddenSelector).length||
      script.length!==1||createHash("sha256").update(script.text()).digest("hex")!==runtime||
      root.parents().toArray().some(el=>$(el).is(hiddenSelector))||
      root.children("main").is(hiddenSelector))throw Error("Haikko streaming document changed");
  root.removeAttr("hidden");
  return winterDocument($.html());
}

function result(source) {
  return {hours:[{kind:"swim",label:"Päiväkävijän kylpylä",facilityOnly:true,validFrom:from,validTo:through,source,
    week:[[span(900,1260)],[span(900,1260)],[span(900,1260)],[span(900,1260)],[span(540,1380)],null,[span(780,1200)]],
    notes:["Kylpyläkäynti 1,5 tuntia. Klo 18 jälkeen altaat ja saunat on varattu yli 12-vuotiaille.",
      "Kertaliput eivät ole myynnissä lauantaisin eikä sunnuntaisin klo 9–13. Hotellivieraiden ja muiden korttien pääsy on erillinen.",
      "Ennakkovarausta suositellaan. Uutenavuotena 31.12. ja 1.1. sisäänpääsy vain ajanvarauksella. Kynttiläuinti 31.12. klo 18–23 (K-12)."]}],
    exceptions:[
      {from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[reserved(900,1380)]},
      {from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[reserved(540,1380)]},
      {from:"2027-01-06",to:"2027-01-06",kind:"swim",unconfirmed:true},
      {from:"2027-01-11",to:"2027-01-19",kind:"swim",intervals:[]},
    ],hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
}
export function haikkoCurrentPoolWithProof(proof=proofs) {
  return {id,url,extraUrl,through,reviewedFrom:from,
    matches(f,s) {
      return f.id===id&&f.name==="Haikon kylpylä"&&f.municipalityCode==="638"&&f.sections.length===1&&
        s.id===id&&s.name===f.name&&s.website===url&&s.address==="Haikkoontie 114, 06400 Porvoo"&&
        s.environment==="indoor"&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505732"&&
        !f.upcoming&&!s.memberSwimming&&!s.nonPublicAccess&&!s.reservationOnly&&!s.closure&&s.sources?.hours?.url===url&&
        (!s.sources.hoursSupplement||s.sources.hoursSupplement.url===extraUrl);
    },
    parse(html,source,key,extra) {
      if(key!==id||source.url!==url||dateIn(source)<from||dateIn(source)>through||
          haikkoRenderedDocument(html,url,titles[0],proof.runtime).digest!==proof.main||
          haikkoRenderedDocument(extra,extraUrl,titles[1],proof.runtime).digest!==proof.extra)
        throw Error("Haikko public spa or holiday timetable needs review");
      return result(source);
    },
    ownsPrevious(s,parsed,now) {
      const source=s.sources?.hours,supplement=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||source?.url!==url||
          !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
          s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==source.checkedAt))return false;
      const key=finnishPreviousProgramme(s);
      return prior.includes(key)&&!supplement||key===finnishPreviousProgramme(parsed)&&supplement?.url===extraUrl&&supplement.checkedAt===source.checkedAt;
    },
  };
}
export const haikkoCurrentPool=haikkoCurrentPoolWithProof();
