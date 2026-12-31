import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const vestfoldCourses = "https://www.svommeopplaering.no/svommeopplaering-kurs/svommeopplaering-kurs-fra-6-aar/";
export const vestfoldBabyCourses = "https://www.svommeopplaering.no/babysvomming/babysvom-8-uker-3-ar/";

export function vestfoldCourseFingerprint(html, url) {
  const tabs = url === vestfoldCourses
    ? [["Revetal","#revetal","3","Re svømmehall","Skoleveien 3, 3174 Revetal"],
       ["Stavern/Larvik","#stavernlarvik","6","Brunla Bassenget","Vardeveien 34, 3292 Stavern"]]
    : url === vestfoldBabyCourses
      ? [["Revetal","#revetal","4","Re Svømmehall","Skoleveien 3, 3174 Revetal"]] : [];
  const $ = load(html);
  const title = $("head title"), canonical = $('head link[rel~="canonical" i]');
  const plain = node => node.text().replace(/\s+/gu," ").trim();
  const explicitlyHidden = node => node.add(node.parents()).toArray().some(e=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")??""));
  const barred = '[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]';
  if (!tabs.length || title.length !== 1 || !plain(title) || canonical.length !== 1 || canonical.attr("href") !== url ||
      $("meta[http-equiv=refresh i],base[href]").length || $("body").length !== 1)
    throw Error("Vestfold swimming course identity changed");
  const article = $("<main>");
  for(const [label,hash,index,venue,address] of tabs){
    const panelId = "av-tab-section-1-" + index;
    const control = $('[role=tab]').filter((_,e)=>plain($(e))===label && $(e).attr("href")===hash &&
      $(e).attr("aria-controls")===panelId && $(e).attr("data-av-tab-section-title")===index);
    const panel = $(".av-layout-tab").filter((_,e)=>$(e).attr("id")===panelId);
    // The operator's clickable public tabs render their contents in CSS
    // panels outside the usual main. Only the exact named tab is included;
    // a disabled, hidden, mismatched or newly missing tab fails closed.
    if(control.length!==1 || control.closest(barred).length || explicitlyHidden(control) || panel.length!==1 || panel.closest(barred).length || explicitlyHidden(panel) ||
       !plain(panel).includes(venue) || !plain(panel).includes(address))
      throw Error("Vestfold swimming course tab or destination changed");
    const scoped=panel.clone();
    scoped.find("header").each((_,e)=>$(e).replaceWith($("<div>").append($(e).contents())));
    article.append(scoped);
  }
  $("body").empty().append(article);
  const result=nordicPageFingerprint($.html(),url);
  for(const [, , ,venue,address] of tabs){
    if(!result.text.includes(venue) || !result.text.includes(address)) throw Error("Vestfold swimming course contents missing");
  }
  return result;
}
