
import {createHash} from "node:crypto";
import {load} from "cheerio";

const farum = {
  id: "dk-farum-svoemmehal",
  url: "https://farumsvommehal.furesoe.dk/aabningstider-farum-svoemmehal",
  title: "Åbningstider Farum Svømmehal",
  edition: "2026-12-01 11.47",
  proof: "9ec61cee888c038df1fe10b4c338cbd9f89e594d49bc70bedf7d40572d36367f",
};
const vaerloese = {
  id: "dk-vaerloese-svoemmehal",
  url: "https://vaerlosesvommehal.furesoe.dk/aabningstider-og-priser",
  title: "Åbningstider og priser",
  edition: "2026-12-01 12.05",
  proof: "03fa388727ebdba435cec917de752c9d7a05dda2cf10bbe9ac5b4893cb65d4e6",
};
const from = "2026-12-11", until = "2027-01-10";
const copenhagen = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Copenhagen"});
const normalize = text => text.replace(/\s+/gu, " ").trim();
const remove = "script,style,template,noscript,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]";
const semantic = "h1,h2,h3,h4,h5,h6,p,li,caption,th,td,br";
const fail = part => { throw Error("Furesø public swim " + part + " changed; re-review"); };

// Bind the reviewed visible edition, not the server's volatile markup or an
// exact list of closure words. Preserve semantic boundaries so a split prose
// notice or an edited/duplicated schedule row cannot preserve the proof.
export function furesoeEdition(html, spec) {
  const $ = load(html);
  $(remove).remove();
  const canonical = $("link[rel=canonical]"), main = $("main"), headings = main.find("h1");
  const edition = $("head meta[name=cmspageupdated]");
  if (main.length !== 1 || main.attr("id") !== "hovedindhold" || headings.length !== 1 ||
      normalize(headings.text()) !== spec.title || canonical.length !== 1 ||
      canonical.attr("href") !== spec.url || edition.length !== 1 ||
      edition.attr("content") !== spec.edition) fail("page identity or edition");
  const visible = main.clone();
  visible.find(semantic).each((_, node) => { $(node).prepend(" \u241e ").append(" \u241e "); });
  return createHash("sha256").update(normalize(visible.text())).digest("hex");
}

const slot = (start,end) => ({start,end});
const group = (source,kind,label,week,options={}) =>
  ({source,kind,label,week,validFrom:from,validTo:until,notes:[],...options});
const rule = (g, first, last = first, intervals = []) =>
  ({kind:g.kind,label:g.label,from:first,to:last,intervals});
const entryWeek = Array(7).fill(null);

function farumSchedule(source) {
  const big = group(source,"swim","Offentlig svømning – store hal",[
    ...Array(5).fill([slot(360,530)]),[slot(420,530),slot(780,960)],[slot(420,530),slot(720,960)],
  ],{facilityOnly:true,notes:[
    "Gælder den store hal med 50 m bassin og soppebassin. Om eftermiddagen er banerne 25 m. Antal og adgang til bestemte baner er ikke bekræftet.",
  ]});
  const warm = group(source,"swim","Offentlig svømning – varmtvandsbassin",
    [[],[],[slot(780,900)],[],[],[slot(780,930)],[]],{poolName:"Varmtvandsbassinet"});
  const entry = group(source,"entry","Sidste indgang ikke bekræftet",entryWeek);
  return {hours:[big,warm,entry],exceptions:[
    rule(big,"2026-12-21","2027-01-03"),rule(warm,"2026-12-10","2027-01-05"),
    rule(entry,"2026-12-21","2027-01-03"),
  ]};
}

function vaerloeseSchedule(source) {
  const pool = group(source,"swim","Offentlig svømning",
    [...Array(4).fill([slot(420,1200)]),[slot(420,1080)],[slot(540,900)],[slot(540,900)]],
    {facilityOnly:true,notes:[
      "Bassinerne lukker ved den angivne tid. Bad og omklædning skal være afsluttet senest 30 minutter efter.",
      "Salg af svømmebilletter slutter 30 minutter før bassinernes lukketid. En enkeltbillet skal bruges inden 30 minutter fra købet. En fælles sidste indgangstid er ikke bekræftet.",
      "Wellness og det tilhørende varmtvandsbassin kræver særskilt billet og følger ikke disse tider. En del af 25 m- og aktivitetsbassinerne kan være reserveret til undervisning.",
    ]});
  const entry = group(source,"entry","Sidste indgang ikke bekræftet",entryWeek);
  return {hours:[pool,entry],exceptions:[
    rule(pool,"2026-12-23","2026-12-23",[slot(420,900)]),
    rule(pool,"2026-12-27","2026-12-30",[slot(540,900)]),
    rule(pool,"2027-01-02","2027-01-02",[slot(540,900)]),
    ...[pool,entry].flatMap(g => [rule(g,"2026-12-24","2026-12-26"),rule(g,"2026-12-31","2027-01-01")]),
  ]};
}

export const furesoePools = [[farum,farumSchedule],[vaerloese,vaerloeseSchedule]].map(([spec,schedule]) => ({
  id:spec.id,url:spec.url,parse(html,source,candidate) {
    const now = new Date(source?.checkedAt ?? "");
    const day = Number.isFinite(now.getTime()) ? copenhagen.format(now) : "";
    if (candidate !== spec.id || source?.url !== spec.url || day < from || day > until) fail("venue or review window");
    if (furesoeEdition(html,spec) !== spec.proof) fail("visible operational edition");
    return schedule(source);
  },
}));
