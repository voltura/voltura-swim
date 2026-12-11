import {load} from "cheerio";

const id = "no-knapstad-svommehall";
const page = "https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/";
const calendar = "https://www.io.kommune.no/tjenester/skole-og-utdanning/ferie-og-fridager-skoleruta/skoleruta-2026-2027/";
const from = "2026-12-11";
const through = "2027-01-17";
const oslo = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Oslo"});
const normalize = s => s.replace(/\s+/gu," ").trim();
const empty = "[hidden],[aria-hidden=true i],script,style,template,[style*='display:none'],[style*='display: none']";
const expected = [
  "Lørdager er det folkebad. Folkebadet holdes stengt fra 1. mai til 1. september og i alle skolens ferier. Det er dermed åpent i perioden mellom 1. september og 1. mai.",
  "Lørdager kl. 10.00-13.00: Åpent for alle. Barn under 10 år kun i følge med voksen",
  "Mandag til torsdag kan badet leies av frivillige organisasjoner og private. Reservasjon og leie gjør du i utleieprogrammet BookUp.",
];
const same = (left,right) => JSON.stringify(left) === JSON.stringify(right);
const period = /(?:\bkl\.\s*\d|\b\d{1,2}[./-]\d{1,2}\b|\d{1,2}\.\s*(?:desember|januar)|(?:man|tirs|ons|tors|fre|lør|søn)dag|i dag|i morgen)/iu;
const operation = /(?:stengt|stenger|lukket|lukker|(?<![\p{L}\p{M}])åp(?:en|ent|ne|ner)(?![\p{L}\p{M}])|folkebad(?:et)? avlyst|billett(?:luka|salget)?)/iu;
const urgent = /(?:midlertidig\w* stengt|stengt inntil videre|(?:ingen|ikke) offentlig (?:svømming|bading)|(?:endrede?|nye) åpningstider)/iu;
const heading = "h1,h2,h3,h4,h5,h6";
const slice = (head,$) => head.nextUntil(heading).toArray().map(node=>[node.name,normalize($(node).text())]);

const fail = part => { throw new Error("Knapstad " + part + " changed; re-review"); };
function inspect(html,title) {
  const $ = load(html);
  $(empty).remove();
  const main = $("main");
  if (main.length!==1 || main.find("h1").length!==1 || normalize(main.find("h1").text())!==title ||
      normalize($("title").text())!==title+" - Indre Østfold kommune") fail("identity");
  return {$,main};
}
function notices($,scope,verified) {
  const blocks = heading+",p,li,aside,[role=alert],div,section";
  for (const node of scope.add(scope.find(blocks)).toArray()) {
    if (verified.has(node)) continue;
    const element = $(node);
    const direct = normalize(element.contents().filter((_, x)=>x.type==="text" ||
      (x.type==="tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
    if (!direct) continue;
    const follower = element.is(heading) ? element.next().first() : $();
    const adjacent = follower.is("p,div,li,aside") && !follower.find(blocks).length && !verified.has(follower.get(0));
    const text = direct + (adjacent ? " " + normalize(follower.text()) : "");
    if (urgent.test(text) || (period.test(text) && operation.test(text))) return true;
  }
  return false;
}

export const knapstadPool = {
  id, through, url: candidate => candidate === id ? page : undefined, extraUrl: calendar,
  parse(html,source,candidate,calendarHtml) {
    const timestamp = new Date(source?.checkedAt ?? "");
    const day = Number.isFinite(timestamp.getTime()) ? oslo.format(timestamp) : "";
    if (candidate!==id || source?.url!==page || day < from || day > through) fail("edition");
    const venue = inspect(html,"Folkebadet på Knapstad"), {$,main}=venue;
    const normal = main.find("h2").filter((_,x)=>normalize($(x).text())==="Åpningstider");
    if (normal.length!==1 || !same(slice(normal,$),expected.map(x=>["p",x])) ||
        !main.find("p").toArray().some(x=>normalize($(x).text()).includes("Tomterveien 15, 1823 Knapstad."))) fail("public timetable");
    const saunaNote = main.find("li").filter((_,x)=>normalize($(x).text())===
      "Det er åpen badstu for kvinner lørdager i partallsuker, og for menn lørdager i oddetallsuker");
    const verified = new Set([normal.get(0),...normal.nextUntil(heading).toArray(),...saunaNote.toArray()]);
    if (notices($,main,verified) || notices($,$("body").children("aside,[role=alert]"),verified)) fail("operational notice");

    const calendarPage = inspect(calendarHtml ?? "","Skoleruta 2026/2027");
    const cal = calendarPage.$;
    const dec = calendarPage.main.find("h2").filter((_,x)=>normalize(cal(x).text())==="Desember:");
    const jan = calendarPage.main.find("h2").filter((_,x)=>normalize(cal(x).text())==="Januar 2027:");
    if (dec.length!==1 || jan.length!==1 || dec.nextAll(heading).first().get(0)!==jan.get(0) ||
        !same(slice(dec,cal),[["p","Fredag 18. desember: Siste skoledag før jul"]]) ||
        !same(slice(jan,cal),[["p","Mandag 4. januar: Første skoledag"]])) fail("school calendar");

    const label="Folkebad";
    const exception=(date,attributes)=>({ kind:"swim",label,from:date,to:date,...attributes });
    return {
      hours:[{kind:"swim",label,facilityOnly:true,source,validFrom:from,validTo:through,
        week:[[],[],[],[],[],[{start:600,end:780}],[]],
        notes:[
          "Barn under 10 år må være i følge med foresatte. Utleie mandag til torsdag og skolenes bruk er ikke folkebad.",
          "Klokken 13.00 er publisert sluttid for folkebadet. Egen frist for siste innslipp eller tid for å gå opp av vannet er ikke oppgitt.",
          "Folkebadet er stengt i skoleferiene. Kommunen oppgir ikke folkebadtiden for lørdagene 19. desember og 2. januar; sjekk med hallen.",
        ]}],
      exceptions:[
        exception("2026-12-19",{unconfirmed:true}),
        exception("2026-12-26",{intervals:[]}),
        exception("2027-01-02",{unconfirmed:true}),
      ],
    };
  },
};
