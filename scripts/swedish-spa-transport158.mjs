import {admissionVisible} from "../src/model.ts";
import {readKusthotelletAdvertisedBrunchPrice} from "./kusthotellet-spa-brunch-admission.mjs";
import {isVarbergCalendar150,retainedVarbergCalendar150} from "./swedish-varberg-calendar150.mjs";
const standing={
 "skepparholmen-nacka-spa":{
  url:"https://boka.skepparholmen.se/sv/extras/02eacdbc-2e07-4060-a7c5-cfa7b0b11f3b",title:"Breakfast & spa – dagpaket",heading:"Breakfast & spa",format:"jan1SkepparholmenBreakfast",
  price:/^Breakfast & spa \(frukostbuffé och spa 09\.00–12\.00\) – från ([1-9]\d*) kr\/person$/u,
  term:"Bokningsbart dagpaket; välj datum för aktuell prisuppgift och tillgänglighet. Badrock, tofflor och handduk ingår. Inte pris för enbart spaentré."
 },
 "kusthotellet-styrso-havskuren":{
  url:"https://kusthotelletstyrso.se/restaurangen/",title:"SPA & BRUNCH – helgpaket från 16 januari 2027",heading:undefined,format:"kusthotelletSpaBrunch",
  price:/^SPA & BRUNCH, tre timmars Havskuren spa och brunch – ([1-9]\d*) kr\/person$/u,
  term:"Premiär 16 januari 2027. Bokningsbart lördagar och söndagar i mån av plats; från 16 år (bokas som vuxen). Badrock, handduk och tofflor ingår. Inte pris för enbart spaentré."
 }
};
export function spaTransportVenue158(f,s,r){
 if(f!==s||!r)return undefined;
 if(isVarbergCalendar150(f,s,r))return f;
 const c=Object.hasOwn(standing,f)?standing[f]:undefined;
 if(c&&["url","title","heading","format"].every(k=>c[k]===r[k])&&r.validFrom==="2027-01-01"&&r.validTo==="2027-12-31"&&r.requiredPriceRows===1)return f;
}
export function retainedSpaTransport158(id,rule,prior,stamp,today,advertisedAmount){
 if(spaTransportVenue158(id,id,rule)!==id||!prior)return;
 if(isVarbergCalendar150(id,id,rule))return retainedVarbergCalendar150(rule,prior,stamp,today);
 const c=standing[id],elapsed=Date.parse(stamp)-Date.parse(prior.checkedAt);
 if(today<rule.validFrom||today>rule.validTo||!Number.isFinite(elapsed)||elapsed<0||elapsed>24*60*60*1000||prior.title!==c.title||prior.url!==c.url||prior.scope!==c.heading||
    !Array.isArray(prior.prices)||prior.prices.length!==1||!Array.isArray(prior.terms)||prior.terms.length!==1||prior.terms[0]!==c.term||
    !admissionVisible(prior,new Date(stamp)))return;
 const match=prior.prices[0].match(c.price);
 if(!match||Number(match[1])>10000||advertisedAmount!==undefined&&match[1]!==advertisedAmount)return;
 const checked=new Date(prior.checkedAt).toLocaleDateString("sv-SE",{timeZone:"Europe/Stockholm"});
 if(checked<rule.validFrom||checked>rule.validTo)return;
 return prior;
}
export function currentSpaAuthority158(id,url,html){
 if(id==="kusthotellet-styrso-havskuren"&&url===standing[id].url)return readKusthotelletAdvertisedBrunchPrice(html);
}
