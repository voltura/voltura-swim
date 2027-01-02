import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const activity="https://capeeast.se/sv/activities/", hours="https://capeeast.se/sv/oppettider/";
const published="Under sommaren öppnar vi vår utomhuspool så den är tillgänglig för alla som är sugna på att bada. Entré till vår pool inkluderar inte spa-entré. Åldersgräns 7 år.";
const withTowels="Closed for the season! Barn & ungdom 95 SEK Inkl. lån av handduk Vuxna 195 SEK Inkl. lån av handduk";
const four="Vuxna (Inkl. lån av handduk): 195 SEK Vuxna (exkl. lån av handduk): 100 SEK Barn 7-14 år (inkl. lån av handduk): 95 SEK Barn 7-14 år (exkl. lån av handduk): 50 SEK";
export async function collectCapeEastPriorSeason139(rule,read,today,article=nordicPageFingerprint){
  if(rule.url!==activity||rule.format!=="capeEastPriorSeason139"||rule.title!=="Senast publicerade sommarpriser – ej bekräftade 2027"||rule.heading!=="Separat utomhuspool – föregående säsong"||rule.validFrom!=="2027-01-01"||rule.validTo!=="2027-05-31"||rule.requiredPriceRows!==4||rule.requiredTermRows!==2)throw Error("Unexpected seasonal Cape East rate rule");
  if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
  const a=article(await read(activity),activity),h=article(await read(hours),hours);
  if(a.title!=="Aktiviteter - Cape East"||a.digest!=="895dab7d65f02dc97f6b6b4819829caf0b0f1c6270b2491bbb208425cb18dec7"||!a.text.includes("Swim & sunbathe "+published+" "+withTowels)||h.title!=="Business hours - Cape East"||h.digest!=="2354ef8384b9d23faa7999ec5a24e93f52e9d559fa79ad86fe263e14fbb5fe01"||!h.text.includes("Sola & bada "+published)||!h.text.includes(four))throw Error("Unverified exact Cape East prior-season pool rate");
  return {prices:["Vuxna inklusive handduk – 195 SEK","Vuxna utan handduk – 100 SEK","Barn 7–14 år inklusive handduk – 95 SEK","Barn 7–14 år utan handduk – 50 SEK"],terms:["Föregående säsongs senast publicerade priser; poolen är stängd för säsongen. 2027 års priser och öppningsdatum är inte bekräftade.","Åldersgräns 7 år. Spaentré ingår inte. Kontrollera aktuellt pris och säsong inför besök."]};
}
