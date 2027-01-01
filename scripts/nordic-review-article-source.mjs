import {munkeboPreviewUrl,munkeboPreviewFingerprint} from "./danish-munkebo-reopening-source.mjs";
import {kastrupSaunaOperatorArticle,kastrupSaunaOperatorUrl} from "./kastrup-sauna-operator-source.mjs";
import {jesperhusGeometryUrl,jesperhusGeometryFingerprint} from "./danish-jesperhus-geometry.mjs";
import {taarnbySunflowerUrl,taarnbySunflowerLaunch,taarnbySunflowerFingerprint} from "./danish-taarnby-sunflower-source.mjs";
import {bagnGymUrl,bagnClassesUrl,sorAurdalVisitorFingerprint} from "./norwegian-sor-aurdal-visitor-source.mjs";
import {holmestrandTourismUrl,holmestrandTourismFingerprint} from "./norwegian-visitvestfold-pool-source.mjs";
import { aeroeHolidayAdmissionFingerprint,aeroeHolidayAdmissionUrl } from "./danish-aeroe-holiday-admission.mjs";
import { hellandPriceUrl, hellandPriceFingerprint } from "./norwegian-helland-price.mjs";
import { requireHustadvikaArticle } from "./norwegian-hustadvika-pool-hours.mjs";
import { bryggjusaunaBookingUrl, bryggjusaunaTicketFingerprint } from "./bryggjusauna-ticket-fingerprint.mjs";
import { meisaunaBookingUrl, meisaunaBookingFingerprint } from "./meisauna-booking-fingerprint.mjs";
import { forestLagoonFaq, forestLagoonFaqFingerprint } from "./forest-lagoon-faq.mjs";
import { createHash } from "node:crypto";
import { federationCoursePages, federationCourseFingerprint } from "./norwegian-federation-courses.mjs";
import { vestfoldCourses, vestfoldBabyCourses, vestfoldCourseFingerprint } from "./norwegian-vestfold-courses.mjs";
import {odsherredTariffUrl,odsherredTariffFingerprint} from "./danish-odsherred-tariff-source.mjs";
import {sauna85NexoeUrl,sauna85NexoeAgeUrl,sauna85NexoeFingerprint} from "./sauna85-nexoe-source.mjs";
import {manonSpaTariffUrl,manonSpaTariffFingerprint} from "./danish-spa-ticket-source.mjs";
import { slotsoebadetPriceUrl, slotsoebadetTariffFingerprint } from "./danish-slotsoebadet-tariff-source.mjs";
import { taarnbyPriceUrls, taarnbyPriceFingerprint } from "./danish-taarnby-tariff-source.mjs";
import { ishoejPrice, ishoejTariffFingerprint } from "./danish-herning-ishoej-tariff-source.mjs";
import { vestbadBabyCourses, vestbadBabyswimFingerprint, vestbadWellnessDetails, vestbadEvents, vestbadEventsFingerprint } from "./danish-vestbad-event-source.mjs";
import { grenaaProgrammeFingerprint, grenaaUrl } from "./danish-grenaa-source.mjs";
import { kastrupHarbourSaunaArticle, kastrupHarbourSaunaUrl } from "./kastrup-harbour-sauna-source.mjs";
import { kjellerupMultikortArticle, kjellerupEnrolmentUrl } from "./kjellerup-multikort-source.mjs";
import { sportsparkArticle, sportsparkUrl } from "./sportspark-article.mjs";
import { kopavogurTicketUrl, kopavogurTicketFingerprint } from "./kopavogur-ticket-source.mjs";
import { laugarasAdmissionFaq, laugarasFaq, laugarasFaqFingerprint } from "./laugaras-faq.mjs";
import { isBjorkebadetArticle,bjorkebadetArticleFingerprint } from "./norwegian-bjorkebadet-article.mjs";
import { load } from "cheerio";
import { nesoddenEventUrl, nesoddenEventDocument } from "./norwegian-nesodden-event.mjs";
import { isReviewedDanishFederationPopup } from "./danish-federation-pool-reviews.mjs";
import { hasReviewedPanels, includeReviewedPanels } from "./nordic-reviewed-panels.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { selfossRestArticle, selfossRestFingerprint } from "./iceland-selfoss-rest-source.mjs";
import { brammingFitnessUrl, brammingFitnessArticle } from "./danish-bramming-fitness-source.mjs";

const smia = "https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/";
const farsoe = "https://farsoehallerne.dk/dronning-ingrid-hallerne/svoemmehallen";
const fredericia = "https://www.fic.dk/da/svoem-leg/priser";
const gaustad = "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/";
const kongsten = "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/";
const stord = "https://stord.kulturhus.no/symjehallen";
const jorekstad = "https://jorekstad.no/";
const dampsaga = "https://badelandene.no/badeland/dampsaga-bad-gym/";
const reykjavikEdition = "https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/";
const odenseHarbour = "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad";
const ebeltoft = "https://www.ebic.dk/faciliteter/svoemmehallen/";

export function normalizeFredrikstadTitles($, url) {
  if (url !== gaustad && url !== kongsten) return;
  // The municipal template publishes the same hall name twice.
  const titles = $("head > title");
  const hall = url === gaustad ? "Gaustadbadet svømmehall" : "Kongstenbadet svømmehall";
  if (titles.length !== 2 || titles.first().text().trim() !== "Fredrikstad kommune - " + hall ||
      titles.last().text().trim() !== hall || $("main h1").text().trim() !== hall ||
      $('link[rel="canonical"]').attr("href") !== url) {
    throw new Error("Changed Fredrikstad swimming hall identity");
  }
  titles.last().remove();
}

function aireAgeArticle(html, url) {
  const $ = load(html);
  const title = "AIRE ANCIENT BATHS Copenhagen";
  const question = "What is the minimum age?";
  const control = $("ul.accordion > li.accordion__item > div.accordion__trigger > p.faq-question-title > span")
    .filter((_, node) => $(node).text().trim() === question);
  const answer = control.closest("li.accordion__item").children("div.accordion__content");
  if ($("h1").length !== 1 || $("h1").text().trim() !== title ||
      $("head link[rel=canonical]").length !== 1 || $("head link[rel=canonical]").attr("href") !== url ||
      control.length !== 1 || answer.length !== 1 || !answer.text().trim() ||
      control.closest('[hidden], [inert], [aria-hidden=true i], [disabled], [aria-disabled=true i]').length ||
      (answer.attr("style") !== "display:none;" && answer.attr("style") != null) ||
      answer.is('[hidden], [inert], [aria-hidden=true i]')) {
    throw new Error("Missing or changed AIRE Copenhagen minimum-age panel");
  }
  // The operator's FAQ accordion folds this named answer with display:none.
  // Include only that answer; all other folded content keeps its original visibility.
  answer.removeAttr("style");
  const article = nordicPageFingerprint($.html(), url);
  if (!article.text.includes(question + " " + answer.text().trim())) throw new Error("AIRE age answer is not in the visible article");
  return article;
}

const egtvedPrice = "https://egtvedimc.dk/faciliteter/svoemmehal";
function egtvedPriceArticle(html,url) {
  const $=load(html),norm=s=>s.replace(/\s+/gu," ").trim();
  // The page uses separate absolutely positioned tables for each tariff and
  // its heading. Bind the exact reviewed vertical layout so a position-only
  // edit cannot silently associate a different audience with the same text.
  const cells=[["Børn 0-1 år",0],["Gratis",51],["Børn 2-15 år",99],["Dagsbillet30kr.10 turskort250kr.6 måneder700kr.12 måneder1200kr.",142],
    ["Unge over 16 år og voksne",305],["Dagsbillet50kr.10 turskort450kr.6 måneder1200kr.12 måneder2000kr.incl. morgensvømning",340],
    ["Morgensvømning",501],["Dagsbillet50kr.10 turskort325kr.12 måneder1500kr.",552]];
  let row;
  for(const [text,top] of cells){
    const table=$("table").filter((_,n)=>norm($(n).text())===text),cell=table.closest(".float"),owner=cell.closest(".row");
    const style=cell.attr("style")??"",topRule=/\btop:\s*(\d+)(?:px)?(?:;|$)/u.exec(style),leftRule=/\bleft:\s*(\d+)px(?:;|$)/u.exec(style);
    if(table.length!==1||cell.length!==1||owner.length!==1||!topRule||+topRule[1]!==top||!leftRule||+leftRule[1]!==40||
      table.closest("[hidden],[inert],[aria-hidden=true i],template").length||
      [table,...table.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??""))||
      row&&row!==owner[0])throw Error("Changed Egtved public tariff layout");
    row=owner[0];
  }
  return nordicPageFingerprint(html,url);
}

const vestamagerArticle = "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/vestamager-svommehal/";
function vestamagerPublicArticle(html,url) {
  const $=load(html);
  const component=$("main .js-gridcontentpage[data-model]");
  // Tårnby publishes the public Vue content as a page-specific model; the
  // hidden search-index copy is not an independent authority. Use only the
  // named model's public MainContent, not scripts or unrelated model fields.
  if(component.length!==1||$("head title").length!==1||$("head title").text().trim()!=="Vestamager Svømmehal"||
    component.closest("[hidden],[inert],[aria-hidden=true i],template").length||
    $("head meta[http-equiv=refresh i]").length)throw Error("Changed Vestamager operator page");
  const model=JSON.parse(component.attr("data-model"));
  const path=new URL(url).pathname;
  if(model.Headline!=="Vestamager Svømmehal"||model.Breadcrumb?.at(-1)?.Url!==path||
    !model.Breadcrumb.some(item=>item.Name==="Vestamager Svømmehal"&&item.Url===path)||typeof model.MainContent!=="string")
    throw Error("Changed Vestamager public model identity");
  const projected=load("<html><head><title>Vestamager Svømmehal</title></head><body><main><h1>Vestamager Svømmehal</h1></main></body></html>");
  projected("main").append(model.MainContent);
  return nordicPageFingerprint(projected.html(),url);
}

const boerkopPrice = "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/boerkop-svoemmehal/";
function boerkopPriceArticle(html,url) {
  const $=load(html);
  // Only the actual visible municipal buttons open these named price
  // panels. The other hidden content is not part of this particular review.
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
  const styledHidden=node=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(node.attr("style")??"");
  for(const title of ["Dagsbillet og 10-turskort","Særligt for blebørn"]){
    const c=$("main .c-accordion-group > button.c-accordion-header[aria-controls]").filter((_,node)=>$(node).text().trim()===title);
    const target=c.attr("aria-controls"),controlId=c.attr("id");
    const a=c.next(".c-accordion-panel[role=region]");
    const count=id=>$("[id]").filter((_,n)=>$(n).attr("id")===id).length;
    if(c.length!==1||!target||!controlId||count(target)!==1||count(controlId)!==1||
      a.length!==1||a.attr("id")!==target||!a.text().trim()||c.closest(hidden).length||
      [c,...c.parents().toArray().map(node=>$(node))].some(styledHidden)||
      a.is("[hidden],[inert],template")||a.attr("style")!=="display:none;")
      throw new Error("Missing or changed Børkop price panel: "+title);
    a.removeAttr("style");
  }
  return nordicPageFingerprint($.html(),url);
}

// These operator templates keep their title, visible content or public FAQ
// outside the usual article. Scope each exception to its documented structure.
const dgiVejleSwimTariff = "https://dgihusetvejle.dk/vand-og-motion/medlemskaber-og-priser/svoemmehal-og-vandhold/";
function dgiVejleSwimTariffArticle(html,url) {
  const $=load(html);
  // The operator randomly shuffles three unrelated recommendation
  // cards below the tariffs. Sort only those complete, named cards;
  // retain all tariff tables, conditions, and other article wording.
  const row=$("main section.memberships-block .row.gy-4");
  const cards=row.children("div").filter((_,node)=>$(node).children("a.promo-tile").length===1);
  const plain=node=>$(node).text().replace(/\s+/gu," ").trim();
  const names=["Badminton og pickleball Se muligheder","Personlig svømmetræning Se dine muligheder","Personlig træning Se muligheder"];
  const sorted=cards.toArray().sort((a,b)=>plain(a)<plain(b)?-1:plain(a)>plain(b)?1:0);
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
  if($("head title").length!==1||$("head title").text().trim()!=="Svømmehal og vandhold"||
      $("main h1").length!==1||$("main h1").text().trim()!=="Svømmehal og vandhold"||
      $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url.slice(0,-1)||
      row.length!==1||cards.length!==3||!row.children().slice(-3).toArray().every(n=>cards.toArray().includes(n))||
      !sorted.every((n,i)=>plain(n)===names[i]&&!$(n).closest(hidden).length&&!$(n).children("a.promo-tile").closest(hidden).length)||
      cards.toArray().some(n=>[$(n),...$(n).parents().toArray().map(e=>$(e)),$(n).children("a.promo-tile")]
        .some(el=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(el.attr("style")??""))))
    throw Error("Changed DGI Vejle swim tariff recommendation cards or article identity");
  row.append(sorted);
  return nordicPageFingerprint($.html(),url);
}

const kjolnesTourismUrl="https://www.visittelemark.info/porsgrunn/ting-a-gjore/kjolnesbadet-p5536063";
function kjolnesTourismFingerprint(html,url){
  // This listing includes independently rotating nearby businesses. Review
  // only its own identified product description, never recommendation cards.
  const $=load(html),heading=$("h1"),description=$(".productDetailDescription.p5536063 > .description");
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
  const invisible=node=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(node.attr("style")??"");
  if($("head > title").length!==1||$("head > title").text().trim()!=="Kjølnesbadet - Innendørs svømmebasseng in Porsgrunn, Porsgrunn - Porsgrunn"||
     heading.length!==1||heading.text().trim()!=="Kjølnesbadet"||description.length!==1||
     !description.text().includes("Kjølnesbadet er Porsgrunns moderne")||
     [heading,description].some(node=>node.closest(hidden).length||[node,...node.parents().toArray().map(e=>$(e))].some(invisible)))
    throw Error("Missing or changed Kjølnesbadet listing");
  $("body").empty().append("<main></main>");
  $("main").append(heading,description);
  return nordicPageFingerprint($.html(),url);
}

const stordClubArticleUrl="https://stordsvomming.no/om-stord-symjing/";
function stordClubArticle(html,url){
  const $=load(html),titles=$("head > title"),canon=$("head link[rel=canonical]"),article=$("main article");
  const heading=article.find("h1.entry-title"),paragraph=article.find(".entry-content > p")
    .filter((_,n)=>$(n).text().includes("Me trenar i bassenget i Kulturhuset."));
  if(titles.length!==2||titles.first().text().trim()!=="Stord Svømming | Om oss"||
    titles.last().text().trim()!=="Om oss – Stord Svømming"||canon.length!==1||canon.attr("href")!==url||
    article.length!==1||heading.length!==1||heading.text().trim()!=="Om oss"||paragraph.length!==1||
    paragraph.closest("[hidden],[inert],[aria-hidden=true i],template,s,del,strike").length||
    [paragraph,...paragraph.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??"")))
    throw Error("Changed Stord club article identity");
  titles.last().remove();
  return nordicPageFingerprint($.html(),url);
}

// Municipal rental catalogue has a dynamic booking shell. Only the exact
// named public pool listing's title and complete overview describe physical
// lanes; no availability, session/account details or booking data retained.
const sortlandGibbsPoolUrl="https://www.gibbs.no/listing/sortlandshallen-basseng/";
function sortlandGibbsPoolFingerprint(html,url){
  const $=load(html),title=$("head > title"),main=$("main#main");
  const heading=main.find("#titlebar .listing-titlebar-title h1"),overview=main.find("#listing-overview");
  const para=overview.children("p"),plain=node=>node.text().replace(/\s+/gu," ").trim();
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template,s,del,strike";
  const concealed=node=>node.closest(hidden).length||node.find(hidden).length||[node,...node.parents().toArray().map(n=>$(n)),...node.find("*").toArray().map(n=>$(n))]
    .some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(n.attr("style")??""));
  if(title.length!==1||plain(title)!=="Sortlandshallen basseng - Gibbs.no - Bookingsystem"||main.length!==1||
    heading.length!==1||plain(heading)!=="Sortlandshallen basseng"||overview.length!==1||
    para.length!==1||overview.find("p").length!==1||plain(para)!=="25 meters basseng med 6 baner + plaskebasseng"||
    concealed(heading)||concealed(para))
    throw Error("Changed Sortlandshallen pool identity or physical overview");
  $("body").empty().append("<main></main>");
  $("main").append(heading,para);
  return nordicPageFingerprint($.html(),url);
}

const astveitGymUrl="https://www.aavk.no/om-oss/om-asane-vektlofterklubb";
function astveitGymFingerprint(html,url){
  // The club's Joomla template duplicates a canonical tag. Validate the
  // exact pair and the single visible club article, excluding site chrome.
  const $=load(html),canonical=$("head link[rel=canonical]"),article=$("#t3-content .item-page > article"),
    heading=article.find("h1"),content=article.children("section.article-content.clearfix");
  const clean=node=>$(node).text().replace(/\s+/gu," ").trim();
  const concealed=node=>$(node).closest("[hidden],[inert],[aria-hidden=true i],template").length||
    [node,...$(node).parents().toArray()].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??""));
  if($("head title").length!==1||$("head title").text().trim()!=="Om Åsane vektløfterklubb"||
    canonical.length!==2||canonical.toArray().some(n=>$(n).attr("href")!=="https://aavk.no//om-oss/om-asane-vektlofterklubb")||
    article.length!==1||heading.length!==1||clean(heading[0])!=="Treningssenter vektløfting og styrketrening"||
    content.length!==1||[article[0],heading[0],content[0]].some(concealed))throw Error("Changed Åstveithallen club identity");
  canonical.eq(1).remove();
  $("body").empty().append("<main></main>");
  $("main").append(heading,content);
  return nordicPageFingerprint($.html(),url);
}

export function reviewedArticleFingerprint(html, url) {
  if(url===astveitGymUrl)return astveitGymFingerprint(html,url);
  // This exact municipal complex profile has two head title tags, one
  // with and one without the publisher suffix. Validate both and the
  // canonical heading before selecting the canonical title; other
  // destinations keep the normal strict ambiguous-identity rejection.
  if(url==="https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrett-idrettsanlegg-og-treningstider2/idrettsanlegg/barum-idrettspark/"){
    const $=load(html);
    const titles=$("head title").map((_,node)=>$(node).text().trim()).get();
    const expected="Bærum idrettspark, Hauger skolevei 36, 1351 RUD";
    if(titles.length!==2||titles[0]!==expected+" | Bærum kommune"||titles[1]!==expected||
      $("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==url||
      $("main h1").length!==1||$("main h1").text().trim()!=="Bærum idrettspark")
      throw Error("Bærum municipal facility identity changed");
    $("head title").eq(1).remove();
    const page=nordicPageFingerprint($.html(),url);
    if(!page.text.includes("Innendørshallene er forbehold skolebruk og organisert trening gjennom idrettslag, kretser og forbund.")||
      !page.text.includes("Svømmehallen er også åpen for alle")||
      !page.text.includes("treningspark er åpne for alle, hele døgnet"))
      throw Error("Bærum current public access scope changed");
    return page;
  }

  if(url===munkeboPreviewUrl)return munkeboPreviewFingerprint(html,url);
  if(url===sortlandGibbsPoolUrl)return sortlandGibbsPoolFingerprint(html,url);
  if(url===jesperhusGeometryUrl)return jesperhusGeometryFingerprint(html,url);
  if(url===stordClubArticleUrl)return stordClubArticle(html,url);
  if(url===bagnGymUrl||url===bagnClassesUrl)return sorAurdalVisitorFingerprint(html,url);
  if(url===holmestrandTourismUrl)return holmestrandTourismFingerprint(html,url);
  if (url === aeroeHolidayAdmissionUrl) return aeroeHolidayAdmissionFingerprint(html,url);
  if (url === brammingFitnessUrl) return brammingFitnessArticle(html, url);
  if (url === selfossRestArticle) return selfossRestFingerprint(html, url);
  // Kulturbadet publishes its named kiosk article without a title tag.
  // Require the exact canonical identity, heading and swimming-ticket
  // context before permitting the titleless article fingerprint.
  if(url==="https://www.kulturbadet.no/kiosk"){
    const page=nordicPageFingerprint(html,url,{allowEmptyTitle:true});
    if(page.canonical!==url||page.headings.length!==1||page.headings[0]!=="Kiosk"||
      !page.text.includes("Kulturbadet kiosk ligger i 2. etasje")||
      !page.text.includes("badetøy og badebilletter!")||
      !page.text.includes("Kiosken følger åpningstidene til basseng og kino."))
      throw Error("Kulturbadet kiosk article identity changed");
    return page;
  }
  if(url===kjolnesTourismUrl)return kjolnesTourismFingerprint(html,url);
  if(url===hellandPriceUrl)return hellandPriceFingerprint(html,url);
  requireHustadvikaArticle(url,html);
  if (url === bryggjusaunaBookingUrl) return bryggjusaunaTicketFingerprint(html,url);
  if (url === meisaunaBookingUrl) return meisaunaBookingFingerprint(html,url);
  if (url === forestLagoonFaq) return forestLagoonFaqFingerprint(html,url);
  if (federationCoursePages.has(url)) return federationCourseFingerprint(html,url);
  if (url === vestfoldCourses || url === vestfoldBabyCourses) return vestfoldCourseFingerprint(html,url);
  if(url===odsherredTariffUrl)return odsherredTariffFingerprint(html,url);
  if(url===sauna85NexoeUrl||url===sauna85NexoeAgeUrl)return sauna85NexoeFingerprint(html,url);
  if(url===manonSpaTariffUrl)return manonSpaTariffFingerprint(html,url);
  if(url===slotsoebadetPriceUrl)return slotsoebadetTariffFingerprint(html);
  if(taarnbyPriceUrls.includes(url))return taarnbyPriceFingerprint(html,url);
  if(url===ishoejPrice)return ishoejTariffFingerprint(html);
  if(url===vestbadEvents)return vestbadEventsFingerprint(html);
  if(url===vestbadBabyCourses)return vestbadBabyswimFingerprint(html);
  if(url===vestbadWellnessDetails){
    const page=nordicPageFingerprint(html,url);
    const proof=[
      "Hold Information Forsiden > Holdoversigt > Hold Information Hverdags Wellness (kun online booking) Sted: Wellness: Wellnesslokale Dato: Mandag 4. januar 2027 Tid: 18:00 - 20:00 Pris: DKK 175,00",
      "Holdtype: Wellness - Hverdags wellness I arrangementet indgår: – 3 x saunagus – Isvand med friske øko citrus-frugter – Adgang til sauna, dampbad, infrarød helsekabine, 29 l. Koldtvandsspand, varmtvandsbassin 34 grader, indendørs loungeområde samt en wellness have m. loungeområde og koldt brus og koldtvandsspand",
      "Der er mulighed for at benytte vores café til køb af eksempelvis saltpeeling, drikkevarer og snacks.",
      "Du skal være fyldt 16 år men skal være i følgeskab med en voksen over 18 år",
      "Adgang til omklædning 15 minutter inden arrangementet starter Når arrangementet er slut har du 30 min. til at bade og klæde om og til at være helt ude af omklædningen"
    ];
    if(page.title!=="Vestbad"||!proof.every(p=>page.text.includes(p))||/aflyst|annulleret|flyttet/iu.test(page.text))throw Error("Vestbad reviewed wellness details changed");
    const text=proof.join("\n");return {text,digest:createHash("sha256").update(text).digest("hex")};
  }
  if(url===grenaaUrl)return grenaaProgrammeFingerprint(html);
  if (url === kastrupSaunaOperatorUrl) return kastrupSaunaOperatorArticle(html,url);
  if (url === kastrupHarbourSaunaUrl) return kastrupHarbourSaunaArticle(html, url);
  if (url === kjellerupEnrolmentUrl) return kjellerupMultikortArticle(html, url);
  if (url === sportsparkUrl) return sportsparkArticle(html, url);
  if (isBjorkebadetArticle(url)) return bjorkebadetArticleFingerprint(html,url);
  if(url===dgiVejleSwimTariff)return dgiVejleSwimTariffArticle(html,url);
  if (url === egtvedPrice) return egtvedPriceArticle(html,url);
  if (url === vestamagerArticle) return vestamagerPublicArticle(html,url);
  if(url===taarnbySunflowerUrl||url===taarnbySunflowerLaunch)return taarnbySunflowerFingerprint(html,url);
  if (url === boerkopPrice) return boerkopPriceArticle(html,url);
  if (url === kopavogurTicketUrl) return kopavogurTicketFingerprint(html);
  if (url === "https://beaire.com/en/aire-ancient-baths-copenhagen") return aireAgeArticle(html, url);
  if (url === nesoddenEventUrl) return nordicPageFingerprint(nesoddenEventDocument(html), url);
  if (isReviewedDanishFederationPopup(url)) {
    // The federation publishes a titleless venue-specific map popup.
    // Its complete visible name, address, dimensions and access wording
    // are pinned; the exception must not apply to other directory IDs.
    return nordicPageFingerprint(html, url, { allowEmptyTitle: true });
  }
  if (url === "https://feel24.no/treningssentre/treningssenter-harstad/harstad-grottebadet") {
    // The gym's own page names the swimming hall, the combined membership,
    // and the exact address. Its holiday timetable and trainer bios are
    // unrelated to the gym filter and can change independently.
    const $ = load(html);
    const plain = node => node.text().replace(/\s+/gu, " ").trim();
    $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
    $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
    const title = $("body h1").filter((_, node) => plain($(node)) === "Feel24 Grottebadet");
    const membership = $("body h1").filter((_, node) => plain($(node)) === "Velkommen til Feel24 Grottebadet");
    const address = $("body h3").filter((_, node) => plain($(node)) === "Besøksadresse");
    if ($("body").length !== 1 || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
        title.length !== 1 || membership.length !== 1 || address.length !== 1 ||
        plain(address.next("address")) !== "Håkons gate 7, 9405 Harstad" ||
        !plain(membership.parent()).includes("fri adgang til svømmehallen i Grottebadet"))
      throw Error("Grottebadet gym identity or membership changed");
    const scoped = $("<main>").append(title.clone(), membership.parent().clone(), address.parent().clone());
    $("body").empty().append(scoped);
    return nordicPageFingerprint($.html(), url);
  }
  if (url === laugarasFaq || url === laugarasAdmissionFaq) return laugarasFaqFingerprint(html, url);
  if (url === "https://rnes.is/wellness/") {
    // This specific contact form changes its arithmetic prompt on each
    // page load. The form contains no pool information; never interact with it.
    const $ = load(html);
    const form = $("form.et_pb_contact_form.clearfix");
    const label = form.text().trim().replace(/\s+/gu, " ");
    if (form.length !== 1 || !/^Name Email Address Message Message \d{1,2} \+ \d{1,2} = Submit$/u.test(label)) {
      throw new Error("Changed Reykjanes wellness contact form");
    }
    form.empty().text("Name Email Address Message Message – Submit");
    return nordicPageFingerprint($.html(), url);
  }
  if (url === "https://www.vogar.is/is/stjornsysla/gjaldskrar_og_talnaefni/gjaldskra-2026") {
    // The municipal navigation displays a live weather forecast. Only the
    // three measurements in the named station may differ between checks.
    const $ = load(html);
    const station = $('div#qn.qn > div#weatherData-1473.weatherData.type-forec[data-title="Straumsvík"]');
    if (station.length !== 1 || station.children("span.weather__windunit").text().trim() !== "m/s") {
      throw new Error("Changed Vogar weather station");
    }
    for (const [selector, pattern] of [
      ["span.weather__temperature > span", /^-?\d{1,2}$/u],
      ["span.weather__winddirection", /^(?:N|NNA|NA|ANA|A|ASA|SA|SSA|S|SSV|SV|VSV|V|VNV|NV|NNV)$/u],
      ["span.weather__windspeed", /^\d{1,2}$/u],
    ]) {
      const reading = station.find(":scope > " + selector);
      if (reading.length !== 1 || reading.children().length || !pattern.test(reading.text().trim())) {
        throw new Error("Changed Vogar weather reading");
      }
      reading.text("–");
    }
    return nordicPageFingerprint($.html(), url);
  }
  if (url === reykjavikEdition) {
    // Marriott embeds a corporate footer inside the spa article. Keep its
    // wording and every service condition in the fingerprint. Only a new
    // year in the exact copyright line can match the December 2026 review.
    const $ = load(html);
    const line = $("main#main div.footer div.mt-copyright-component__copyright-text > p");
    if (line.length === 1 && !line.children().length &&
        /^© 1996 – 20\d{2} Marriott International, Inc\. All rights reserved\. Marriott Proprietary Information$/u.test(line.text())) {
      line.text(line.text().replace(/– 20\d{2}/u, "– 2026"));
    }
    return nordicPageFingerprint($.html(), url);
  }
  if (url === odenseHarbour) {
    // The harbour updates its water thermometer in the ticket article.
    // Normalize only this live number. Changed wording or prices still fail.
    const $ = load(html);
    const label = $("div.col-sm-4 > small").filter((_, node) => $(node).text().trim() === "Vandtemperaturen lige nu");
    const reading = label.next("h3");
    if (label.length !== 1 || reading.length !== 1 || reading.children().length ||
        !/^\d{1,2}(?:,\d)?° C$/u.test(reading.text().trim())) {
      throw new Error("Changed Odense Havnebad temperature panel");
    }
    reading.text("° C");
    // Its rolling 12-week timetable is independent of the tariff. Only
    // canonical dates and hours are variable. Preserve any additional terms.
    const weeks = $("#week-carousel > .carousel-inner > .item");
    weeks.children("h3").filter((_, node) => /^Uge: \d{1,2}$/u.test($(node).text().trim())).text("Uge");
    weeks.children("ul.opening-hours").children("li.open-hours-day").each((_, node) => {
      const row = $(node).text().trim().replace(/\s+/gu, " ");
      if (/^(?:man|tirs|ons|tors|fre|lør|søn)dag \(\d{2}\/\d{2}\) (?:Lukket|\d{2}:\d{2} - \d{2}:\d{2})$/u.test(row)) {
        $(node).text("Åbningstid");
      }
    });
    return nordicPageFingerprint($.html(), url);
  }
  if (hasReviewedPanels(url)) {
    const $ = load(html);
    includeReviewedPanels($, url);
    return nordicPageFingerprint($.html(), url);
  }
  if (![smia, farsoe, ebeltoft, fredericia, gaustad, kongsten, stord, dampsaga, jorekstad].includes(url)) {
    return nordicPageFingerprint(html, url);
  }
  const $ = load(html);
  if (url === smia) {
    const button = $("article.artikkel .faq .divFaqSporsmal button.js-toggle-faq-button[aria-controls]")
      .filter((_, node) => $(node).text().trim() === "Svømmehallen i Smia");
    const panel = button.closest(".faq").children(".divFaqSvar");
    if (button.length !== 1 || panel.length !== 1 || button.attr("aria-controls") !== panel.attr("id") ||
        !panel.find('img[alt="Svømmehallen i Smia, Leksvik - Klikk for stort bilde"]').length) {
      throw new Error("Missing Smia FAQ or changed section identity");
    }
    // This is the named, openable answer only. Other hidden answers stay hidden.
    panel.removeAttr("aria-hidden");
  } else if (url === jorekstad) {
    // The operator publishes its facility list next to the named contact card.
    const facts = $("footer.ast-custom-footer");
    if (facts.length !== 1 || $("main").length !== 1 || $("h1").text().trim() !== "Jorekstad Bad" ||
        facts.find("h3").filter((_, el) => $(el).text().trim() === "Korte fakta").length !== 1 ||
        !facts.text().includes("Jørstadmoveien 690") || $('link[rel="canonical"]').attr("href") !== url) {
      throw new Error("Changed Jorekstad facility card");
    }
    facts[0].name = "section";
    $("main")[0].name = "section";
  } else if (url === dampsaga) {
    // The operator's industry association puts the venue description
    // above the contact card. Keep both in the same fingerprint.
    const card = $("body.content-name-dampsaga-bad-gym > .container-main");
    const lead = card.children("header");
    if (card.length !== 1 || lead.length !== 1 || lead.children("p.lead").length !== 1 ||
        lead.children("h1").text().trim() !== "Dampsaga Bad & Gym" ||
        card.find('a[href="http://dampsaga-bad.no/"]').length !== 1 || $("main").length) {
      throw new Error("Changed Dampsaga association listing");
    }
    lead[0].name = "section";
  } else if (url === farsoe) {
    const title = $("body > title");
    if (title.length !== 1 || $("head title").length || $("h1").first().text().trim() !== "Svømmehallen") {
      throw new Error("Changed Dronning Ingrid pool page");
    }
    $("head").append(title);
  } else if (url === stord) {
    // The operator's lead article is a <header> inside <main>. Keep its
    // conditions and notices, while still excluding the site navigation.
    const lead = $("main .content-container > header");
    if (lead.length !== 1 || $("main h1").text().trim() !== "Symjehallen / Billettar" ||
        $("head title").text().trim() !== "Stord kulturhus | Symjehallen" ||
        $('link[rel="canonical"]').attr("href") !== "https://www.stord.kulturhus.no/symjehallen") {
      throw new Error("Changed Stord swimming hall identity");
    }
    lead[0].name = "section";
  } else if (url === gaustad || url === kongsten) {
    normalizeFredrikstadTitles($, url);
  } else if (url === fredericia) {
    const rates = $("#block-fds-fic-theme-paragraph-wide");
    if (rates.length !== 1 || !rates.find("table").length || $("main").length !== 1 ||
        $("main").text().trim() !== "Priser") {
      throw new Error("Changed Fredericia swimming hall price tables");
    }
    // The municipal theme puts its ticket tables below the main heading.
    // Preserve the entire page so later exclusions outside those tables count.
    $("main").wrapInner("<article></article>").children().unwrap();
  } else {
    const root = $("#main");
    const empty = $("main");
    if (root.length !== 1 || empty.length !== 1 || empty.text().trim() ||
        !root.find(".avia_textblock").length || !root.find("h1").length) {
      throw new Error("Changed Ebeltoft swimming hall article");
    }
    // The theme emits an empty <main> and puts the actual article in #main.
    empty.remove();
    root.wrapInner("<main></main>");
  }
  return nordicPageFingerprint($.html(), url);
}
