import { load } from "cheerio";

const id = "no-bakkenteigen-svommehall";
const page = "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold";
const factsUrl = page + "#svoemmehall";
const faq = "https://www.ssn.no/trening/ofte-stilte-sporsmal-trening";
const office = "https://www.ssn.no/om-oss/vestfold/servicekontoret-i-vestfold";
const until = "2027-01-31"; // Existing reviewed timetable edition.
const card = "Drop-in-besøk koster 50 kroner og betales i SSNs servicekontor på Fagerlund. Tilgang til svømmehallen gis til studentkortet/ansattkortet ditt, så husk å ta med deg dette! Dersom du skal benytte deg av svømmehallen om morgenen med drop-in tilgang, minner vi deg om at du må huske å kjøpe denne dagen før.";
const admissionHeading = "Priser, drop-in og medlemskap";
const membership = "Det finnes et medlemskap kun for svømmehall eller du kan kjøpe et kombinert medlemskap som inkluderer både svømming og trening. Ved innmelding får du faktura.";
const poolHeading = "Kun svømming i åpningstidene";
const poolBody = "Mellom Aktivitetsbygget og Forskningsparken på Campus Vestfold, ligger svømmehallen lokalisert i et eget bygg. Bassenget er velegnet for sikkerhetsøvelser og kurs. Det finnes i tillegg en badstue. I åpningstidene benyttes bassenget kun til svømming.";
const dimensions = ["Lengde: 25 meter","Bredde: 12,5 meter","Maksdybde: 4 meter","Minimumsdybde: 1 meter","Dybde før skrå: 1,4 meter","Temperatur: ca 26 grader"];
const qaId = "er-det-drop-in-pa-treningssenteret-og-i-svommehallen-item-collapse-1";
const question = "Er det drop-in på treningssenteret og i svømmehallen?";
const answer = [
  "Ja, det er drop-in på treningssentrene og i svømmehallen (campus Vestfold).",
  "Drop-in i Vestfold (treningssenteret og svømmehallen) og på Ringerike (treningssenter) koster 50 kroner og må betales og bookes på SSNs kontor.",
  "Husk å ta med studentkort/ansattkort når du betaler for drop-in, slik at du får lagt tilgang til senter/svømmehall på kortet ditt.",
];
const priorDay = "Drop-in til morgensvømming må kjøpes dagen før.";
const visitNotes = [
  "Drop-in koster 50 kr og bestilles og betales på SSNs servicekontor på Fagerlund. SSN beskriver at tilgangen legges på student- eller ansattkortet.",
  priorDay,
  "SSN bekrefter ikke hvordan en gjest uten student- eller ansattkort får drop-in-adgang til svømmehallen.",
];
const sizeNote = "Svømmebassenget er 25 × 12,5 m, 1–4 m dypt og holder ca. 26 °C.";
const knownPrevious = "Se tider og priser for drop-in hos Studentidrettssenteret.";
const tidy = text => text.replace(/\s+/gu," ").trim();
const same = (left,right) => JSON.stringify(left) === JSON.stringify(right);
const fail = part => { throw new Error("Bakkenteigen " + part + " changed; re-review"); };
const heads = "h1,h2,h3,h4,h5,h6";
const blocks = heads + ",summary,p,li,aside,div,section,td,[role=alert]";
const operation = /(?:stengt|stenger|stenges|lukket|lukker|(?:^|[^\p{L}])åpner|åpen(?:t)?\s+(?:fra|til|kl\b|\d|mellom)|åpningstid|siste\s+(?:innslipp|inngang|billett)|billettsalget|inngang\s+avsluttes|avlys|utgår|kun\s+(?:for|utleie)|(?:ingen|ikke|uten)\s+(?:publikumsbad(?:ing)?|folkebad|bading|svømming)|\bopp av (?:vannet|bassenget|bassengene)\b|\b\d{1,2}(?:[.:]\d{2})?\s*(?:[-–—]|til)\s*\d{1,2}(?:[.:]\d{2})?\b)/iu;

function read(html) {
  const $ = load(html ?? "");
  $("script,style,template,noscript,[hidden],[style*='display:none'],[style*='display: none']").remove();
  // Bootstrap accordion and tab panels start hidden until a visitor opens
  // them. Their actual content is still the evidence, not a hidden copy.
  $('[aria-hidden=true i]').not('.tab-pane,.accordion__item,.accordion__item__collapse').remove();
  $("br").replaceWith("\n");
  return { $, text: node => tidy($(node).text()) };
}

function checkFaq(html) {
  const { $,text } = read(html);
  if ($("h1").toArray().filter(x=>text(x)==="Ofte stilte spørsmål: Trening").length !== 1) fail("SSN FAQ identity");
  const section = $("#"+qaId);
  const title = section.prev();
  const body = section.children(".accordion__item__body");
  const paragraphs = body.children("p,ul").toArray().map(text).filter(Boolean);
  if (section.length !== 1 || text(title) !== question || body.length !== 1 || !same(paragraphs.slice(0,3),answer) ||
      !same(paragraphs.slice(3),["Drop-in på Moov i Drammen koster 200 kr og betales i resepsjonen."])) fail("SSN drop-in FAQ");
}

function checkHall(html) {
  const { $,text } = read(html);
  const full = $('#svoemmehall[role="tabpanel"]'), copy = $('#aapningstider[role="tabpanel"]');
  if (full.length !== 1 || copy.length !== 1 || $("h1").toArray().filter(x=>text(x)==="Studentidrettssenteret i Vestfold").length !== 1) fail("hall identity");
  const layout = full.find(".text-styled").first();
  const region = name => {
    const title = layout.children("h2").filter((_,x)=>text(x)===name);
    if (title.length !== 1) fail("section headings");
    return title.nextUntil("h2");
  };
  if (!same(region(admissionHeading).toArray().map(text),["Se priser og bli medlem her",membership,card])) fail("drop-in terms");
  if (!same(region(poolHeading).toArray().map(text),[poolBody]) ||
      !same(region("Bassengets vitale mål:").toArray().map(x=>x.name),["ul"]) ||
      !same(region("Bassengets vitale mål:").find("li").toArray().map(text),dimensions)) fail("basin facts");

  const expectedHours = [
    "🔔 Åpningstider i svømmehallen",
    "Siste åpningsdag for svømming før juleferien er 14. desember. Velkommen tilbake 4. januar! God jul og godt nytt år!🎄",
    "Ordinære åpningstider:","Mandag og onsdag: 07.00 - 08.30 og 15.30 - 17.00","Fredag: 07.00 - 08.15",
  ];
  const approved = new Set(layout.children("h2").toArray().filter(node=>text(node)===poolHeading));
  for (const pane of [full,copy]) {
    const callout = pane.find(".text-box--info").filter((_,x)=>text($(x).children("h4"))===expectedHours[0]);
    if (callout.length !== 1 || !same(callout.children().toArray().map(text),expectedHours)) fail("swimming edition");
    for (const node of callout.add(callout.find(blocks)).toArray()) approved.add(node);
  }
  for(const name of [admissionHeading,poolHeading,"Bassengets vitale mål:"]) {
    for(const node of region(name).add(region(name).find(blocks)).toArray()) approved.add(node);
  }
  const independentlyScoped = new Set([
    "Åpningstider på treningssenteret",
    "Studentidrettssenteret holder åpent hver dag, hele året! (Dørene stenges fra utsiden kl 21.30).",
  ]);
  for (const node of copy.find("h2,p").filter((_, x)=>independentlyScoped.has(text(x))).toArray()) approved.add(node);
  const pool = /\b(?:bakkenteigen(?:s)?\s+svømmehall(?:en)?|svømmehall(?:en)?|svømmebasseng(?:et|ene)?|badeanlegg(?:et)?|bading(?:en)?|svømming(?:en)?|bade)\b/iu;
  const gym = /\b(?:treningssenter(?:et)?|treningssal(?:en)?|styrkerom(?:met)?|gym(?:met)?|gruppetrening(?:en)?)\b/iu;
  const denial = /(?:\bdrop[ -]in\b.{0,80}\b(?:ikke|opphør\p{L}*|stans\p{L}*|avvikl\p{L}*)\b|\b(?:ingen|ikke|avvikl\p{L}*|stans\p{L}*)\b.{0,55}\bdrop[ -]in\b|\b(?:bare|kun)\b.{0,85}\b(?:medlem\p{L}*|student\p{L}*|ansatt\p{L}*)\b)/iu;
  const leaf = node => tidy($(node).contents().filter((_,x)=>x.type==="text" ||
    (x.type==="tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
  const scopeHead = node => {
    for (let cursor = $(node); cursor.length && !cursor.is("body,main,.tab-pane"); cursor = cursor.parent()) {
      // Sibling headings cover the immediate passage, including a nested body
      // block, but not unrelated cards further up the shared page layout.
      const inline = cursor.is(heads) ? cursor : cursor.children(heads).first();
      if (inline.length) return text(inline);
      const above = cursor.prevAll(heads).first();
      if (above.length) return text(above);
      if (cursor.is("section,article,aside,[role=alert]")) break;
    }
    return "";
  };
  const alert = full.add(copy).add($("aside,[role=alert],.message-block"));
  const alertNodes = new Set(alert.add(alert.find(blocks)).toArray());
  for (const node of $("body").add($("body").find(blocks)).toArray()) {
    if (approved.has(node) || $(node).closest("header,nav,footer").length) continue;
    const value = leaf(node);
    if (!value) continue;
    const heading = scopeHead(node);
    const poolScoped = pool.test(value) || pool.test(heading);
    const gymOnly = !poolScoped && (gym.test(value) || gym.test(heading));
    if (gymOnly) continue;
    // The operator may append an alert as an ordinary section or a plain
    // paragraph outside the canonical tabs. Only pool-scoped prose (or a
    // venue-page-wide drop-in denial not scoped to the gym) can veto them.
    const dropInDenied = denial.test(value) && (poolScoped || /\bdrop[ -]in\b/iu.test(value));
    if (dropInDenied || ((poolScoped || alertNodes.has(node)) && operation.test(value))) {
      fail("competing visible swim notice: " + value.slice(0,160));
    }
  }

}

export function bakkenteigenPublicAdapter(parseWater) {
  return {
    id, through:until, url:candidate=>candidate===id?page:undefined, extraUrl:faq,
    parse(html,source,candidate,extra) {
      if (candidate!==id || source?.url!==page) fail("operator source");
      checkHall(html);
      checkFaq(extra);
      const water = parseWater(html,source,candidate);
      const original = water.hours[0];
      return {
        hours:[
          { ...original, label:"Svømming", facilityOnly:true, notes:[
            "Dette er tider for svømming, ikke bekreftet drop-in ved døren.",priorDay,
          ] },
          { kind:"entry",label:"Innslipp ikke bekreftet",week:Array(7).fill(null),notes:[],
            source,validFrom:original.validFrom,validTo:original.validTo },
        ],
        exceptions:water.exceptions,
        hoursSupplement:{...source,url:faq},
      };
    },
  };
}

// Called only after both reviewed live pages produced a valid timetable.
// Independent, newer or contrary measurements and visitor facts take precedence.
export function isBakkenteigenIdentity(facility, section) {
  return facility.id===id && section.id===id && facility.municipalityCode==="3901" &&
    section.website===page && section.environment==="indoor";
}

export function applyBakkenteigenVisitorFacts(market, facility, section, source) {
  if (market!=="no" || !isBakkenteigenIdentity(facility,section) || source?.url!==page) return;
  const reviewed = {...source,url:factsUrl};
  const canWrite = before => !Number.isFinite(Date.parse(before?.checkedAt ?? "")) ||
    Date.parse(before.checkedAt) < Date.parse(reviewed.checkedAt);
  let measured = false;
  if (!section.pools.length && canWrite(section.sources?.poolMeasurements)) {
    section.pools = [{name:"Svømmebasseng",kind:"lap",length:25,temperatureApproximate:26,temperatureSource:reviewed}];
    section.sources = {...section.sources,poolMeasurements:reviewed};
    measured = true;
  }
  if (section.amenities?.sauna?.available == null && canWrite(section.amenities?.sauna?.source)) {
    section.amenities = {...section.amenities,sauna:{available:true,source:reviewed}};
  }
  if (canWrite(section.sources?.visit)) {
    // When the same previously accepted physical profile remains, retain
    // its optional width/depth note; never add a note beside conflicting,
    // unlabeled, ambiguous or separately measured pool information.
    const pool = section.pools.length === 1 ? section.pools[0] : undefined;
    const existingDimensions = pool?.name === "Svømmebasseng" && pool.kind==="lap" && pool.length===25 &&
      pool.swimLength===undefined && pool.temperatureApproximate===26 && section.sources?.poolMeasurements?.url===factsUrl &&
      section.visit?.notes?.includes(sizeNote);
    const notes = (section.visit?.notes ?? []).filter(note=>note!==knownPrevious);
    const links = new Map((section.visit?.links ?? []).map(link=>[link.url,link]));
    for (const [title,url] of [
      ["Praktisk informasjon om svømmehallen",factsUrl],["SSN: drop-in i svømmehallen",faq],["SSNs servicekontor på Fagerlund",office],
    ]) if (!links.has(url)) links.set(url,{title,url});
    section.visit = {
      notes:[...new Set([...visitNotes,...(measured||existingDimensions?[sizeNote]:[]),...notes])],
      links:[...links.values()],
    };
    section.sources = {...section.sources,visit:reviewed};
  }
}
