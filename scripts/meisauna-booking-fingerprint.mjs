import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const meisaunaBookingUrl="https://booksauna.is/";
const calendars=[["458746","Alda"],["463787","Odin"]];
const groups=[
  ["Aðgangur // Single Ticket",1],
  ["60 minut Einkaleiga // Private Rental 60 minutes",4],
  ["90 Minut Einkaleiga // Private Rental 90 min",4],
];
const plain=node=>node.text().replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],[disabled],[aria-disabled=true i],s,del,strike,template,noscript";
const hiddenStyle=/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;

// The public booking widget pre-renders six service disclosure panels.
// A one-off interactive inspection verified that selecting Alda or Odin
// and opening each named service group shows exactly these prices. No
// booking, date selection or checkout is needed for a subsequent recheck.
export function meisaunaBookingFingerprint(html,url=meisaunaBookingUrl){
  if(url!==meisaunaBookingUrl||typeof html!=="string"||Buffer.byteLength(html)>1000000)throw Error("Invalid MeiSauna booking document");
  const $=load(html);
  const calendar=$("select[name=calendarId]"),services=$("select[name=serviceId].grb-svc-select");
  const shown=node=>!node.closest(hidden).length&&!node.closest("[style]").toArray().some(n=>hiddenStyle.test($(n).attr("style")));
  if($("head > title").text().trim()!=="Booksauna Iceland – MEISAUNA AKUREYRI" ||
     $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url||
     calendar.length!==1||!shown(calendar)||services.length!==1||
     calendar.children("option").length!==3||
     calendar.children("option").first().attr("value")!==""||
     services.children("option").length!==19||services.children("option").first().attr("value")!==""||
     $(".grb-group[data-calendars]").length!==6)throw Error("Changed MeiSauna booking identity");
  const projected=$("<section>");
  const chosenIds=new Set();
  for(const [calendarId,boat] of calendars){
    const option=calendar.children("option").filter((_,n)=>$(n).attr("value")===calendarId&&plain($(n))===boat);
    if(option.length!==1||option.is("[disabled]"))throw Error("Changed MeiSauna boat identity");
    projected.append($("<h2>").text(boat));
    for(const [heading,count] of groups){
      const group=$(".grb-group[data-calendars]").filter((_,n)=>$(n).attr("data-calendars")===calendarId&&plain($(n).children("button"))===heading);
      const button=group.children("button[type=button][aria-expanded=false][aria-controls]");
      const panel=group.children(".grb-group-body[hidden][id]");
      const id=button.attr("aria-controls");
      const labels=panel.children("label.grb-opt[data-calendars]");
      if(group.length!==1||button.length!==1||!shown(button)||!id||panel.length!==1||panel.attr("id")!==id||
        $("[id]").filter((_,n)=>$(n).attr("id")===id).length!==1||
        $("[aria-controls]").filter((_,n)=>$(n).attr("aria-controls")===id).length!==1||
        labels.length!==count||panel.children().length!==count)throw Error("Missing or ambiguous MeiSauna service group");
      projected.append($("<h3>").text(heading));
      for(const node of labels.toArray()){
        const label=$(node),radio=label.children("input[type=radio][name=grb_pick]"),serviceId=radio.attr("value");
        const match=services.children("option").filter((_,n)=>$(n).attr("value")===serviceId&&$(n).attr("data-calendars")===calendarId);
        const detail=label.children(".grb-opt-body"),name=detail.children(".grb-opt-name"),meta=detail.children(".grb-opt-meta");
        if(label.attr("data-calendars")!==calendarId||label.is(hidden)||label.is("[style]")&&hiddenStyle.test(label.attr("style"))||
          radio.length!==1||radio.is("[disabled]")||!serviceId||chosenIds.has(serviceId)||match.length!==1||match.is("[disabled]")||
          detail.length!==1||name.length!==1||meta.length!==1||!plain(name)||!plain(meta)||
          label.find("[hidden],[inert],[aria-hidden=true i],s,del,strike").length)throw Error("Missing or ambiguous MeiSauna service option");
        chosenIds.add(serviceId);
        projected.append($("<p>").text(plain(name)+" "+plain(meta)));
      }
    }
  }
  const hours=$("footer p").filter((_,n)=>plain($(n))==="Alla daga 06:45-22:00"&&
    (plain($(n).parent())==="OpnunartímiAlla daga 06:45-22:00"||plain($(n).parent())==="Opnunartími Alla daga 06:45-22:00"));
  if(hours.length!==1||!shown(hours)||plain(hours)!=="Alla daga 06:45-22:00")throw Error("Changed MeiSauna operator opening hours");
  projected.append($("<p>").text("Opnunartími "+plain(hours)));
  $("body").append(projected);
  return nordicPageFingerprint($.html(),url);
}
