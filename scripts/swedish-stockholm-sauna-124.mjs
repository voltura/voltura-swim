import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

// These are distinct independently booked shore saunas. Do not copy the
// facilities of the neighboring public jetty/swimming hall or sibling sauna.
// Independent current venue coordinates: https://thatsup.se/stockholm/aktivitet/folkbastu-eldhasten
// and https://thatsup.se/stockholm/aktivitet/folkbastu-castor-pollux, checked 2027-01-01T21:41:52Z;
// https://thatsup.se/stockholm/spa/lilla-sauna-stockholm checked 2027-01-01T21:49:54Z.
// Use source precision (four decimals), never the nearby bath/municipal pin.
const pins = {
  "folkbastu-eldhasten": {
    url: "https://folkbastu.se/se/eldh-sten", address:"Söder Mälarstrand 250", location:[59.3206,18.0425],
    proof:["Bastuvagnen Eldhästen står på Söder Mälarstrand 250.",
      "Boka och betala en plats under ett badpass eller en hel bastu på folkbastus hemsida.",
      "Du kommer få en nyckel via parakey"],
  },
  "folkbastu-castor-pollux": {
    url: "https://folkbastu.se/", address:"Vid Årstaviken nedanför Eriksdalsbadet", location:[59.3037,18.0708],
    proof:["Just nu står Castor & Pollux nedanför Eriksdalsbadet i Årstaviken, Södermalm, Stockholm.",
      "Bastuvagnarna Castor & Pollux står öppna för alla att bada bastu i",
      "bokning av gemensamma bastupass eller bokning av hel bastu"],
  },
  "lilla-sauna-sodermalm": {
    url:"https://lillasauna.se/bastu-stockholm",address:"Söder Mälarstrand 24",location:[59.3212,18.0583],
    proof:["Söder Mälarstrand 24, 118 25 Stockholm","När du bokat får du ett sms och ett bekräftelsemejl med pinkod.",
      "Det finns även ett kylskåp med dryck och snacks.","Finns det dusch? Nej, duscha gärna innan besöket.",
      "Precis bredvid bastun finns en brygga där du kan ta ett dopp i Mälaren."],
  }
};
export function scopeRegisteredStockholmSauna(page,venue,section,checkedAt,previous){
  const pin=pins[venue.id];
  if(!pin)return;
  if(venue.url!==pin.url||venue.address!==pin.address||JSON.stringify(venue.location)!==JSON.stringify(pin.location)||
    venue.environment!=="indoor"||venue.reservationOnly!==true||section.id!==venue.id||
    (page("title").length!==1))throw Error("Unexpected named Stockholm sauna destination");
  const article=nordicPageFingerprint(page.html(),pin.url);
  if((article.canonical&&article.canonical!==pin.url)||!pin.proof.every(fragment=>article.text.includes(fragment)))throw Error("Current Stockholm sauna location or booking terms changed");
  const receipt={url:pin.url,checkedAt};
  section.address=pin.address;section.location=[...pin.location];
  section.pools=previous?.pools??[];
  if(previous?.poolCount!==undefined)section.poolCount=previous.poolCount;else delete section.poolCount;
  // Booking hours are not guaranteed swimming hours. The explicit recurring
  // private sauna booking envelope below is marked facility-only. A neighboring quay
  // is not a constructed pool. The self-service fridge is not a cafe.
  section.hours=(previous?.hours??[]).filter(group=>group.source?.url&&group.source.url!==pin.url);section.reservationOnly=true;
  if(section.hours.length&&previous?.sources?.hours?.url&&previous.sources.hours.url!==pin.url)section.sources.hours=previous.sources.hours;
  const independent=Object.fromEntries(Object.entries(previous?.amenities??{}).filter(([key,value])=>
    key!=="sauna" && value?.source?.url && value.source.url!==pin.url));
  section.amenities={sauna:{available:true,source:receipt},hotTub:{available:null},
    gym:{available:null},classes:{available:null},...independent};
  const previousNotes=(previous?.visit?.notes??[]).filter(note=>!note.startsWith("Operatören anger öppettid 07.00–22.45")&&!note.startsWith("Operatören anger öppet varje dag 06.00–01.00"));
  const notes=[...(venue.visit?.notes??[]),...previousNotes];
  if(venue.id==="folkbastu-castor-pollux"){
    if(article.text.includes("Öppet 7:00-22:45"))notes.push("Operatören anger öppettid 07.00–22.45 för bastuverksamheten. Förbokning krävs; kontrollera lediga pass och aktuellt läge.");
    const prior=(previous?.admission??[]).filter(row=>row.url!==pin.url);
    // Exact advertised operator range for these shared/private sauna
    // products, not a quote or availability for an individual calendar slot.
    if(article.text.includes("154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu.")){
      section.admission=[...prior,{...receipt,title:"Folkbastu – publicerade prisintervall",scope:"Castor & Pollux – gemensamt bastupass eller hel bastu",
        prices:["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"],
        terms:["Operatörens generella publicerade prisintervall för bokade pass; kontrollera pris och ledighet för det enskilda tillfället."]}];
    }else if(prior.length)section.admission=prior;
  }
  if(venue.id==="lilla-sauna-sodermalm"&&article.text.includes("Öppet varje dag 06:00–01:00 Hela året om")){
    notes.push("Operatören anger öppet varje dag 06.00–01.00 året om. Det gäller bokad bastu; kontrollera lediga tider i bokningen.");
    section.hours.push({label:"Bastu – bokningsram",kind:"swim",facilityOnly:true,
      week:Array.from({length:7},()=>[{start:0,end:60,restricted:true,publicBookable:true},{start:360,end:1440,restricted:true,publicBookable:true}]),
      source:receipt,notes:["Operatörens publicerade bokningsram för privat bastu, 06.00–01.00 varje dag. Förbokning krävs; alla tider är inte nödvändigtvis lediga. Den separata kommunala badbryggans tillträde ingår inte."]});
    section.sources.hours=receipt;
  }
  const links=[...(venue.visit?.links??[])];
  for(const link of previous?.visit?.links??[])if(!links.some(item=>item.url===link.url&&item.title===link.title))links.push(link);
  section.visit={...section.visit,notes:[...new Set(notes)],links};
  section.sources.facts=receipt;
  section.photos=previous?.photos??[]; // Do not infer image rights or use sibling images; keep independent prior photos.
}
