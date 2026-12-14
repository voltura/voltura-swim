import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";

export const hoglandPackagesPage = "https://www.hogland.se/spa/spa-paket/";
export const hoglandChannel = "edb64d60-2b50-417d-880f-7ee5236320e5";
export const hoglandBooking = "https://online.bookvisit.com/extras?channelid=" + hoglandChannel;
const weekday = [/^Måndag till fredag kl\. (\d{2}[.:]\d{2}\s*[-–]\s*\d{2}[.:]\d{2}), med \p{L}+ mellan/iu,0,4];
const plans = [
  ["VARDAGSMYS MED FRUKOST","Vardagsmys med frukost","3dab7005-0674-4c2e-8479-52b0c261d7b7",[weekday,[/^Lördag och söndag kl\. (\d{2}[.:]\d{2}\s*[-–]\s*\d{2}[.:]\d{2}), med frukost mellan/iu,5,6]]],
  ["VARDAGSMYS MED LUNCH","Vardagsmys med lunch","684b9b77-fa4f-4d6b-88cc-37681c491b3b",[weekday]],
  ["RELAX DELUXE","Relax Deluxe","5516b52f-fd48-4198-bc62-a4f0f95a971a",[[/^Måndag till lördag (\d{2}[.:]\d{2}\s*[-–]\s*\d{2}[.:]\d{2})\.?$/iu,0,5]]],
  ["SÖNDAGSLYX","Söndagslyx","390f556e-4222-4913-bb50-2d55278648b2",[[/^Söndagar mellan klockan (\d{2}[.:]\d{2}\s*[-–]\s*\d{2}[.:]\d{2})\.?$/iu,6,6]]],
];

export function parseHoglandPackages($, venue, source) {
  const title = $("h1").filter((_, x)=>!$(x).closest(bookingHidden).length && normal($(x).text())==="SPA PAKET");
  const noLodging = $("a[href]").toArray().some(x=>!$(x).closest(bookingHidden).length &&
    normal($(x).text())==="Paket utan logi" && $(x).attr("href")===hoglandBooking);
  if (source.url!==hoglandPackagesPage || title.length!==1 || !noLodging || !venue.reservationOnly) {
    throw Error("Missing exact Hotell Högland packages without lodging");
  }
  const hours=[];
  for (const [heading,label,packageId,rules] of plans) {
    const found=$("h2").filter((_,x)=>!$(x).closest(bookingHidden).length && normal($(x).text())===heading);
    if (!found.length) continue;
    const block=found.closest(".e-con");
    const hasWellness=lines($,block.find("li").filter((_, x)=>!$(x).closest(bookingHidden).length))
      .some(x=>x==="Entré till Wellnessavdelningen");
    const offers=block.find("a[href]").toArray().filter(x=>{
      if ($(x).closest(bookingHidden).length || normal($(x).text())!=="BOKA "+heading) return false;
      const link=$(x).attr("href");
      if (!URL.canParse(link)) return false;
      const url=new URL(link);
      return url.origin==="https://restapi.bookvisit.com" && url.pathname==="/widget/widget-search-v1" &&
        url.searchParams.get("channelId")===hoglandChannel && url.searchParams.get("standaloneAddonPackageId")===packageId;
    });
    if (found.length!==1 || !hasWellness || offers.length!==1) throw Error("Unverified Hotell Högland package " + heading);
    const entries=lines($,block.find("p").filter((_,x)=>!$(x).closest(bookingHidden).length));
    const week=Array.from({length:7},()=>[]);
    for (const [pattern,from,to] of rules) {
      const match=entries.map(row=>row.match(pattern)).filter(Boolean);
      const intervals=match.length===1 && clockRanges(match[0][1]);
      if (intervals?.length!==1) throw Error("Missing verified Hotell Högland wellness hours for " + heading);
      for (let d=from;d<=to;d++) week[d]=intervals.map(window=>({...window,restricted:true,publicBookable:true}));
    }
    hours.push(makeGroup({label,kind:"swim"},week,source));
  }
  if (!hours.length) throw Error("No public Hotell Högland wellness hours");
  return {hours, reservationOnly:true};
}
