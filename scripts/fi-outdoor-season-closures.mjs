import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const stadiumProject="https://www.hel.fi/fi/kaupunkiymparisto-ja-liikenne/kaupunkisuunnittelu-ja-rakentaminen/suunnitelmat-ja-rakennushankkeet/uimastadionin-allasalueen-peruskorjaus";
export const outdoorClosureSpecs=[
 {id:"fi-kupittaan-uimala",name:"Kupittaan uimala",operator:"Turku",code:"853",lipas:98164,address:"Blomberginaukio 12, 20520 TURKU",point:[60.4452169370661,22.2909632733802],
  url:"https://www.turku.fi/kupittaan-maauimala",title:"Kupittaan maauimala | Turku.fi",proof:"3e62f79a1f19b0a033246e37b9d95446f7e6e9410af84d8a365276b84783774a",evidence:"Maauimalan kesäkausi 2026 on päättynyt.",through:"2027-01-31",
  old:{from:"2026-09-14",text:"Kesäkausi 2026 päättyi 13.9.2026; kauden 2027 aukioloa ei ole julkaistu.",url:"https://www.turku.fi/kupittaan-maauimala"},
  note:"Kesäkausi 2026 on päättynyt. Kauden 2027 aukioloa ei ole vielä julkaistu."},
 {id:"fi-samppalinnan-maauimala",name:"Samppalinnan maauimala",operator:"Turku",code:"853",lipas:98171,address:"Volter Kilven katu 2, 20800 TURKU",point:[60.4457573916458,22.2655800305182],
  url:"https://www.turku.fi/samppalinnan-maauimala",title:"Samppalinnan maauimala | Turku.fi",proof:"34dc9aa75af8f08117918eac454a6ae973726c06cfa241a1db8412917eeb6df1",evidence:"Suljettu 2.11.2026 alkaen.",through:"2027-01-31",
  old:{from:"2026-11-02",text:"Maauimala on suljettu kauden päätyttyä 2.11.2026 alkaen. Kesäkauden 2027 aukioloa ei ole vielä julkaistu.",url:"https://www.turku.fi/samppalinnan-maauimala"},
  note:"Maauimala suljettu 2.11.2026 alkaen. Kauden 2027 aukioloa ei ole vielä julkaistu."},
 {id:"fi-riihimaen-maauimala",name:"Riihimäen maauimala",operator:"Riihimäki",code:"694",lipas:98179,address:"Salpausseläntie 16, 11100 Riihimäki",point:[60.7416146574165,24.7684653288837],
  url:"https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/ulkoliikuntapaikat/maauimala/",title:"Maauimala - Riihimäki",proof:"3ac636b741aec2922bf78c67995602832067a275225e5461a69b08f0f53328e2",evidence:"Maauimala sulkeutuu kauden 2026 osalta sunnuntaina 16. elokuuta.",through:"2027-01-31",
  note:"Maauimalan kesäkausi 2026 päättyi 16.8. Talvikaudella uimahalli palvelee erikseen. Kauden 2027 aukioloa ei ole julkaistu."},
 {id:"fi-uimastadion-maauimala",name:"Uimastadion / Maauimala",operator:"Helsinki",code:"091",lipas:98185,address:"Hammarskjöldintie 5, 00250 Helsinki",point:[60.188660565378555,24.9308777018593],
  website:"https://palvelukartta.hel.fi/fi/unit/41047",url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/uimastadion",title:"Uimastadion | Helsingin kaupunki",proof:"8fd996716a71aacba7d1386068370c113f7ceea356ddea3cd5c3ed684f03807d",evidence:"Kiitos kesästä 2026!",through:"2027-04-30",
  extraUrl:stadiumProject,extraTitle:"Uimastadionin allasalueen peruskorjaus | Helsingin kaupunki",extraProof:"a87941a1b8bd9706a5f30252b4eb53a2c3610f855d4154b30f2ba0385212888c",extraEvidence:"Uimastadion on tavoitteena avata yleisölle toukokuussa 2027.",
  note:"Uimastadion on suljettu allasalueen peruskorjauksen vuoksi. Tavoitteena on avata yleisölle toukokuussa 2027; tarkkaa avauspäivää ei ole vahvistettu."},
 {id:"fi-otanmaen-maauimala",name:"Otanmäen maauimala",operator:"Kajaani",code:"205",lipas:98172,address:"Rullaajantie 4, 88200 OTANMÄKI",point:[64.1075309277131,27.1026321867076],
  url:"https://kajaani.fi/kulttuuri-ja-liikunta/liikunta/ulkoliikuntapaikat/otanmaen-maauimala/",title:"Otanmäen maauimala | Kajaani",
  proof:"3005b250db1d5554919815e52e4e772e8f625c39d3ece70e4aa5b4a9f6333343",evidence:"palvelee iltapäivisin koulujen kesäloman ajan.",through:"2027-01-31",
  note:"Otanmäen maauimala palvelee koulujen kesäloman aikana ja on talvikaudella suljettu. Vuoden 2027 tarkkoja aukioloaikoja ei ole julkaistu."},
 {id:"fi-kumpulan-maauimala",name:"Kumpulan maauimala",operator:"Helsinki",code:"091",lipas:98177,address:"Allastie 1, 00560 Helsinki",point:[60.208602800813686,24.958114566282497],
  website:"https://liikunta.hel.fi/fi/pages/liikuntapaikat/uimahallit",url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/kumpulan-maauimala",
  title:"Kumpulan maauimala | Helsingin kaupunki",proof:"5d37c5455670ca4588820f5fa818638e829fa9bd81e23c75c36c208f58c04774",evidence:"Kesällä Kumpulan maauimala on avoinna 25.5.-21.8.2026.",through:"2027-01-31",
  extraUrl:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat",extraTitle:"Maauimalat | Helsingin kaupunki",
  extraProof:"b6d64d4ca2b48bc895a4b7aed44bda8fc29e081ac0af8118f3f1057d205a6aa5",extraEvidence:"Uimastadion ja Kumpulan maauimala. Maauimalat ovat auki kesäisin.",
  note:"Kumpulan maauimala palvelee kesäisin ja on talvikaudella suljettu. Vuoden 2027 tarkkoja aukioloaikoja ei ole julkaistu. Ulkokuntosali on avoinna erikseen ympäri vuoden."},


 {id:"fi-monninkylan-maauimala",name:"Monninkylän maauimala",operator:"Askola",code:"018",lipas:98173,address:"Helkamäentie 32, 07230 Monninkylä",point:[60.4948110116653,25.5348642085907],
  url:"https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/",title:"Maauimala - Askolan kunta",
  proof:"fd78f80083ce73099f705e68f23cab12e9e196725ef027951013a2bfd203f08d",evidence:"Maauimalan aukioloajat 12.8.–23.8.2026",through:"2027-01-31",
  extraUrl:"https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/",extraTitle:"Liikunta - Askolan kunta",
  extraProof:"2d0bc4968ba3ee09d77b26533622db1ed61d4d01883beb69153a15c4f590bae4",extraEvidence:"Maauimala on auki yleisölle koko kesän",
  // Both current municipal pages still confirm only summer operation.
  alternate:{checkedAt:"2027-01-02T06:04:48.791Z",main:"f6f466e06b48c5b6d86a0da13ab57ef3d258e91a4e462dd6ed1bc03d641e6d5a",extra:"2b552ddec1fc8165caf20df690749edfb43c67439e2f2dc37e6a425b2044abbe"},
  note:"Monninkylän maauimala palvelee kesäisin. Vuoden 2026 viimeinen julkaistu aukiolokausi päättyi 23.8.2026. Maauimala on talvikaudella suljettu; vuoden 2027 tarkkoja aukioloaikoja ei ole julkaistu."},

];
const website=s=>s.website??s.url;
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const closure=s=>({from,to:s.through,text:s.note,url:s.extraUrl??s.url});
function programme(s,source){const h=hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),from,s.through,source);h.notes=[s.note];return {hours:[h],exceptions:[],...(s.extraUrl&&{hoursSupplement:{url:s.extraUrl,checkedAt:source.checkedAt}})};}
function proof(html,url,title,digest,evidence){const p=winterDocument(html);return p.title===title&&typeof p.canonical==="string"&&new URL(p.canonical,url).href===url&&p.digest===digest&&p.text.includes(evidence);}
export function outdoorClosurePool(s,proofs={}){
  const primary=s.url;
  return {id:s.id,url:primary,extraUrl:s.extraUrl,through:s.through,
    matches(f,p){return f.id===s.id&&f.name===s.name&&f.operator===s.operator&&f.municipalityCode===s.code&&f.sections.length===1&&f.sections[0]===p&&p.id===s.id&&p.name===s.name&&p.website===website(s)&&p.address===s.address&&p.environment==="outdoor"&&p.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/"+s.lipas&&p.location?.length===2&&p.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-s.point[i])<0.0001)&&!f.upcoming&&!p.reservationOnly&&!p.memberSwimming&&!p.nonPublicAccess;},
    parse(html,source,key,extra){
      const pair=(mainDigest,extraDigest)=>proof(html,primary,s.title,mainDigest,s.evidence)&&
        (!s.extraUrl||extra&&proof(extra,s.extraUrl,s.extraTitle,extraDigest,s.extraEvidence));
      const alternate=s.alternate && Date.parse(source.checkedAt)>=Date.parse(s.alternate.checkedAt);
      if(key!==s.id||source.url!==primary||dateIn(source)<from||dateIn(source)>s.through||
        !(pair(proofs.main??s.proof,proofs.extra??s.extraProof)||alternate&&pair(s.alternate.main,s.alternate.extra)))
        throw Error("Current outdoor pool closure needs review");
      return programme(s,source);
    },
    ownsPrevious(p,r,now){const h=p.sources?.hours,extra=p.sources?.hoursSupplement,status=p.sources?.status;if(p.holidays?.length||p.exceptions?.length||p.sources?.specialHours)return false;
      if(h?.url===website(s)&&!p.hours.length&&!status&&!extra&&(!h.checkedAt||checked(h,now))&&(!p.closure||s.old&&same(p.closure,s.old)))return true;
      return h?.url===primary&&checked(h,now)&&same(p.hours,programme(s,h).hours)&&same(p.closure,closure(s))&&status?.url===(s.extraUrl??primary)&&checked(status,now)&&same(r.exceptions,[])&&(!s.extraUrl?!extra:extra?.url===s.extraUrl&&checked(extra,now));},
    visitor(_p,source){return {fields:{closure:closure(s)},sources:{status:{url:s.extraUrl??primary,checkedAt:source.checkedAt}}};},
  };
}
export const outdoorSeasonClosurePools=outdoorClosureSpecs.map(s=>outdoorClosurePool(s));
