import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const tosselilla2027Url = "https://tosselilla.se/biljetter-priser/";

// The tariff is published in three distinct, non-table season cards. Keep
// their actual date ranges and label/amount pairs; never treat the lowest
// weekday price as the all-season entrance fee.
export function parseTosselilla2027Admission(html, rule) {
  const $=load(html);
  $("script,style,template,noscript,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  if(rule.url!==tosselilla2027Url || $("head > title").length!==1 ||
      normal($("head > title").text())!=="Biljetter & priser - Tosselilla" ||
      $("link[rel=canonical]").length!==1 || $("link[rel=canonical]").attr("href")!==rule.url) throw Error("Unverified Tosselilla tariff page");
  const cards=$("div.ticket-container.gap > div.ticket");
  const common=["Barn < 100 cm","Seniorbiljett > 60 år","Rullstolsburen"];
  const expected=[
    ["Premiärhelg på Tosselilla","5–6 juni 2027",["Entré (1 dag)","Entré (2 dagar)",...common]],
    ["Lågsäsong","8–23 juni 2027",["Entré vardag (1 dag)","Entré helg (1 dag)","Entré (2 dagar)",...common]],
    ["Högsäsong","29 juni–22 augusti 2027",["Entré (1 dag)","Entré (2 dagar)",...common]]
  ];
  const conditions=new Map([
    ["Entré (2 dagar)","?Andra besöket inom 3 dagar. Biljett köps samtidigt med första besöket."],
    [common[0],"?Mätning sker med skor på"],
    [common[1],"?60 år eller äldre"],
    [common[2],"?Ledsagare med giltigt ledsagarintyg går in gratis."]
  ]);
  if(cards.length!==expected.length)throw Error("Expected three Tosselilla season tariffs");
  const prices=[], commonValues=new Map();
  for(const [index,[season,date,labels]] of expected.entries()){
    const card=cards.eq(index), title=card.find("p.ticket-title");
    const dateNode=title.children("span.date");
    if(title.length!==1 || dateNode.length!==1 || normal(dateNode.text())!==date ||
      normal(title.clone().children().remove().end().text())!==season)throw Error("Missing 2027 season title");
    const rows=card.find("div.list-row");
    if(rows.length!==labels.length)throw Error("Incomplete Tosselilla tariff");
    for(const [rowIndex,label] of labels.entries()){
      const row=rows.eq(rowIndex),name=row.children("span.label"),charge=row.children("span.list-content"),info=row.children("span.info");
      if(name.length!==1||charge.length!==1||normal(name.text())!==label||
        (conditions.has(label)?info.length!==1||normal(info.text())!==conditions.get(label):info.length!==0))throw Error("Unverified Tosselilla tariff row");
      const amount=normal(charge.text());
      if(index===0&&label==="Entré (2 dagar)"){if(amount!=="—")throw Error("Changed premiere ticket availability");continue;}
      if(label===common[0]?amount!=="Gratis":!/^\d+(?: \d{3})* kr$/u.test(amount))throw Error("Unexpected Tosselilla charge");
      if(common.includes(label)){
        if(commonValues.has(label)&&commonValues.get(label)!==amount)throw Error("Different charge across seasons");
        commonValues.set(label,amount);
      }else prices.push(season+" ("+date+") – "+label+" – "+amount);
    }
  }
  prices.push("Barn under 100 cm (med skor) – "+commonValues.get(common[0]),
    "60 år eller äldre – "+commonValues.get(common[1]),
    "Rullstolsburen – "+commonValues.get(common[2]));
  const content=$("p").toArray().map(node=>normal($(node).text()));
  const rules=[
    /^Köp biljett online Vid biljettköp på plats i parken tillkommer en administrativ avgift på \d+ kr utöver biljettpriset[.] Det finns endast ett ytterst begränsat antal att köpa på plats[.] Vill du vara säker på att få biljett så boka online[.]$/u,
    /^Fria åk i attraktionerna I entrébiljetten till Tosselilla ingår alla attraktioner och aktiviteter, utom Gokart som har en avgift på \d+ kr per åk[.] Allt annat är helt fritt och du kan bada, åka och leka så mycket du vill[.]$/u
  ];
  const terms=rules.map(pattern=>{const found=content.filter(line=>pattern.test(line));if(found.length!==1)throw Error("Missing Tosselilla booking conditions");return found[0];});
  terms.push("Tvådagarsbiljett: andra besöket inom 3 dagar; köps samtidigt med första besöket.",
    "Ledsagare med giltigt ledsagarintyg går in gratis.");
  return {prices,terms};
}
