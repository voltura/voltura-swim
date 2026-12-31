import {load} from "cheerio";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry,parseInterval} from "./finnish-pool-hours-shared.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
const from="2026-12-31";
const spaDates={
  "2026-12-31":"14-20","2027-01-01":"9-20","2027-01-02":"","2027-01-03":"",
  "2027-01-04":"12-18","2027-01-05":"12-18","2027-01-06":"","2027-01-07":"12-18","2027-01-08":"","2027-01-09":"","2027-01-10":"",
  "2027-01-11":"12-18","2027-01-12":"12-18","2027-01-13":"12-18","2027-01-14":"12-18","2027-01-15":"14-20","2027-01-16":"14-20","2027-01-17":"",
};
const keuruu={
  id:"fi-keurusselan-kylpyla",name:"Keurusselän kylpylä",operator:"",code:"249",address:"Keurusseläntie 134, 42700 Keuruu",point:[62.2036918782483,24.6565786456256],lipas:508121,
  website:"https://www.keurusselkaresort.fi/kylpyla/",url:"https://www.keurusselkaresort.fi/yhteys/",
  extraUrl:"https://www.keurusselkaresort.fi/kylpyla/",old:"https://www.keurusselkaresort.fi/kylpyla/",through:"2027-01-17",
  proof:"2fc6042bcb89f74eceb09fe4a03cd353a45f545db05308dc440ce63e0ca7e46c",extraProof:"9306622daaf6b0b32c5177aeabc418f88e6b6a51ab30aa012f6bccc63e4e8086",
};
const rauhalahti={
  id:"fi-kylpylahotelli-rauhalahti",name:"Kylpylähotelli Rauhalahti",operator:"",code:"297",address:"Katiskaniementie 8, 70700 Kuopio",point:[62.8670357431676,27.6472884113647],lipas:529314,
  website:"https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/",url:"https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/",
  extraUrl:"https://www.rauhalahti.fi/aukioloajat/",old:"https://www.rauhalahti.fi/",through:"2027-01-31",
  // Current main page now names the New Year day opening explicitly. The
  // unchanged supplemental timetable independently confirms Sundays/holidays.
  proof:"9f38a00a3d7b9ce7a92990a088cdb1dd282cbf1962e731d1c68a87da85a6d025",extraProof:"3697f720256623ab9a0375c61a62e7c62c1af38df08fa0ac99ad4dbc6975a569",
  // Earlier edition differs in its restaurant programme, not spa hours.
  alternateExtra:"a212e8be70410ac9e37706e3fdd55d9d3f3daadc9b5db1a46b7b7bded3d58fcf",
};
const saari={
  id:"fi-saaren-uimahalli",name:"Saaren uimahalli",operator:"Parikkala",code:"580",address:"Akapohjantie 19, 59510 Saari",point:[61.6969851787568,29.687696856466],lipas:505935,
  website:"https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",url:"https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",
  through:"2027-05-14",proof:"1ea36c4d193dd5a6511bcb8188a92fb507327212685c90448e0481d09ebdd251",
  previous:"ae363185ba475ede3f1cf46b934ca5269482ccd1c9005c6f23bb902ea374cc69",
};
const day=value=>value?[parseInterval(value)]:[];
const exc=(from,value,to=from)=>({from,to,kind:"swim",intervals:day(value)});
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const formAlerts=[
  ["fusion-form-response-success","Kiitos viestistäsi. Se on lähetetty.×"],
  ["fusion-form-response-error","Viestisi lähettämisessä tapahtui virhe. Yritä myöhemmin uudelleen.×"],
];
function document(spec,html) {
  if(spec!==keuruu)return winterDocument(html).digest;
  // Only the two exact success/error messages inside the contact form
  // are UI feedback, not notices about the facility or timetable.
  const $=load(html),alerts=$("[role=alert]");
  if(alerts.length!==2||!formAlerts.every(([cls,copy])=>alerts.filter((_,el)=>
    $(el).hasClass(cls)&&$(el).parent().is(".form-submission-notices")&&$(el).closest("form").length===1&&$(el).text().trim()===copy).length===1))
    throw Error("Keurusselkä contact form or other alert needs review");
  alerts.remove();
  return winterDocument($.html()).digest;
}
function project(spec,source) {
  let hours=[],exceptions=[];
  if(spec===keuruu){
    // Published calendar rows only, not a guessed standing weekly timetable.
    hours=[hoursEntry("Kylpylä","swim",Array(7).fill(null),from,spec.through,source)];
    exceptions=Object.entries(spaDates).map(([date,value])=>exc(date,value));
  } else if(spec===rauhalahti){
    const group=hoursEntry("Kylpylä","swim",["9-20","9-20","9-20","9-20","9-21","9-21","9-20"].map(day),from,spec.through,source);
    group.notes=["Ma–pe klo 9–12 kylpyläliput hotellin vastaanotosta, kylpylän kassa avautuu klo 12.",
      "Tavalliset saunat kylpylän aukioloaikoina; höyrysauna su–to 12–20, pe–la 12–21. Ulkoallas suljetaan ukkosella ja alle −15 °C."];
    hours=[group];exceptions=[exc("2027-01-01","9-20"),exc("2027-01-06","9-20")];
  } else {
    const label="Yleisöuinti",closed=hoursEntry(label,"swim",Array.from({length:7},()=>[]),from,"2027-01-10",source);
    closed.notes=["Yleisöuinti tauolla 18.12.2026–10.1.2027. Tilaussauna altaineen mahdollinen erillisellä varauksella."];
    const week=["17-20","17-20","","17-20","","",""].map(day);
    week[1][0]={...week[1][0],restricted:true,note:"Vain aikuisille"};
    const spring=hoursEntry(label,"swim",week,"2027-01-11",spec.through,source);
    spring.notes=["Tiistain vuoro vain aikuisille. Muina päivinä tilaussauna ja allas erillisellä varauksella."];
    hours=[closed,spring];exceptions=[exc("2027-03-26",""),exc("2027-03-29","")];
  }
  return {hours,exceptions,...(spec.extraUrl&&{hoursSupplement:{url:spec.extraUrl,checkedAt:source.checkedAt}})};
}
export function missingSpaProgrammeRoute(legacy,now,proofs) {
  const spec=[keuruu,rauhalahti,saari].find(row=>row.id===legacy?.id);
  if(!spec||dateIn({checkedAt:now})<from)return legacy;
  return {...legacy,through:spec.through,extraUrl:spec.extraUrl,reviewedFrom:from,
    matches(f,s) {
      return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&
        f.sections.length===1&&f.sections[0]===s&&s.id===spec.id&&s.name===spec.name&&s.address===spec.address&&s.website===spec.website&&s.environment==="indoor"&&
        s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/"+spec.lipas&&s.location?.length===2&&
        s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001)&&
        !s.closure&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;
    },
    parse(html,source,key,extra) {
      if(key!==spec.id||source.url!==spec.url||dateIn(source)<from||dateIn(source)>spec.through||
        document(spec,html)!==(proofs?.main??spec.proof)||
        spec.extraUrl&&!(proofs?.extra?[proofs.extra]:[spec.extraProof,spec.alternateExtra]).includes(winterDocument(extra??"").digest))throw Error("Finnish public pool or spa timetable needs review");
      return project(spec,source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours)return false;
      if(spec.old&&source?.url===spec.old&&source.checkedAt===""&&!s.hours.length&&!s.exceptions.length&&!supp)return true;
      if(source?.url!==spec.url||!checked(source,now)||s.hours.some(h=>h.source?.url!==spec.url||!checked(h.source,now)))return false;
      const key=finnishPreviousProgramme(s);
      return spec.previous&&key===spec.previous&&!supp||
        key===finnishPreviousProgramme(result)&&
          (spec.extraUrl?supp?.url===spec.extraUrl&&checked(supp,now):!supp);
    },
  };
}
