import {createHash} from "node:crypto";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
export const stGeorgeEventUrl="https://www.stgeorgehelsinki.com/journal/moonlight-swim";
const site="https://www.stgeorgehelsinki.com/care/spa-and-gym";
const title="Moonlight Swim at St. George Care on 15 Jan, 19 Feb, 19 Mar & 16 Apr";
export function stGeorgeEventFingerprint(html,url=stGeorgeEventUrl){
  if(url!==stGeorgeEventUrl)throw Error("Wrong St. George event identity");
  const $=load(html),stamp=$("div.header.journal > div.time");
  const visible=node=>!$(node).closest("[hidden],[inert],[aria-hidden=true i]").length&&!$(node).parents().add(node).toArray().some(el=>
    /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(el).attr("style")??""));
  // The actual SSR header showed the current date rather than a fixed
  // publication date; normalize only that single visible header leaf, not
  // any date in the body, event heading, admission terms or booking link.
  if(stamp.length!==1||stamp.children().length||!visible(stamp[0])||
    !/^(?:0?[1-9]|[12]\d|3[01]) (?:January|February|March|April|May|June|July|August|September|October|November|December), 202[67]$/u.test(stamp.text().trim())||
    $("h1").toArray().filter(el=>$(el).text().trim()===title&&visible(el)).length!==1)
    throw Error("St. George Moonlight Swim header changed");
  const booking=$("a[href]").toArray().filter(el=>$(el).text().trim()==="REGISTER"&&visible(el));
  if(booking.length!==1)throw Error("St. George registration link changed");
  const href=$(booking[0]).attr("href"),address=new URL(href);
  if(address.protocol!=="https:"||address.username||address.password||address.search||address.hash)throw Error("Unexpected St. George registration target");
  stamp.text("Event article date");
  const doc=reviewedArticleFingerprint($.html(),url);
  return {...doc,digest:createHash("sha256").update(JSON.stringify([doc.digest,href])).digest("hex")};
}
// Re-reviewed 31 Dec 2026: same four public event dates, 21:15–22:45,
// age 18, pool and sauna access, and direct Moonlight Swim registration.
export const stGeorgeEventProof="98b5f9573db0e2e8346fd6785a415a73f044f30d3e855c4eeb430d6e2f35ef22";
const dates=["2027-01-15","2027-02-19","2027-03-19","2027-04-16"];
const id="fi-st-george-care";
// Four exact public events. General treatment bookings and hotel access
// are intentionally not represented as a public swim timetable.
export function stGeorgeEventPool(proofs={event:stGeorgeEventProof,primary:"94d5eb9024df4ebe28875429d637c43e2f17ed04251b9139f1b6d941cb70d353"}) {
  const from="2027-01-15",through="2027-04-16";
  return {id,url:stGeorgeEventUrl,extraUrl:site,reviewedFrom:"2026-12-31",through,
    matches(f,s){return f.id===id&&f.name==="St. George Care"&&f.operator==="Hotel St. George"&&f.municipalityCode==="091"&&f.sections.length===1&&
      s.id===id&&s.name===f.name&&s.website===site&&s.address==="Lönnrotinkatu 4, 00120 Helsinki"&&s.environment==="indoor"&&s.reservationOnly===true&&
      !f.upcoming&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure&&[site,stGeorgeEventUrl].includes(s.sources.hours?.url)&&
      (!s.sources.hoursSupplement||s.sources.hoursSupplement.url===site);},
    parse(html,source,key,extra){
      if(key!==id||source.url!==stGeorgeEventUrl||dateIn(source)<"2026-12-31"||dateIn(source)>through||
        stGeorgeEventFingerprint(html).digest!==proofs.event||!extra||
        reviewedArticleFingerprint(extra,site).digest!==proofs.primary)throw Error("St. George public event needs review");
      const known={start:1275,end:1365,restricted:true,note:"Varaus vaaditaan; vain aikuisille",publicBookable:true};
      const blank=Array(7).fill(null);
      return {
        hours:[{kind:"swim",label:"Kuutamouinti (90 min, K-18)",week:blank,validFrom:from,validTo:through,
          notes:["Vain erikseen ilmoitetut neljä yleisötapahtumaa. Varaa ja maksa paikka etukäteen; ikäraja 18 vuotta.",
            "Tavallinen spa-alue on hoitoasiakkaiden, jäsenten ja hotellivieraiden käytössä. Ei yleistä päiväuinnin aukioloaikaa."],source},
          {kind:"entry",label:"Viimeistä sisäänpääsyä ei ole vahvistettu",week:blank,validFrom:from,validTo:through,notes:[],source}],
        exceptions:dates.map(date=>({from:date,to:date,kind:"swim",intervals:[{...known}]})),
        hoursSupplement:{url:site,checkedAt:source.checkedAt},
      };
    },
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours)return false;
      if(src?.url===site&&src.checkedAt===""&&s.hours.length===0&&s.exceptions.length===0&&!supp)return true;
      return src?.url===stGeorgeEventUrl&&supp?.url===site&&supp.checkedAt===src.checkedAt&&
        Number.isFinite(Date.parse(src.checkedAt))&&Date.parse(src.checkedAt)<=+new Date(now)&&
        s.hours.every(h=>h.source?.url===stGeorgeEventUrl&&h.source?.checkedAt===src.checkedAt)&&
        saunaTimetableKey(s)===saunaTimetableKey(result);
    },
  };
}
