import {isDeepStrictEqual} from "node:util";
const url="https://www.fetsk.no/folkebad/";
// Current named Dalen and Østersund public club contract, same actual
// three public prices, corroborated by the club FAQ and municipality's
// current Dalen delegation. A stale unrelated pool-temperature article
// cannot block this verified ticket or be re-stamped by it.
export const dalenTariff121={
  sectionId:"no-dalen-svommehall",website:url,
  destination:["Dalen svømmehall","Dalen svømmehall","3205","Dalen svømmehall","Dalheimveien 55, 1903 Gan","indoor",false],
  url,checkedAt:"2027-01-01T20:52:18.727Z",
  digest:"27c136a730a74743c377050307789e93d29fd3f177eb7cfdc89ad778747b822b",
  proofs:["Barn og honnør: kr 20,- Voksne: kr 30,- Familie, inntil 5 personer: kr 70,-","Foreldre/foresatte som følger barn (eller andre som trenger tilsyn) og sitter på kanten og passer på, behøver ikke løse billett."],
  previous:{url,checkedAt:"2026-12-30T01:16:32.589Z",title:"Priser og billetter",scope:"Dalen · folkebad",prices:["Voksen 30 kr · barn og honnør 20 kr · familie på inntil fem 70 kr"],terms:["Foresatte som bare fører tilsyn fra kanten betaler ikke. Bruk av bare badstue og dusj koster full billett."]},
  offer:{title:"Priser og billetter",scope:"Dalen · folkebad",prices:["Voksen 30 kr · barn og honnør 20 kr · familie på inntil fem 70 kr"],terms:["Foresatte som bare fører tilsyn fra kanten betaler ikke. Bruk av bare badstue og dusj koster full billett."]}
};
export const isDalenTariff121=rule=>isDeepStrictEqual(rule,dalenTariff121);
