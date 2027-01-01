import {saloNewSpecs} from "./fi-salo-winter-public.mjs";
const url="https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/";
// Exact ordinary venue-specific rates on the current municipal winter page
// updated 15 December 2026. Do not touch the independently priced February
// Avantoralli tickets. The current review was acquired on 1 January 2027;
// the season explicitly ends in April, not 31 December.
const evidence={
  "fi-harjanvatsan-talviuintipaikka-salo":["Härjänvatsa Silvantie 2, Kiikala","Aikuiset 5€/kerta tai syyskausi 50€ / kevätkausi 60 € / koko talvikausi 100 €.","Nuoret alle 18 vuotta puoleen hintaan.","Lapset alle 10 vuotta maksutta."],
  "fi-marynummen-talviuintipaikka-salo":["Märynummi Hirvitie 92, Märynummi, Halikko","Kertamaksu 5 € Maksutapoina käteinen tai MobilePay Naarjärvi"],
  "fi-naarjarven-talviuintipaikka-salo":["Naarjärvi Uimarannantie 245, Knaapila (Perniö)","Kertamaksu 6 € Maksutapoina käteinen ja MobilePay Nummijärvi"],
  "fi-niksaaren-talviuintipaikka-salo":["Niksaari Niksaarentie, 25640 Förby","Niksaaren talviuinnit alkavat 1.9.2026.","5 €/hlö. Alle 12 -vuotiaat maksan aikuisen kanssa ilmaiseksi.","Kymmenen kerran sarjalippu 42 €"],
};
export const saloWinterTickets=saloNewSpecs.map(spec=>({
  section:spec.id,owner:spec.name,operator:spec.operator,code:"734",name:spec.name,website:url,address:spec.address,environment:"mixed",url,
  checkedAt:"2027-01-01T13:39:50.920Z",digest:"4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459",
  evidence:["Talviuintikausi on lokakuu-huhtikuu","Päivitetty 15.12.2026",...evidence[spec.id]],
  offers:[{title:"Talviuinti ja sauna (tavallinen vuoro)",prices:[...spec.prices],terms:[]}],
  through:"2027-04-30",
  matchesExactSection:s=>s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/"+spec.lipas&&
    s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.000001),
}));
