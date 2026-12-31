import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const normalize = text => text.replace(/[\u00ad\u200b]/gu, "").replace(/\s+/gu, " ").trim();

const espoo = "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit";
const vantaa = "https://www.vantaa.fi/fi/hinnasto-uimahallit-ja-uimahallien-kuntosalit";
const vihti = "https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapalveluiden-hinnastot/";
const municipalWordPress = new Map([
  ["https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/", "Hinnasto"],
  ["https://www.kitee.fi/liikunta-ja-ulkoilu/vespeli/", "Liput ja hinnastot"],
]);

// Publish only an accordion whose button and linked content are both
// readable. Vantaa generates fresh IDs in each reply. Pair the two by the
// complete ID in that response, never by the order of the price tables.
function showPanel($, url, label) {
  const button = $("main button").filter((_, el) => normalize($(el).text()).replace(/\s*\+$/u, "") === label);
  const target = url === vantaa ? button.attr("data-toggle-target")?.slice(1) : button.attr("aria-controls");
  if (button.length !== 1 || button.is(":disabled,[aria-disabled=true i]") || !target ||
      button.attr("aria-expanded") !== "false") throw Error("Missing swimming tariff control");
  const content = $("[id]").filter((_, el) => el.attribs.id === target);
  if ($("[id]").filter((_, el) => el.attribs.id === button.attr("id")).length !== 1 ||
      content.length !== 1 || !content.closest("main").length ||
      (url === vantaa ? !/^toggle-expand__trigger--\d+$/u.test(button.attr("id") ?? "") ||
        button.attr("data-toggle-target") !== "#" + button.attr("id").replace("__trigger--", "__target--") ||
        !content.is(".toggle-expand__target[aria-hidden=true]") ||
        content.parent()[0] !== button.closest(".toggle-expand")[0]
        : !button.attr("id") || content.attr("aria-labelledby") !== button.attr("id") ||
          !content.is('[role="region"]') || (url === espoo && content.attr("aria-hidden") !== "true"))) {
    throw Error("Swimming tariff panel changed");
  }
  content.removeAttr("aria-hidden").removeAttr("hidden");
  const marker = "SwimPanel" + label;
  button.append(" " + marker + "Button ");
  content.prepend(" " + marker + "Table ");
  return [marker + "Button", marker + "Table"];
}

const campground = "https://www.sfcsatakunta.fi/";
const camperLink = campground + "files/sfcsatakuntauudetsivut.kotisivukone.com/Hinnasto/Hinnasto_1.1.2027.pdf";
const camperFile = "https://asiakas.kotisivukone.com" + new URL(camperLink).pathname;

// The campground lists its seasonal tariff in both the desktop and
// mobile navigation. The rest of the front page changes with the season.
function campgroundLinks($, item) {
  if (item.listing !== campground || item.url !== camperFile || item.publishedLink !== camperLink) {
    throw Error("Unexpected campground tariff");
  }
  const menus = $("nav.ksk-menu li[id=menu_li7]");
  if (menus.length !== 2 || menus.toArray().some(el => {
    const node = $(el);
    const anchor = node.find("a[id=menulink80]");
    return anchor.length !== 1 || normalize(anchor.text()) !== "Hinnasto 1.1.27 -->" ||
      new URL(anchor.attr("href"), campground).href !== camperLink ||
      node.parents().is("s,del,strike,[hidden],[inert],[aria-hidden=true i]") ||
      node.parents("[style]").toArray().some(p =>
        /(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test(p.attribs.style));
  })) throw Error("Campground tariff listing changed");
  const controls = menus.clone();
  $("body").empty().append(controls);
}

// These sites render navigation lists outside <nav>. Ylöjärvi keeps
// the actual tariff link in the same sidebar between its two menus.
function omitUnrelatedContent($, url) {
  if (url === "https://www.ylojarvi.fi/uimahallin-hinnasto/") {
    $("#sidebar > .desktop-nav .menu-paavalikko-container, #sidebar > .mobile-nav .menu-paavalikko-container").remove();
  }
  if (url === "https://www.savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/") {
    $("main ul#sidebar-nav.sidemenu-nav-lvl-1").remove();
  }
  if (url === "https://www.jyvaskyla.fi/liikunta/hinnasto-ja-yhteystiedot/hinnasto") {
    // This single 1–4 January 2027 shop notice concerns gyms, courts and
    // skateboarding. Let it disappear. Any different notice stays in scope.
    $("main .infobox").filter((_, el) => createHash("sha256").update(normalize($(el).text())).digest("hex") ===
      "95632425deb904ead01e6e05ed36e51c433141afc680938eb096981b55d2d2a2").remove();
  }
}

// Tornio publishes the final PDF separately from the council minutes.
// Check the newest-first municipal search, the tariff decision and the
// student exemption. The original attachment predates the amendment.
function tornioDecisions($, item, decisions) {
  if (item.section !== "fi-tornion-uimahalli-kylpyla" || !Array.isArray(decisions) ||
      decisions.length !== 2 || item.decisions.length !== 2 || $("head base[href]").length) {
    throw Error("Missing Tornio tariff decisions");
  }
  // Old minutes fall out of the public archive. Ignore only results
  // predating the tariff decision, keeping all later items in the digest.
  const rows = $("table.data-part-table tr:has(td.filetitle)");
  const count = "[1-" + rows.length + "/" + rows.length + "]";
  const heading = "Haun tulos " + count;
  if (normalize($("h1").text()) !== heading || !normalize($("title").text()).startsWith(heading + " |")) {
    throw Error("Incomplete Tornio decision index");
  }
  $("h1, title").each((_, node) => $(node).text($(node).text().replace(count, "")));
  rows.each((_, row) => {
    const date = normalize($(row).children("td").first().text()).match(/(\d\d)\.(\d\d)\.(\d{4})$/u);
    if (!date) throw Error("Missing Tornio decision date");
    if (date[3] + date[2] + date[1] < "20251216") $(row).remove();
  });
  return item.decisions.map((decision, index) => {
    const link = $("td.filetitle a[href]").filter((_, el) =>
      new URL(el.attribs.href, item.listing).href === decision.url);
    const article = nordicPageFingerprint(decisions[index], decision.url);
    if (link.length !== 1 || article.digest !== decision.digest ||
        !decision.evidence.every(phrase => article.text.includes(phrase))) {
      throw Error("Tornio tariff decision changed");
    }
    const marker = "SwimTicketDecision" + index;
    link.append(" " + marker + " ");
    return marker;
  });
}

// Imatra's published council minutes link a fixed HTML viewer, with a
// separate PDF download. Only this audited exact official file is accepted
// under the server's nonstandard binary MIME. No generic viewer navigation.
const imatraListing="https://mfiles.imatra.fi/Kokoukset/imatra/48/1457";
const imatraViewer=imatraListing+"/14522/view/364118";
const imatraApproval=imatraListing+"/14522/view/365982";
const imatraFile=imatraListing+"/14522/download/364118";
const imatraFileProof=item=>item.section==="fi-imatran-uimahalli" &&
  item.listing===imatraListing && item.url===imatraFile && item.documentViewer===imatraViewer &&
  item.type==="application/pdf";

function imatraLinks($,item){
  if(!imatraFileProof(item))throw Error("Unexpected Imatra tariff viewer");
  const anchor=url=>$("a[href]").filter((_,el)=>new URL(el.attribs.href,imatraListing).href===url);
  const proof=anchor(imatraApproval), document=anchor(imatraViewer);
  if(proof.length!==1||document.length!==1||proof.closest("tr").length!==1||
      proof.closest("tr").get(0)!==document.closest("tr").get(0)||
      normalize(proof.text())!=="§99 Taksat ja maksut 2027"||
      normalize(document.text())!=="Maksut ja myyntitulot 1.1.2027") throw Error("Imatra council tariff link changed");
  proof.append(" SwimImatraDecisionLink ");
  return "SwimImatraDecisionLink";
}

// A live document on an old upload URL alone cannot establish that the
// operator still advertises it. Recheck the visible link on its current
// price page, including each surrounding condition, as well as the bytes.
export function finnishTariffArticle(html, item, decisions) {
  const url = item.listing ?? item.url;
  if (typeof html !== "string" || !html.trim()) throw Error("Missing Finnish tariff article");
  const $ = load(html);
  const markers = [];
  omitUnrelatedContent($, url);
  if (municipalWordPress.has(url)) {
    // These two WordPress themes render an identical second head title.
    const titles = $("head > title");
    if (titles.length !== 2 || normalize(titles.first().text()) !== normalize(titles.last().text())) {
      throw Error("Unexpected municipal tariff title");
    }
    titles.last().remove();
    markers.push(...showPanel($, url, municipalWordPress.get(url)));
  }
  if (url === espoo) {
    for (const label of [
      "Uimahallien kerta-, sarja- ja kausimaksut sekä sarjarannekkeiden voimassaoloajat",
      "Leppävaaran maauimalan hinnat",
      "Alennettu hintaryhmä ja ilmaiskäyttö",
    ]) markers.push(...showPanel($, url, label));
  }
  if (url === vantaa) markers.push(...showPanel($, url, "Kertamaksu"));
  if (item.publishedLink) campgroundLinks($, item);
  if (item.documentViewer) markers.push(imatraLinks($,item));
  if (item.decisions) markers.push(...tornioDecisions($, item, decisions));
  else if (item.listing) {
    const base = $("head base[href]");
    if (base.length > 1) throw Error("Ambiguous Finnish tariff location");
    const location = base.length ? new URL(base.attr("href"), url) : url;
    const links = $("a[href],img[src]").filter((_, node) => {
      const ref = node.name === "img" ? node.attribs.src : node.attribs.href;
      try {
        if (new URL(ref, location).href === (item.publishedLink ?? item.documentViewer ?? item.url)) return true;
        // This reviewed poster is linked via a visible responsive image.
        // Match the exact fallback and full-resolution listed candidate;
        // the normal poster digest below also pins every other alternative.
        if (item.posterFallback && node.name === "img" && new URL(ref, location).href === item.posterFallback) {
          const candidates = (node.attribs.srcset ?? "").split(",").map(value => value.trim().split(/\s+/u));
          return candidates.filter(([candidate, width]) =>
            candidate && width === item.posterWidth && new URL(candidate, location).href === item.url).length === 1;
        }
        return false;
      } catch { return false; }
    });
    if (!links.length) throw Error("Finnish tariff is no longer linked");
    const marker = "SwimTicketDocumentLink";
    links.each((_, el) => {
      const tag = $(el);
      if (el.name === "img") {
        // A hidden or struck-out price poster cannot validate a ticket.
        // A browser can prefer srcset, a picture source or a lazy-loaded
        // alternative even when the fallback src still names the old file.
        const alternatives = tag.parents("picture").find("source").toArray().map(node => node.attribs);
        const versions = [tag.attr("srcset"), tag.attr("data-srcset"), tag.attr("data-src"),
          tag.closest("a").attr("href"), tag.attr("alt"), alternatives];
        const poster = createHash("sha256").update(JSON.stringify(versions)).digest("hex");
        tag.wrap("<span></span>");
        const wrapper = tag.parent();
        for (const attr of ["hidden", "aria-hidden", "inert", "style"]) {
          if (tag.attr(attr) != null) wrapper.attr(attr, tag.attr(attr));
        }
        wrapper.append(" " + marker + " " + poster + " ");
      } else {
        tag.append(" " + marker + " ");
      }
    });
    markers.push(marker);
  }
  const article = nordicPageFingerprint($.html(), url, { allowEmptyTitle: url === vihti });
  if (markers.some(marker => !article.text.includes(marker))) throw Error("Hidden Finnish tariff or control");
  return article;
}

async function responseFor(url, accept, fetchImpl) {
  const response = await fetchSourceResponse(url, {
    headers: { accept }, signal: AbortSignal.timeout(16_000),
  }, fetchImpl);
  if (response.status !== 200 || response.url !== url || response.headers.has("refresh") ||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== accept) {
    await response.body?.cancel();
    throw Error("Unexpected Finnish tariff response at " + url + " (HTTP " + response.status + ")");
  }
  return response;
}

export async function readFinnishTicketDocument(item, url, fetchImpl) {
  if (!item.listing || url !== item.url || (item.documentViewer && !imatraFileProof(item))) throw Error("Unexpected Finnish tariff URL");
  const listing = await responseFor(item.listing, "text/html", item.documentViewer ? imatraExactFetch(fetchImpl,item.listing) : fetchImpl);
  const html = await readSourceResponse(listing, "html");
  if (item.publishedLink) {
    // Check this single published redirect without following it. Download
    // the reviewed file separately through the normal bounded PDF reader.
    if (item.publishedLink !== camperLink || url !== camperFile || item.listing !== campground) {
      throw Error("Unexpected campground tariff address");
    }
    const link = await fetchImpl(camperLink, { redirect: "manual", signal: AbortSignal.timeout(8000) });
    await link.body?.cancel();
    if (link.status !== 301 || link.url !== camperLink || link.headers.get("location") !== camperFile) {
      throw Error("Campground tariff moved");
    }
  }
  // Read only the fixed approved URLs. The index never supplies fetch targets.
  const decisions = [];
  for (const decision of item.decisions ?? []) {
    const response = await responseFor(decision.url, "text/html", fetchImpl);
    decisions.push(await readSourceResponse(response, "html"));
  }
  const bytes = item.documentViewer
    ? await readImatraDownload(item,fetchImpl)
    : item.type === "application/pdf"
    ? await readNordicVisitorDocument(url, fetchImpl, { label: "Finnish" })
    : await readSourceResponse(await responseFor(url, item.type, fetchImpl), "bytes");
  return { html, bytes, ...(item.decisions && { decisions }) };
}

function imatraExactFetch(fetchImpl,url){
  return (target,options)=>{
    if(String(target)!==url)throw Error("Unexpected Imatra tariff redirect");
    return fetchImpl(target,options);
  };
}

async function readImatraDownload(item,fetchImpl){
  if(!imatraFileProof(item))throw Error("Unexpected Imatra tariff download");
  const response=await fetchSourceResponse(imatraFile,{
    headers:{accept:"application/pdf"},signal:AbortSignal.timeout(16000),
  },imatraExactFetch(fetchImpl,imatraFile));
  if(response.status!==200||response.url!==imatraFile||response.headers.has("refresh")||
      response.headers.get("content-type")!=="application/x-download"||
      response.headers.get("content-disposition")!=="attachment; filename=Maksut+ja+myyntitulot+1.1.2027.pdf"){
    await response.body?.cancel();throw Error("Unexpected Imatra tariff PDF representation");
  }
  const bytes=await readSourceResponse(response,"bytes");
  if(bytes.length>2000000||new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")
    throw Error("Invalid Imatra tariff PDF");
  return bytes;
}
