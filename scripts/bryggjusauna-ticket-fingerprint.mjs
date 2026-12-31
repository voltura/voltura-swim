import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const bryggjusaunaBookingUrl="https://bookings.brafasystems.com/book/bryggjusauna-isafirdi";
const plain=node=>node.text().replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],[disabled],[aria-disabled=true i],s,del,strike,template,noscript";
const hiddenStyle=/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;
// The operator links this public booking wizard. Its service cards expose
// duration ranges and minimum prices before any reservation is selected.
// A changing rating count is not a change to the advertised price.
export function bryggjusaunaTicketFingerprint(html,url=bryggjusaunaBookingUrl){
  if(url!==bryggjusaunaBookingUrl||typeof html!=="string"||Buffer.byteLength(html)>400000)throw Error("Invalid Bryggjusauna booking document");
  const $=load(html);
  const cards=$("main div[class*='__serviceGrid'] > button[class*='__serviceCard']");
  const main=$("main");
  const visible=node=>!node.closest(hidden).length&&!node.closest("[style]").toArray().some(n=>hiddenStyle.test($(n).attr("style")));
  if($("head > title").text().trim()!=="Bryggjusauna – Book | brafa systems"||main.length!==1||$("main h1").length!==1||
    plain($("main h1"))!=="Bóka tíma"||cards.length!==2||!plain(main).includes("Skref 1 af 4: Aðstaða"))throw Error("Changed Bryggjusauna booking identity");
  for(const title of ["Stakur tími/ Single ticket","Einkasauna / private sauna"]){
    const card=cards.filter((_,n)=>plain($(n).children("[class*='__serviceName']"))===title);
    const description=card.children("[class*='__serviceDesc']"),meta=card.children("[class*='__serviceMeta']");
    const price=meta.children("span[class*='__servicePrice']"),duration=meta.children("span:not([class])");
    const ratings=card.children("div:not([class])").filter((_,n)=>/^★ [0-5](?:\.\d)?\(\d+ umsagnir\)$/u.test(plain($(n))));
    if(card.length!==1||!visible(card)||description.length!==1||plain(description)!=="Bryggjusauna"||
      meta.length!==1||meta.children().length!==2||duration.length!==1||price.length!==1||
      !visible(meta)||!visible(duration)||!visible(price)||!/^\d{2,3}–\d{2,3} mín$/u.test(plain(duration))||
      !/^frá \d{1,3}(?:\.\d{3})* kr\.$/u.test(plain(price))||ratings.length!==1)
      throw Error("Changed Bryggjusauna booking offer");
    // Never remove an unmatched or newly structured booking term.
    ratings.text(" ");
  }
  return nordicPageFingerprint($.html(),url);
}
