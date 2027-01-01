import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
const uggleVenue="https://www.ugglebadet.se/bad/";
const horbyVenue="https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/";
const stodeVenue="https://sundsvall.se/kommun/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/badhus-simhallar/stodehuset";
const stodeDirectory="https://sundsvall.se/kommun/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/utomhuspooler";
const centralPrice="https://www.medley.se/centralbadet/priser/";
const centralVenue="https://www.medley.se/centralbadet/utomhusbad/";
const centralTown="https://norrkoping.se/se-och-gora/fritid-och-aktiviteter/badplatser";
const storsjoTown="https://www.ostersund.se/uppleva-och-gora/idrott-fritid-och-friluftsliv/badhus.html";
const storsjoVenue="https://www.storsjobadet.se/upplev/sommarbadet/";
const storsjoPrice="https://www.storsjobadet.se/priser-oppettider/";
const specs={
  "storsjobadet-sommarbad":{
    facility:"storsjobadet",venue:storsjoVenue,url:storsjoPrice,name:"Storsjöbadet",
    proof:["Umgås hela dagen med kompisarna eller familjen på vårt sommarbad.","Utomhusbadet öppnar när sommarlovet börjar och stänger när det är slut."],
    rows:["Barn 0 – 2 år (inkl.badblöja)","Barn 3 – 11 år","Ungdom 12 – 17 år","Vuxen","Familj 1+1","Familj 2+1"],
    terms:["Storsjöbadets publicerade gemensamma engångsentré; kommunen beskriver utomhusbadet som en del av anläggningen och prislistan gäller alla som går in i anläggningen. Ingen separat sommarbadstaxa anges; kontrollera pris och öppettider inför sommarsäsongen."],
  },
  "medley-centralbadet-utomhusbad":{
    facility:"medley-centralbadet",venue:centralVenue,url:centralPrice,name:"Centralbadet",
    proof:["Njut av Centralbadets alla utomhusbassänger och aktiviteter för hela familjen."],
    rows:["Vuxen","Barn (3-17 år)","Pensionär/student","Familj (1 vuxen + 2 barn)","Familj (2 vuxna + 2 barn)"],
    terms:["Centralbadets publicerade gemensamma engångsentré; kommunen och utebadets egen besökssida hänvisar till samma prislista. Ingen separat utebadstaxa anges. Kontrollera pris och öppettider inför sommarsäsongen."],
  },
  "stodehuset-utebad":{
    facility:"stodehuset",venue:stodeDirectory,url:stodeVenue,name:"Stödehuset",
    rows:["Barn under 4 år","4–19 år","Student och pensionär","Vuxen","En vuxen med egna barn (barn upp till och med 19 år)","Två vuxna med egna barn (barn upp till och med 19 år)"],
    terms:["Stödehusets publicerade gemensamma badentré. Kommunens utebadslista länkar till denna anläggningssida, som även beskriver utomhusbadet sommartid. Ingen separat utebadstaxa anges; kontrollera pris och öppettider inför sommarsäsongen."],
  },
  "ugglebadet-utomhus":{
    facility:"ugglebadet",venue:uggleVenue,url:"https://www.ugglebadet.se/priser/",name:"Ugglebadet",
    proof:["På Ugglebadet har vi öppet i två olika säsonger, ute och inhomhussäsong.","Under sommaren öppnar vi utomhusbadet med fler och större bassänger."],
    rows:["Pris per gång, barn (2-17 år)","Pris per gång, vuxen (18 år och äldre)","Pris per gång, vuxen (icke badande)","Pris per gång, pensionär (övriga tider)","Familjebiljett (max 2 vuxna och 4 barn Boende på samma adress)"],
    terms:["Ugglebadets publicerade ordinarie badentré. Anläggningen har separata inomhus- och utomhussäsonger, men ingen separat engångstaxa för sommaren anges i den länkade prislistan. Kontrollera pris och öppettider inför sommarsäsongen."],
  },
  "lagedammsbadet-utomhus":{
    facility:"lagedammsbadet",venue:horbyVenue,url:horbyVenue+"biljetterochpriser/",name:"Lågedammsbadet",
    proof:["Lågedammsbadet i Hörby sportcenter erbjuder upplevelser för hela familjen. Vi har bassänger inomhus och sommartid även utomhus.","Under utomhussäsongen erbjuder vi motionssimning utomhus","Du kan välja på att köpa biljett till en aktivitet eller att köpa klippkort, säsongskort eller årskort."],
    rows:["Barn/ungdom (3–17 år)*","Vuxen (från 18 år)","Vuxen, som inte badar","Pensionär/Student","Familjebiljett (2 vuxna, 2 barn)"],
    terms:["Lågedammsbadets publicerade ordinarie engångsentré i den gemensamma kassan, med bassänger både inomhus och utomhus sommartid. Ingen separat utebadstaxa anges i den länkade prislistan; kontrollera aktuella priser och öppettider under sommarsäsongen.","Barn under 12 år måste ha med sig en simkunnig badande vuxen (18 år eller äldre)."],
  }
};
const named=($,sel,name)=>$(sel).filter((_,e)=>normal($(e).text())===name);
const canonicalAt=($,url)=>$("link[rel=canonical]").length===1&&new URL($("link[rel=canonical]").attr("href"),url).href===url;
export function isCommonSeasonalOutdoorOwner(facility,section,rule){
  return section===rule.seasonalOutdoorVenue&&facility===specs[section]?.facility;
}
export async function collectCommonSeasonalOutdoorAdmission(rule,read){
  const s=specs[rule.seasonalOutdoorVenue];
  if(!s||rule.url!==s.url||rule.format!=="commonSeasonalOutdoorDay"||rule.requiredPriceRows!==s.rows.length)throw Error("Unexpected common outdoor admission rule");
  const [a,b]=await Promise.all([s.url,s.venue].map(async u=>load(await read(u))));
  if(s.facility==="stodehuset"){
    const listed=named(b,"h2","Stödehuset"), link=listed.next("p").find("a");
    const day=named(a,"#h-Enkelbiljett","Enkelbiljett"), rows=day.next("ul").children("li").toArray().map(e=>normal(a(e).text()));
    if(!canonicalAt(a,s.url)||!canonicalAt(b,s.venue)||named(b,"h1","Utomhuspooler").length!==1||
      listed.length!==1||link.length!==1||normal(link.text())!=="Stödehuset"||new URL(link.attr("href"),s.venue).href!==s.url||
      named(a,"h1","Stödehuset").length!==1||
      named(a,"p","På Stödehuset finns inomhusbad, uthyrningslokal, gym, golf- och skyttesimulator, kafé samt fritidsgård. Sommartid finns även en utomhusbassäng och en barnplask.").length!==1||
      named(a,"h3","Bad").length<1||day.length!==1||rows.length!==7||rows[1]!=="Pensionärssim vissa dagar: gratis")throw Error("Missing named Stödehuset common bath scope");
    const prices=s.rows.map(label=>{
      const match=rows.filter(row=>row.startsWith(label+": "));
      if(match.length!==1)throw Error("Missing Stödehuset day fare");
      const price=match[0].slice(label.length+2).replace(/[.]$/,"");
      if(!/^(?:gratis|\d+ kronor)$/u.test(price))throw Error("Unexpected Stödehuset day fare");
      return label+" – "+price.replace(" kronor"," kr");
    });
    return {prices,terms:[...s.terms]};
  }
  if(!canonicalAt(a,s.url)||!canonicalAt(b,s.venue)||!s.proof.every(p=>normal(b("body").text()).includes(p))||
    !b("a[href]").toArray().some(e=>{try{return new URL(b(e).attr("href"),s.venue).href===s.url}catch{return false}}))throw Error("Missing named common bath seasonal scope");
  if(s.facility==="storsjobadet"){
    const town=load(await read(storsjoTown)), heading=named(town,"h2","Storsjöbadet"), scope=heading.closest(".lp-collapsable-container");
    if(named(b,"h1","Solbad och fika med vännerna").length!==1||named(a,"h1","Priser & öppettider").length!==1||
      !canonicalAt(town,storsjoTown)||named(town,"h1","Badhus").length!==1||heading.length!==1||scope.length!==1||
      !normal(scope.text()).includes("utomhusbad, bubbelpooler, relaxavdelning och gym.")||
      !scope.find("a[href]").toArray().some(e=>town(e).attr("href")==="https://www.storsjobadet.se/")||
      named(a,"p","Alla som går in i anläggningen betalar entré.").length!==1)throw Error("Missing Storsjöbadet current whole-facility scope");
    const priceHeading=named(a,"h3","Priser"), tables=priceHeading.nextAll("figure").find("table");
    const table=tables.filter((_,e)=>normal(a(e).find("tr").first().children("th,td").first().text())==="Engångentré");
    const tableNames=tables.toArray().map(e=>normal(a(e).find("tr").first().children("th,td").first().text()));
    if(priceHeading.length!==1||tableNames.join("|")!=="Engångentré|Värdekort 12 ggr|Abonnemang"||table.length!==1||
      priceHeading.nextAll("h2,h3,h4").length||
      priceHeading.nextAll("p").toArray().some(e=>/\b(?:pris|taxa|entréavgift)\b.{0,30}\b(?:2026|utomhusbad|sommarbad)\b/iu.test(normal(a(e).text()))))
      throw Error("Missing Storsjöbadet single-visit table or separate seasonal tariff");
    const rows=table.find("tr").toArray().map(r=>a(r).children("th,td").toArray().map(e=>normal(a(e).text())));
    if(rows[0]?.join("|")!=="Engångentré|Pris")throw Error("Unexpected Storsjöbadet single-visit heading");
    const prices=s.rows.map(label=>{
      const matches=rows.filter(r=>r[0]===label);
      if(matches.length!==1||matches[0].length!==2||!/^\d+:-$/u.test(matches[0][1]))throw Error("Missing Storsjöbadet single-visit fare");
      return label+" – "+matches[0][1];
    });
    return {prices,terms:[...s.terms]};
  }
  if(s.facility==="medley-centralbadet"){
    const town=load(await read(centralTown)), namedTown=named(town,"h3","Centralbadet, Medley").closest(".hiq-collapse");
    if(named(b,"h1","Utomhusbad på Centralbadet i Norrköping").length!==1||named(a,"h1","Priser Centralbadet").length!==1||namedTown.length!==1||
      !normal(namedTown.text()).includes("Inomhus-, utomhus- och äventyrsbad.")||
      !normal(namedTown.text()).includes("För öppettider och priser, se webbsidan.")||
      !namedTown.find("a[href]").toArray().some(e=>{try{const u=new URL(town(e).attr("href"));return u.hostname==="www.medley.se"&&u.pathname.replace(/\/$/,"")==="/centralbadet"&&!u.search&&!u.hash}catch{return false}}))throw Error("Missing current Centralbadet common public price scope");
    const day=named(a,"h4","BadEntré alla tider"), group=day.closest("medley-expandable-teaser");
    if(day.length!==1||group.length!==1||normal(group.find("h3").text())!=="Engångsentré"||day.next(".price-list").length!==1)throw Error("Missing Centralbadet single-visit admission table");
    const rows=day.next(".price-list").find("li.price-item").toArray();
    if(rows.length!==s.rows.length)throw Error("Unexpected Centralbadet day fare count");
    const prices=rows.map((entry,i)=>{
      const labelCell=a(entry).children(".price-label"), priceCell=a(entry).children(".price-value");
      const label=normal(labelCell.text()), amount=normal(priceCell.text());
      if(labelCell.length!==1||priceCell.length!==1||label!==s.rows[i]||!/^\d+ kr$/u.test(amount))throw Error("Unexpected Centralbadet day fare");
      return label+" – "+amount;
    });
    return {prices,terms:[...s.terms]};
  }
  let table;
  if(s.facility==="ugglebadet"){
    if(named(b,"h1","Bad").length!==1||named(b,"h3","Utomhusbad").length!==1||named(a,"h1","Våra priser").length!==1)throw Error("Wrong Ugglebadet price or venue page");
    table=a("table").filter((_,e)=>normal(a(e).find("tr").first().text())==="Bassäng- och bastubad");
    if(table.length!==1||!normal(table.text()).includes("Sommarsäsongskort"))throw Error("Missing common Ugglebadet bath table");
  }else{
    if(named(b,"h1",s.name).length!==1||named(a,"h1","Biljetter och Priser").length!==1||
      named(a,"h2","Besök Lågedammsbadet och betala entrébiljetterna i vår kassa.").length!==1)throw Error("Wrong Lågedammsbadet price or venue page");
    const header=named(a,"h2.c-table__title","Enkelbiljetter");
    table=header.closest(".c-table").find("table");
    if(header.length!==1||table.length!==1||!normal(a("body").text()).includes("Barn under 12 år måste ha med sig en simkunnig badande vuxen"))throw Error("Missing common Lågedammsbadet day tariff");
  }
  const rows=table.find("tr").toArray().map(r=>a(r).children("th,td").toArray().map(e=>normal(a(e).text())));
  const prices=s.rows.map((label)=>{
    const row=rows.filter(r=>r[0]===label);
    if(row.length!==1||row[0].length!==2||!/^\d+ kr$/u.test(row[0][1]))throw Error("Missing exact common day fare");
    return label+" – "+row[0][1];
  });
  return {prices,terms:[...s.terms]};
}
