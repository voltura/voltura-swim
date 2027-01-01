import {stalloren} from "./fi-daytime-new-venue-programmes.mjs";
// The city's current 2026–27 wristband and tariff page has separate
// products for ordinary sauna/shower, cold changing room and the adapted
// room. Keep their respective dates and discount/precondition language.
export const stallorenCurrentTicket={
  section:stalloren.id,owner:stalloren.name,operator:stalloren.operator,code:stalloren.code,name:stalloren.name,
  website:stalloren.url,address:stalloren.address,environment:stalloren.environment,url:stalloren.url,
  checkedAt:"2027-01-01T13:59:24.001Z",digest:"3889b1c8a1f2dd479cf44867fc230e31f9c958c69af7cb3468e3478f7f3ce87c",
  evidence:["Stallörenin uimala, Rantapuistikko, 10600 Tammisaari","Talviuintikaudesta 2026–2027 alkaen talviuintiavain vaihtuu rannekkeeseen.",
    "Yksi käynti oikeuttaa 2 tunnin oleskeluun.","Talviuinnin kausimaksu, sauna & suihku (mahdollisuus käyttää ”kylmiä” pukuhuoneita touko-sekä syyskuussa) 1.10 – 30.4 90€",
    "Talviuinti ”kylmä” pukuhuone + wc 1.9 – 31.5 20€","Esteetön pukuhuone Unisex, lämmitetty, wc sekä suihku – talvikausi 1.10 – 30.4 70€",
    "Esteetön pukuhuone Unisex, kesäkausi. Ainoastaan henkilöille joilla on erityisiä esteettömyystarpeita 1.5 – 30.9 10€",
    "Talviuinti 10 kertaa (sauna & suihku) 20€ 20€","Talviuinti 1 kerta (sauna & suihku) 4€ 4€",
    "Työttömät, opiskelijat, varusmiehet, eläkeläiset ja sotaveteraanit:",
    "Talviuinnin kausimaksu, sauna & suihku (mahdollisuus käyttää ”kylmiä” pukuhuoneita touko-sekä syyskuussa) 1.10 – 30.4 65€",
    "Talviuinti ”kylmä” pukuhuone + wc 1.9 – 31.5 15€","Esteetön pukuhuone Unisex, lämmitetty, wc sekä suihku – talvikausi 1.10 – 30.4 51€",
    "Esteetön pukuhuone Unisex, kesäkausi. Ainoastaan henkilöille joilla on erityisiä esteettömyystarpeita 1.5 – 30.9 8€",
    "Talviuinti 10 kertaa (sauna & suihku) 20€ 15€","Talviuinti 1 kerta (sauna & suihku) 4€ 3€",
    "Hintaan lisätään rannekkeen ostohinta 6 € (ainoastaan ensimmäisellä kerralla).","Päivitetty: 09.12.26"],
  offers:[
    {title:"Talviuinti, sauna ja suihku",scope:"1.10.–30.4. sekä kertakäynnit",prices:["Kertakäynti 4 €, alennettu 3 €","10 kertaa 20 €, alennettu 15 €","Talvikausi 90 €, alennettu 65 €"],terms:["Henkilökohtaisen rannekkeen ensimmäinen ostohinta 6 €. Yksi käynti 2 h. Alennus: työttömät, opiskelijat, varusmiehet, eläkeläiset ja sotaveteraanit."]},
    {title:"Kylmä pukuhuone + WC",scope:"1.9.–31.5.",prices:["Kausi 20 €, alennettu 15 €"],terms:["Henkilökohtaisen rannekkeen ensimmäinen ostohinta 6 €."]},
    {title:"Esteetön lämmitetty unisex-pukuhuone, WC ja suihku",scope:"Talvikausi 1.10.–30.4. / kesäkausi 1.5.–30.9.",prices:["Talvikausi 70 €, alennettu 51 €","Kesäkausi 10 €, alennettu 8 €"],terms:["Kesäkauden tuote vain henkilöille joilla on erityisiä esteettömyystarpeita. Henkilökohtaisen rannekkeen ensimmäinen ostohinta 6 €."]},
  ],
  through:"2027-04-30",
  matchesExactSection:s=>s.sources?.facts?.url===stalloren.facts&&
    s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-stalloren.point[i])<0.000001),
};
