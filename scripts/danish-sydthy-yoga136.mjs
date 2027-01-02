import {isDeepStrictEqual} from "node:util";
const website="https://www.sydthykurbad.dk/aabningstider-sydthy-kurbad";
const url="https://www.sydthykurbad.dk/arrangementer";
const destination=["Sydthy Kurbad","Sydthy Kurbad","787","Sydthy Kurbad","Idrætsvej 5, 7760 Hurup Thy","mixed",false];
// Exact current operator's four announced 2027 dates, not ordinary entry.
export const sydthyYoga136Review={
 sectionId:"dk-sydthy",website,destination,url,checkedAt:"2027-01-02T03:04:00Z",
 digest:"c779e9c2cc38a55898ef4ed8effa7dc55d82ccea57ce630cc72e30029fa09f56",sydthyYoga136:true,
 from:"2027-01-07T23:00:00Z",until:"2027-05-21T22:00:00Z",validTo:"2027-05-21",
 amenities:{classes:"Operatøren annoncerer fire særskilte spadage med mindful yoga i festlokalet, klangbad i det store varme bassin og gus: 8. januar, 12. februar, 2. april og 21. maj 2027."},
 amenityGuidance:{classes:"Sydthy Kurbad annoncerer særskilt bookede gruppedage med yoga, klangbad og gus den 8. januar, 12. februar, 2. april og 21. maj 2027. Bekræft den næste annoncerede dato og plads hos arrangøren. Ikke almindelig svømmeundervisning, daglig drop-in eller inkluderet i almindelig kurbadsadgang."}
};
export function recordSydthyYoga136(section,review,source,evaluatedAt=source.checkedAt){
 const r=sydthyYoga136Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.from))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||
    !isDeepStrictEqual(section.amenities.classes,{available:null}))return false;
 section.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.classes};
 return true;
}
