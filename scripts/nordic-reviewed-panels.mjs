// Only the operator's named, openable answers belong to the review.
// Nearby hidden answers can describe another pool in the municipality.
const sivdammen = "https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/";
const sivdammenCafe = "https://www.time.kommune.no/tenester/kultur/time-frivilligsenter/";
const dysjaland = "https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/dysjalandshallen/";
const moa = "https://alesund.kommune.no/kultur-idrett-og-fritid/idrett-friluftsliv-og-fysisk-aktivitet/svommehallar/";
const tonsberg = "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/";
const tomrefjord = "https://www.vestnes.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idretts-og-narmiljoanlegg/";
const karasjok = "https://www.karasjok.kommune.no/tjenester/sprak-kultur-idrett-og-fritid/idrett/";
const royken = "https://www.roykenbadet.no/info-om-bad-/-faq";
const jessheim = "https://www.jessheimbadet.no/faq/";
const hvidovre = "https://friluftsbadet.hvidovre.dk/friluftsbadet";
const hvidovreKiosk = hvidovre + "/";
const hvidovreLoan = "https://friluftsbadet.hvidovre.dk/salg-and-udlaan";
const avedoere = "https://aic.hvidovre.dk/svoemmehallen";

const kildeskov = "https://kildeskovshallen.gentofte.dk/svoemmehal/entrepriser/";

const names = new Map([
  ["https://hustadvika.kommune.no/tjenester/kultur-og-fritid/tur-og-friluftsliv/aktiv-pa-dagtid/", ["Svømming"]],
  ["https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/tilrettelagt-fritid/tilrettelagte-aktiviteter/", ["Livredning for parautøvere"]],
  ["https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/sandefjord-svommehall.1064.aspx", ["Åpningstider julen 2026", "Åpningstider – ordinære", "Priser", "Aktiviteter", "Om svømmehallen", "Regler i svømmehallen"]],
  ["https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx", ["Åpningstider og priser", "Om svømmebassenget", "Adkomst og parkering", "Kontakt oss"]],
  ["https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/bokemoa-svommebasseng.1066.aspx", ["Åpningstider", "Om svømmebassenget", "Kontakt oss"]],
  ["https://www.ha.no/kultur-og-fritid/fritid/symjehallar/stampen-terapibasseng/", ["Kjøp av billettar", "Opningstider", "Prisar", "Reglar og nyttig info", "Babysymjing og gravidbading"]],
  [sivdammen, ["Kjøp billett"]],
  [sivdammenCafe, ["Kafe og middagsservering"]],
  [kildeskov, ["Baby","Børn","Voksen","Pensionist","Studerende","Borgere med handicap"]],
  ["https://moasvommehall.no/apningstider/", ["Helligdager", "Påske", "Sommerstengt", "Høstferien og vinterferien", "Arrangement i helger"]],
  ["https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/naroysund-arena-kolvereid-svommehall/", ["Ordensregler svømmehaller"]],
  ["https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/", ["Ordensregler svømmehaller"]],
  [dysjaland, ["Ordensregler"]],
  [moa, ["Moa svømmehall"]],
  [tonsberg, ["Om nedre basseng", "Om øvre basseng", "Garderobeskap", "Trimrom", "Klippekort"]],
  [tomrefjord, ["Idrettshallar"]],
  [karasjok, ["Svømmehallen"]],
  [jessheim, ["Kan jeg låne rullestol?", "Hvordan garderober har dere?"]],
  [royken, ["Spørsmål: Kan ledsagere som er avhengig av rullestol etc. benytte egne tilpassede hjelpemidler i svømmehallen?"]],
  [hvidovre, ["Bassiner", "Vandtempertatur", "Tilgængelighed"]],
  [hvidovreKiosk, ["Kiosken"]],
  [hvidovreLoan, ["Udlån"]],
  [avedoere, ["Billetpriser", "Bassiner, saunaer, spa, dampkabine mm", "Ordensregler i svømmehallen"]],
]);

export function hasReviewedPanels(url) {
  return names.has(url);
}

function controlledPanel($, url, title) {
  if(url===royken) {
    // The operator's Duda accordion uses paired public control and sibling
    // IDs. Only the exact accessibility answer is opened for this review.
    const control=$('div[role="button"][tabindex="0"] > h3.accordion-title').filter((_,node)=>$(node).text().trim()===title).parent();
    const id=control.attr("id")?.match(/^c-([a-f0-9]+)$/u)?.[1];
    const wrapper=control.next("div.accordion-item.smart-child-wrapper");
    const answer=wrapper.children("div.flex-element.group");
    const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template';
    const count=id=> $("[id]").filter((_,node)=>$(node).attr("id")===id).length;
    const invisible=node=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(node.attr("style")??"");
    if(control.length!==1||!id||count("c-"+id)!==1||count("i-"+id)!==1||count("w-"+id)!==1||count(id)!==1||
       control.children("h3").attr("id")!=="i-"+id||wrapper.length!==1||wrapper.attr("id")!=="w-"+id||
       answer.length!==1||answer.attr("id")!==id||answer.attr("aria-hidden")!=="true"||control.closest(hidden).length||
       wrapper.closest(hidden).length||answer.is("[hidden],[inert],template")||
       [control,...control.parents().toArray().map(node=>$(node)),wrapper,answer].some(invisible)||!answer.text().trim())
      throw new Error("Missing or changed Røykenbadet accessibility panel");
    return answer;
  }
  if(url===kildeskov) {
    // Gentofte's visible accordion buttons open named sibling regions. Only
    // these six price tables, not arbitrary hidden text, may be fingerprinted.
    const control=$("main .accordion__item > h3 > button.accordion__trigger[aria-controls]").filter((_,node)=>$(node).text().trim()===title);
    const target=control.attr("aria-controls"), controlId=control.attr("id");
    const answer=control.closest(".accordion__item").children(".accordion__content[role=region]");
    const matchingId=id=>$("[id]").filter((_,node)=>$(node).attr("id")===id).length;
    const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
    const invisibleStyle=node=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(node.attr("style")??"");
    if(control.length!==1||!target||!controlId||matchingId(target)!==1||matchingId(controlId)!==1||answer.length!==1||
      answer.attr("id")!==target||answer.attr("aria-labelledby")!==controlId||control.closest(hidden).length||answer.parent().closest(hidden).length||
      [control,...control.parents().toArray().map(node=>$(node)),answer].some(invisibleStyle)||
      answer.is("[hidden],[inert],template")||!answer.find("table").length||!answer.text().trim())
      throw new Error("Missing or changed Kildeskov admission panel for "+title);
    return answer;
  }
  const tabs = url === avedoere || url === hvidovre || url === hvidovreKiosk || url === hvidovreLoan;
  const selector = url === jessheim ? "main .accordion-section > .accordion-header[role=button]" :
    tabs ? ".accordion-and-tabs .section-header [role=button]" :
      "article.artikkel .faqWrapper.js-faq > .faq > .divFaqSporsmal button.js-toggle-faq-button";
  const control = $(selector).filter((_, node) => $(node).text().trim() === title);
  const target = control.attr("aria-controls");
  const answer = url === jessheim ? control.siblings(".accordion-content") :
    tabs ? control.closest(".section").children(".section-body") :
      control.closest(".faq").children(".divFaqSvar");
  if (control.length !== 1 || !target || answer.length !== 1 || answer.attr("id") !== target ||
      control.closest('[hidden], [inert], [disabled], [aria-hidden=true i], [aria-disabled=true i]').length ||
      !answer.text().trim()) throw new Error("Missing or changed public panel for " + title);
  if (!tabs) return answer;
  const labels = url === hvidovre ? ["Bassin", "Vandtempertatur", "Tilgængelighed"] : url === hvidovreKiosk ? ["Kioskvarer"] : url === hvidovreLoan ? ["Udlån"] : ["Priser", "Bassiner mm", "Praktiske oplysninger"];
  const index = names.get(url).indexOf(title);
  const panels = answer.find('[role="tabpanel"]');
  if (panels.length !== (url === avedoere && index === 0 ? 8 : 1) || panels.toArray().some(node => $(node).attr("aria-label") !== labels[index])) {
    throw new Error("Changed Hvidovre swimming facility panels");
  }
  return panels;
}

export function includeReviewedPanels($, url) {
  for (const title of names.get(url) ?? []) {
    if (url === sivdammen) {
      // This municipal legacy accordion uses the question div itself.
      // Only this known public payment panel is expandable for review.
      const card = $('article.artikkel .faqWrapper.js-faq > .faq[data-id="faqsporsmal-352"]');
      const control = card.children(".divFaqSporsmal"), answer = card.children("div.divFaqSvar[aria-hidden=true]");
      if (card.length !== 1 || control.length !== 1 || control.text().trim() !== title ||
          control.closest('[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]').length ||
          answer.length !== 1 || !/^faq_[a-f0-9-]+_svar_1$/u.test(answer.attr("id")) ||
          answer.is('[hidden],[inert]') || !answer.text().trim().startsWith("Betal med kort i døra eller kjøp billett på førehand via nettsal:"))
        throw Error("Missing or changed Sivdammen ticket panel");
      answer.removeAttr("aria-hidden");
    } else if (url === sivdammenCafe) {
      // Only the visible, named public cafeteria accordion, not any other
      // volunteer centre panel (some concern restricted health programmes).
      const card = $('article.artikkel .faqWrapper.js-faq > .faq[data-id="faqsporsmal-399"]');
      const control = card.children(".divFaqSporsmal"), answer = card.children("div.divFaqSvar[aria-hidden=true]");
      const hidden = '[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]';
      if (card.length !== 1 || control.length !== 1 || control.text().trim() !== title ||
          control.closest(hidden).length || answer.parent().closest(hidden).length ||
          answer.length !== 1 || answer.attr("id") !== "faq_ca2858a7-12e5-4c8c-a77a-44ae3bd1e682_svar_1" ||
          answer.is('[hidden],[inert]') || !answer.text().trim().startsWith("Kafeen er open for alle."))
        throw Error("Missing or changed Sivdammen public café panel");
      answer.removeAttr("aria-hidden");
    } else if (url === karasjok) {
      // The municipality's older template turns the question div itself
      // into a toggle. The swimming hall is distinct from the ski area.
      const card = $('article.artikkel .faqWrapper.js-faq > .faq[data-id="faqsporsmal-117"]');
      const answer = card.children(".divFaqSvar");
      if (card.length !== 1 || card.children(".divFaqSporsmal").text().trim() !== title || answer.length !== 1 ||
          !answer.text().trim().startsWith("Karasjok Svømmehall åpnet")) throw new Error("Missing Karasjok swimming hall");
      answer.removeAttr("aria-hidden");
    } else {
      controlledPanel($, url, title).removeAttr("aria-hidden");
    }
  }
}
