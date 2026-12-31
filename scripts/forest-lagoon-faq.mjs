import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const forestLagoonFaq = "https://www.forestlagoon.is/faq";
const questions = [
  "Are there special parking spots for disabled people?",
  "How deep is the water and what is the temperature?",
  "How is the facility for disabled persons?",
];

// The reviewed public Next.js FAQ provides these answers in its page data,
// then displays them when a visitor opens each visible named accordion.
// Include only the exact question/answer pairs, never other script contents.
export function forestLagoonFaqFingerprint(html, url=forestLagoonFaq) {
  if (url !== forestLagoonFaq || typeof html !== "string" || Buffer.byteLength(html)>1000000) {
    throw new Error("Invalid Forest Lagoon FAQ document");
  }
  const $=load(html);
  const script=$("script#__NEXT_DATA__[type='application/json']");
  if (script.length!==1 || $("[id='__NEXT_DATA__']").length!==1 ||
      Buffer.byteLength(script.text())>200000 || $("head > title").text().trim()!=="FAQ — Forest Lagoon" ||
      $("head link[rel=canonical]").length!==1 || $("head link[rel=canonical]").attr("href")!==url ||
      $("main h1").length!==1 || $("main h1").text().trim()!=="Frequently asked questions") {
    throw new Error("Missing or changed Forest Lagoon FAQ identity");
  }
  const data=JSON.parse(script.text());
  const content=data?.props?.pageProps?.content;
  const slices=content?.slices;
  const faq=Array.isArray(slices)?slices.filter(slice=>slice?.slice_type==="frequently_asked_question"):[];
  if(data.page!=="/[...customs]" || content?.htmlTitle!=="FAQ" || faq.length!==1 ||
      !Array.isArray(faq[0].items) || faq[0].items.length>100) {
    throw new Error("Missing or changed Forest Lagoon FAQ question collection");
  }
  const hidden="[hidden], [inert], [aria-hidden=true i], [disabled], [aria-disabled=true i], s, del, strike, template, noscript";
  for (const question of questions) {
    const control=$("main section button[type=button][aria-expanded=false][id]")
      .filter((_,node)=>$(node).text().trim()===question);
    const matches=faq[0].items.filter(item=>item?.title===question);
    const id=control.attr("id"), answer=matches[0]?.description;
    if(control.length!==1 || !id || $("[id]").filter((_,node)=>node.attribs.id===id).length!==1 ||
        control.closest(hidden).length || control.closest("[style]").toArray().some(node=>
          /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(node).attr("style"))) ||
        matches.length!==1 || typeof answer!=="string" || !answer.trim() || answer.length>1000 || /[<>]/u.test(answer)) {
      throw new Error("Missing or ambiguous Forest Lagoon FAQ answer");
    }
    control.after($("<p>").text(answer));
  }
  script.remove();
  return nordicPageFingerprint($.html(),url);
}
