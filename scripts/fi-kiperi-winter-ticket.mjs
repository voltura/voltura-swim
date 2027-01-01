const url="https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/";
// Current municipal publication explicitly dates the winter swimming fee
// from 1 October 2026. Preserve only this existing winter admission; the
// source also lists other independent venues and summer services. April
// 30 is a conservative review cutoff, not an asserted season end.
export const kiperiWinterTicket={
  section:"fi-kiperin-talviuintipaikka-eura",owner:"Kiperin talviuintipaikka",operator:"Euran Pallo ry",code:"050",
  name:"Kiperin talviuintipaikka",website:url,address:"Kiperintie 83, Eura",environment:"mixed",url,
  checkedAt:"2027-01-01T13:41:55.946Z",digest:"fa0100232c2a8d650d527efd22c044ea6c8fe405d9f63eafed71aa47376143cc",
  evidence:["Kiperin virkistysalue Pyhäjärven rannalla (Kiperintie 83, Eura)","Talviuintimaksu Kiperissä 1.10.2026 alkaen","6,50 € / 16 v ja sitä vanhemmat","1 € / 15 v ja sitä nuoremmat"],
  offers:[{title:"Talviuinti ja sauna",prices:["16 v ja vanhemmat 6,50 €","15 v ja nuoremmat 1 €"],terms:[]}],
  through:"2027-04-30",
  matchesExactSection:s=>s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/529934"&&
    s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[61.077483913791,22.1635628778202][i])<0.000001),
};
