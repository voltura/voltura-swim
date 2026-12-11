import { load } from "cheerio";

export const dragId = "no-drag-svommebasseng";
export const dragUrl = "https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng";
const photoPage = "https://www.hamaroy.kommune.no/artikler/2025/q3/2025-08-07-vedlikehold-av-drag-svommebasseng";
const title = "Drag svømmehall";
const measurement = "Bassenget er 25 m langt og drives hovedsakelig etter avtale med Drag svømmeklubb. Det leies også ut på ettermiddagstid i et begrenset omfang til andre aktører etter avtale.";
const publicStart = "kl. 20:00: Folkebad (for alle) Drag svømmehall";
const holidays = "Svømmebassenget er stengt i alle skoleferier.";
const expected = [
  title, measurement, "Åpningstider:",
  "Mandager", ["kl. 14:45: Svømming gr. 1, Drag svømmeklubb","kl. 18:30: Lærere vgs","kl. 20:00: lærere Drag"],
  "Tirsdager", ["kl. 17:00: Svømming gr. 3, Drag svømmeklubb","kl. 18:30: Svømming gr. 1 og 2, Drag svømmeklubb","kl. 20:00: Bjørkvik Aktivitet-svømming"],
  "Onsdager", ["kl. 17:00: Svømming gr. 4, Drag svømmeklubb","kl. 18:00: Svømming gr. 1, Drag svømmeklubb","kl. 20:00: lærere Drag"],
  "Torsdager", ["kl. 17:00: Barnesvøm, Drag svømmeklubb","kl. 19:00: Svømming gr. 1 og 2, Drag svømmeklubb",publicStart],
  "Fredager", ["kl. 06:30: Gruppe svømmeklubben","kl. 16:30: Bjørkvik Aktivitet-svømming","kl. 18:00: Medlemssvøm, Drag svømmeklubb"],
  "Det skal foreligge livreddende ferdigheter ved utleie av bassenget.",holidays,
];
const tidy = text => text.replace(/\s+/gu," ").trim();
const fail = part => { throw new Error("Drag " + part + " changed; re-review"); };

export function isDragVenue(market, facility, section) {
  return market === "no" && facility.id === dragId && facility.municipalityCode === "1875" &&
    facility.sections.length === 1 && section.id === dragId && section.website === dragUrl &&
    section.address === "Drag" && section.environment === "indoor";
}

export function checkDragFacts(html) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_, x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const text = node => tidy($(node).text());
  const main = $("main");
  const ownership = main.find("h2").filter((_,x)=>text(x)===title);
  const content = ownership.parent(".sv-text-portlet-content");
  if (main.length !== 1 || main.find("h1").toArray().map(text).join("|") !== "Svømmebasseng" ||
      ownership.length !== 1 || content.length !== 1 || main.find("p").toArray().filter(x=>text(x)==="Det er to svømmebassenger i Hamarøy: på Innhavet og Drag.").length !== 1) fail("municipal hall identity");
  const lines = content.children().toArray().map(x=>$(x).is("ul") ? $(x).children("li").toArray().map(text) : text(x));
  if (JSON.stringify(lines) !== JSON.stringify(expected)) fail("owned pool and public programme");
  if (main.find("li").toArray().filter(x=>text(x)===publicStart).length !== 1 ||
      main.find("p").toArray().filter(x=>text(x)===measurement).length !== 1) fail("proof uniqueness");

  // A dated cancellation, transfer, audience restriction or corrected physical
  // measurement elsewhere in the visible page must not reissue the old facts.
  const heads = "h1,h2,h3,h4,h5,h6,summary";
  const blocks = heads + ",p,li,aside,section,article,div,td,dd,[role=alert]";
  const drag = /(?:\bDrag\s+(?:svømmehall(?:en)?|svømmebasseng(?:et)?)\b|\b(?:folkebad(?:et)?|svømmehall(?:en)?|svømmebasseng(?:et)?)\s+(?:på|i)\s+Drag\b)/iu;
  const innhavet = /\bInnhavet\b/iu;
  const relevant = /(?:folkebad|publikumsbad|svømmehall|svømmebasseng|basseng|skoleferie|juleferie|vinterferie|høstferie|påskeferie|torsdag)/iu;
  const contradiction = /(?:avlys|utg[åa]r|flytt|rettels|endret|steng|lukket|utsatt|redusert|(?:åpen\p{L}*|bading).{0,45}(?:skoleferie|juleferie|vinterferie|høstferie|påskeferie)|uten\s+(?:bading|svømming)|(?:ingen|ikke)\s+(?:lenger\s+)?(?:bading|svøm|folkebad|publikumsbad|åpen)|(?:kun|bare)\s+(?:for|medlem)|\b\d{1,2}(?:[.,]\d+)?\s*(?:m\b|meter\b)|\b\d{1,2}[:.]\d{2}\b)/iu;
  const scopeHead = node => {
    for(let cur=$(node); cur.length && !cur.is("main"); cur=cur.parent()) {
      if(cur.is(heads)) return text(cur);
      const h=cur.children(heads).first();
      if(h.length) return text(h);
      const prev=cur.prevAll(heads).first();
      if(prev.length) return text(prev);
      if(cur.is("section,article,aside,[role=alert]")) break;
    }
    return "";
  };
  for (const node of main.find(blocks).toArray()) {
    if ($(node).closest(content).length || $(node).closest("header,nav,footer").length) continue;
    const value = tidy($(node).contents().filter((_,x)=>x.type==="text" ||
      (x.type==="tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
    if (!value) continue;
    const heading=scopeHead(node);
    const target = drag.test(value) || /^Drag\s*[:–-]/iu.test(value) || (!innhavet.test(value) && (drag.test(heading) || /^Drag(?:\s*[:–-]|$)/iu.test(heading)) && !innhavet.test(heading));
    const sibling = innhavet.test(value) || (innhavet.test(heading) && !drag.test(heading));
    const unscopedNotice = !sibling && $(node).closest("aside,[role=alert],.env-alert").length && relevant.test(value);
    if ((target || unscopedNotice) && contradiction.test(value)) fail("competing visible pool notice");
  }
}

export function applyDragFacts(section, source) {
  const canWrite = before => Number.isFinite(Date.parse(source.checkedAt)) &&
    (!Number.isFinite(Date.parse(before?.checkedAt ?? "")) || Date.parse(before.checkedAt) < Date.parse(source.checkedAt));
  let changed = false;
  if (!section.pools.length && section.poolCount == null && canWrite(section.sources?.poolMeasurements)) {
    section.pools = [{name:"Svømmebasseng",length:25}];
    section.sources = { ...section.sources,poolMeasurements:source };
    changed = true;
  }
  if (canWrite(section.sources?.visit)) {
    const notes = new Set(section.visit?.notes ?? []);
    const links = new Map((section.visit?.links ?? []).map(link=>[link.url,link]));
    const before = notes.size + links.size;
    notes.add("Kommunen oppgir folkebad for alle torsdag fra kl. 20:00. Sluttid og siste innslipp er ikke oppgitt. Øvrige økter er blant annet for svømmeklubben, lærere og avtalte grupper.");
    notes.add("Drag svømmehall er ifølge kommunen stengt i alle skoleferier.");
    if (!links.has(dragUrl)) links.set(dragUrl,{title:"Hamarøy kommune: Drag svømmehall",url:dragUrl});
    if (!links.has(photoPage)) links.set(photoPage,{title:"Bilde av utsiden hos Hamarøy kommune",url:photoPage});
    if (notes.size + links.size > before) {
      section.visit = { notes:[...notes],links:[...links.values()] };
      section.sources = { ...section.sources,visit:source };
      changed = true;
    }
  }
  return changed;
}
