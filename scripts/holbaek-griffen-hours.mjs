import { holbaekPage, needsDanishAdmission2026, recordDanishAdmission2026 } from "./danish-admission-pages.mjs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const hol = {
  id:"dk-holbaek-svoemmecenter", name:"Holbæk Svømmecenter", operator:"Holbæk Sportsby", municipality:"Holbæk", code:"316",
  address:"Sports Alle 1, 4300 Holbæk", location:[55.698025,11.687477], directory:"https://svomning.dk/haller/",
  url:"https://holbaeksportsby.dk/faciliteter/svoemmecenter/",
};
const spaBase="https://bornholmhotels.dk/griffen-spa-hotel/spa-wellness/";
const spa = {
  id:"dk-griffen", name:"Griffen Spa", operator:"Bornholm Hotels", municipality:"Bornholm", code:"400",
  address:"Ndr. Kystvej 34, 3700 Rønne", directory:spaBase+"priser/", url:spaBase+"abningstider/",
};
const calendarPage="https://holbaeksportsby.dk/aabningstider/";
const calendarPdf="https://holbaeksportsby.dk/wp-content/uploads/2026/11/Aabningstider-2026-opdateret-november-30.pdf";
const calendarImage="https://holbaeksportsby.dk/wp-content/uploads/2026/11/Aabningstider-2026-opdateret-november-30-2-1200x848.png";
const holPrice="https://holbaeksportsby.dk/wp-content/uploads/2025/12/Priser_2026-til-www.jpg";
const spaGallery=spaBase+"oplevelser-i-spaen/";
const holTerms="https://holbaeksportsby.dk/handelsbetingelser-gdpr/";
const timezone=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-11";
const sources = {
  hol:[hol.url,"Holbæk Svømmecenter - Svømmehal i Holbæk Sportsby","3f812a202f027508c8258459c421ed1a18d5528e2f34ddeea1b610e83f9fa54c"],
  index:[calendarPage,"Åbningstider - Holbæk Sportsby","2a62b6bd6ab6f971cf44da87b7953a6ce3f326e40f7fa3e7304479ae20213690"],
  holTerms:[holTerms,"Se vores Handelsbetingelser her | Holbæk Sportsby","d6f60858978213f8a20868caa25bb4d91cd87c305b6cb6ab2b459008bb4525d6"],
  spa:[spa.url,"Åbningstider - Griffen Spahotel","fe6c0574f40353dd60ad33c158120ff486aadb832fcd61ce973e1a5b0c07de82"],
  spaPrices:[spa.directory,"Priser - Griffen Spahotel","81fbdc41b3bc960d3f14716209fac1d380a385aae04229da4c00d423d22585eb"],
  spaGallery:[spaGallery,"Oplevelser i spaen - Griffen Spahotel","e480ab5c808c39806b0e89bee0fae072fe1bcee3343ca915eaa0bdf302f8e552"],
};
const hash=x=>createHash("sha256").update(x).digest("hex");
const norm=s=>s.replace(/\s+/gu," ").trim();
const fail=s=>{ throw Error("Holbæk / Griffen evidence: "+s); };
async function fetchExact(url,mime,fetchImpl) {
  const x=await fetchSourceResponse(url,{signal:AbortSignal.timeout(9000),headers:{accept:mime}},(dest,options)=>{
    if (dest.href!==url) fail("source redirected");
    return fetchImpl(dest.href,options);
  });
  if (x.status!==200 || x.url!==url || x.redirected || x.headers.has("refresh") || (x.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==mime) {
    await x.body?.cancel(); fail("unexpected official source or response type");
  }
  return readSourceResponse(x,mime==="text/html"?"text":"bytes");
}
async function checkHTML([url,title,digest],fetchImpl,files=[]) {
  const $=load(await fetchExact(url,"text/html",fetchImpl));
  const canonical=$("head link[rel~=canonical i]");
  if ($("head title").length!==1 || $("head title").text()!==title || canonical.length!==1 ||
      canonical.attr("href")!==url || $("head base, head meta[http-equiv=refresh i]").length) fail("official page identity changed");
  const styles=$("style").toArray().map(n=>norm($(n).text()));
  $("script,style,template").remove();
  const body=$("body"),keys=["src","srcset","data-src","data-srcset","data","poster","alt","href"];
  const items=body.find("a[href],img,source,object,iframe,video,embed").toArray().map(n=>[n.name,...keys.map(k=>n.attribs[k]??"")]);
  const structure=body.find("*").toArray().map(n=>[n.name,...["class","role","style","aria-hidden"].map(k=>n.attribs[k]??""),Object.hasOwn(n.attribs,"hidden")]);
  if (hash(JSON.stringify([norm(body.text()),items,structure,styles]))!==digest ||
      files.some(file=>items.filter(i=>i[1]===file||i.at(-1)===file).length!==1)) fail("published edition, mounted source or competing visible content changed");
}
async function checkBytes(url,mime,expected,fetchImpl) {
  if (hash(await fetchExact(url,mime,fetchImpl))!==expected) fail("reviewed document bytes changed");
}

const slot=(start,end)=>({start,end});
const rows=a=>a.map(x=>slot(...x));
const ordinaryEnd=[1290,930,1290,1290,1110,960,960];
const ordinaryStart=[360,360,360,360,360,480,480];
const ordinaryFence="2026-12-18", holidayEnd="2027-01-03", spaEnd="2026-12-19";
const ordinaryLabel="Offentlig svømning", holidayLabel="Juleferie – annoncerede svømmetider", accessLabel="Sidste indgang";
const period=(validFrom,validTo)=>({validFrom,validTo});
const unknownWeek=()=>Array(7).fill(null);
const group=(kind,label,source,range,week,notes)=>({kind,label,source,...range,week,notes,...(kind==="swim"?{facilityOnly:true}:{})});

// The November calendar showed building times. The centre has since
// published a swimming-specific poster with a half-hour pool call.
const winterReview = Date.parse("2026-12-30T14:04:15.585Z");
const winterEnd = "2027-01-31";
const holidayPoster = "https://holbaeksportsby.dk/wp-content/uploads/2026/12/Aabningstider-jul-nytaar-2026.png";
const holidayProof = "58cf84c5a8f4c5bb5095b5b0883d695a02f19ded56d8261c1bef765cfe8c57d6";
const lastAdmission = "Sidste indgang én time før lukketid.";
const poolCall = "Opkald fra bassinerne 30 minutter før lukketid.";

export function holbaekWinterProgramme(source) {
  const holiday = timezone.format(new Date(source.checkedAt)) <= holidayEnd;
  const ordinary = period("2027-01-04", winterEnd);
  const hours = [
    group("swim", ordinaryLabel, source, ordinary, ordinaryEnd.map((end, i) => [slot(ordinaryStart[i], end - 30)]), [poolCall]),
    group("entry", accessLabel, source, ordinary, ordinaryEnd.map((end, i) => [slot(ordinaryStart[i], end - 60)]),
      ["Sidste indgang én time før ordinær lukketid. På hverdage kl. 06–08 sælges engangsbillet med MobilePay hos livredderen; receptionen er endnu ikke åben."]),
  ];
  if (holiday) {
    // One dated Wednesday-to-Sunday period. Monday and Tuesday are
    // outside the valid range. Keep morning swimming as a separate slot.
    const dated = period("2026-12-30", holidayEnd);
    const week = early => [null, null, rows([[360, 480], [480, 1140 - early]]),
      [slot(480, 720 - early)], [slot(600, 960 - early)], [slot(480, 960 - early)], [slot(480, 960 - early)]];
    hours.push(group("swim", holidayLabel, source, dated, week(30), [poolCall]),
      group("entry", accessLabel, source, dated, week(60), [lastAdmission]));
  }
  return { hours, exceptions: [], hoursSupplement: { ...source, url: calendarPage } };
}

async function checkHolbaekWinter(day, fetchImpl) {
  const html = await fetchExact(hol.url, "text/html", fetchImpl);
  const { $ } = holbaekPage(html, hol.url);
  const link = $("main a").filter((_, el) => norm($(el).text()) === "FERIE & HELLIGDAGE");
  if (link.length !== 1 || link.attr("href") !== calendarPage)
    fail("swimming hours or admission cutoffs changed");
  const calendar = await fetchExact(calendarPage, "text/html", fetchImpl);
  const { $: page, article: index } = holbaekPage(calendar, calendarPage, true);
  const poster = page('main img[src="' + holidayPoster + '"]');
  const currentHoliday = day <= holidayEnd;
  // Removing the expired holiday banner after 3 January is harmless.
  // Never ignore a replacement notice, another timetable or a hidden image.
  const heading = "ændrede åbningstider mellem jul og nytår ";
  if (index.canonical !== calendarPage || index.title !== sources.index[1] ||
      !same(index.headings, ["Åbningstider"]) || page("main picture, main iframe").length ||
      hash(index.text.replace(/^ændrede åbningstider mellem jul og nytår /u, "")) !==
        "5f950fa35ec2de0f0b5793f4ae6bd288bb8b3f74a13303f53f70160dbb975c47" ||
      page("main img").length !== 1 + poster.length || page('main img[src="' + calendarImage + '"]').length !== 1 ||
      currentHoliday && (!index.text.startsWith(heading) || poster.length !== 1)) fail("calendar index changed");
  if (currentHoliday) {
    const hidden = "[hidden],[inert],[aria-hidden=true i]";
    if (poster.attr("alt") !== "Åbningstider jul & nytår" || poster.closest(hidden).length ||
        poster.parents().addBack().toArray().some(el => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(el.attribs.style)) ||
        hash(poster.attr("srcset") ?? "") !== "1167b1e28fe0c52bb9096fd4342ec2b9f787da724b5a281acc55a48e1a1c423f")
      fail("Christmas poster changed");
    await checkBytes(holidayPoster, "image/png", holidayProof, fetchImpl);
  }
}


// Griffen publishes a separate Christmas/New Year programme and repeats
// the reservation-only terms. Never turn building hours into availability.
const spaWinterReview=Date.parse("2026-12-31T17:20:18.283Z");
const spaWinterFrom="2026-12-25";
const spaWinterTo="2027-01-31";
const spaBookingNote="Spaen kræver en bestilt spatid. Dagsgæster (16+) booker direkte hos hotellet; tre timer fra ankomst. Tiderne er ikke bookbare tider.";
export function griffenWinterProgramme(source) {
  const scope=period(spaWinterFrom,spaWinterTo);
  return {hours:[
    group("swim","Spa",source,scope,Array.from({length:7},(_,i)=>i<4?rows([[420,600],[900,1200]]):rows([[420,1200]])),[]),
    group("entry","Sidste indgang ikke bekræftet",source,scope,unknownWeek(),[spaBookingNote]),
  ],exceptions:[
    {from:"2026-12-25",to:"2026-12-30",kind:"swim",label:"Spa",intervals:rows([[420,1200]])},
    {from:"2026-12-31",to:"2026-12-31",kind:"swim",label:"Spa",intervals:rows([[420,1020]])},
    {from:"2027-01-01",to:"2027-01-03",kind:"swim",label:"Spa",intervals:rows([[420,1200]])},
  ]};
}
async function checkGriffenWinter(fetchImpl) {
  // The exact current article includes the holiday timetable, age limit,
  // booking caveat, and explicitly separate events outside ordinary hours.
  for(const [url,title,digest] of [
    [spa.url,sources.spa[1],"b4233b117ba1f5a2662548aa43ae98ab6b45c581185c056fd0811df34810e192"],
    [spa.directory,sources.spaPrices[1],"b9d40ddaf2f81cad42dc7ed1539c1edda2fb08d69ae1ff97166cca924ce6b969"],
  ]) {
    const html=await fetchExact(url,"text/html",fetchImpl),page=load(html);
    const article=reviewedArticleFingerprint(html,url);
    if(article.digest!==digest||article.title!==title||article.canonical!==url||page("head base").length)
      fail("Griffen winter hours or booking conditions changed");
  }
}

function times(v,source) {
  if(v===hol && Date.parse(source.checkedAt)>=winterReview) return holbaekWinterProgramme(source);
  if(v===spa && Date.parse(source.checkedAt)>=spaWinterReview) return griffenWinterProgramme(source);
  if(v===spa)return {
    hours:[
      group("swim","Spa",source,period(from,spaEnd),
        Array.from({length:7},(_,i)=>i<4?rows([[420,600],[900,1200]]):rows([[420,1200]])),
        []),
      group("entry","Sidste indgang ikke bekræftet",source,period(from,spaEnd),unknownWeek(),
        ["Spaen kræver en bestilt spatid. Dagsgæster (16+) booker direkte hos hotellet; tre timer fra ankomst. Tiderne er ikke bookbare tider."]),
    ],
    exceptions:[],
  };
  const ordinary=period(from,ordinaryFence), christmas=period("2026-12-19",holidayEnd);
  const exceptions=Array.from({length:16},(_,i)=>{
    const date=new Date(Date.UTC(2026,11,19+i)), day=date.toISOString().slice(0,10), weekend=[0,6].includes(date.getUTCDay());
    const morning=["2026-12-23","2026-12-28","2026-12-30"].includes(day);
    const open=day==="2027-01-01"?600:480;
    const end=["2026-12-24","2026-12-31"].includes(day)?720:
      weekend||["2026-12-25","2027-01-01"].includes(day)?960:1140;
    return {from:day,to:day,label:holidayLabel,kind:"swim",intervals:rows([...(morning?[[360,480]]:[]),[open,end]])};
  });
  return {hours:[
    group("swim",ordinaryLabel,source,ordinary,ordinaryEnd.map((end,i)=>[slot(ordinaryStart[i],end-30)]),
      ["Svømmecentrets ordinære tider: opkald fra bassinerne 30 minutter før lukketid. Tiderne bekræfter ikke en bestemt banelængde eller en fri bane."]),
    group("entry",accessLabel,source,ordinary,ordinaryEnd.map((end,i)=>[slot(ordinaryStart[i],end-60)]),
      ["Sidste indgang én time før ordinær lukketid. På hverdage kl. 06–08 sælges engangsbillet med MobilePay hos livredderen; receptionen er endnu ikke åben."]),
    group("swim",holidayLabel,source,christmas,unknownWeek(),[]),
    group("entry","Juleferie – sidste indgang ikke bekræftet",source,christmas,unknownWeek(),
      ["Det offentliggjorte juleskema angiver svømmecentrets åbningstider; særskilt opkald fra bassin i juleferien er ikke bekræftet."]),
  ],exceptions,hoursSupplement:{...source,url:calendarPdf}};
}

const federation="https://svomning.dk/haller/haller_info.php?id=58&tilf=111";
const holPoolList=[
  ["50 m bassin","lap",50],["Familiebassin","leisure",15],["Småbørnsbassin","leisure",7.9],
  ["Wellnessbassin","leisure",15],["Terapibassin","teaching",11.7],
];
const spaPoolList=[["Varmtvandspool","leisure",undefined],["Koldtvandsbrønd","leisure",undefined],["Udendørs jacuzzi","leisure",undefined]];
const poolSig=p=>p.map(x=>[x.name,x.kind,x.length]);
function identity(v,facility,s) {
  const expected=v===hol?hol.url:spa.directory, spaSide=v===spa;
  if (facility?.id!==v.id||facility.name!==v.name||facility.operator!==v.operator||facility.municipality!==v.municipality||
    facility.municipalityCode!==v.code||facility.directory!==v.directory||facility.upcoming||facility.hotel||
    facility.sections?.length!==1||facility.sections[0]!==s||s.id!==v.id||s.name!==v.name||s.website!==expected||
    s.address!==v.address||!same(s.location,v.location)||s.environment!=="indoor"||Boolean(s.reservationOnly)!==spaSide||
    s.memberSwimming||s.statusRequired||s.outdoorStatusRequired||s.closure||s.holidays?.length!==0||s.notices?.length!==0||
    s.sources.specialHours||s.pools.some(p=>p.restricted||p.swimLength!==undefined||(p.quantity??1)!==1)) return false;
  return spaSide ? s.spaSource===expected && s.spaName===spa.name &&
      (s.pools.length===0||same(poolSig(s.pools),spaPoolList)||
        s.sources.poolMeasurements?.url==="https://cdn.bornholm.dk/bornholmsregionskommune/Media/639046682677283241/godkendelse-griffen-spahotel.pdf" &&
        same(poolSig(s.pools),[["Varmtvandspool","leisure",8.5],...spaPoolList.slice(1)]) &&
        s.pools[0].width===4 && same(s.pools[0].depth,[1.22,1.32])) :
    !s.spaSource && s.pools[0]?.lanes===10 && s.pools[0]?.lanesSource?.url===federation &&
      (same(poolSig(s.pools),holPoolList.slice(0,1))||same(poolSig(s.pools),holPoolList));
}
function verifyOwnership(v,section,source) {
  const old=section.sources.hours;
  if (old?.checkedAt==="" && old.url===section.website&&section.hours.length===0&&section.exceptions.length===0&&
      section.sources.hoursSupplement===undefined) return;
  const previous=times(v,old);
  if (old?.url!==source.url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt)||
    !same(previous.hours,section.hours)||!same(previous.exceptions,section.exceptions)||
    !same(previous.hoursSupplement,section.sources.hoursSupplement)) fail("independent hours, proof, or dated closure");
}
const factAt="2026-12-11T11:13:00.000Z";
function facts(v,s,checkedAt,{place,prices}) {
  if (Date.parse(checkedAt)<Date.parse(factAt)) return;
  const isHol=v===hol, url=isHol?hol.url:spaGallery, source={url,checkedAt:factAt};
  if (place) {
    const independent=Date.parse(s.sources.poolMeasurements?.checkedAt);
    const compatibleTime=!Number.isFinite(independent)||independent<Date.parse(factAt);
    const material=isHol?holPoolList:spaPoolList;
    if (compatibleTime && s.pools.length===(isHol?1:0)) {
      const current=s.pools.slice();
      for (const [name,kind,length] of material.slice(current.length)) current.push({name,kind,...(length===undefined?{}:{length})});
      s.pools=current;
      s.sources.poolMeasurements=source;
    }
    const amenities=isHol?["sauna","classes","babysim","accessible","relaxArea","gym","cafe"]:["sauna","hotTub","relaxArea","cafe"];
    for(const key of amenities)if(s.amenities[key]?.available==null&&!s.amenities[key]?.source)s.amenities[key]={available:true,source};
    if (!s.sources.visit && (s.visit?.notes?.length===0 || !isHol&&same(s.visit?.notes,["Spaadgang fås som dagsbesøg. Se ledige tider og vilkår hos stedet."]))) {
      const notes=isHol?[
        "Mobil lift til terapi- og familiebassin, ikke bekræftet til de øvrige bassiner. Kørestolsegnet flexomklædning, badestole og rollator. Ledsagerkort accepteres.",
        "Det olympiske bassin er fysisk 50 m med 10 baner; opdelingen varierer. Rutsjebane for de mindste i småbørnsbassinet. Bobler og massagestole i wellnessbassinet.",
        "Terapibassinet er ikke et legebassin. Halvtimes pladsbooking kræves i weekender, på helligdage og i skoleferier og kan også ske i receptionen ved ankomst.",
      ]:[
        "Indendørs varmtvandspool, Kneipp-bade og koldtvandsbrønd samt jacuzzi udendørs. Sauna, damp og separate hamambehandlinger. G’s Café ligger ved receptionen.",
        "Dagsgæster kan bestille spa uden overnatning fra 16 år, via hotellets telefon eller e-mail. Behandlinger bookes separat. Adgang er ikke inkluderet i alle hotelophold.",
      ];
      s.visit={notes,links:[...s.visit?.links??[],{title:isHol?"Bassiner, tilgængelighed og billeder":"Oplevelser og officielle billeder",url},
        ...(isHol?[{title:"Offentlige bassin- og saunatider",url:"https://holbaeksportsby.dk/bassin-og-saunatider/"},{title:"Vilkår for depositum",url:holTerms}]:[])]};
      s.sources.visit=source;
    }
  }
  if (prices && isHol) recordDanishAdmission2026(s, checkedAt);
  if (prices && !isHol && !s.admission?.length) s.admission=[{
    title:"Griffen – dagsbesøg i spaen",scope:"Bestilt spaadgang uden overnatning",
    url:spa.directory,checkedAt:factAt,prices:["Ikke-overnattende gæster: 350 DKK pr. person for tre timer."],
    terms:["16 år eller ældre. Bestil en spatid direkte hos hotellet. Tiden gælder fra ankomst; spaadgang og behandlinger bestilles separat."],
  }];
}
export const holbaekGriffenPools=[hol,spa].map(v=>({id:v.id,url:v.url,
  ...(v===hol ? {through:winterEnd, extraUrl:calendarPage} : {through:spaWinterTo}),
  async collect(context) {
  const {facility,section,source,fetchImpl}=context, stamp=Date.parse(source.checkedAt);
  const day=Number.isFinite(stamp)?timezone.format(stamp):"";
  if(!identity(v,facility,section)||source.url!==v.url||day<from||day>(v===hol?winterEnd:stamp>=spaWinterReview?spaWinterTo:spaEnd)) fail("venue identity or calendar edition changed");
  verifyOwnership(v,section,source);
  if(v===hol && stamp>=winterReview){
    await checkHolbaekWinter(day,fetchImpl);
    const links=section.visit?.links ?? [];
    const old=links.find(link=>link.title==="Offentlige bassin- og saunatider" &&
      link.url==="https://holbaeksportsby.dk/bassin-og-saunatider/");
    if (old && !links.some(link=>link.url===calendarPage)) Object.assign(old,{title:"Åbningstider – Sportsbyen",url:calendarPage});
  } else if(v===hol){
    await Promise.all([checkHTML(sources.hol,fetchImpl,[holPrice]),checkHTML(sources.index,fetchImpl,[calendarPdf,calendarImage]),
      checkBytes(calendarPdf,"application/pdf","155964bb17e687372b8eb30fbbd8dba6970083278760ac027cbd2e39cde66913",fetchImpl),
      checkBytes(calendarImage,"image/png","3deaa23766407b7db153f2dfdda40d9bfaec9268ffab11c21875d35915b4f835",fetchImpl)]);
    const prices=needsDanishAdmission2026(section,source.checkedAt) && await Promise.allSettled([checkBytes(holPrice,"image/jpeg","563c43443d5606f2075b280f53dca9b7bcc187289cf4ffaf1d80532a0bcafaf3",fetchImpl),
      checkHTML(sources.holTerms,fetchImpl)]);
    facts(v,section,source.checkedAt,{place:true,prices:prices && prices.every(p=>p.status==="fulfilled")});
  } else if(stamp>=spaWinterReview){
    // The independently sourced price, pool facts and amenities are
    // preserved; revalidation here concerns opening/booking hours only.
    await checkGriffenWinter(fetchImpl);
  } else {
    await checkHTML(sources.spa,fetchImpl);
    const [experience,price]=await Promise.allSettled([checkHTML(sources.spaGallery,fetchImpl),checkHTML(sources.spaPrices,fetchImpl)]);
    facts(v,section,source.checkedAt,{place:experience.status==="fulfilled",prices:price.status==="fulfilled"});
  }
  return times(v,source);
}}));
