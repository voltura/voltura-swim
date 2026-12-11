import { clean, closure, pool } from "./norwegian-municipal-article.mjs";

const competing = /steng|avlys|utsett|utgår|går ut|endra|endret|unntak|avvik|ferie|julebad|vedlikehald|vedlikehold|\d{1,2}[:.]\d{2}\s*[-–]/iu;
const normalize = node => clean(node).replace(/(?<=\d|\.)\s*[-–]\s*(?=\d)/gu, "-");
const otherNotice = text => competing.test(text.replace(/Sist end(?:ra|ret) \d\d\.\d\d\.\d{4} \d\d:\d\d/gu, ""));

const stordal = pool("no-stordal-skule-symjebasseng",
  "https://www.fjord.kommune.no/Kalender/CalendarEvent.aspx?Id=16155&MId1=11727&lang=11",
  "2026-12-15", (article, verify, html) => {
    // The single event at the top is a past occurrence. Require the recurring
    // series description AND the municipality's explicit remaining occurrence.
    const { content } = article(html, "Svømming for 60+", "Fjord", "main");
    const series = content.find(".cc-page-body-content");
    const remaining = content.find(".cc-page-section--occurrences .cc-tag-text");
    verify(series.length === 1 && normalize(series).includes("Stordal og Liabygda Pensjonistlag leiger svømmehallen ved Stordal skule kvar tysdag frå 27. oktober til 15. desember 2026 klokka 17-19") &&
      clean(series).includes("Tilbodet er gratis for alle over 60 år.") && remaining.length === 1 && clean(remaining) === "15.12.2026" &&
      !/avlys|steng|utsett|utgår|går ut|endra|endring|flytta/iu.test(clean(content)), "senior series or date changed");
    return { label: "Bading for 60+", week: [[], [{ start: 1020, end: 1140, restricted: true, note: "Over 60 år" }], [], [], [], [], []], exceptions: [] };
  });

const tomrefjord = pool("no-tomrefjord-svommehall",
  "https://www.vestnes.kommune.no/tenester/kultur-idrett-og-fritid/idrett/svomming/tomrefjord-svommehall/",
  "2027-03-21", (article, verify, html) => {
    const { $, content } = article(html, "Tomrefjord svømmehall", "Vestnes");
    const hours = content.find("h2").filter((_, h) => clean($(h)) === "Opningstid");
    const start = hours.prev("p"), slot = hours.next("p"), weeks = slot.next("p");
    verify(hours.length === 1 && /^Tomrefjord svømmehall vil vere open for publikumsbading frå 24\.10\.2026 til påskeferien 2027\.(?: Det er Svømmegruppa i Tomrefjord IL som arrangerer publikumsbadinga\.)?$/u.test(clean(start)) &&
      normalize(slot) === "Laurdagar, kl. 12.00-15.00" &&
      normalize(weeks) === "Publikumsbadinga er open i veke 43-11, med unntak av veke 52, 53 og 8.", "Saturday season or exclusions");
    start.remove(); slot.remove(); weeks.remove();
    verify(!otherNotice(clean(content)), "additional notice");
    // Saturdays in weeks 52 and 53 of 2026 and week 8 of 2027.
    return { week: [[], [], [], [], [], [{ start: 720, end: 900 }], []],
      exceptions: ["2026-12-26","2027-01-02","2027-02-27"].map(date => closure(date, date)) };
  });

const nesset = pool("no-nesset-folkebad",
  "https://www.molde.kommune.no/kultur-idrett-og-fritid/fritid/svommehall-eidsvag/",
  "2027-03-21", (article, verify, html, extra) => {
    const { $, content } = article(html, "Svømmehall i Eidsvåg", "Molde");
    const table = content.find("table").filter((_, t) => clean($(t).find("caption")) === "Åpningstider ved svømmehallen i Eidsvåg (folkebadet)");
    const rows = table.find("tr").toArray().map(tr => $(tr).children().toArray().map(c => normalize($(c))));
    verify(table.length === 1 && rows.length === 10 && rows[0].join("|") === "Åpningsdager|Åpningstid|Merknad|Åpent for", "public table");
    const week = Array.from({length:7}, () => []);
    ["Tirsdag","Onsdag","Torsdag"].forEach((day, i) => {
      const [children, shared, adult] = rows.slice(1+i*3,4+i*3);
      const group = ["Familie","Damer/Jenter","Herrer/Gutter"][i];
      const over16 = ["Damer/Herrer","Damer","Herrer"][i];
      verify(children.join("|") === day+"|17.00-18.00|Tilvenning for små barn|Barn i følge med voksne" &&
        shared.join("|") === day+"|18.00-20.00||"+group && adult.join("|") === day+"|20.00-21.00|Over 16 år|"+over16, day);
      week[i+1] = [{start:1020,end:1080,note:"Små barn i følge med voksne",restricted:true},
        {start:1080,end:1200,note:group,...(i ? {restricted:true} : {})},
        {start:1200,end:1260,note:over16+" over 16 år",restricted:true}];
    });
    table.remove();
    const policy = "Svømmehallen er åpen fra etter høstferien og fram til påske. Stengt i jul- og vinterferie.";
    const copy = normalize(content).replace("Bassenget åpent fra etter høstferien til påske. Det er stengt i skoleferiene.", "")
      .replace("fra kl.17.00-18.00 er reservert for førskolebarn", "").replace("fra åpning etter høstferien til påske året etter.", "");
    verify(copy.includes(policy) && !otherNotice(copy.replace(policy,"")), "school holiday policy");
    const calendar = article(extra, "Skolerute", "Molde");
    const edition = calendar.content.find("table").filter((_, t) => clean(calendar.$(t).find("caption")) === "Skolerute 2026/2027");
    const dates = edition.find("tr").toArray().map(tr => normalize(calendar.$(tr).children().last()));
    verify(edition.length === 1 && dates.length === 9 && dates.slice(2,7).join("|") ===
      "Høstferie: 5.-9. oktober (uke 41)|Siste skoledag før jul: 18. desember|Første skoledag etter jul: 5. januar|Vinterferie: 22.-26. februar (uke 8)|Påskeferie: 22.-29. mars. Første skoledag etter påske er 30. mars.", "school calendar");
    return { week, exceptions: [closure("2026-12-19","2027-01-04"), closure("2027-02-22","2027-02-26")] };
  }, "https://www.molde.kommune.no/skole-og-utdanning/skolerute/");

export const moreSchoolPools = [stordal, tomrefjord, nesset];
