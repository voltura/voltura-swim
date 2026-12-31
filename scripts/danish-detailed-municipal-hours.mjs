import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { nordicTicketReviews, recordNordicTicket } from "./nordic-reviewed-tickets.mjs";

const local = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Copenhagen" });
const from = "2026-12-22", through = "2027-01-31";
const nakskov = {
  id:"dk-nakskov-svoemmecenter", url:"https://nic.lolland.dk/svoemmecenteret",
  destination:["Nakskov Svømmecenter","Lolland Kommune","360","Nakskov Svømmecenter","A. E. Hansensvej 1, 4900 Nakskov","indoor",false],
};
const avedoere = {
  id:"dk-avedoere-svoemmehal", url:"https://aic.hvidovre.dk/aabningstider",
  destination:["Avedøre Idrætscenter Svømmehal","Hvidovre Kommune","167","Avedøre Idrætscenter Svømmehal","Trædrejerporten 1, 2650 Hvidovre","indoor",false],
};
const span = (start,end,note,restricted=false) => ({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const clock = (start,end)=>span(start,end);
const unconfirmed = (from,to,kind) => ({from,to,kind,unconfirmed:true});
const closed = (from,to,kind) => ({from,to,kind,intervals:[]});
const group = (source,label,week,options={})=>({kind:"swim",label,week,source,notes:[],validFrom:from,validTo:through,...options});

const nakskovNames = ["25 m bassin","Morskabsbassin","Varmtvandsbassin","Soppebassin"];
const morning="Morgensvømning", quiet="Stillesvømning +16 år", pension="Pensionistsvømning",
  accessible="Handicapsvømning", wellness="Fredagsvelvære – adgangsvilkår ikke oplyst";
const ordinaryNote="De angivne baner er hallens offentlige tildeling, ikke en garanti for en ledig bane.";
const entryNote="Sidste indgang og særskilt sluttid i vandet er ikke oplyst.";
function nakskovProgramme(source) {
  // Tuesday/Thursday mornings exclude the warm-water basin. Wednesday's
  // pensioner and accessible swims are not ordinary walk-up sessions.
  const swim = name=>{
    const warm=name===nakskovNames[2], toddler=name===nakskovNames[3];
    return [
      [span(360,480,morning),clock(840,1080)],
      [...(warm?[]:[clock(600,720)]),clock(840,1080)],
      [span(360,480,morning),...(warm?[span(720,810,accessible,true)]:[]),...(toddler?[]:[span(810,900,pension,true)])],
      [...(warm?[]:[clock(600,720)]),clock(840,1140),span(1140,1260,quiet,true)],
      [span(360,480,morning),span(480,660,wellness,true),clock(840,1050)],
      [clock(480,720)],[clock(600,930)],
    ];
  };
  const hours=nakskovNames.map((name,i)=>group(source,name,swim(name),{
    poolName:name,...(i===0?{poolLength:25,poolKind:"lap"}:{poolKind:"leisure"}),
    notes:[entryNote,...(i===0?[ordinaryNote]:[])],
  }));
  hours.push(group(source,"Sidste indgang ikke bekræftet",Array(7).fill(null),{kind:"entry"}));
  const exceptions=["swim","entry"].flatMap(kind=>[
    unconfirmed("2026-12-22","2026-12-22",kind),
    closed("2026-12-23","2026-12-26",kind),
    unconfirmed("2026-12-27","2026-12-29",kind),
    closed("2026-12-30","2027-01-01",kind),
    unconfirmed("2027-01-02","2027-01-04",kind),
  ]);
  const windows=[];
  // Publish only the operator's explicit lane allocations, not an
  // inferred number of empty lanes in the remaining intervals.
  for(let day=Date.parse("2027-01-05");day<=Date.parse(through);day+=86400000){
    const date=new Date(day).toISOString().slice(0,10), weekday=new Date(day).getUTCDay();
    const add=(start,end,publicLanes)=>windows.push({date,start,end,publicLanes,activities:[]});
    if(weekday===1)add(900,1080,4);
    if(weekday===2){add(900,990,6);add(990,1080,4);}
    if(weekday===4)add(960,1140,4);
  }
  return {hours,exceptions,laneSchedule:{title:"Offentlige svømmebaner",url:source.url,
    from:"2027-01-05",to:through,length:25,windows,checkedAt:source.checkedAt}};
}

function avedoereProgramme(source) {
  const adult="Stillesvømning – kun voksne";
  const waterNote="Svømmehallens angivne åbningstider gælder adgang til omklædningen. Sidste tidspunkt i vandet er ikke angivet.";
  const aerobics="Vandgymnastik 07.00–07.30; nogle svømmebaner er fortsat tilgængelige.";
  const lap=[
    [clock(390,510),clock(670,755),clock(900,1050)],
    [clock(390,510),clock(690,755),clock(900,1050),span(1155,1230,adult,true)],
    [clock(390,510),clock(900,1050)],
    [clock(390,510),clock(685,775),clock(900,1170)],
    [span(390,510,aerobics),clock(675,755)],
    [clock(480,870)],[clock(480,870)],
  ];
  const shallow=structuredClone(lap);
  shallow[1][2]=clock(900,1155);
  shallow[4]=[clock(390,510),clock(675,755)];
  const baby=[[clock(390,540),clock(660,1050)],
    [clock(390,1155),span(1155,1230,adult,true)],[clock(390,1050)],[clock(390,1170)],
    [clock(390,870)],[clock(480,870)],[clock(480,870)]];
  const hours=[
    group(source,"25 meter bassin",lap,{poolName:"25 m bassin",poolLength:25,notes:[waterNote]}),
    group(source,"Soppebassin",shallow,{poolName:"Soppebassin",poolKind:"leisure",notes:[waterNote]}),
    group(source,"Babybassin",baby,{poolName:"Babybassin",poolKind:"leisure",notes:[waterNote]}),
  ];
  // The baby basin's public opening periods span all the other advertised
  // pool sessions (including the Monday club gap). Admission has its own
  // explicit half-hour sales cutoff; the change to adult-only access is
  // not a closure and the ticket station stays open until 20.00.
  const entry=[[clock(390,510),clock(660,1020)],
    [clock(390,1155),span(1155,1200,adult,true)],[clock(390,1020)],[clock(390,1140)],
    [clock(390,840)],[clock(480,840)],[clock(480,840)]];
  hours.push(group(source,"Billetsalg",entry,{kind:"entry",notes:["Billetsalget lukker en halv time før lukketid."]}));
  const exceptions=["swim","entry"].flatMap(kind=>[
    unconfirmed("2026-12-22","2026-12-23",kind),
    closed("2026-12-24","2026-12-26",kind),
    unconfirmed("2026-12-27","2026-12-30",kind),
    closed("2026-12-31","2027-01-01",kind),
    // Facility holiday hours do not prove which of the named pools are
    // open then. No published per-basin guarantee during this interval.
    unconfirmed("2027-01-02","2027-01-03",kind),
  ]);
  // The operator's extra holiday opening times refer to the hall as a
  // whole, not a particular pool; never extend any named pool to them.
  return {hours,exceptions};
}

function avedoereProof(html,url) {
  const $=load(html);
  const control=$(".accordion-and-tabs .section-header [role=button]").filter((_,e)=>$(e).text().trim()==="Svømmehal");
  const panel=control.closest(".section").children(".section-body");
  const tabs=panel.children(".rich-text").children('[role="tabpanel"]');
  if(control.length!==1||!control.attr("aria-controls")||panel.length!==1||panel.attr("id")!==control.attr("aria-controls")||
    control.closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]").length||
    tabs.length!==5||tabs.toArray().some(e=>$(e).attr("aria-label")!=="Åbningstider"||$(e).is("[hidden],[inert]")))
    throw Error("Avedøre opening-hours control or rule panel changed");
  tabs.removeAttr("aria-hidden");
  return nordicPageFingerprint($.html(),url);
}

const venues=[
  {...nakskov,programme:nakskovProgramme,digest:"447d8b64283b9c7dba27c492e29166dc132000d0ac8addd69cdd126322abb384",
    proof:reviewedArticleFingerprint,title:"Svømmecenteret"},
  {...avedoere,programme:avedoereProgramme,digest:"8fef4e3426e27de6c13c04b628cb090a79f167ea846351a9fa506f6343c19d7b",
    proof:avedoereProof,title:"Åbningstider"},
];

function owns(venue,facility,section,now) {
  if(facility.id!==venue.id||facility.sections.length!==1||section.id!==venue.id||
      section.website!==venue.url||!matchesNordicReviewPin(facility,section,venue.destination)||
      section.closure||section.nonPublicAccess||section.memberSwimming||section.reservationOnly||
      section.holidays?.length||section.notices?.length||section.sources.hoursSupplement) return false;
  const source=section.sources.hours;
  if(source.url!==venue.url)return false;
  if(!section.hours.length&&!section.exceptions.length)return !source.checkedAt;
  if(!source.checkedAt||Date.parse(source.checkedAt)>+now)return false;
  const prior=venue.programme(source);
  return same(section.hours,prior.hours)&&same(section.exceptions,prior.exceptions);
}

export function parseDanishDetailedHours(html,source,id) {
  const venue=venues.find(v=>v.id===id);
  const date=local.format(new Date(source.checkedAt));
  if(!venue||venue.url!==source.url||date<from||date>through)throw Error("Wrong detailed Danish timetable venue or edition");
  const proof=venue.proof(html,source.url);
  if(proof.digest!==venue.digest||proof.title!==venue.title||proof.canonical!==venue.url)
    throw Error("Detailed Danish timetable or operating conditions changed; re-review");
  return venue.programme(source);
}

export function danishDetailedRoute(facility,now) {
  const venue=venues.find(v=>v.id===facility.id);
  if(!venue||local.format(now)<from||local.format(now)>through)return;
  return {id:venue.id,url:venue.url,through,shareEvidence:true,
    matches:(f,s)=>owns(venue,f,s,now),parse:parseDanishDetailedHours,
    applyDetails(_f,s,parsed){
      if(venue.id!==nakskov.id)return;
      const source=parsed.hours[0].source;
      // The exact timetable identifies these three other pools, without
      // dimensions. Keep the existing independent lap-pool evidence intact.
      if(s.poolCount===undefined&&s.pools.length===1&&s.pools[0].name===nakskovNames[0]&&s.pools[0].length===25)
        s.pools.push(...nakskovNames.slice(1).map(name=>({name,kind:"leisure"})));
      // Only a freshly matched operator article can repair a more recently
      // stamped old price. Leave the normal independent price route active.
      const review=nordicTicketReviews.get(nakskov.id)?.[0];
      if(review&&(!s.admission?.length||s.admission.some(offer=>offer.prices[0]==="Voksen 55 kr.")))
        recordNordicTicket(s,review,source,true);
    },
  };
}
