import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2027-01-03",through="2027-01-31",checkedAt="2027-01-02T13:49:14.522Z";
export const britannia160={
 id:"no-britannia-spa",url:"https://britannia.no/en/spa/spa",extraUrl:"https://britannia.no/en/collector/britannia-spa-a-wellness-experience-in-trondheim",booking:"https://britannia.no/en/spa/booking/1021",
 destination:["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
 article:{title:"Treatments & massage in Trondheim | Britannia Hotel Spa",digest:"76afc2ad59e499fb1fd677d420853582f9f88677287f790916eb44f578eb0d34",rawDigest:"4f147fc4c5ee573b4ccce1134895617ec6e7126e5c7dbc6d6f3ae8de9618a0bf",
 proof:["25 December - 3 January: 08:00 - 20:00","We are now also opening our doors to external guests.","On weekdays between 9:00 AM - 3:00 PM, and on Sundays between 12:00 PM - 6:00 PM, you can purchase a day pass to Britannia Spa for NOK 695 per person.","Between 09.00 - 11.00, children are welcome accompanied by a paying adult"]},
 extra:{title:"Britannia Spa - A Wellness Experience in Trondheim",digest:"44e51bbd92c4df8e7a7d4a67fddbec00f7acb2d0d6efdd9e1301f5fd49caeb7d",rawDigest:"b28a1d2e252a4c5084560a8f7a7b323bb10773f393ee309fd790816c1a2284a5",
 proof:["the spa is open to both hotel guests and visitors from outside the hotel","Britannia Spa offers day passes for anyone wishing to treat themselves with a break from everyday life, without staying overnight at the hotel.","As a day spa guest, you'll have full access to all facilities and enjoy the same service and standard as our hotel guests."]},
 bookingReceipt:{checkedAt:"2027-01-02T13:49:14.522Z",rawDigest:"19d0b5c9c0f316a0216a71361607a5a73ff13f09d48267cebd398c408ebab12a",renderedDigest:"9b6306527d50006a9e315396516bcc4f9cbb92c5646983d0fe3558f93f1ae880",
 dated:[["2027-01-02","450cc0fb7f02abb6200d9f2a90e13c9d7420c86f768621a04eea55516ec95150","no online hours; phone alternative"],["2027-01-03","154942192fe0a75748bb48fe9b3bd589295da4b16e1bc57ff97fcef23ead3bbc","Entrance displayed"],["2027-01-04","154942192fe0a75748bb48fe9b3bd589295da4b16e1bc57ff97fcef23ead3bbc","Entrance displayed"],["2027-01-09","450cc0fb7f02abb6200d9f2a90e13c9d7420c86f768621a04eea55516ec95150","no online hours; phone alternative"]],
 proof:["SPA ENTRANCE","You have access to the spa facilities between 09:00 - 15:00. On Sundays you have access between 12:00-18:00. You choose your arrival time within the stated time frame.","695 NOK"]}
};
function prove(html,url,a){
 const f=reviewedArticleFingerprint(html,url);
 if(f.title!==a.title||f.digest!==a.digest||a.proof.some(x=>!f.text.includes(x)))throw Error("Britannia external day pass changed");
}
export function britannia160Programme(source){
 const note="Dagsbillett for gjester utan hotellopphald: inngang i det oppgitte tidsrommet, vel ankomst ved bestilling. Dette er publisert tilgangsvindauge, ikkje ein stadfesta ledig plass eller hotellets fullstendige opningstid.";
 const notes=[note,"Måndag–fredag kl. 09–15; søndag kl. 12–18. Ingen ordinær dagsbillett laurdag er oppgitt. Behandling og hotellopphald er separate tilbod. Barn 0–15 år er velkomne kl. 09–11 med betalande vaksen; eitt barn gratis per slik vaksen. Avklar barnereglar ved søndagsinngang.","Juleprogrammet for hotellet gjeld til og med 3. januar. Den eksterne dagsbilletten var synleg for 3. januar i bestillingskalenderen. Ingen online tider for 2. eller 9. januar vart viste; operatøren oppmodar då til telefonkontakt. Dette er ikkje stadfesta stenging eller ein garanti om ledige plassar."];
 const range=(start,end)=>[{start,end,restricted:true,publicBookable:true,note}];
 return {hours:[{kind:"swim",label:"Britannia Spa – dagsinngang",facilityOnly:true,source,validFrom:from,validTo:through,notes,
 week:[range(540,900),range(540,900),range(540,900),range(540,900),range(540,900),null,range(720,1080)]}],exceptions:[],hoursSupplement:{url:britannia160.extraUrl,checkedAt:source.checkedAt}};
}
export function parseBritannia160(html,source,id,extra){
 const r=britannia160,at=Date.parse(source?.checkedAt);
 if(r.id!==id||source?.url!==r.url||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>through)throw Error("Wrong Britannia venue/edition");
 prove(html,r.url,r.article);prove(extra,r.extraUrl,r.extra);
 const $=load(html),link=$("a[href]").filter((_,e)=>$(e).text().replace(/\s+/gu," ").trim()==="Book entry to Britannia Spa"&&!$(e).closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template").length);
 if(link.length!==1||new URL(link.attr("href"),r.url).href!==r.booking)throw Error("Britannia day-entrance product changed");
 return britannia160Programme(source);
}
function matches(f,s,at){
 const r=britannia160;
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.url||s.website!==r.url||s.reservationOnly||s.nonPublicAccess||
 !matchesNordicReviewPin(f,s,r.destination)||s.location!=null||s.closure||s.notices?.length||s.holidays?.length||s.statusRequired||s.outdoorStatusRequired||s.sources?.specialHours)return false;
 const source=s.sources?.hours;
 if(source?.url!==r.url)return false;
 if(!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
 if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at)return false;
 const p=britannia160Programme(source);return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
}
export function norwegianBritannia160Route(f,now){
 const r=britannia160,at=now.getTime();
 if(f.id!==r.id||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.url:undefined,extraUrl:r.extraUrl,through,
 matches:(f,s)=>matches(f,s,at),parse:parseBritannia160};
}
export function applyBritannia160Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt),r=britannia160;
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000||local.format(t)>through)return false;
 const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
 if(!f||!seed||!matches(f,f.sections[0],t)||!matches(seed,seed.sections[0],t))return false;
 const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)return false;
 const source={url:r.url,checkedAt},p=britannia160Programme(source);
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 return true;
}
