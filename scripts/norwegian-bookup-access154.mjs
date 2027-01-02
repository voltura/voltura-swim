// Current municipal rental inventory confirms exact bathing access and temperatures.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const pors="https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/";
const porsRental="https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/utlaan-og-leie/lokaler-og-idrettsanlegg/";
const ror="https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/";
const rorRental="https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/leie-av-idrettsanlegg/";
const reOpen="https://www.naroysund.kommune.no/nyheter/endelig-er-bassenget-tatt-i-bruk-igjen.28670.aspx";
const rental=(id,name)=>"https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&ClientIds%5B%5D="+id+"&SearchWord="+name+"&Config=&People=0";
const checkedAt="2027-01-02T11:28:12.000Z",validTo="2027-06-30";
const dir="https://svom.no/svommehaller";
export const bookUpAccess154=[
 {sectionId:"no-kjolnesbadet",website:pors,directory:dir,checkedAt,
 destination:["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],location:[59.1396488,9.6701569],pools:[["Hovedbasseng","lap",25]],
 witnesses:[
 {url:porsRental,checkedAt:"2027-01-02T11:28:10.485Z",digest:"9c2d61a98e057f924a20930f62678e323538a76e7b81fcd354f7c944642417d7",proof:"Porsgrunn municipality identifies BookUp as its municipal sports-facility rental channel."},
 {url:rental(3568,"Kj%C3%B8lnesbadet"),checkedAt:"2027-01-02T11:28:10.748Z",digest:"6454e84e35f20555bf17d9d6cbba3e18bb970e81fc89e7ec0be8cb67d4503d49",proof:"Public active rental object 763 Kjølnesbadet, changed 1 September 2026, Kjølnesring 60. Explicitly adapted for people with disabilities; 25 x 25 metre competition pool and public bathing."}
 ],
 url:"https://www.bookup.no/utleie/Index/763",guidance:"Porsgrunn kommunes oppdaterte utleiebeskrivelse for selve Kjølnesbadet oppgir at svømmehallen er tilrettelagt for funksjonshemmede. Kommunen godtar dessuten ledsagerbevis. Avklar trinnfri inngang, nødvendig garderobetilgang og konkret adgang ned i vannet med badet før besøk."},
 {sectionId:"no-rorvikhallen",website:ror,directory:dir,checkedAt,
 destination:["Rørvikhallen","Nærøysund kommune","5060","Rørvikhallen","Ingebrigt Østnes gate 25, 7900 Rørvik","indoor",false],location:[64.86670684814453,11.232209205627441],pools:[["Hovedbasseng","lap",25],["Varmtvannsbasseng","leisure",undefined]],
 witnesses:[
 {url:ror,checkedAt:"2027-01-02T11:28:10.637Z",digest:"144cfd934df838205bc6428bed2a8fbd1a73b4e196fa8d8485ef8a7fed83fa04",proof:"Exact current municipal public bath address and two pools (25 m and warm-water pool)."},
 {url:reOpen,checkedAt:"2027-01-02T11:28:10.768Z",digest:"dfc0a731c35428b60acbaa55f579bfce7252c1c8bbc1baa01e27414b2b1231ae",proof:"Municipal report confirms January 2026 reopening after flood repair of both pools."},
 {url:rorRental,checkedAt:"2027-01-02T11:28:11.073Z",digest:"b288d44db0bbddb6e2daa739825df0810416736dbbca9e9b4d379673f3c91c16",proof:"Municipal BookUp rental platform for Rørvik and Kolvereid with distinct objects."},
 {url:rental(12123,"R%C3%B8rvik"),checkedAt:"2027-01-02T11:28:10.755Z",digest:"84938359cc2b3845c15e9b996f640f4ac360f05f6f7c4077b52f825581c94dd8",proof:"Active exact Rørvik public objects 2567, 25m pool, changed 11 February 2026, water 26°C; 2568 warm-water pool, changed 15 January 2026, water 33°C and access ramp. Both post-reopening."}
 ],
 url:"https://www.bookup.no/utleie/Index/2568",temperatureUrls:["https://www.bookup.no/utleie/Index/2567","https://www.bookup.no/utleie/Index/2568"],temperatures:[26,33],
 guidance:"Nærøysund kommunes utleiebeskrivelse av varmtvannsbassenget i Rørvikhallen oppgir adgangsrampe ned i bassenget, egnet for rehabilitering. Avklar trinnfri inngang, garderobetilgang og nødvendig assistanse før besøk. Gjelder Rørvik, ikke Nærøysund Arena i Kolvereid."
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
const oldNote="Rørvik svømmehall ligger i Rørvikhallen. Innendørs 25 m basseng og eget varmtvannsbasseng med vannsklie. Kommunen oppgir ikke temperatur eller tilgang med heis eller rampe.";
const newNote="Rørvik svømmehall ligger i Rørvikhallen. Innendørs 25 m basseng og eget varmtvannsbasseng med vannsklie. Kommunens utleiebeskrivelser oppgir 26 og 33 grader samt adgangsrampe i varmebassenget. Avklar aktuell temperatur og praktisk tilgang med badet.";
function geom(s,r){const p=s.pools?.map(p=>[p.name,p.kind,p.length]);
 if(!same(s.location,r.location)||!Array.isArray(p)||(s.poolCount!=null&&s.poolCount!==p.length)||s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined))return false;
 return same(p,r.pools)||p.length===0&&s.poolCount==null;
}
const hasTemp=p=>p&&["temperature","temperatureMinimum","temperatureMaximum","temperatureApproximate"].some(k=>p[k]!==undefined);
export function applyBookUpAccess154(market,f,s,entry,time){
 const r=bookUpAccess154.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r)||!geom(entry.section,r))return false;
 let changed=false;
 if(unknown(s.amenities.accessible)&&unknown(entry.section.amenities.accessible)){s.amenities.accessible={available:true,source:{url:r.url,checkedAt},validTo,guidance:r.guidance};changed=true;}
 if(r.temperatures&&!s.pools.some(hasTemp)&&!entry.section.pools.some(hasTemp)){
  if(s.pools.length===0)s.pools=r.pools.map(([name,kind,length])=>({name,kind,...(length!==undefined&&{length})}));
  for(const [i,p] of s.pools.entries()){p.temperature=[r.temperatures[i],r.temperatures[i]];p.temperatureSource={url:r.temperatureUrls[i],checkedAt};}
  if(s.visit?.notes?.includes(oldNote))s.visit.notes=s.visit.notes.map(n=>n===oldNote?newNote:n);
  changed=true;
 }
 return changed;
}
