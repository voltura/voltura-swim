import {isDeepStrictEqual} from "node:util";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const blank={available:null};
export const icelandHotTubScope125Reviews=[
 // Current named municipal upstream bathing destination and distinct trailhead
 // buildings, January 1 prior native review: iceland-scoped-physical110.mjs.
 // Independent hiking operator actual current native 22:07:42.022Z explicitly
 // says no resort or even a pool at the upstream bathing river, and describes
 // the natural immersion, boardwalk and open screens. Stones in a river do
 // not establish a separate constructed soaking tub.
 {sectionId:"is-reykjadalslaug",destination:["Reykjadalur – baðsvæðið í Reykjadalsá","","8717","Reykjadalur – baðsvæðið í Reykjadalsá","Klambragil, Reykjadalur, Ölfus","outdoor",false],
  website:"https://www.olfus.is/is/mannlif/gestir-og-gangandi/ahugaverdir-stadir/reykjadalur",
  url:"https://hikingclub.is/reykjadalur-hike-the-guide-to-icelands-hot-river-trail/",
  checkedAt:"2027-01-01T22:07:42.022Z",digest:"a8442ba648a17a778c96404daaa66aaff88c21ed491adeef5bf7b021bb5b0647",validTo,until,
  hotTubScope125:true,poolNames:["Baðsvæði við Klambragil"],prior:blank,available:false,
  amenities:{hotTub:"no resort or even a pool"},
  amenityGuidance:{hotTub:"Baðsvæðið við Klambragil er í sjálfri náttúrulegu Reykjadalsá; trépallar og einföld skýli eru við árbakkann. Enginn sérstakur manngerður heitur pottur tilheyrir þessu baðsvæði. Reykjaböð og þjónustumiðstöð við upphaf gönguleiðarinnar eru aðskilin. Þetta segir ekkert um öryggi, hitastig eða aðgengi."}},
 // Current exact mountain hut operator describes all facilities and sole
 // natural brook for bathing, separate from the shower/toilet house.
 // National environmental Nordic report primary field study, p38:
 // https://www.ust.is/library/sida/haf-og-vatn/Arctic%20freshwater%20Natural%20Capital%20in%20the%20Nordic%20Countries.pdf
 // Jan1 22:09:08.777Z SHA5eebcafd09d79f90a3cc9488d96cb8718845214083f0a1a6477a3adcf5639e6a.
 // It places the separate support facilities 125–250m from the natural pool
 // emerging below the lava; 2013 firsthand peer-reviewed fieldwork likewise
 // describes a broad dammed natural inflow lake, not an isolated hot pot.
 // Current park manager https://www.nattura.is/en/visit/fjallabak-nature-reserve
 // Jan1 22:07:43.118Z SHA a80e8d00f06160daa764a721ec1efad1e63187fc15314914e185a0ec2e021dfa.
 // No price or guarantee of road/seasonal entry is derived from these sources.
 {sectionId:"is-landmannalaugar",destination:["Náttúrulaugin í Landmannalaugum","","8614","Náttúrulaugin í Landmannalaugum","Landmannalaugar, Friðland að Fjallabaki","outdoor",false],
  website:"https://www.fi.is/en/mountain-huts/all-mountain-huts/landmannalaugar",
  url:"https://www.fi.is/en/mountain-huts/all-mountain-huts/landmannalaugar",
  checkedAt:"2027-01-01T22:07:42.406Z",digest:"08cece409702d1cec38cdda0ddad7b9a94e365cf060d31c2f6748f4bf790b1ea",validTo,until,
  hotTubScope125:true,poolNames:["Náttúrulegur baðlækur"],prior:blank,available:false,
  amenities:{hotTub:"excellent bathing conditions in a natural brook"},
  amenityGuidance:{hotTub:"Í Landmannalaugum fer baðið fram í náttúrulegri baðlaug við lækinn undan hrauninu. Enginn sérstakur manngerður heitur pottur tilheyrir þessu afmarkaða baðsvæði. Gisti-, snyrti- og sturtuaðstaða eru aðskilin; þetta segir ekkert um verð, bílastæða- eða vegaaðgang, hitastig eða öryggi."}},
 // Current operator explicitly separate hot paddling/soaking pool AND cold
 // pool besides historic main swimming lagoon. Independent own Icelandic
 // directory categorises dedicated hot pots and exact buslupottur:
 // https://sundlaugar.is/sundlaugasafn/secretlagoon/
 // Jan1 22:07:51.729Z SHA c2aca664cc085692c414348ebc554e628f21fe665d9d39bb7f656f7408fbe5ed.
 // Current existing physical inventory includes the warm paddling pool
 // separately; preserve all measured fields and concede no massage jets.
 {sectionId:"is-secret-lagoon",destination:["Secret Lagoon","","8710","Secret Lagoon","Hvammsvegi, 845 Flúðum","outdoor",false],
  website:"https://secretlagoon.is/",url:"https://secretlagoon.is/contact-us/",
  checkedAt:"2027-01-01T22:07:51.025Z",digest:"e6e456212efcc0f4e7de72601a109c5bcf88c5578dba14f144c84e128307ea69",validTo,until,
  hotTubScope125:true,poolNames:["Main pool (Gamla Laugin, 1891, 38-40 °C)","Warm paddling pool","Cold pool"],
  prior:{available:null,source:{url:"https://secretlagoon.is/",checkedAt:"2026-12-10T22:30:00.000Z"}},available:true,
  amenities:{hotTub:"hot paddling pool, perfect for relaxing and soaking in the warm water"},
  amenityGuidance:{hotTub:"Auk sögulegu Gömlu laugarinnar er sérstakur heitur buslupottur til setbaðs og slökunar og sérstök köld laug. Þetta á við litlu heitu setlaugina, ekki sjálfa stóru sundlaugina. Nuddstútar, hitastig buslupottsins og framboð við tiltekna heimsókn eru ekki staðfest."}}
];
const byId=Map.groupBy(icelandHotTubScope125Reviews,r=>r.sectionId);
export function recordIcelandHotTubScope125(s,review,source,evaluatedAt=source.checkedAt){
 const pin=byId.get(s.id)?.find(r=>isDeepStrictEqual(review,r));
 if(!pin||s.name!==pin.destination[3]||s.address!==pin.destination[4]||s.environment!==pin.destination[5]||
   Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==pin.website||s.poolCount!=null||
   !isDeepStrictEqual(s.pools?.map(p=>p.name),pin.poolNames)||s.pools.some(p=>p.kind!=="leisure")||
   source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until))||
   !(Date.parse(evaluatedAt)>=Date.parse(source.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(until))||
   !isDeepStrictEqual(s.amenities.hotTub,pin.prior))return false;
 s.amenities.hotTub={available:pin.available,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
