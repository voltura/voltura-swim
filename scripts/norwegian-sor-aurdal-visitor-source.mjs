import {createHash} from "node:crypto";
import {load} from "cheerio";

export const bagnGymUrl="https://bagn-idrettslag.reservio.com/";
export const bagnClassesUrl="https://www.sor-aurdal.kommune.no/tjenester/familie-helse-og-omsorg/helsetjenester/frisklivsentralen/";
export const bagnGymProof="Treningsrommet ligger i Sør-Aurdalshallen og drives på dugnadsbasis av Bagn Idrettslag.";
export const bagnClassesProof="Friskliv Basseng Trening som passer alle som er trygge og selvstendige i vann.";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=e=>e.is("[hidden],[inert],[disabled],[aria-disabled=true i],[aria-hidden=true i],s,del,strike,template")||
  /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|line-through/iu.test(e.attr("style")??"");
const clean=($,e,allowed)=>e.length===1&&![...e.parents().toArray(),...e.toArray(),...e.find("*").toArray()].some(n=>n!==allowed&&hidden($(n)));
function result(url,title,headings,text,identity){
  return {canonical:url,title,headings,text,digest:createHash("sha256").update(JSON.stringify([url,title,headings,text,identity])).digest("hex")};
}

export function sorAurdalVisitorFingerprint(html,url){
  if(typeof html!=="string"||html.length>2_000_000||![bagnGymUrl,bagnClassesUrl].includes(url))throw Error("Invalid Sør-Aurdal visitor source");
  const $=load(html),title=$("head title"),mainTitle=norm(title.text());
  if(title.length!==1||$("meta[http-equiv=refresh i]").length||(url===bagnGymUrl?$("base").length!==0:$("base").length!==1||$("base").attr("href")!=="/"))throw Error("Changed Sør-Aurdal visitor source");
  if(url===bagnGymUrl){
    const venue="Bagn treningsrom Sør-Aurdalshallen",canonical=$("head link[rel=canonical]");
    const heading=$("h3").filter((_,n)=>norm($(n).text())==="Hvem vi er");
    const addressTitle=$("h3").filter((_,n)=>norm($(n).text())==="Adresse");
    const description=heading.parent("div._5jvERq_card").children("div.zrAm1W_text").children("p");
    const address=addressTitle.parent("div._5jvERq_card").children("div.cFvU2q_address");
    const text=norm(description.text()),addressNote=address.children("div.cFvU2q_note"),addressText=norm(addressNote.text());
    if(mainTitle!=="Nettbestilling | "+venue||canonical.length!==1||canonical.attr("href")!==url.slice(0,-1)||
      $("h1").length!==2||$("h1").toArray().some(n=>norm($(n).text())!==venue)||
      !clean($,heading)||!clean($,description)||!clean($,addressTitle)||address.length!==1||!clean($,addressNote)||
      !addressText.includes("Fossvangbakkin 15, Bagn")||!addressText.includes("Sør-Aurdalshallen inngang D")||
      !text.includes(bagnGymProof)||!text.includes("Rommet er ca 60-70 m2 og har frivekter, apparater og 2 tredemøller.")||
      !text.includes("er det ikke tilbud om drop inn, månedsabm eller lignende.")||
      !text.includes("Det forutsettes at en er/blir medlem i Bagn IL.")||
      !text.includes("Treningsrommet kan ikke brukes uten reservasjon/booket time."))throw Error("Changed Bagn gym identity or public access terms");
    return result(url,mainTitle,[venue,"Hvem vi er","Adresse"],text,addressText);
  }
  const main=$("article"),head=main.find("h1"),control=main.find("button.js-toggle-faq-button[type=button][aria-controls]")
    .filter((_,n)=>norm($(n).text())==="Gruppetrening");
  const id=control.attr("aria-controls"),panel=$("[id]").filter((_,n)=>$(n).attr("id")===id),group=control.parent(".divFaqSporsmal").parent(".faq");
  const p=panel.children("p").filter((_,n)=>norm($(n).text())==="Friskliv Basseng"),rows=[p,...p.nextAll("p").slice(0,3).toArray().map(n=>$(n))];
  if(mainTitle!=="Frisklivssentralen - Sør-Aurdal kommune"||head.length!==1||norm(head.text())!=="Frisklivssentralen"||
    !clean($,head)||!clean($,control)||!id||id!=="faq_e5c2dc95-c01b-4416-905f-7d551d19b0a3_svar_3"||
    panel.length!==1||!panel.is(".divFaqSvar")||group.length!==1||panel.parent()[0]!==group[0]||
    control.attr("aria-expanded")!=="false"||panel.attr("aria-hidden")!=="true"||panel.is("[hidden],[inert],template")||panel.attr("style")!=null||
    rows.length!==4||rows.some(e=>!clean($,e,panel[0])))throw Error("Changed Sør-Aurdal public group-programme panel");
  // Only a named, contiguous activity under the publicly operable accordion.
  // Never fingerprint unrelated folded health or personal-service content.
  if(p.next()[0]!==rows[1][0]||rows[1].next()[0]!==rows[2][0]||rows[2].next()[0]!==rows[3][0])throw Error("Changed Sør-Aurdal activity row structure");
  const values=rows.map(e=>norm(e.text())),text=values.join(" ");
  if(!text.startsWith(bagnClassesProof)||!values[2].startsWith("Tid: ")||
    values[3]!=="Sted: Svømmehallen, Sør-Aurdalshallen, inngang fra Dalagata")throw Error("Changed Sør-Aurdal aquatic class identity");
  return result(url,mainTitle,["Frisklivssentralen","Gruppetrening","Friskliv Basseng"],text,id);
}
