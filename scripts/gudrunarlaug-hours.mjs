import { load } from "cheerio";
import { checkEdition, EDITION_END, pageLines, regularHours } from "./iceland-pool-hours-shared.mjs";
import { exactThreeIcelandDestinations, ownsThreeIcelandHours } from "./budardalur-pool-hours.mjs";

const url = "https://dalahotel.is/is/adstada-og-thjonusta/";
const destination = {
  id:"is-gudrunarlaug", name:"Guðrúnarlaug", operator:"", municipalityCode:"3811",
  address:"Laugar í Sælingsdal, 371 Búðardalur", website:"https://www.west.is/en/place/gudrunarlaug",
  location:[65.247411,-21.807181], basins:[["Guðrúnarlaug","leisure",null]],
};
function hours(source,legacy=false) {
  const today = checkEdition(source);
  const week = Array.from({ length: 7 }, () => [{ start: 0, end: 1440 }]);
  const swim = { ...regularHours("Opin allan sólarhringinn","swim",week,
    legacy ? undefined : today,legacy ? undefined : EDITION_END,source),facilityOnly:true };
  return {hours:legacy ? [swim] : [swim,
    {...regularHours("Skilyrði fyrir aðgangi óstaðfest","entry",Array(7).fill(null),today,EDITION_END,source),
      notes:["Staðbundnar aðstæður og lokanir geta skert aðgang að jarðhitalauginni."]},
  ],exceptions:[]};
}

function parseHours(html, source) {
  const lines = pageLines(load(html));
  const at = lines.indexOf("Jarðhitalaug, Guðrúnarlaug");
  if (at < 0 || at !== lines.lastIndexOf("Jarðhitalaug, Guðrúnarlaug") || lines[at+1] !== "Alltaf opin") {
    throw new Error("Missing always-open statement for Guðrúnarlaug");
  }
  return hours(source);
}

export function gudrunarlaugForRefresh() {
  return {
    slug:"gudrunarlaug",url,parse:parseHours,
    matches:(facility,section)=>exactThreeIcelandDestinations(facility,section,destination),
    owns:(section,source)=>ownsThreeIcelandHours(section,source,url,"2026-12-11T11:13:40.157Z",hours,old=>hours(old,true)),
  };
}
