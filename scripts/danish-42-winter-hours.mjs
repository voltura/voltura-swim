import { isDeepStrictEqual } from "node:util";

// 30 December reevaluation of the affected operator calendars. The
// collector binds every section, link, notice and image to the reviewed
// edition before applying the water-exit rules below. A later change
// falls back to the last verified schedule.
export const winterFrom = "2026-12-30";
export const sportiumHoliday = "https://sportium.dk/aabningstider/aabningstider-uge-53-svoemmehal-wellness/";
export const winterEditions = {
  "dk-helle-hallen": ["7dd5f523cce4f5b61273c620189b27439d990f24dc615d130a4667a58f474f28"],
  "dk-sportium-svoemmehal": ["f06591cbdc701b37df7ab5c3af73687e323a137d41be28e052f8b2433e47f0c3", ["aba47d875c3708f7e531efcde483f9a6a137c540970fc93255e778855d6946e4", "509e058ca534dd44f52b9b9060dfcfd4d85482e46cf2088879695f3883ed69f5"]],
  "dk-herning-svoemmehal": ["7aa2167004c3f41e685e569a4eec3f9ab453818c26fd60a3f07e253401909c32"],
  "dk-snejbjerg-svoemmehal": [["3f3689226ba05cba257ef4c4a1509a634a9bcac7f964cd6c4647c258acbbf1e3", "a6b0082f61549c13c07c17693797057525ff9a2f29a1946fb2a79967b2714047"]],
  "dk-holstebro-svoemmecenter": ["ac1ac0e6e0cba5ec3bd062c0a73dda18e2fb6642d68b0e636d24d95208e487ca"],
  "dk-ulfborg-svoemmehal": ["7c9b765a2da06391b051841eb15bd4ba1d03b007feafcb0bb9ebc4207246f8fa"],
  "dk-vinderup-svoemmehal": ["773bae446b85e4fd9ff8773dd367aa5d6c543a8127f9d9c2fb296923ae487f17"],
  // Both operator pages rechecked on 31 December. Only the week 53 and
  // next week programme are certified; the earlier exact editions remain valid.
  "dk-ikast-svoemmecenter": [["3569de489dd6b832a01823ce9e4001bbafd033bf57862ad5fa5ec6f5c3b3c60a", "568669d46a228aa6bbf48b273668f16080f09ae2f5ddcb5bca1122fa01cfad44", "ff820e513688c659a5eafb734b735b0240dc0c32fc43727cd8af6ec5b99cfcbb"], ["a08ed6a0005f5b8c95d79871fed41dce96de55558e7b2b0d9520139e6ee6492c", "6f04590a69b8311c5e928329e3db72ba579a1cb4cd7c86c57fadfee57d1df917", "baca564e3db1d05f3cf74deccaab9e535f1faed440deb5a082f04f779ca4826f"]],
  // The complete current operator article remains identical to the
  // reviewed December 30 timetable and tariff proof. Only this separately
  // verified document edition is accepted; no other page is relaxed.
  "dk-sydthy-svoemmebad": [["5d310803302096a75f430f94360a864a48412c689bf97a3374049148ca95e44f", "b6c100f1540af40b602dbe85af08a4b25fe5c5f0ea75f01d35b5c2eef29722bd"]],
  // The two returned variants differ only in theme.min.css?timestamp.
  "dk-thyhallens-svoemmecenter": [["eee75659444fdcdcd8da15fa51f8859618a891cde08de6417b3858eb1fd4d484", "d807ccbb95f07ddf0c63db85f8685d9714c0bcb98514a97095d5c8ce722de906"]],
  // December 31 and January 2 editions agree on distinct swim and sauna columns.
  "dk-bjerringbro-svoemmehal": [["0228eeff906182210eec6f3719c8d5529fc0728fcd16d06e8c12354fab79e82c", "a536878739a47375bfa7547d271d95530378e5a52e4e325e095d818e0a857fd4", "a129b0009b2541a6c9b752854773a833eec47fff97d8a24d4b5c327c100f59be"]],
  "dk-lystrup-svoemmehal": ["13507e68e9c414976b284c458d3b0adce13f36ba703e3150796a5149207c05db"],
  "dk-braedstrup-svoemmehal": ["08c803b1c9afd81908e861f2ab601da3be1ae43f1392af6dffa8a073197c2e9c"],
  "dk-roedding-centret": [["61438269ed45e2328e20d830aef3cbc54d1b3d1ee0a402aa8ce3730eabbc85cc", "04c065f37573c8540a7efd7f9adbb6c7a8954dca58735b7b0a1411a4ac110531","017f45875c240a5e6f78cc24809431962bcee76e701cac3b85681944d9c3d7e6"]],
  "dk-sportscenter-danmark": ["2a1e690e631b43b7e0813ef5e891ba0a16780f566e2e67d0a13ef05a0d9ae2d7"],
  "dk-billund-bad": ["598ed37c8d927a2700a97dc441e55bd13dfb02786d2c428add5a35834dec0fea"],
  "dk-grindsted-svoemmehal": ["8ba0aae1efca61678cfcb82afc687f1597f6381140849280ae9b3f389329ff7c", "bc6626f330e5c8eea500c9f8aaaeaeb065b1cc788e4113963940ca5f841b9902"],
  "dk-arrild-svoemmehal": [["e3a1951c2f6aa8e87e890438f0c66567306d668bd84741921c44c0f8a3fb908a", "f731835c62087c4d6a13087e2ac3cd5d445f3ebf543bb2ad20df616e36bf69ab"]],
  "dk-skaerbaekcentret-svoemmehal": [["2c193325bd81b1d898aea581bce311d7049d0ce56067345af821ef4743178012","537c659eaa7f54e0daf7a3c1c92470aa66ab6930057a1aa403ea430fcdd9aaf0"]],
  // December 31 evening: both direct requests confirmed the same complete
  // holiday and ordinary programme, including the separate Aqua Disko event.
  "dk-hammel-svoemmehal": [["d195cd1d12538b99fb76cbd5a9f76fbcf22f625979daf2c4d9f4287c647d44e1", "2fa109436245ff22d02d93f80ea73dcb72ea65f9f3332ba6404ab30597eae43a", "70e8c5f40b203e03afa14239854f8cb3e99c012565ad9a9fe5763075c170f635"]],
};

const publicSwim = "Offentlig svømning";
const holiday = "Offentlig svømning i ferieprogrammet";
const endOfWeek = "2027-01-03";
const normalEnd = "2027-02-28";
const emptyWeek = () => Array(7).fill(null);
const group = (source,week,validTo,label = publicSwim,kind = "swim") =>
  ({source,kind,label,week,notes:[],validFrom:winterFrom,validTo});
const unknownEntry = (source,validTo) => group(source,emptyWeek(),validTo,"Billetsalg – sidste adgang ikke oplyst","entry");
const on = (from,intervals,to = from,label) => ({from,to,kind:"swim",intervals,...(label && {label})});
const earlyExit = (minutes,intervals) => intervals?.map(i => {
  if (i.end - minutes <= i.start) throw Error("Water exit time precedes opening");
  return {...i,end:i.end-minutes};
}) ?? null;
const applied = (week,adjustment) => week.map(day => earlyExit(adjustment,day));
const requireText = (text,...notices) => {
  if (!text || notices.some(n => !text.includes(n))) throw Error("Danish swimming or holiday notice changed; re-review");
};
const minutes = h => +h.split(".")[0] * 60 + Number(h.split(".")[1] || 0);
const periods = (text,exit = 0) => earlyExit(exit,text.split(" ").map(range => {
  const [start,end] = range.split("-").map(minutes);
  return {start,end};
}));

// A holiday-only sheet has no authority for a normal week in January.
// Its end date is an actual validity bound, even though the broader
// Danish pool review runs through February.
export function revisedDanishTimetable(entry, source, text, extra, today) {
  function edition(regular,exceptions,through = normalEnd) {
    if (today > through) throw Error(entry.id + ": current Danish schedule has ended; re-review");
    return {hours:[...regular,unknownEntry(source,through)],exceptions};
  }
  switch (entry.id) {
    case "dk-holstebro-svoemmecenter": {
      requireText(text,"vi kalder op af vandet 30-15 min før lukketid i hverdagene og kl. 17.15 i weekenden.",
        "d. 27 dec.- 30. dec. = kl. 08.00-18.00 d. 31 dec. - 1. jan.= lukket",
        "uge 7 og uge 42. mandag-fredag kl. 08.00-18.00 lørdag-søndag kl. 08.00-18.00");
      const week = entry.hours[0].week.map((day,index) => index > 4 ? periods("8-17.15") : earlyExit(30,day));
      const water = group(source,week,normalEnd);
      water.notes.push("På hverdage kaldes der op 15–30 minutter før lukketid. Her vises svømmetid frem til tidligste opkald. I weekenden er der opkald kl. 17.15.");
      return edition([water],[
        on(winterFrom,periods("8-17.30"),winterFrom,publicSwim),on("2026-12-31",[],"2027-01-01"),
        on("2027-02-15",periods("8-17.30"),"2027-02-19",publicSwim),
      ]);
    }
    case "dk-ulfborg-svoemmehal": {
      requireText(text,"d. 22. december - d. 3. januar = lukket vi åbner igen mandag den 4. januar",
        "mandag: 6.00-8.00 tirsdag: 9.00-11.00 onsdag: 18.00-21.00 torsdag: 6.00-09.00 fredag: lukket lørdag: lukket søndag: 10.00-13.00");
      return edition([group(source,entry.hours[0].week,normalEnd)],[
        on("2026-12-22",[],winterFrom), on("2026-12-31",[]), on("2027-01-01",[]), on("2027-01-02",[],endOfWeek),
      ]);
    }
    case "dk-vinderup-svoemmehal": {
      requireText(text,"onsdag: lukket 30/12 torsdag: lukket 31/12 fredag: lukket 1/1 lørdag: 10.00 - 14.00 2/1 søndag: 10.00 - 14.00 3/1",
        "alle kaldes op af vandet 20 min. før lukketid.");
      return edition([group(source,emptyWeek(),endOfWeek)],[
        on(winterFrom,[]),on("2026-12-31",[]),on("2027-01-01",[]),on("2027-01-02",periods("10-14",20),endOfWeek,publicSwim),
      ],endOfWeek);
    }
    case "dk-grindsted-svoemmehal": {
      requireText(text,"onsdag 05.45-08.00 / 10.00-15.00 torsdag 07.00-12.00 fredag lukket",
        "lørdag 07.00-08.30 / 10.00-15.00 søndag 10.00-15.00");
      requireText(extra,"der fløjtes op af vandet 20 min. før lukketid.","åbningstider i juleferien","ons 30/12","søn 3/1");
      return edition([group(source,emptyWeek(),endOfWeek)],[
        on(winterFrom,periods("5.45-8 10-15",20),winterFrom,publicSwim),
        on("2026-12-31",periods("7-12",20),"2026-12-31",publicSwim), on("2027-01-01",[]),
        on("2027-01-02",periods("7-8.30 10-15",20),"2027-01-02",publicSwim),
        on(endOfWeek,periods("10-15",20),endOfWeek,publicSwim),
      ],endOfWeek);
    }
    case "dk-ikast-svoemmecenter": {
      requireText(text,"uge 53 juleferie 2026","uge 53 1/1 2027 lukket","åbningstider i næste uge: mandag 6:00 - 7:45 10:00 - 19:00",
        "torsdag 6:00 - 7:45 10:00 - 18:30 19:00 - 21:30","stilleaften 16 år +");
      requireText(extra,"31. december - nytårsaftensdag","1. januar lukket","4. januar åbningstid: kl. 06.00-07.45 og 10.00-19.00");
      const until = "2027-01-10";
      const ordinary = group(source,[periods("6-7.45 10-19"),...entry.hours[0].week.slice(1)],until);
      const quiet = {...entry.hours[1],source,validFrom:"2027-01-05",validTo:until};
      return edition([ordinary,quiet],[
        on(winterFrom,periods("10-19"),winterFrom,publicSwim),
        on("2026-12-31",periods("10-13"),"2026-12-31",publicSwim),
        on("2027-01-01",[]),on("2027-01-02",periods("10-17"),endOfWeek,publicSwim),
        on("2027-01-04",periods("6-7.45 10-19"),"2027-01-04",publicSwim),
      ],until);
    }
    case "dk-skaerbaekcentret-svoemmehal": {
      const holidayPublished = text.includes("jul / nytår: 21.12.2026 - 01.01.2027");
      if (holidayPublished || today < "2027-01-02") requireText(text,"jul / nytår: 21.12.2026 - 01.01.2027",
        "30.12.2026 10-17 19-21 31.12.2026 9-13 01.01.2027 13-17 19-21");
      requireText(text,"opkald 15 minutter før lukketid","02.01.2027 - 14.02.2027",
        "9.1.27 er åbningstiderne for svømmehallen 12-17 + 19-21","mandag/montag/monday 14.30-16 19-21",
        "onsdag/mittwoch/wedensday 10-12 14-16 18-21*","bemærk stilleaften kl. 18 - 21 - kun for voksne");
      const until = "2027-02-14";
      const times = row => periods(row,15);
      const weekly = ["14.30-16 19-21","6-8 10-12 14-16 19-21","10-12 14-16","6-8 14.30-16",
        "10-12 14-16 19-21","10-17 19-21","10-17"].map(times);
      const quiet = group(source,[[],[],[{...times("18-21")[0],restricted:true}],[],[],[],[]],until,entry.hours[1].label);
      quiet.validFrom = "2027-01-02";
      if (!holidayPublished) {
        const renewed = edition([group(source,weekly,until),quiet],[on("2027-01-09",times("12-17 19-21"),"2027-01-09",publicSwim)],until);
        for (const row of renewed.hours) row.validFrom="2027-01-02";
        return renewed;
      }
      return edition([group(source,weekly,until),quiet],[
        on(winterFrom,times("10-17 19-21"),winterFrom,publicSwim),
        on("2026-12-31",times("9-13"),"2026-12-31",publicSwim),
        on("2027-01-01",times("13-17 19-21"),"2027-01-01",publicSwim),
        on("2027-01-09",times("12-17 19-21"),"2027-01-09",publicSwim),
      ],until);
    }
    default:
      return undefined;
  }
}

function holidayWeek(result,source,rows) {
  // The separate holiday chart supersedes all ordinary programmes.
  // Limit the positive exceptions to the holiday group, including
  // a generic row for a previously unconfirmed New Year's Eve.
  const festive = group(source,emptyWeek(),endOfWeek,holiday);
  festive.facilityOnly = true;
  // Keep the original label and validity for named historical
  // closures. Ordinary programmes are not separately confirmed during
  // the holiday. The chart only establishes facility-level bathing.
  const suppressed = result.hours.filter(h => h.kind === "swim").flatMap(g =>
    rows.filter(row => row.intervals.length).map(({from,to}) =>
      ({from,to,label:g.label,kind:"swim",unconfirmed:true})));
  result.hours.unshift(festive);
  result.exceptions = [...result.exceptions.filter(e => e.to < winterFrom || e.from > endOfWeek),...rows,...suppressed];
}

export function winterWaterTime(id,result,source,text,extra) {
  const {hours,exceptions} = result;
  const swimming = hours.filter(row => row.kind === "swim");
  const weeklyExit = m => {
    for (const g of swimming) g.week = applied(g.week,m);
  };
  switch (id) {
    case "dk-herning-svoemmehal":
      requireText(text,"der kaldes op af bassinerne 15 min. før lukketid.");
      weeklyExit(15);
      for (const row of exceptions) if (row.intervals?.length) row.intervals = earlyExit(15,row.intervals);
      break;
    case "dk-thyhallens-svoemmecenter": {
      requireText(text,"billetsalg åbner 10 min. før thy hallens svømmecenter åbner.",
        "billetsalg lukker 30 min. før thy hallens svømmecenter lukker.");
      const tickets = intervals => intervals?.map(i => ({start:i.start-10,end:i.end-30})) ?? null;
      const entry = hours.find(h => h.kind === "entry");
      entry.label = "Billetsalg";
      entry.week = swimming[0].week.map(tickets);
      result.exceptions = [...exceptions,...exceptions.map(row => {
        const {from,to} = row;
        return {from,to,kind:"entry",...(row.unconfirmed ? {unconfirmed:true} : {intervals:tickets(row.intervals)})};
      })];
      break;
    }
    case "dk-lystrup-svoemmehal":
      requireText(text,"onsdag d.30 kl. 09:00 - 18.00 torsdag d.31 lukket fredag d.01 lukket",
        "lørdag d.02 kl. 09:00 - 18:00 søndag d.03 kl. 09:00 - 18:00");
      holidayWeek(result,source,[
        on(winterFrom,periods("9-18"),winterFrom,holiday),
        on("2026-12-31",[]),on("2027-01-01",[]),
        on("2027-01-02",periods("9-18"),endOfWeek,holiday),
      ]);
      break;
    case "dk-sportium-svoemmehal": {
      requireText(text,"man bliver kaldt op af vandet 15 minutter før lukketid.");
      requireText(extra,"juleåbningstider uge 53",
        "torsdag 31. december - nytårsaften 10.00-13.00: svømmehal & wellness fredag 1. januar - nytårsdag lukket",
        "lørdag 2. januar 10.00-16.00: svømmehal & wellness søndag 3. januar 10.00-16.00: svømmehal & wellness",
        "man bliver kaldt op af vandet 15 minutter før lukketid.");
      // The Dec 30 emergency closure replaced that dated row. Its wording
      // "today" is bound to the Wednesday row, not the following Thursday.
      const wedClosed = extra.includes("onsdag 30. december svømmehallen er desværre lukket i dag af akutte årsager.");
      if (!wedClosed) requireText(extra,"onsdag 30. december 05.30-08.00: stillesvømning & wellness");
      weeklyExit(15);
      const wed = wedClosed ? [] : periods("5.30-8 10-16",15);
      if (wed.length) wed[0].note = "Stillesvømning. Ingen vipper, rutsjebane eller bølger.";
      holidayWeek(result,source,[
        wedClosed ? on(winterFrom,[]) : on(winterFrom,wed,winterFrom,holiday),on("2026-12-31",periods("10-13",15)),on("2027-01-01",[]),
        on("2027-01-02",periods("10-16",15),endOfWeek,holiday),
      ]);
      break;
    }
    case "dk-braedstrup-svoemmehal": {
      requireText(text,"mandag d. 4. jan. 06.00 - 07.45 10.30 - 14.15");
      const row = exceptions.find(e => e.label === publicSwim && e.from === "2027-01-02");
      row.to = endOfWeek;
      exceptions.push(on("2027-01-04",periods("6-7.45 10.30-14.15"),"2027-01-04",publicSwim));
      break;
    }
    case "dk-roedding-centret":
      requireText(text,"der kaldes op af vandet 15 min. før lukketid");
      // Monday and Friday morning swimming runs straight into the
      // daytime programme. Only deduct at an actual closing.
      for (const g of swimming) {
        g.week = g.week.map(day => day.map((i,n) => i.end === day[n+1]?.start ? i : earlyExit(15,[i])[0]));
      }
      if (text.includes("øvrige bassiner er ikke i drift")) {
        requireText(text,"vores 25 m bassin åbent","øvrige bassiner er ikke i drift");
        const notice="Aktuel driftsbesked fra centret: 25 m bassinet er åbent; øvrige bassiner er ikke i drift. Tjek status før besøg.";
        for (const g of swimming) g.week=g.week.map(day=>day.map(row=>({...row,
          note:row.note ? row.note.replace("helsebad only","normale helsebadstider (ikke i drift nu):").replace(/helsebad (06-08\+15-18) only/u,"normale helsebadstider (ikke i drift nu): $1") + ". " + notice : notice})));
      }
      break;
    case "dk-sydthy-svoemmebad":
      requireText(text,"vi kalder op alle dage 30 minutter før lukketid.");
      // projectEdition already deducted the half hour from the public
      // holiday chart. The additional winter courses are distinct.
      weeklyExit(30);
      for (const row of exceptions) {
        if (row.intervals?.length && row.label && row.label !== holiday) row.intervals = earlyExit(30,row.intervals);
      }
      break;
    default:
      break;
  }
  return result;
}

// Vinderup and Grindsted have replaced their regular table with a
// single holiday week. Retain the previously verified regular edition
// after 3 January, only where its own validity already spans that date.
// Both the prior and the present rules call swimmers out 20 minutes
// early. Derive water time from the original entrance chart each time
// to avoid applying the adjustment twice.
export function retainRegularDanishWeek(entry, previous, current) {
  if (current.hours[0]?.validTo !== endOfWeek) return current;
  const from = "2027-01-04";
  const prior = previous.hours.filter(h => h.validTo >= from);
  if (!prior.length) return current;
  const active = prior.find(h => h.kind === "swim");
  const source = active?.source;
  if (!source?.checkedAt || source.url !== entry.url || Date.parse(source.checkedAt) > Date.parse(current.hours[0].source.checkedAt) ||
      prior.some(h => h.validFrom > from || h.validTo > normalEnd || !isDeepStrictEqual(h.source,source)) ||
      previous.exceptions.some(e => e.to >= from && e.intervals?.length))
    throw Error(entry.id + ": separate regular timetable requires review");
  const stamp = new Intl.DateTimeFormat("da-DK",{dateStyle:"long",timeStyle:"short",timeZone:"Europe/Copenhagen"})
    .format(new Date(source.checkedAt));
  const note = `De almindelige åbningstider blev senest bekræftet ${stamp}. Tjek tiderne hos svømmehallen inden besøget.`;
  const weekly = entry.hours[0];
  const carried = {...weekly,source,validFrom:from,validTo:active.validTo,notes:[...weekly.notes,note],week:applied(weekly.week,20)};
  if (!isDeepStrictEqual(active,carried) && !isDeepStrictEqual(active,{...weekly,source,validTo:active.validTo}))
    throw Error(entry.id + ": earlier public hours differ from the reviewed table");
  const entryGroup = prior.find(h => h.kind === "entry");
  if (prior.length !== 2 || !entryGroup || entryGroup.week.some(day => day != null) || entryGroup.notes.length ||
      entryGroup.label !== current.hours[1].label)
    throw Error(entry.id + ": competing sales desk timetable");
  return {...current,hours:[...current.hours,carried,{...entryGroup,validFrom:from}]};
}

export function retainSkaerbaekHoliday(previous,current) {
  if (current.hours[0]?.validFrom !== "2027-01-02") return current;
  const before = "2027-01-01";
  const old = previous.hours.filter(h=>h.validFrom === winterFrom);
  const knownOld = [
    on(winterFrom,periods("10-17 19-21",15),winterFrom,publicSwim),
    on("2026-12-31",periods("9-13",15),"2026-12-31",publicSwim),
    on("2027-01-01",periods("13-17 19-21",15),"2027-01-01",publicSwim),
  ];
  const historical=previous.exceptions.filter(e=>e.to<=before);
  const quiet=previous.exceptions.filter(e=>e.unconfirmed&&e.label==="Stilleaften - kun for voksne"&&e.from==="2026-12-21"&&e.to==="2027-01-03");
  const residual=previous.exceptions.filter(e=>e.to>before&&!quiet.includes(e));
  if (!old.length&&!historical.length&&!quiet.length) return current;
  const expectedOld = current.hours.filter(h=>h.kind==="entry"||h.label===publicSwim);
  if (!isDeepStrictEqual(historical,knownOld)||quiet.length!==1||
    !isDeepStrictEqual(residual,current.exceptions)||old.length!==2||
    old.some((h,i)=>h.source.url!==current.hours[0].source.url||!["2027-01-01","2027-02-14"].includes(h.validTo)||
      !isDeepStrictEqual({...h,source:expectedOld[i].source,validFrom:"2027-01-02",validTo:"2027-02-14"},expectedOld[i]))) {
    throw Error("Separate Skærbæk holiday hours require review");
  }
  return {...current,hours:[...old.map(h=>({...h,validTo:before})),...current.hours],
    exceptions:[...historical,...current.exceptions,...quiet]};
}
