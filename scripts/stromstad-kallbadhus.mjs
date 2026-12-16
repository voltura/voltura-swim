
import { lines, makeGroup } from "./swedish-timetable.mjs";
const official = "https://www.stromstad-bad.se/kallbadhus/";

function card($, title, modern) {
  const match = $("h3").filter((_, node) => $(node).text().trim() === title);
  const scope = modern ? match.parent() : match.closest(".q_elements_item_content");
  if (match.length !== 1 || scope.length !== 1 || scope.find("h3").length !== 1) {
    throw new Error("Unverified Strömstad Kallbadhus public card: " + title);
  }
  if (modern && !scope.closest("section[aria-labelledby='oppettider-priser-rubrik']").length) {
    throw new Error("Missing Strömstad Kallbadhus hour section");
  }
  return lines($, scope.find(modern ? "p,li" : "p"));
}

function range(rows, label) {
  const result = rows.map(row => label.exec(row)).filter(Boolean);
  if (result.length !== 1) throw new Error("Missing or repeated Strömstad Kallbadhus hour row");
  const [, a,b,c,d] = result[0];
  const [start,end] = [+a*60 + +b,+c*60 + +d];
  if (+a>23 || +c>23 || +b>59 || +d>59 || start>=end) throw new Error("Invalid Strömstad Kallbadhus time");
  return [{start,end}];
}

export function parseStromstadKallbadhus($, venue, source, today) {
  const canonical = $("link[rel=canonical]").attr("href");
  const title = $("title").text().trim();
  const modern = canonical === "https://stromstad-bad.se/kallbadhus" &&
    title === "Kallbadhus i Strömstad – Strömstads Badanstalt";
  const legacy = canonical === official && title === "Kallbadhus - Strömstads Badanstalt";
  if (source.url !== official || (!modern && !legacy) ||
      $("h1").length !== 1 || $("h1").text().trim() !== "Kallbadhus") {
    throw new Error("Wrong Strömstad Kallbadhus venue page");
  }
  const summer = card($, "Sommarbad", modern), winter = card($, "Vinterbad med bastu", modern);
  if (summer.length !== 5 || winter.length !== 7 ||
      !/^Öppet juni\s*[-–]\s*juli\s*[-–]\s*augusti$/iu.test(summer[0]) ||
      !/^Fri entré!$/u.test(summer[4]) ||
      !/^Uppehåll under juni\s*[-–]\s*juli\s*[-–]\s*augusti$/iu.test(winter[0]) ||
      !/^Bastu med salta bad!$/u.test(winter[1]) ||
      !/^Pris: \d+ kr\s*\/\s*Alt\. årskort \d+ kr$/iu.test(winter[6])) {
    throw new Error("Unverified public or seasonal scope for Strömstad Kallbadhus");
  }
  const clock = "(\\d{1,2})[.:](\\d{2})\\s*[-–]\\s*(\\d{1,2})[.:](\\d{2})";
  const get = (rows, label) => range(rows, new RegExp("^" + label + "\\s*" + clock + "$", "iu"));
  const weekdays = get(summer, "mån\\s*[-–]\\s*fre");
  const sat = get(summer, "lördag"), sun = get(summer, "söndag");
  const tue = get(winter, "tisdagar kl\\."), thu = get(winter, "torsdagar kl\\."), wsun = get(winter, "söndagar kl\\.");
  const winterWeek=[[],tue,[],thu,[],[],wsun], summerWeek=[weekdays,weekdays,weekdays,weekdays,weekdays,sat,sun];
  const y=Number(today.slice(0,4)), month=Number(today.slice(5,7));
  const summerYear=month>=9?y+1:y, winterYear=month>=6?y:y-1;
  const summerGroup=makeGroup(venue.groups[0],summerWeek,source);
  const winterGroup=makeGroup(venue.groups[1],winterWeek,source);
  const winterHours = {...winterGroup,validFrom:winterYear+"-09-01",validTo:(winterYear+1)+"-05-31"};
  // The recurring winter board does not publish Christmas/New Year exceptions.
  const unverifiedHolidays = [winterYear+"-12-24", winterYear+"-12-25", winterYear+"-12-26",
    winterYear+"-12-31", (winterYear+1)+"-01-01", (winterYear+1)+"-01-06"];
  const exceptions = unverifiedHolidays.filter(date => date >= today).map(date => ({
    from:date, to:date, kind:winterHours.kind, label:winterHours.label, unconfirmed:true,
  }));
  return { hours:[{...summerGroup,validFrom:summerYear+"-06-01",validTo:summerYear+"-08-31"},winterHours], exceptions };
}
