import {createHash} from "node:crypto";

// University of Jyväskylä LIPAS, CC BY 4.0. The municipal point
// agrees with the catalogue even though the street number differs.
export const hayrylaCourseUrl="https://api.lipas.fi/v2/sports-sites/618026";
export function hayrylaCourseFingerprint(text,url){
  if(url!==hayrylaCourseUrl||typeof text!=="string"||text.length>500000)
    throw Error("Unexpected Häyrylän natural-water course request");
  const site=JSON.parse(text),location=site?.location,features=location?.geometries?.features;
  const point=features?.[0]?.geometry;
  if(site?.["lipas-id"]!==618026||site.name!=="Häyrylän avantouintipaikka"||
     site.status!=="active"||site.owner!=="city"||site.type?.["type-code"]!==3240||
     location?.city?.["city-code"]!==275||location.address!=="Satamatie 59"||
     location["postal-code"]!=="44300"||!Array.isArray(features)||features.length!==1||
     point?.type!=="Point"||!Array.isArray(point.coordinates)||point.coordinates.length!==2||
     !point.coordinates.every((x,i)=>Number.isFinite(x)&&Math.abs(x-[26.34426772886142,62.62487413761887][i])<0.00001)||
     typeof site.comment!=="string"||!Number.isFinite(Date.parse(site["event-date"])))
    throw Error("Häyrylän exact winter-swimming identity changed");
  // Select only the source's physical course description, not unrelated
  // contact details, service prices, or the full upstream JSON.
  const comment=site.comment.normalize("NFC").replace(/\s+/gu," ").trim();
  const course=comment.match(/^Avantouintipaikalla[^.]+\./u)?.[0];
  if(!course)throw Error("Häyrylän course description changed");
  return createHash("sha256").update(JSON.stringify([site["event-date"],course])).digest("hex");
}
