import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="savar-simhall", name="Sävar simhall", url="https://www.umea.se/savarsimhall";
const from="2026-12-18";
const notice={from,ongoing:true,url,text:"Enligt kommunens sida uppdaterad den 18 december 2026 är gymmet på övre plan öppet 05.00–22.00. Gymmets källarplan och studion är avstängda för arbete med utrymningsvägar. Aktiva gymkortskunder får under tiden använda Storsjöhallens gym i Holmsund. Ingen återöppningsdag anges i beskedet."};
const matches=(f,s)=>f.id===id&&f.name===name&&f.operator==="Umeå kommun"&&
  f.municipalityCode==="2480"&&f.sections.length===1&&s.id===id&&s.name===name&&
  s.website===url&&s.address==="Drottningvägen 7B"&&s.environment==="indoor";
const own=n=>n?.url===url&&n.from===from&&n.text===notice.text&&n.ongoing===true&&!n.to;
export function parseSavarGymNotice(html){
  const p=nordicPageFingerprint(html,url);
  if(p.digest!=="c610a562496ce5aebe1c78c12a3279dc58af9cca06674be3ae137d57b80f7a4f"||
      p.title!=="Sävar simhall - Umeå kommun"||p.headings.length!==1||p.headings[0]!==name||
      !p.text.includes("Gymmet på övre plan är öppet alla dagar 05.00–22.00 men källarplanet (både gymmets källarplan och studion) är avstängt på grund av arbete med att förbättra utrymningsvägarna.")||
      !p.text.includes("Du som är aktiv gymkortskund hos oss har under perioden då källaren är stängd möjlighet att nyttja Storsjöhallens gym i Holmsund.")||
      !p.text.includes("Sidan uppdaterades 2026-12-18"))
    throw Error("Sävar gym access notice changed; review operating status");
  return {...notice};
}
export async function collectSavarGymNotice(facility,prior,today,fetchOfficial,trySource){
  const [section]=facility?.sections??[];
  if(!section||!matches(facility,section)||today<from)return;
  // Do not change the swimming schedule, the gym's positive facility flag or
  // group training availability; restrictions affect only part of the gym.
  const previous=section.notices?.find(own)??prior?.notices?.find(own);
  const current=await trySource(url,async()=>parseSavarGymNotice(await fetchOfficial(url)));
  // A changed source cannot prove the works ended; retain explicitly dated notice.
  section.notices=[...(section.notices??[]).filter(n=>!own(n)),...((current??previous)?[current??previous]:[])];
}
