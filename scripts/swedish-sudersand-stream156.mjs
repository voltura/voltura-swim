import {load} from "cheerio";
import {createHash} from "node:crypto";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";

export const sudersandPoolUrl156="https://www.sudersand.se/sv/aktiviteter/barn-och-familjeaktiviteter/pool-med-vattenrutschbana";
export const sudersandPoolCanonical156="https://sudersand.se/sv/aktiviteter/barn-och-familjeaktiviteter/pool-med-vattenrutschbana";
const title="Utomhuspooler & vattenrutschbana på Sudersand | Sudersand Resort";
const streamScriptSha="4009527b06902e2fcd3c2ce78c0652caf43bda1783d1577198d0c3919782c607";
const transfer='$RC("B:0","S:0")';
// Exact native React streaming contract. The initial visible main is just a
// loading placeholder; the following verified framework replacement moves
// S:0 into that B:0 boundary. Never execute page scripts or treat arbitrary
// hidden content as visible. 2027-01-02: independent browser hydrated DOM
// and this extraction normalize to the identical article SHA256.
export function sudersandVisibleArticle156(html,url){
 if(url!==sudersandPoolUrl156||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Sudersand pool document");
 const shell=swedishAmenityArticle(html,url);
 if(shell.title!==title||shell.canonical!==sudersandPoolCanonical156)throw Error("Changed Sudersand article identity");
 if(shell.text!=="Laddar...")return shell; // already-visible server response
 const $=load(html),main=$("body > main"),boundary=$('[id="B:0"]'),frag=$('[id="S:0"]');
 const script=frag.next();
 if(main.length!==1||boundary.length!==1||!boundary.is("main > template")||
  frag.length!==1||!frag.is("body > div[hidden]")||frag.attr("aria-hidden")!==undefined||
  frag.attr("style")!==undefined||main.is("[hidden],[aria-hidden=true]")||
  !script.is("body > script")||script.attr("src")!==undefined||
  (script.attr("type")!==undefined&&script.attr("type")!=="text/javascript")||
  script.text().split(transfer).length!==2||!script.text().endsWith(transfer)||
  createHash("sha256").update(script.text()).digest("hex")!==streamScriptSha||
  $("script").filter((_,e)=>$(e).text().includes(transfer)).length!==1){
  throw Error("Changed Sudersand visible stream replacement");
 }
 main.empty().append(frag.contents());frag.remove();
 // All nested hidden contents and scripts are still ignored by the normal
 // article extractor. Exact normalized digest and proofs are checked by the
 // admission rule, including source identity and scope.
 return swedishAmenityArticle($.html(),url);
}
