// The current undated price page still explicitly publishes the exact
// reviewed child 0–13 and 14+ admission rows. Other text has changed.
// This is a new bounded observation of those same prices, not an
// independently dated 2027 tariff or verification of other products.
export const hornsyldCurrentDigest144="b57a7b386a9b034b4c13b3a9c6206d6feec611d0058fd2f7d9a6851e02135913";
export const hornsyldCurrentObserved144="2027-01-02T06:31:00Z";
const expires="2027-05-31T22:00:00Z";
export function matchesHornsyldCurrentEdition144(rule,digest,checkedAt){
 return rule.sectionId==="dk-hornsyld-idraetscenter" &&
 rule.url==="https://www.hicenter.dk/svoemmehal/priser.aspx" &&
 rule.website==="https://www.hicenter.dk/svoemmehal.aspx" &&
 rule.digest==="5e098988ec0a55f73c82f5ed9130cd8dc4ce8350f39dd354dd7a7c32d1dab310" &&
 digest===hornsyldCurrentDigest144 && rule.offer?.scope==="Enkeltbillet" &&
 rule.offer?.prices?.length===2 &&
 rule.offer.prices[0]==="Fra 14 år 60 kr." && rule.offer.prices[1]==="Barn 0–13 år 40 kr." &&
 Date.parse(checkedAt)>=Date.parse(hornsyldCurrentObserved144) &&
 Date.parse(checkedAt)<Date.parse(expires);
}
