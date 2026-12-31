import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const finnishInfantDirectory =
  "https://suh.fi/toiminta/vauva-ja-perheuinti/turvallinen-vauva-ja-perheuintitoiminta/";

// The Finnish Swimming Teaching and Lifesaving Federation publishes each
// pool's municipality and organiser in an expandable panel. Panel ids repeat
// on this site, so pair the heading with its local sibling, never a global id.
function finnishInfantArticle(html, url) {
  const $ = load(html);
  const claims = [];
  $(".accordion-outer.show").each((_, node) => {
    const row = $(node);
    const button = row.children("a.accordion-item.toggle-trigger");
    const panel = row.children("div.accordion-content.toggle-container");
    if (button.length !== 1 || panel.length !== 1 || !button.attr("id") || !panel.attr("id") ||
        button.attr("aria-controls") !== panel.attr("id") || panel.attr("aria-labelledby") !== button.attr("id") ||
        button.attr("aria-expanded") !== "false" || panel.attr("aria-hidden") !== "true") return;
    const pool = button.children(".accordion-text").text().trim();
    const heading = panel.children("h2").first();
    const city = heading.next("p").text().trim();
    if (!pool || !city || heading.text().trim() !== "Kunta") return;
    panel.children("p").each((_, paragraph) => {
      const field = $(paragraph).children("strong").first();
      if (field.text().trim() !== "Järjestäjä") return;
      const provider = field.next("br").get(0)?.nextSibling;
      const name = provider?.type === "text" ? provider.data.trim() : "";
      if (name) claims.push([pool, city, name]);
    });
    panel.removeAttr("aria-hidden");
  });
  const result = nordicPageFingerprint($.html(), url);
  if (result.canonical !== url || !result.text.includes("kaudelle 2026-2027 saaneet vauvauintipaikat")) {
    throw new Error("Missing current Finnish infant programme directory");
  }
  const confirmed = claims.filter(([pool, city, name]) =>
    result.text.includes(pool + " Kunta " + city + " Maakunta") && result.text.includes("Järjestäjä " + name));
  return { ...result, text: confirmed.map(values => values.join(" | ")).join("\n") };
}

// The Norwegian federation issues a separate page for each course or waitlist.
// Verify its own form points to that activity. Vacancies fluctuate as visitors
// enrol. They say nothing about whether the course is offered, so omit only
// the numeric vacancy count, keeping capacity, dates, terms and notices.
function norwegianCourseArticle(html, url, waitingList) {
  const $ = load(html);
  const form = $('form[id="form1"]');
  if (form.length !== 1 || form.attr("method")?.toLowerCase() !== "post" ||
      !form.attr("action") || new URL(form.attr("action"), url).href !== url) {
    throw new Error("Unverified Norwegian swimming activity");
  }
  const field = id => {
    const value = form.find(`span[id="${id}"]`);
    if (value.length !== 1 || !value.text().trim()) throw new Error(`Missing or ambiguous swimming activity field ${id}`);
    return value;
  };
  const labels = ["lblArrangor", "lblKurstype", "lblKurssted",
    ...(waitingList ? ["lblVentelistenavn", "lblOppstartEtter"] : ["lblKursnavn", "lblKursperiode"])];
  const values = labels.map(id => field(id).text().normalize("NFC").replace(/\s+/gu, " ").trim());
  if (!waitingList) {
    const free = field("lblAntallLedig");
    const count = free.children("font");
    const capacity = field("lblAntallPlasser").text().trim();
    if (field("lblAntallLedigLede").text().trim() !== "Antall ledig" ||
        count.length !== 1 || count.contents().length !== 1 || count.contents().get(0)?.type !== "text" ||
        free.text() !== count.text() || !/^\d{1,5}$/u.test(count.text()) ||
        !/^[1-9]\d{0,4}$/u.test(capacity) || Number(count.text()) > Number(capacity)) {
      throw new Error("Unexpected swimming course capacity");
    }
    count.text("–");
  }
  const article = nordicPageFingerprint($.html(), url);
  if (!values.every(value => article.text.includes(value))) throw new Error("Hidden swimming activity details");
  return article;
}

const lykNotice = "https://simmis.myclub.fi/flow/notifications/261413";

// The public club bulletin is stable; MyClub's surrounding sign-in and
// navigation text can change between requests. Retain the exact known
// club/notice identity, date and all visible notice content.
function lykArticle(html, url) {
  const $ = load(html);
  const whole = nordicPageFingerprint(html, url);
  const notification = $("#notification .notification-body");
  const rich = notification.find(".notification-content > .richtext");
  const obscured = node => node.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike").length ||
    node.parents().addBack().toArray().some(el => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(el).attr("style") ?? ""));
  if (whole.title !== "LYK:n kurssit" || whole.canonical ||
      whole.headings.filter(h => h === "Helsingfors Simsällskap r.f. myClub").length !== 1 ||
      whole.headings.filter(h => h === "LYK:n kurssit").length !== 1 ||
      notification.length !== 1 || rich.length !== 1 || obscured(rich) ||
      notification.find("h1").filter((_,el) => $(el).text().trim() === "LYK:n kurssit").length !== 1) {
    throw Error("Unexpected public LYK swimming bulletin");
  }
  return nordicPageFingerprint("<title>LYK:n kurssit</title><main><h1>Helsingfors Simsällskap r.f. myClub</h1><h2>LYK:n kurssit</h2>" +
    $.html(rich) + "</main>", url);
}


const skjettenCourse = "https://www.skjetten-svomming.no/svommekurs/";

// This course page's registration form contains one optional field whose
// label is assembled from three unrelated ordinary form labels on each
// response. Normalize only that exact non-programme field; retain all
// actual course wording, dates, fees, descriptors and registration options.
function skjettenCourseArticle(html,url) {
  const $=load(html);
  const form=$("form#wpforms-form-660");
  const field=form.find("#wpforms-660-field_5-container");
  const label=field.children("label"),input=field.children("input");
  const text=node=>node.text().replace(/\s+/gu," ").trim();
  const ordinaryLabel="(?:Fornavn|Etternavn|Fødselsdato|Kjønn|E-post|Adresse|Postnummer|Sted|Mobilnummer|Kommentar|(?:Hvilket )?svømmekurs/nivå\\?)";
  if(form.length!==1||form.attr("method")?.toLowerCase()!=="post"||!form.attr("action")||
      new URL(form.attr("action"),url).href!==url||field.length!==1||field.children().length!==2||
      label.length!==1||input.length!==1||input.attr("id")!=="wpforms-660-field_5"||
      input.attr("name")!=="wpforms[fields][5]"||input.attr("type")!=="text"||input.attr("required")!==undefined||
      !label.hasClass("wpforms-field-label")||label.children().length||text(field)!==text(label)||
      !new RegExp("^"+ordinaryLabel+"(?: "+ordinaryLabel+"){2}$","iu").test(text(label))) {
    throw Error("Skjetten course registration field changed; re-review");
  }
  field.remove();
  const article=nordicPageFingerprint($.html(),url);
  if(article.title!=="Svømmekurs - Skjetten svømming"||article.canonical!==url||
      !article.text.startsWith("Kurs i vanntilvenning "))throw Error("Skjetten course identity changed");
  return article;
}

export function swimOrganiserArticle(html, url) {
  if (url === skjettenCourse) return skjettenCourseArticle(html,url);
  if (url === lykNotice) return lykArticle(html,url);
  if (/^https:\/\/(?:www\.)?tryggivann\.no\/(?:kursinfo\.aspx\?kursid=\d+|ventelisteinfo\.aspx\?ventelisteid=-\d+)$/u.test(url)) {
    return norwegianCourseArticle(html, url, url.includes("/ventelisteinfo.aspx?"));
  }
  if (url === finnishInfantDirectory) return finnishInfantArticle(html, url);
  // Aqua Barn places an image before the title in <head>. HTML parsers
  // therefore move the title and canonical into <body>. Only accept a single
  // pair pointing back to the exact pool page, and include both in the digest.
  if (new URL(url).hostname === "aquabarn.se") {
    const $ = load(html);
    const title = $("head > title, body > title");
    const canonical = $('link[rel~="canonical" i]');
    if (title.length !== 1 || canonical.length !== 1 || canonical.attr("href") !== url) {
      throw new Error("Unverified Aqua Barn pool page");
    }
    $("head").append(title, canonical);
    return nordicPageFingerprint($.html(), url);
  }
  return nordicPageFingerprint(html, url);
}
