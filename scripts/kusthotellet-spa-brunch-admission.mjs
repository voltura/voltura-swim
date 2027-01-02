import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
import {bookVisitProductRows} from "./swedish-day-pass-hours.mjs";
const restaurant="https://kusthotelletstyrso.se/restaurangen/";
const info="https://kusthotelletstyrso.se/fragor-och-svar/";
const product="https://booking.kusthotelletstyrso.se/extras/7432dace-6134-4ed7-b113-52491ecc16b4";
const canonicalProduct="https://booking.kusthotelletstyrso.se/sv/extras/7432dace-6134-4ed7-b113-52491ecc16b4";
const named=($,sel,name)=>$(sel).filter((_,e)=>normal($(e).text())===name);
export async function collectKusthotelletSpaBrunch(rule,read,today){
  if(rule.url!==restaurant||rule.format!=="kusthotelletSpaBrunch"||rule.requiredPriceRows!==1||
    rule.validFrom!=="2027-01-01"||rule.validTo!=="2027-12-31")throw Error("Unexpected Kusthotellet spa brunch source");
  if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
  const amount=readKusthotelletAdvertisedBrunchPrice(await read(restaurant));
  const b=load(await read(info));
  if(b("link[rel=canonical]").attr("href")!==info||
    !normal(b("body").text()).includes("Havskuren Spa och Pool är ett tillval och kan bokas även om du inte bor på hotellet samt har öppet året runt."))throw Error("Missing Kusthotellet public spa admission");
  const c=load(await read(product));
  const rows=bookVisitProductRows(c,canonicalProduct,"SPA & BRUNCH");
  if(!rows.join(" ").includes("På lördagar och söndagar kombinerar du en rofylld spaupplevelse i Havskuren med en härlig brunch på Kusthotellet.")||
    !rows.includes("• Tre timmars spaentré")||!rows.includes("• Brunch på Kusthotellet")||
    !rows.includes("• Lån av badrock, handduk och tofflor")||
    !rows.includes("Paketet är bokningsbart i mån av plats. Åldersgräns 16 år gäller i spaavdelningen och bokas som vuxen."))throw Error("Missing exact Kusthotellet public spa and brunch scope");
  return {prices:["SPA & BRUNCH, tre timmars Havskuren spa och brunch – "+amount+" kr/person"],
    terms:["Premiär 16 januari 2027. Bokningsbart lördagar och söndagar i mån av plats; från 16 år (bokas som vuxen). Badrock, handduk och tofflor ingår. Inte pris för enbart spaentré."]};
}

// Keep the advertised amount independently verifiable before a later booking transport failure.
export function readKusthotelletAdvertisedBrunchPrice(html){
  const a=load(html);
  if(a("link[rel=canonical]").attr("href")!==restaurant||
    named(a,"h1","Astri Bar & Matsal").length!==1||named(a,"h2","Premiär för brunch på helger").length!==1||
    named(a,"p","Den 16 januari introducerar vi brunch hos oss!").length!==1||
    !normal(a("body").text()).includes("Vintertider 2026-16 januari 2027"))throw Error("Missing Kusthotellet named public 2027 package");
  const matches=a("p").toArray().flatMap(e=>{
    if(a(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike").length)return [];
    const row=normal(a(e).text());
    const m=/^Vill du sätta lite extra guldkant på besöket\? Kombinera brunchen med en avkopplande stund i vårt spa för totalt ([1-9]\d*) kr\/person\. Läs mer HÄR!$/u.exec(row);
    const links=a(e).find("a[href]").toArray().filter(link=>{
      try {
        const u=new URL(a(link).attr("href"));
        return u.origin+u.pathname===product&&!u.hash&&!u.username&&!u.password&&
          [...u.searchParams.keys()].length===1&&/^[a-f0-9-]{36}$/u.test(u.searchParams.get("channelid")??"");
      } catch {return false;}
    });
    return m&&links.length===1?[m[1]]:[];
  });
  if(matches.length!==1)throw Error("Missing unique advertised Kusthotellet spa and brunch amount");
  return matches[0];
}
