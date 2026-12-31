import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
export const sauna85NexoeUrl="https://www.sauna85.dk/saunagus-bornholm/";
export const sauna85NexoeAgeUrl="https://www.sauna85.dk/en/billetter-klippekort/";
const identity="Saunaen har plads til 18 gæster, adgang til havet og enkle omklædningsfaciliteter. Adressen er Sdr. Hammer 3, 3730 Nexø.";
export function sauna85NexoeFingerprint(html,url){
 const article=nordicPageFingerprint(html,url);
 const {title,canonical,text}=article;
 if(canonical!==url)throw Error("Sauna85 Nexø source identity changed");
 let reviewed;
 if(url===sauna85NexoeUrl){
   const start=text.indexOf("Fast medlemskab ·"),end=text.indexOf("Køb Bornholmeren medlemskab",start);
   // The temporary introductory advertisement is deliberately outside the
   // normal-rate/membership evidence; do not turn member sauna hours into
   // public drop-in times.
   if(title!=="Saunagus Bornholm - Sauna85"||start<0||end<=start||
     !text.includes(identity)||!text.includes("Book saunagus i vores almindelige booking, ligesom på Amager og i Nordvest."))
       throw Error("Sauna85 Nexø membership or public booking text changed");
   reviewed=text.slice(start,end).trim()+" "+identity+" Book saunagus i vores almindelige booking, ligesom på Amager og i Nordvest.";
 }else if(url===sauna85NexoeAgeUrl){
   if(title!=="Billetter og klippekort - Sauna85")throw Error("Sauna85 age source identity changed");
   const start=text.indexOf("Copenhagen vouchers can be used"),end=text.indexOf("COPENHAGEN BORNHOLM",start);
   if(start<0||end<=start||!text.slice(start,end).includes("Bornholm vouchers can only be used in Nexø."))
      throw Error("Sauna85 Nexø age scope changed");
   reviewed=text.slice(start,end).trim();
 }else throw Error("Wrong Sauna85 Nexø source");
 return {...article,text:reviewed,digest:createHash("sha256").update(JSON.stringify([url,title,canonical,reviewed])).digest("hex")};
}
