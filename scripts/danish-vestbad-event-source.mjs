import {createHash} from "node:crypto";
import {load} from "cheerio";
export const vestbadEvents="https://vestbad.halbooking.dk/newlook/proc_liste.asp";
const events=[
 ["43737","Hverdags Wellness (kun online booking)","Man 4. jan 2027","18:00 - 20:00","DKK 175,00"],
 ["44848","Formiddags wellness (kun online booking)","Tir 5. jan 2027","10:00 - 12:00","DKK 149,00"],
 ["43738","Hverdags Wellness (kun online booking)","Ons 6. jan 2027","18:30 - 20:30","DKK 175,00"],
 ["44849","Formiddags wellness (kun online booking)","Tor 7. jan 2027","10:00 - 12:00","DKK 149,00"],
 ["43413","Vandgymnastik","Tir 5. jan 2027","06:45 - 07:30","DKK 85,00","Svømmehal: Morskabs - bassin"],
 ["43414","Vandgymnastik","Tor 7. jan 2027","06:45 - 07:30","DKK 85,00","Svømmehal: Morskabs - bassin"],
];
const plain=t=>t.replace(/\s+/gu," ").trim(),hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
export function vestbadEventsFingerprint(html){
 const $=load(html),text=[];
 if($("title").length!==1||plain($("title").text())!=="Vestbad"||$("head meta[http-equiv=refresh i]").length)throw Error("Vestbad booking calendar changed");
 for(const [id,name,date,time,price,place="Wellness: Wellnesslokale"] of events){
   const r=$("tr.infinite-item#item"+id),wide=r.children("td.liste_wide.min992"),info=wide.filter(".holdinfo"),event=wide.filter((_,n)=>$(n).children("span.strong").length===1&&!$(n).hasClass("holdinfo"));
   const copies=r.find("div.holdinfo");
   // Scope only the published event identity, time, location and price,
   // never staff names, current seat count or JavaScript/link parameters.
   if(r.length!==1||r.closest(hidden).length||event.length!==1||info.length!==1||copies.length!==1||
     plain(event.text())!==name+date+time||plain(info.find("span.strong").text())!==price||
     !plain(info.text()).startsWith(place+time)||
     !plain(copies.text()).startsWith(name+date+time+place)||
     plain(copies.find("span.strong").last().text())!==price||
     /aflyst|annulleret|flyttet/iu.test(plain(r.text()))||
     [event,info,copies].some(n=>n.closest(hidden).length||n.find(hidden).length||
       [n,...n.parents().toArray().map(e=>$(e))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??""))))
       throw Error("Vestbad reviewed event changed: "+id);
   text.push([name,date,time,price].join(" "));
 }
 const projection=text.join("\n");
 return {text:projection,digest:createHash("sha256").update(projection).digest("hex")};
}

// Public baby course category opened through the operator's named tile.
// Fix the two actual scheduled indoor-pool courses, excluding seat counts,
// instructors, forms and unrelated therapy/wellness courses.
export const vestbadBabyCourses="https://vestbad.halbooking.dk/newlook/proc_liste.asp?kategori=1505";
const babies=[
 ["44495","Muslinger 2-5 mdr","12-01-2027 - 16-03-2027","(Samlet tilmelding til 8 dage)","Tirsdage","10:00 - 10:30","DKK 872,00"],
 ["44567","Krabber 6-12 mdr","12-01-2027 - 16-03-2027","(Samlet tilmelding til 8 dage)","Tirsdage","11:10 - 11:40","DKK 872,00"]
];
export function vestbadBabyswimFingerprint(html){
 const $=load(html),text=[];
 if($("title").length!==1||plain($("title").text())!=="Vestbad"||$("head meta[http-equiv=refresh i]").length)throw Error("Vestbad baby course calendar changed");
 const place="Svømmehal: Stort varmtvands bassin";
 for(const [id,name,date,period,day,time,price] of babies){
   const r=$("tr.infinite-item#item"+id),wide=r.children("td.liste_wide.min992"),info=wide.filter(".holdinfo"),event=wide.filter((_,n)=>$(n).children("span.strong").length===1&&!$(n).hasClass("holdinfo"));
   const copies=r.find("div.holdinfo");
   if(r.length!==1||r.closest(hidden).length||event.length!==1||info.length!==1||copies.length!==1||
      plain(event.text())!==name+date+period+day+time||plain(info.find("span.strong").text())!==price||
      !plain(info.text()).startsWith(place+time)||!plain(copies.text()).startsWith(name+date+period+day+time+place)||
      plain(copies.find("span.strong").last().text())!==price||
      /aflyst|annulleret|flyttet/iu.test(plain(r.text()))||
      [event,info,copies].some(n=>n.closest(hidden).length||n.find(hidden).length||
        [n,...n.parents().toArray().map(e=>$(e))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??""))))
       throw Error("Vestbad reviewed baby course changed: "+id);
   text.push([name,date,period,day,time,place,price].join(" "));
 }
 const projection=text.join("\n");
 return {text:projection,digest:createHash("sha256").update(projection).digest("hex")};
}

export const vestbadWellnessDetails="https://vestbad.halbooking.dk/newlook/proc_vishold.asp?hold=43737";
