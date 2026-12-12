import { load } from "cheerio";
import { normalized, parseInterval, applyOffset, exceptionListForKind, finHolidayDays, hoursEntry, assertEdition } from "./finnish-pool-hours-shared.mjs";
const text = html => { const $ = load(html); $('script,style,noscript,template,nav,footer,[hidden]').remove(); $('br').replaceWith(' '); $('li,p,h1,h2,h3,h4,tr,div,td,th').each((_, el) => { $(el).append(' '); }); return { $, t: normalized(($('main').length ? $('main') : $('body')).text()) }; };
const must = (t, re, w) => { if (!re.test(t)) throw new Error('changed: ' + w); };
const iv = s => parseInterval(s);
export const norrvallaUrl = "https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/";
export const mustasaariHoursUrl = "https://mustasaari.fi/hyvinvointi/uimahalli/poikkeavat-aukioloajat";
export const kristiinaUrl = "https://www.kristinestad.fi/fritid/idrott-och-motion/simhallen/";
export const kristiinaExceptionsUrl = "https://www.kristinestad.fi/fritid/idrott-och-motion/simhallen/avvikande-oppettider/";
export function parseNorrvalla(html,source,id){
 if(id!=='fi-norrvallan-uimahalli')throw new Error('id'); assertEdition(source);
 const {$,t}=text(html); if($('h1').length!==1||normalized($('h1').text())!=='Säännöt')throw new Error('Norrvalla identity');
 must(t,/Norrvallan uimahalli sijaitsee Campus Norrvallassa/u,'identity');
 must(t,/maanantaista perjantaihin: klo 15-21 lauantaisin: klo 12-16 aamu-uinti: maanantaisin ja keskiviikkoisin klo 6\.30-9\.00\. Uima-allas suljetaan 30 minuuttia ennen sulkemisaikaa\./u,'week');
 must(t,/Suljettu 23\.12\.–27\.12\.2026 28\.12\.–31\.12\.2026 avoinna klo 10–16 Suljettu 1\.–3\.1\.2027 4\.–5\.1\.2027 avoinna klo 10–16 Suljettu 6\.1\./u,'xmas');
 const day=[iv('15-21')],morning=[iv('6.30-9')];
 const week=[[...morning,...day],day,[...morning,...day],day,day,[iv('12-16')],[]].map(s=>applyOffset(s,-30));
 const dated=new Map(); const put=(ds,v)=>ds.forEach(d=>dated.set(d,v?applyOffset([iv(v)],-30):[]));
 put(['2026-12-23','2026-12-24','2026-12-25','2026-12-26']); put(['2026-12-28','2026-12-29','2026-12-30','2026-12-31'],'10-16');
 put(['2027-01-01','2027-01-02','2027-01-03']); put(['2027-01-04','2027-01-05'],'10-16'); put(['2027-01-06']);
 return {hours:[hoursEntry('Uintiaika','swim',week,'2026-12-08','2027-01-31',source)],
  exceptions:exceptionListForKind(dated,finHolidayDays,'2026-12-08','2027-01-31','swim')};
}
export function parseMustasaari(html,source,id){
 if(id!=='fi-mustasaaren-uimahalli')throw new Error('id'); assertEdition(source);
 const {$,t}=text(html); if($('link[rel=canonical]').attr('href')!==source.url||normalized($('h1').text())!=='Aukioloajat')throw new Error('Mustasaari identity');
 must(t,/31\.8\.2026-6\.6\.2027 Ma – pe klo 16-21 Aamuuinti ti ja to klo 6\.30-9 La kl\. 10\.30-18 Su kl\. 10\.30-18/u,'week');
 must(t,/Lipunmyynti sulkeutuu tunti ennen hallin sulkemisaikaa\. Altaat sulkeutuu puoli tuntia ennen hallin sulkemisaikaa\./u,'exit');
 const m=t.match(/Poikkeavat aukioloajat(.+)$/u); if(!m)throw new Error('exc');
 const dates=[...m[1].matchAll(/(\d{1,2})(?:-(\d{1,2}))?\.(\d{1,2})\.(\d{4})/gu)];
 const vals=[...m[1].slice(dates.at(-1).index+dates.at(-1)[0].length).matchAll(/Suljettu|klo (\d{1,2}(?:\.\d{2})?-\d{1,2}(?:\.\d{2})?)/gu)];
 if(dates.length!==15||vals.length!==15)throw new Error(`Mustasaari exc shape ${dates.length}/${vals.length}`);
 const swim=new Map(),entry=new Map();
 dates.forEach((d,i)=>{const from=+d[1],to=+(d[2]??d[1]);
  for(let day=from;day<=to;day++){const iso=`${d[4]}-${d[3].padStart(2,'0')}-${String(day).padStart(2,'0')}`;
   swim.set(iso,vals[i][1]?applyOffset([iv(vals[i][1])],-30):[]);entry.set(iso,vals[i][1]?applyOffset([iv(vals[i][1])],-60):[]);}});
 const wd=[iv('16-21')],am=[iv('6.30-9')],we=[iv('10.30-18')];
 const fac=[wd,[...am,...wd],wd,[...am,...wd],wd,we,we];
 return {hours:[hoursEntry('Uintiaika','swim',fac.map(s=>applyOffset(s,-30)),'2026-12-08','2027-01-31',source),
   hoursEntry('Lipunmyynti','entry',fac.map(s=>applyOffset(s,-60)),'2026-12-08','2027-01-31',source)],
  exceptions:[...exceptionListForKind(swim,finHolidayDays,'2026-12-08','2027-01-31','swim'),
   ...exceptionListForKind(entry,finHolidayDays,'2026-12-08','2027-01-31','entry')]};
}
export function parseKristiina(html,source,id,extraHtml){
 if(id!=='fi-kristiinankaupungin-uimahalli'||!extraHtml)throw new Error('id/extra'); assertEdition(source);
 const {$,t}=text(html); if(normalized($('h1').text())!=='Simhallen')throw new Error('Kristiina identity');
 must(t,/Välkommen till Ankdammen - Kristinestads simhall!/u,'identity2');
 must(t,/Öppettider Måndag - fredag kl\. 15\.00–20\.30 Lördag kl\. 11\.00–17\.00 Söndagar stängt Morgonsimning tisdagar och torsdagar kl\. 6\.30–9\.00/u,'week');
 must(t,/Kassan och cafét stänger 1 timme före simhallens stängning\. Bassängerna stänger 30 minuter före simhallens stängning\./u,'exit');
 const e=text(extraHtml); if(normalized(e.$('h1').text())!=='Avvikande öppettider')throw new Error('Kristiina exc identity');
 const rows=[...e.t.matchAll(/(\d{1,2}\.\d{1,2}\.\d{4})\s*(?:öppet kl\. ([\d.]+)-([\d.]+)(?: & ([\d.]+)-([\d.]+))?|stängt|ingen morgonsimning, stängt 6\.30-9\.00)/gu)];
 // 29.12 appears twice (no-morning note + open row); keep open row, assert note present
 must(e.t,/Tisdag 29\.12\.2026 ingen morgonsimning, stängt 6\.30-9\.00 Tisdag 29\.12\.2026 öppet kl\. 14\.00-20\.30/u,'29.12');
 const swim=new Map(),entry=new Map(); const iso=s=>{const[d,m,y]=s.split('.');return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`};
 for(const[,date,open,close,open2,close2] of rows){const day=iso(date);
  if(open){const fac=[iv(`${open}-${close}`),...(open2?[iv(`${open2}-${close2}`)]:[])];swim.set(day,applyOffset(fac,-30));entry.set(day,applyOffset(fac,-60));}
  else if(!swim.has(day)){swim.set(day,[]);entry.set(day,[]);}}
 if(swim.size!==14)throw new Error('Kristiina exc shape '+swim.size);
 const wd=[iv('15-20.30')],am=[iv('6.30-9')];
 const fac=[wd,[...am,...wd],wd,[...am,...wd],wd,[iv('11-17')],[]];
 return {hours:[hoursEntry('Simtid','swim',fac.map(s=>applyOffset(s,-30)),'2026-12-08','2027-01-31',source),
   hoursEntry('Kassa','entry',fac.map(s=>applyOffset(s,-60)),'2026-12-08','2027-01-31',source)],
  exceptions:[...exceptionListForKind(swim,finHolidayDays,'2026-12-08','2027-01-31','swim'),
   ...exceptionListForKind(entry,finHolidayDays,'2026-12-08','2027-01-31','entry')]};
}
export const laihiaUrl = "https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/vesiliikunta-uimahalli/";
export const laihiaExceptionsUrl = "https://laihia.fi/2026/10/30/uimahalli-poikkeukselliset-aukioloajat-syksy-joulu-uusi-vuosi-2026/";
export function parseLaihia(html,source,id,extraHtml){
 if(id!=='fi-laihian-uimahalli'||!extraHtml)throw new Error('id/extra'); assertEdition(source);
 const {$,t}=text(html); if($('link[rel=canonical]').attr('href')!==source.url||normalized($('h1').text())!=='Vesiliikunta / Uimahalli')throw new Error('Laihia identity');
 must(t,/Uimahallin aukioloajat 1\.10\.2026 alkaen ma klo 6 – 21 ti – to klo 8 – 21 pe klo 12 – 20 la – su klo 9 – 16/u,'week');
 must(t,/Lipunmyynti päättyy tunti ennen sulkemisaikaa! Uintiaika päättyy ja kahvio sulkeutuu puoli tuntia ennen sulkemisaikaa!/u,'exit');
 const e=text(extraHtml); if(e.$('link[rel=canonical]').attr('href')!==laihiaExceptionsUrl||normalized(e.$('h1').text())!=='Uimahalli poikkeusaukiolot')throw new Error('Laihia exc identity');
 const rows=[...e.t.matchAll(/(\d{1,2}\.\d{1,2}(?:\.\d{4})?(?: – \d{1,2}\.\d{1,2}\.\d{4})?)\s+(Suljettu|Suljetaan klo [\d.]+)/gu)];
 if(rows.length!==9)throw new Error('Laihia exc shape '+rows.length);
 const fac=[[iv('6-21')],[iv('8-21')],[iv('8-21')],[iv('8-21')],[iv('12-20')],[iv('9-16')],[iv('9-16')]];
 const swim=new Map(),entry=new Map(); const iso=(s,year)=>{const[d,m,y]=s.split('.');return `${y??year}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`};
 for(const[,range,val] of rows){const [a,b]=range.split(' – ');const year=(b??a).split('.')[2];const start=new Date(iso(a,year)+'T00:00Z'),end=new Date(iso(b??a,year)+'T00:00Z');
  for(let d=start;d<=end;d.setUTCDate(d.getUTCDate()+1)){const day=d.toISOString().slice(0,10);
   if(val==='Suljettu'){swim.set(day,[]);entry.set(day,[]);}
   else{const close=val.replace('Suljetaan klo ','');const wd=(d.getUTCDay()+6)%7;const open=fac[wd][0].start;
    const fmt=n=>`${Math.floor(n/60)}.${String(n%60).padStart(2,'0')}`;
    swim.set(day,[iv(`${fmt(open)}-${close}`)].map(s=>({start:s.start,end:s.end-30})));
    entry.set(day,[iv(`${fmt(open)}-${close}`)].map(s=>({start:s.start,end:s.end-60})));}}}
 return {hours:[hoursEntry('Uintiaika','swim',fac.map(s=>applyOffset(s,-30)),'2026-12-08','2027-01-31',source),
   hoursEntry('Lipunmyynti','entry',fac.map(s=>applyOffset(s,-60)),'2026-12-08','2027-01-31',source)],
  exceptions:[...exceptionListForKind(swim,finHolidayDays,'2026-12-08','2027-01-31','swim'),
   ...exceptionListForKind(entry,finHolidayDays,'2026-12-08','2027-01-31','entry')]};
}
const build=(fac,dated,source,entryOff)=>{
 const swim=new Map(),entry=new Map();
 for(const [d,v] of dated){swim.set(d,v?applyOffset([iv(v)],-30):[]);
  if(entryOff)entry.set(d,v?applyOffset([iv(v)],entryOff):[]);}
 return {hours:[hoursEntry('Uintiaika','swim',fac.map(s=>applyOffset(s,-30)),'2026-12-08','2027-01-31',source),
   ...(entryOff?[hoursEntry('Lipunmyynti','entry',fac.map(s=>applyOffset(s,entryOff)),'2026-12-08','2027-01-31',source)]:[])],
  exceptions:[...exceptionListForKind(swim,finHolidayDays,'2026-12-08','2027-01-31','swim'),
   ...(entryOff?exceptionListForKind(entry,finHolidayDays,'2026-12-08','2027-01-31','entry'):[])]};
};
export const vesiveijariUrl="https://www.kokkola.fi/vapaa-aika/liikunta/uintikeskus-vesiveijari/aukioloajat/";
export function parseVesiVeijari(html,source,id){
 if(id!=='fi-uintikeskus-vesiveijari')throw new Error('id'); assertEdition(source);
 const {$,t}=text(html); if($('link[rel=canonical]').attr('href')!==source.url||normalized($('h1').text())!=='Aukioloajat')throw new Error('VesiVeijari identity');
 must(t,/VesiVeijarin aukioloajat 31\.8\.2026 – 16\.5\.2027 Maanantai 8-21 Tiistai 6-21\.30 Keskiviikko 8-21 Torstai 6-21\.30 Perjantai 8-21 Lauantai 8-18 Sunnuntai 10-18/u,'week');
 must(t,/Kassa ja sisäänkäyntiportti suljetaan tuntia ennen uintikeskuksen sulkemisaikaa\. Uintiaika päättyy puoli tuntia ennen sulkemista\./u,'exit');
 must(t,/Ke 23\.12\. Avoinna klo 8–16, talviuinti klo 12–16 To–Pe 24\.–25\.12\. Suljettu La 26\.12\. Avoinna klo 10–18, talviuinti klo 11–18 To 31\.12\. Avoinna klo 6–16, talviuinti klo 12–16 Pe 1\.1\.2027 Suljettu Ke 6\.1\.2027 Avoinna klo 10–18, talviuinti klo 12–18 \(Loppiainen\)/u,'xmas');
 const fac=['8-21','6-21.30','8-21','6-21.30','8-21','8-18','10-18'].map(s=>[iv(s)]);
 return build(fac,new Map([['2026-12-23','8-16'],['2026-12-24',null],['2026-12-25',null],['2026-12-26','10-18'],['2026-12-31','6-16'],['2027-01-01',null],['2027-01-06','10-18']]),source,-60);
}
export const pietarsaariUrl="https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli";
export function parsePietarsaari(html,source,id){
 if(id!=='fi-pietarsaaren-uimahalli')throw new Error('id'); assertEdition(source);
 const {$,t}=text(html); const h1s=$('h1').map((_,e)=>normalized($(e).text())).get();
 if($('link[rel=canonical]').attr('href')!==source.url||JSON.stringify(h1s)!=='["Pietarsaari","Pietarsaari","Uimahalli"]')throw new Error('Pietarsaari identity');
 must(t,/Aukioloajat 1\.9 – 31\.5 Viikonpäivä Allasosasto auki Kassa palvelee Maanantai 6:30-21:00 8:00-19:45 Tiistai 8:00-22:00 20:00-21:30 Kynttiläuinti 8:00-20:45 Keskiviikko 6:30-21:00 8:00-19:45 Torstai 8:00-22:00 20:00-21:30 Kynttiläuinti 8:00-20:45 Perjantai 6:30-20:00 8:00-18:45 Lauantai 11:00-18:00 11:00-16:45 Sunnuntai 11:00-18:00 11:00-16:45/u,'week');
 must(t,/Lipunmyynti lopetetaan 1 tunti ja 15 minuuttia ennen sulkemista\..*Uintiaika päättyy puoli tuntia ennen sulkemista\./u,'exit');
 must(t,/ke 23\.12 auki 6\.30-14\.00, Uudenvuodenaatto 31\.12 auki 8\.00-14\.00, Tiistai 5\.1\.27 auki 8\.00-18\.00 Suljettu – pyhäpivät; Joulupyhä 24-26\.12, Uudenvuoden päivä 1\.1\.27, Loppiainen 6\.1\.27\./u,'xmas');
 const fac=['6.30-21','8-22','6.30-21','8-22','6.30-20','11-18','11-18'].map(s=>[iv(s)]);
 // swim only: entry held (ma/ke/pe morning card-only, kassa 8.00; gate
 // rule stated Sat-Thu only, Fri unstated — do not guess)
 return build(fac,new Map([['2026-12-23','6.30-14'],['2026-12-24',null],['2026-12-25',null],['2026-12-26',null],['2026-12-31','8-14'],['2027-01-01',null],['2027-01-05','8-18'],['2027-01-06',null]]),source,0);
}
