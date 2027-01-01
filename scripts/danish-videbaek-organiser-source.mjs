import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
export const videbaekOrganiserUrl="https://kraftvaerket-videbaek.dk/forening/videbaek-svoemme-club/";
const identity="Videbæk Svømme Club tilbyder svømmeundervisning og træning i svømmehallen i Kraftværket Videbæk.";
const venue="Undervisningen foregår i svømmehallen på Vestervang 28, 6920 Videbæk, som i dag er en del af Kraftværket Videbæk.";
const normal=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript";
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none\b|visibility\s*:\s*(?:hidden|collapse)\b|opacity\s*:\s*0(?:\.0+)?\s*(?:!\s*important\s*)?(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through\b)/iu.test(style??"");
const visible=($,node)=>!node.closest(hidden).length&&!node.parents().addBack().toArray().some(el=>invisible($(el).attr("style")));
const fail=()=>{throw Error("Videbæk organiser article or venue changed");};

// The named centre's standing club profile is independent of the site's
// continuously changing daily opening-hours widgets and event listings.
export function videbaekOrganiserArticle(html,url) {
  if(url!==videbaekOrganiserUrl)fail();
  const whole=nordicPageFingerprint(html,url);
  if(whole.title!=="Videbæk Svømme Club – Svømning i Kraftværket Videbæk"||
     whole.headings.length!==1||whole.headings[0]!=="Videbæk Svømme Club"||
     whole.canonical&&whole.canonical!==url)fail();
  const $=load(html),article=$("body.postid-785 .post-785.forening .elementor-widget-theme-post-content");
  if(article.length!==1||!visible($,article)||article.find(hidden).length||
      article.find("[style]").toArray().some(el=>invisible($(el).attr("style"))))fail();
  if(!normal(article.text()).includes(identity)||!normal(article.text()).includes(venue))fail();
  const links=article.find("a[href]").toArray().map(n=>new URL($(n).attr("href"),url));
  if(!links.some(link=>link.origin==="https://vsc.dk"&&link.pathname==="/tilmelding"&&
      (!link.search||link.search==="?utm_source=chatgpt.com")))fail();
  const projected=load("<!doctype html><html><head></head><body><main></main></body></html>");
  projected("head").append($("head > title").first()).append($("head link[rel~=canonical]").first());
  projected("main").append($("<h1>").text(whole.headings[0])).append(article);
  const a=nordicPageFingerprint(projected.html(),url);
  if(!a.text.includes(identity)||!a.text.includes(venue))fail();
  return a;
}
