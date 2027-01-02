// Exact Kartverket mapped entrances; scope is building approach, not unsupported water entry.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svom.no/svommehaller";
const wfs="https://wfs.geonorge.no/skwms1/wfs.tilgjengelighet?service=WFS&version=2.0.0&request=GetFeature&typeNames=app%3ATettstedInngangBygg&srsName=EPSG%3A4326&bbox=";
const pic="https://data.kartverket.no/tilgjengelighet/tilgjengelighet/";
const nad="https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/nadderudhallen/";
const huse="https://www.trondheim.kommune.no/tema/kultur-og-fritid/lokaler/husebybadet/";
const kongs="https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall";
const sort="https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/";
const checkedAt="2027-01-02T12:05:09.000Z",validTo="2027-06-30";
const source=(coords)=>wfs+coords+"%2CEPSG%3A4326";
const phot=(name,bytes,digest)=>({url:pic+name,bytes,sha256:digest});
const nsrc=source("10.584404%2C59.921716%2C10.584464%2C59.921776");
const hsrc=source("10.351160%2C63.365609%2C10.351220%2C63.365669");
const ksrc=source("9.642567%2C59.671538%2C9.642627%2C59.671598");
const ssrc=source("15.406386%2C68.696189%2C15.406446%2C68.696249");
export const mappedEntrances156=[
 {sectionId:"no-nadderudhallen",website:nad,directory:dir,checkedAt,
 destination:["Nadderudhallen","Bærum kommune","3201","Nadderudhallen","Haukeveien 12, 1356 Bekkestua","indoor",false],location:[59.9214186,10.5847414],seedPools:[["Hovedbasseng","lap",25],["Undervisningsbasseng","teaching",undefined],["Plaskebasseng","leisure",undefined]],pools:[["Hovedbasseng","lap",25],["Undervisningsbasseng","teaching",undefined],["Plaskebasseng","leisure",undefined]],
 witnesses:[
 {url:nad,checkedAt:"2027-01-02T12:04:03.463Z",digest:"dcbff7da2bb86d624a5ca39bc606b93df3a640e221a82c727420bc95d9912597",proof:"Current municipal public swimming venue, same Nadderud hall."},
 {url:"https://nadderud.actorsmartbook.no/",checkedAt:"2027-01-02T12:04:08.954Z",digest:"a9c2595b39da0fadcb2b3e5a6a2152ecfe406664dd6588d7ce158d012a8d4c78",proof:"Current exact public swimming admission and free companion ticket."},
 {url:nsrc,checkedAt:"2027-01-02T12:03:35.264Z",digest:"17ae60efc778590895e963cf40f4a89d6f468aef7b11e2da77387d7dd31554be",proof:"Kartverket surveyed exact entrance object 6268, July 31 2017, record June 19 2025. Manual and electric wheelchair accessible, 241cm automatic sliding door, threshold 0."},
 {url:"https://tjenester.baerum.kommune.no/innsyn/politikk/wfdocument.ashx?dokid=5730534&journalpostid=2020547997&variant=A&versjon=1#page=4",proof:"Official Bærum January 2022 facilities survey, page 4 explicitly identifies Nadderudhallen, lift connecting changing room basement and pool level, accessible individual shower compartments, no special equipment for people with major disabilities. Web-read document; direct download returned 502."}
 ],
 gallery:[phot("0219_1501501514738.jpg",314466,"9a48a5c4a533e1fe5bd80418e450e88f487b15df51722d199f830a73d8c22dfd")],url:nsrc,
 guidance:"Kartverkets kartlegging av den skiltede publikumsinngangen til Nadderudhallen viser automatisk skyvedør, trinnfri terskel og tilgjengelighet for manuell og elektrisk rullestol. Kommunens bassengoversikt fra 2022 beskriver heis mellom garderober og basseng, egne HC-dusjavlukker, men ikke spesialhjelpemidler for store funksjonsnedsettelser. Avklar dagens adgang helt ned i vannet med badet."},
 {sectionId:"no-husebybadet",website:huse,directory:dir,checkedAt,
 destination:["Husebybadet","Trondheim kommune","5001","Husebybadet","Blisterhaugvegen 13, 7078 Saupstad","indoor",false],location:[63.3652201,10.3518076],seedPools:[["Idrettsbasseng","lap",25],["Terapibasseng",undefined,undefined],["Plaskebasseng for de minste","leisure",undefined]],pools:[["Idrettsbasseng","lap",25],["Terapibasseng",undefined,undefined],["Plaskebasseng for de minste","leisure",undefined]],
 witnesses:[
 {url:huse,checkedAt:"2027-01-02T12:04:03.521Z",digest:"6c3fabab3f9f6f8a21d6072ffc9efbc4678c7a624080701e3ccb2bc620714633",proof:"Current operator active Husebybadet at Blisterhaugvegen 13, distinct temporary men's changing room closure; entrance still used. No current pool entry equipment specified."},
 {url:hsrc,checkedAt:"2027-01-02T12:03:35.251Z",digest:"c274dd008f63495ea9b44bfb483d6f12f80507f543723101f5e9020c871a2cd5",proof:"Kartverket object 3666, July 2012 survey, 2025 edition; exact signed Husebyhallen/Huseby Bad entrance, automatic sliding door 125 cm, zero threshold, manual wheelchair partly accessible, electric accessible."},
 {url:"https://www.trondheim.kommune.no/contentassets/6e8f96bb3c02406793384a3975ab2fa8/omradeloftet_katalog_2021.pdf#page=133",checkedAt:"2027-01-02T12:04:08.954Z",digest:"3b754e93cf6177b71f21c951007395939c3b423d6a2c92ad378b86f0f03b276f",proof:"2021 municipal catalogue indicates rehabilitation proposal not funded; existing complex remained distinct pool and idrettshall."},
 {url:"https://saupstad.no/wp-content/uploads/2020/12/Huseby-idrettsanlegg-Forprosjektrapport-2019-1.pdf#page=3",proof:"Official municipal preliminary project describes existing common north entrance with vestibule, stairs and lift. Web-read exact page; direct DNS failed."}
 ],gallery:[phot("1622_uu43Inngangbygg47.jpg",236793,"334f45112de94b6669614a2006f16ef256190ebe65506d62cec8de7985bed931")],url:hsrc,
 guidance:"Kartverket dokumenterer den skiltede fellesinngangen Husebyhallen/Huseby bad: automatisk skyvedør uten terskel, tilgjengelig for elektrisk rullestol og delvis for manuell. Kommunens forprosjekt beskriver eksisterende felles vestibyle med heis. Avklar aktuell garderobe og vannadkomst med badet; herregarderoben er midlertidig stengt etter legionellafunn."},
 {sectionId:"no-kongsberg-svommehall",website:kongs,directory:kongs,checkedAt,
 destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],location:[59.6715924,9.6420318],seedPools:[["Svømmebasseng","lap",25]],pools:[["Svømmebasseng","lap",25]],
 witnesses:[
 {url:kongs,checkedAt:"2027-01-02T12:04:03.601Z",digest:"7537d2a9d6f4b35c5c40d8da14dafbbcf11b673702e5128b38658bee2bedcc46",proof:"Current municipal single 25m swimming pool combined with idrettshall at Glabak 14."},
 {url:"https://www.kongsberg.kommune.no/artikkel/Idrettshallen",checkedAt:"2027-01-02T12:04:03.856Z",digest:"0e856460a5f1e9ecb303fcc4b5a37d12c9be7d2b70e0dc0018dfddd05a97ce84",proof:"Current same combined sports/swimming building."},
 {url:ksrc,checkedAt:"2027-01-02T12:03:35.253Z",digest:"332a95e1bdd4266357e1a1cbf8ef1c7942bcce59a0752a7037b2e4f779865ce8",proof:"Exact 2020 surveyed entrance object 13962, 2025 record, ramp width 120cm, grade 2.5%, door automatic 110cm; manual and electric wheelchair accessible."},
 {url:"https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&SearchWord=Kongsberg&Config=&People=0",checkedAt:"2027-01-02T12:03:48.445Z",digest:"ce72024092ecd3ff45bdd25b5574bad58f8a769cd25a5d6ed9c7b830303ed418",proof:"Municipal active object 2183 explicitly names Kongsberg Svømmehall, Glabak 14; exterior photograph shows exact east end curved canopy and entrance."},
 {url:"https://livetiming.medley.no/ltdok/lt3549/Arealplan%20Kongsberg%20Idretts-%20og%20%20Sv%C3%B8mmehall.pdf",checkedAt:"2027-01-02T12:04:19.696Z",digest:"d2981582468f199743578c9335b16cbab7644b6db64c944118e97b28ea268b20",proof:"Exact club floor plan page 2 designates entrance/exit at the corner by pool and sports hall; 2021 event lodging/all entry."}
 ],gallery:[phot("3006_TettstedInngangBygg_20200825131436.jpg",426307,"417c2ae0b1bd9ab7fa9517412bbde7de4104b53992bd15ed1ebdb384a71c6e18"),{url:"https://prokomsaas.blob.core.windows.net/bookup/Private/lybvrstnnv/Idretts-%20og%20sv%C3%B8mmehallen%201_7475f1.jpg",bytes:123901,sha256:"8f878f4d191d1edd43fa3b48dd74b954e44fc29538e098f3ccc8fa0f122a3ec6"}],url:ksrc,
 guidance:"Kartverkets kartlegging viser tilgjengelig rampe ved inngangen til Kongsberg idretts- og svømmehall, 120 cm bred med gelender og automatisk skyvedør. Kommunens bassengbooking viser samme inngangsparti i anleggsbildet, og svømmeklubbens arealplan identifiserer adkomsten. Avklar trinnfri videre adgang til garderobe og bassenget, nødvendig assistanse og dagens rampeforhold med badet."},
 {sectionId:"no-sortlandshallen-svommehall",website:sort,directory:dir,checkedAt,
 destination:["Sortlandshallen svømmehall","Sortland kommune","1870","Sortlandshallen svømmehall","Skolegata 5, 8400 Sortland, Norge","indoor",false],location:[68.6961555,15.4072361],seedPools:[],pools:[["25-meters basseng",undefined,25],["Plaske-basseng","leisure",undefined]],
 witnesses:[
 {url:sort,checkedAt:"2027-01-02T12:04:08.940Z",digest:"bf547af2f1f1881c7d5a2da4b2883cbe28177293321736f992a64a52721faf75",proof:"Updated August 2026 municipal public swimming page explicitly names current Sortlandshallen at Skolegata 5 with 25m and paddling basins; separately distinguishes Lamarktunet therapy pool."},
 {url:"https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettshaller/sortlandshallen/",checkedAt:"2027-01-02T12:05:07.288Z",digest:"7abf993728cca12a343cfa8a23467ec3bed94ce61ca860e652eceabcdbbdd778",proof:"Updated August 2026 municipal exact hall inventory confirms sports hall and swimming hall in same named building."},
 {url:ssrc,checkedAt:"2027-01-02T12:03:35.250Z",digest:"ab3d52b49a01c9e842d8f1ffc3fc3b7f11cfc52263e1e81b22749746f9a2c112",proof:"Kartverket surveyed exact signed Sortland municipal sports hall building entrance object 5726 in 2016, edition 2025; automatic sliding door width 190 cm, zero threshold, manual and electric wheelchair accessible."}
 ],gallery:[phot("1870_1476789391403.jpg",180104,"1f2e3fb09554d20084ea81d78be527ad9a74554c78420b94b94f5b3f9be2c47f")],url:ssrc,
 guidance:"Kartverket dokumenterer trinnfri, automatisk skyvedør til den skiltede Sortlandshallen, som kommunen fortsatt oppgir rommer idrettshall og svømmehall. Rullestoltilgjengelighet gjelder den registrerte bygningsinngangen, ikke bekreftet videre adkomst til garderobe eller basseng. Spør hallen om konkret tilgang og eventuelle endringer. Gjelder ikke terapibassenget i Lamarktunet."}
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const p=s.pools?.map(p=>[p.name,p.kind,p.length]);return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&(same(p,seed?r.seedPools:r.pools)||!seed&&same(p,r.seedPools));}
export function applyMappedEntrances156(market,f,s,entry,time){
 const r=mappedEntrances156.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true)||!unknown(s.amenities.accessible)||!unknown(entry.section.amenities.accessible))return false;
 s.amenities.accessible={available:true,source:{url:r.url,checkedAt},validTo,guidance:r.guidance};return true;
}
