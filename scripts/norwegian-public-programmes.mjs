import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { pool, closure } from "./norwegian-municipal-article.mjs";
import { rjukanUrl, rjukanShell } from "./norwegian-browser-source.mjs";

// A regular timetable alone cannot prove holiday hours. The shorter
// editions end before the Christmas school break, pending a new notice.
const beforeChristmas = "2026-12-18";
const holidayEnd = "2027-01-03";
const span = (start, end, restriction) => ({start, end, ...(restriction ? {restricted:true, note:restriction} : {})});
const slot = (...values) => [span(...values)];
const closed = date => closure(date,date);
const open = (from,to,start,end) => ({kind:"swim",from,to,intervals:slot(start,end)});
const clean = text => text.replace(/[\u200b-\u200d]/gu,"").replace(/\s+/gu," ").replace(/\s*[–−—-]\s*/gu,"-").trim();

function visible(html, title, verify, popup = false) {
  const $ = load(html ?? "");
  verify(clean($("head title").first().text()) === clean(title) && !$("meta[http-equiv=refresh i],[role=alert]").length, "page identity or alert");
  $("script,style,noscript,svg,header,footer,nav,[hidden],template,[inert]").remove();
  $("[style]").filter((_,n)=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attribs.style)).remove();
  // This auto-opening holiday notice is marked aria-hidden before the
  // page script runs. Chromium confirmed it becomes visible on load.
  if (popup) {
    const notice = $("#pop-up-mall-1.block-popup--auto-show");
    verify(notice.length === 1 && notice.text().includes("Juleåpent på Skjærgården"), "Christmas popup");
    notice.removeAttr("aria-hidden");
  }
  $("[aria-hidden=true i]").remove();
  $("br,div,p,h1,h2,h3,tr,td,li,th,span,strong,small").each((_,e)=>{$(e).before(" ").after(" ");});
  return clean(($("main").length ? $("main") : $("body")).text());
}

// Match each reviewed schedule block exactly once. A competing notice
// outside those blocks holds the last-good programme for investigation.
function check(text, verify, blocks) {
  for (const block of blocks) {
    const pieces = text.split(block);
    verify(pieces.length === 2, "changed or repeated timetable");
    text = pieces.join(" ");
  }
  verify(!/steng[td]|avlys|utsett|utgår|vedlikeh[ao]ld|reparasjon|redusert åpning|endre[td]e? åpning|endring i|closed|lukket|unntak|avvikende|juleferien/iu.test(text),
    "additional operating notice");
}

const muritunet = pool("no-muritunet-svommebasseng", "https://www.muritunet.no/offentleg-bading",
  beforeChristmas, (_,verify,html) => {
    check(visible(html,"Muritunet | Offentleg bading | Muritunet",verify),verify,[
      "Badetider Onsdag Helsebading Kl 16:00-17:15 Offentleg bading Kl 17:30-19:00 Laurdag Offentleg bading Kl 14:00-15:30 Offentleg bading Kl 16:00-17:30 Prisar"
    ]);
    return { label:"Offentleg bading",week:[[],[],slot(1050,1140),[],[],[span(840,930),span(960,1050)],[]],
      exceptions:["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map(from=>({kind:"swim",from,to:from,unconfirmed:true})) };
  });

const andalsnes = pool("no-andalsnes-svommehall", "https://www.rauma.kommune.no/tjenester/kultur-fritid-og-friluftsliv/fritid-idrett-og-friluftsliv/idrett/svommehall/",
  beforeChristmas, (_,verify,html) => {
    check(visible(html,"Svømmehall - Rauma kommune",verify),verify,[
      "Kontakt Åndalsnes svømmehall",
      "Åpningstider Mandag/tirsdag/torsdag: Barn/ungdom: 16.00-18.00 Voksne: 18.00-20.30 Onsdag: Barn/ungdom: 17.00-18.00 Voksne: 18.00-20.30",
      "Varmebasseng-familiebading: Fredag: 16.00-20.00 Lørdag: 09.00-10.00 Rolig time Lørdag: 10.00-15.00 Familiebading, min. 1 voksen",
      "Svømmehallen er åpen som vanlig i høstferier og vinterferier. Jul, påske og skolens sommerferier er svømmehallen stengt."
    ]);
    const divided = (start=960) => [span(start,1080,"Barn/ungdom"),span(1080,1230,"Voksne")];
    return {week:[divided(),divided(),divided(1020),divided(),slot(960,1200),
      [{start:540,end:600,note:"Rolig time"},{start:600,end:900,note:"Familiebading, min. 1 voksen"}],[]],exceptions:[]};
  });

const brattvag = pool("no-brattvag-svommehall","https://bra-svom.com/",beforeChristmas,(_,verify,html,extra) => {
  const title = "Brattvåg Svømmeklubb";
  check(visible(html,title,verify),verify,[
    "Voksenbading : Mandager kl. 18:30-21:00 og fredager kl. 19:00-21:00 Familiebading : Onsdager kl.1800-2030 Folkesvøm søndager : Planlagt, avventer godkjenning fra Haram kommune."
  ]);
  check(visible(extra,title,verify),verify,[
    "Brattvåg Svømmeklubb held symjehallen open for offentleg bading i tidsrommet 31. august til 1 juni. Hallen er open i haust-og vinterferien, men ikkje i jul-og påskeveka.",
    "Alle må vere ute av bassenget 15 min. før stengetid"
  ]);
  return {week:[slot(1110,1245,"Voksenbading"),[],slot(1080,1215),[],slot(1140,1245,"Voksenbading"),[],[]],exceptions:[]};
}, "https://bra-svom.com/offentleg-bading");

const meloy = pool("no-meloy-fritidsbad","https://www.meloy.kommune.no/fritidsbad",beforeChristmas,(_,verify,html)=>{
  check(visible(html,"Meløy fritidsbad",verify),verify,[
    "Ordinære åpningstider Dag Åpent fra kl. Ulike tilbud tirsdag 16.00-20.30 torsdag 16.00-20.30 voksenbad kl. 18.30-20.30 revmatikere kl. 19.00-20.30 fredag 15.00-19.30 Priser",
    "Babybading (0-1 år) Tidspunkt: onsdager kl. 12.00-13.00 med oppstart fra 2. september.",
    "Babybading følger skoleruten og det vil ikke være babybading i feriene."
  ]);
  return {week:[[],slot(960,1230),slot(720,780,"Babybading 0-1 år"),[span(960,1110),span(1110,1230,"Voksenbad")],slot(900,1170),[],[]],exceptions:[]};
});

const kulturbadet = pool("no-kulturbadet-sandnessjoen","https://www.kulturbadet.no/apningstider-badeanlegg",beforeChristmas,(_,verify,html)=>{
  check(visible(html,"Kulturbadet Sandnessjøen | Åpningstider",verify),verify,[
    "Ordinære åpningstider: FOLKEBAD: Tirsdag og onsdag kl. 15:00-20:00, Torsdag kl. 14:00-19:00, Fredag kl. 14:00-20:00, Lørdag kl. 10:00-16:00, Søndag kl. 12:00-18:00 Mandager er badeanlegget stengt.",
    "I skoleferier utvides åpningstidene i bassenget, og ordinære aktiviteter går ut."
  ]);
  return {week:[[],slot(900,1200),slot(900,1200),slot(840,1140),slot(840,1200),slot(600,960),slot(720,1080)],exceptions:[]};
});

const lambertseter = pool("no-lambertseter-bad","https://www.lsvk.no/publikumsbading-2/",holidayEnd,(_,verify,html)=>{
  check(visible(html,"Publikum – LAMBERTSETER SVØMMEKLUBB",verify),verify,[
    "Åpningstider jul/nyttår: Lørdag 19. des kl 11.00-15.00 Søndag 20. des kl 11.00-15.00 Lørdag 26. des og søndag 27.des stengt Lørdag 2. jan kl 11.00-15.00 Søndag 3. jan kl 11.00-15.00",
    "Åpningstider publikumsbading: Lørdag: 11.00-17.00 Søndag: 10.00-15.30 Alle tider er bassengtider.",
    "Stengte dager: 26.-27. desember 2026 16.-17. januar 2027 14. mars 2027 5.-6. juni 2027"
  ]);
  return {week:[[],[],[],[],[],slot(660,1020),slot(600,930)],exceptions:[
    open("2026-12-19","2026-12-20",660,900),closure("2026-12-26","2026-12-27"),open("2027-01-02","2027-01-03",660,900)]};
});

const kongstenLegacy = pool("no-kongstenbadet","https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
  "2027-01-04",(_,verify,html)=>{
    check(visible(html,"Fredrikstad kommune - Kongstenbadet svømmehall",verify),verify,[
      "Oppdatert: 07. desember 2026",
      "AVVIKENDE ÅPNINGSTIDER-JUL OG NYTTÅR: Kongstenbadet holder stengt de følgende dagene: 24.12. / 25.12. / 26.12. (jul) 31.12. / 01.01. (nyttår) 04.01. (livredningskurs for ansatte) Vi holder åpent med vanlige åpningstider ellers.",
      "ÅPNINGSTIDER BILLETTLUKA/INNGANG: MAN/ONS/FRE: 12:00-19:00 TIR/TOR: 12:00-20:00 LØR/SØN: 11:00-17:00 Bassengene og badstuene stenger 30 minutter etter inngangen.",
      "MORGENBAD: TIR/ONS/TOR/FRE Inngangens åpningstid: 06:30-07:30 Bassengene og badstuene stenger: 07:45"
    ]);
    return kongstenProgramme();
  });
function kongstenProgramme() {
  const entry = [slot(720,1140),...[1200,1140,1200,1140].map(end=>[span(390,450),span(720,end)]),slot(660,1020),slot(660,1020)];
  return {entry,week:entry.map(day=>day.map(({start,end})=>span(start,end+(start===390?15:30)))),
    exceptions:[["2026-12-24","2026-12-26"],["2026-12-31","2027-01-01"],["2027-01-04","2027-01-04"]]
      .flatMap(([from,to])=>[closure(from,to),{kind:"entry",from,to,intervals:[]}])};
}
const kongstenDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const kongsten={...kongstenLegacy,through:"2027-01-31",
  parse(html,source,id,extra){
    const stamp=new Date(source?.checkedAt??"");
    const day=Number.isFinite(stamp.getTime())?kongstenDay.format(stamp):"";
    if(day<"2026-12-31")return kongstenLegacy.parse(html,source,id,extra);
    const page=kongstenLegacy.url(id);
    if(!page||source.url!==page||day>kongsten.through)throw Error("Kongsten current timetable edition changed");
    let proof;
    try{proof=reviewedArticleFingerprint(html,page);}
    catch{throw Error("Kongsten current timetable edition identity changed");}
    if(proof.title!=="Fredrikstad kommune - Kongstenbadet svømmehall"||proof.canonical!==page||
      proof.digest!=="067a88d9e388627b4e20a01f0a56dc72903e8e269a517a84dec35876146d02d2"||
      load(html)("[role=alert],body aside").not("main aside").length)throw Error("Kongsten current timetable edition changed");
    const {entry,week,exceptions}=kongstenProgramme();
    const period={validFrom:"2026-12-11",validTo:kongsten.through,notes:[],source};
    return {hours:[{...period,kind:"swim",label:"Publikumsbading",facilityOnly:true,week},
      {...period,kind:"entry",label:"Billettsalg",week:entry}],exceptions};
  }
};

const badeparken = pool("no-badeparken-i-langesund","https://badeparken.no/badeparken",holidayEnd,(_,verify,html)=>{
  check(visible(html,"Badeparken – Bad, lek og avslapning for hele familien",verify,true),verify,[
    "Langesund man-fre 16-21 lør 11-20 søn 10-20 Vinterferie/påskeferie/sommerferie/høstferie: Alle dager: kl. 11.00-20.00",
    "Badeparken-åpningstider 21.-27. desember: Kl. 11.00-19.00 28. desember-3. januar: Kl. 11.00-20.00 Matservering"
  ]);
  // Only facility opening is proven. The separate outdoor cover notice
  // has contradictory years and cannot establish any outdoor pool hours.
  return {week:[...Array.from({length:5},()=>slot(960,1260)),slot(660,1200),slot(600,1200)],
    exceptions:[open("2026-12-21","2026-12-27",660,1140),open("2026-12-28","2027-01-03",660,1200)]};
});

const ulsteinLegacy = pool("no-ulsteinbadet","https://www.ulsteinarena.no/ulsteinbadet",holidayEnd,(_,verify,html,extra)=>{
  check(visible(html,"Ulsteinbadet — Ulstein Arena",verify),verify,[
    "Ulsteinbadet JULA 2026 (21.12-03.01) MÅNDAG-SØNDAG * 11.00-17.00 › Ope for alle *Julaftan, 1. juledag, nyttårsaftan og 1. nyttårsdag held vi stengt."
  ]);
  const regular = visible(extra,"Ordinære opningstider Ulsteinbadet — Ulstein Arena",verify);
  verify(regular.split("Stupetårnet stengt.").length === 3,"diving tower notices");
  check(regular.replaceAll("Stupetårnet stengt.",""),verify,[
    "MÅNDAG 13.30-21.00 › Konkurransebassenget ope for alle",
    "TYSDAG 15.00-21.00 › Ope for alle (begge basseng) ONSDAG 15.00-21.00 › Ope for alle (begge basseng)",
    "TORSDAG 15.00-21.00 › Konkurransebassenget ope for alle",
    "FREDAG 15.00-21.00 › Ope for alle",
    "HELG OG HELGEDAGAR 11.00-17.00 › Ope for alle",
    "Ulsteinbadet held stengt julaftan, 1. juledag, nyttårsaftan, 1. nyttårsdag og 17. mai.",
  ]);
  return ulsteinProgramme();
}, "https://www.ulsteinarena.no/ordinaere-opningstider-ulsteinbadet");
function ulsteinProgramme() {
  return {week:[slot(810,1260),...Array.from({length:4},()=>slot(900,1260)),slot(660,1020),slot(660,1020)],
    exceptions:[open("2026-12-21","2026-12-23",660,1020),closure("2026-12-24","2026-12-25"),
      open("2026-12-26","2026-12-30",660,1020),closure("2026-12-31","2027-01-01"),open("2027-01-02","2027-01-03",660,1020)]};
}
const ulsteinThrough = "2027-01-31";
function ulsteinEdition(source, current) {
  const { week,exceptions } = ulsteinProgramme();
  // These are facility-level public times. Do not imply that every pool or
  // lane is available for the full interval, or invent an admission cutoff.
  const notes = current ? [
    "Ordinære tider: Terapibadet opnar måndag kl. 16.15, torsdag kl. 19.30 og fredag kl. 16.00. Tysdag og onsdag er begge basseng opne frå kl. 15.00.",
    "Måndag kl. 16.30–19.00, onsdag kl. 16.00–18.00 og torsdag kl. 16.00–19.00 er 1–2 symjebaner tilgjengelege for besøkande under klubbtrening. Sjå operatøren sine merknader om stupetårnet."
  ] : [];
  return {hours:[{kind:"swim",label:"Publikumsbading",facilityOnly:true,week,validFrom:"2026-12-11",
    validTo:current?ulsteinThrough:holidayEnd,notes,source}],exceptions,hoursSupplement:{...source,url:ulsteinLegacy.extraUrl}};
}
const ulstein = {...ulsteinLegacy,through:ulsteinThrough,
  matches(facility,section) {
    const id=ulsteinLegacy.id, page=ulsteinLegacy.url(id), source=section.sources?.hours;
    if(facility.id!==id||facility.name!=="Ulsteinbadet"||facility.operator!=="Ulstein kommune"||
      facility.municipalityCode!=="1516"||facility.sections.length!==1||section.id!==id||
      section.name!=="Ulsteinbadet"||section.website!==page||section.address!=="Vikemyra 2, 6065 Ulsteinvik"||
      section.environment!=="indoor"||section.reservationOnly||section.memberSwimming||section.nonPublicAccess||
      facility.upcoming||section.closure||section.holidays?.length||section.sources?.specialHours||source?.url!==page)
      return false;
    if(source.checkedAt===""&&!section.hours.length&&!section.exceptions.length&&!section.sources.hoursSupplement)return true;
    return Number.isFinite(Date.parse(source.checkedAt))&&[false,true].some(current=>{
      const expected=ulsteinEdition(source,current);
      return same(section.hours,expected.hours)&&same(section.exceptions,expected.exceptions)&&same(section.sources.hoursSupplement,expected.hoursSupplement);
    });
  },
  parse(html,source,id,extra) {
    const checked=new Date(source?.checkedAt??"");
    const day=Number.isFinite(+checked)?kongstenDay.format(checked):"";
    if(day<"2026-12-31")return ulsteinLegacy.parse(html,source,id,extra);
    const page=ulsteinLegacy.url(id), supplement=ulsteinLegacy.extraUrl;
    if(!page||source.url!==page||day>ulsteinThrough)throw Error("Ulsteinbadet current timetable edition needs review");
    const primary=reviewedArticleFingerprint(html,page), ordinary=reviewedArticleFingerprint(extra,supplement);
    if(primary.canonical!==page||ordinary.canonical!==supplement||
      primary.digest!=="920d9faee9d5ef8f6891189bbc990fbf4b370ed9193b5caa6d98a45d452f1bee"||
      ordinary.digest!=="21b56eda3c5ed21e504ba07e3e73749a9db02858ed492f428630ec5c79cf055f"||
      [html,extra].some(article=>load(article)("[role=alert],meta[http-equiv=refresh i]").length))
      throw Error("Ulsteinbadet current timetable edition or operating notices need review");
    return ulsteinEdition(source,true);
  }
};

const rjukan = pool("no-rjukanbadet",rjukanUrl,holidayEnd,(_,verify,html)=>{
  const $ = load(html);
  if ($("head title").text() === "Rjukanbadet – Svømmehall og badeanlegg i Rjukan" &&
      $("body #root:empty").length === 1 && !$("meta[http-equiv=refresh i]").length &&
      !$("body").clone().find("script,noscript,style").remove().end().text().trim()) throw Error(rjukanShell);
  const text = visible(html,"Besøk oss – Rjukanbadet | Rjukanbadet",verify);
  const dates = [];
  const weekdays = ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
  const timetable = text.replace(/(Mandag|Tirsdag|Onsdag|Torsdag|Fredag|Lørdag|Søndag) (\d{1,2})\. (desember|januar)\s*(Stengt|([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d))/gu,
    (_,day,number,month,result,h1,m1,h2,m2)=>{
      const index = dates.length;
      const december = index < 11;
      verify(day === weekdays[index%7] && Number(number) === (december ? 21+index : index-10) &&
        month === (december ? "desember" : "januar"),"Christmas date order");
      const date = (december ? "2026-12-" : "2027-01-") + number.padStart(2,"0");
      if (result === "Stengt") dates.push(closed(date));
      else {
        const start = Number(h1)*60+Number(m1), end = Number(h2)*60+Number(m2);
        verify(start < end,"Christmas interval");
        dates.push(open(date,date,start,end));
      }
      return "#";
    });
  verify(dates.length === 14,"Christmas dates");
  check(timetable,verify,[
    "Åpningstider juleferien 2026 Uke 52 og 53 21. desember 2026-3. januar 2027 Uke 52 21.-27. desember 2026 # # # # # # # Uke 53 28. desember 2026-3. januar 2027 # # # # # # #",
    "Etter juleferien gjelder de ordinære åpningstidene igjen fra mandag 4. januar 2027.",
    "Ordinære åpningstider Mandag 15:00-20:00 Tirsdag og fredag 06:30-20:00 Onsdag og torsdag 10:00-20:00 Lørdag og søndag 11:00-18:00"
  ]);
  return {week:[slot(900,1200),slot(390,1200),slot(600,1200),slot(600,1200),slot(390,1200),slot(660,1080),slot(660,1080)],exceptions:dates};
});

export const publicProgrammes = [muritunet,andalsnes,brattvag,meloy,kulturbadet,lambertseter,kongsten,badeparken,ulstein,{...rjukan,browser:true}];
