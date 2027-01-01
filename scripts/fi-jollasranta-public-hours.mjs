import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";
import { recordNordicTicket } from "./nordic-reviewed-tickets.mjs";

export const jollasrantaId = "fi-jollasrannan-sauna-ja-avanto-helsinki";
export const jollasrantaName = "Hotel Jollasrannan sauna ja avanto";
export const jollasrantaUrl = "https://www.jollasranta.fi/avantojasauna";
export const jollasrantaBooking = "https://app.moder.fi/hotel-jollasranta/13991";
export const jollasrantaAddress = "Matosaarenkuja 5, 00850 Helsinki (rantasauna; vastaanotto Jollaksentie 89)";
export const jollasrantaLocation = [60.15940698, 25.08548327];
export const jollasrantaChecked = "2027-01-01T20:15:00.000Z";
const through = "2027-01-31";
const mainProof = "432d3e94993ff04596f58c489933bc51b2399655ef9329c8d78c3b05c015dc22";
const productProof = "24c69573d68d800d73f444b1f7b921eabd3deee160ae38a3e1a07aba3ba1bc78";
const mainTitle = "Avanto ja sauna | Jollasranta";
const productTitle = "Sauna ja avanto 12 € - Moder";
const publicOffer = {
  title:"Yleinen sauna ja avanto (90 min)",
  scope:"Ennakkovarattava yleisövuoro",
  prices:["Kertamaksu 12 € / henkilö","Kausikortti 99 € / 10 saunavuoroa"],
  terms:["Vuoro varataan ennakkoon verkossa ja maksetaan vastaanottoon ennen saunavuoroa.",
    "Ma–ti naisten vuoro, ke–to miesten vuoro. Kesto 90 min.",
    "Pyyhevuokra 4 € / pyyhe. Yksityisvuoro on erillinen tuote."],
};

// The new January 2027 public product is not the previous private
// shore-sauna offer, hotel reception timetable, or indoor Sauna 1/2.
// Pin the exact dedicated owner and owner-linked public booking articles.
// Last entry and Jan 6 holiday variation are not supplied by either.
export function jollasrantaProgramme(source) {
  const group=(kind,label,week,notes)=>({kind,label,week,validFrom:"2027-01-01",validTo:through,notes,source});
  const session=gender=>[{start:900,end:1260,restricted:true,note:"Varaus vaaditaan; "+gender,publicBookable:true}];
  return {hours:[
    group("swim","Yleinen sauna ja avanto",[session("naisten vuoro"),session("naisten vuoro"),
      session("miesten vuoro"),session("miesten vuoro"),[],[],[]],[
      "Yleisövuorot 1.1.2027 alkaen ma–to klo 15–21: ma–ti naiset, ke–to miehet.",
      "Varaa 90 minuutin vuoro ennakkoon ja maksa hotellin vastaanotossa ennen saunomista. Tarkista vapaat ajat ja poikkeukset.",
      "Yksityiset rantasaunavuorot ja hotellin muut saunat ovat erillisiä; niiden aikataulua ei ole tässä esitetty."]),
    group("entry","Viimeistä sisäänpääsyä ei ole vahvistettu",Array(7).fill(null),[]),
  ],exceptions:[{from:"2027-01-06",to:"2027-01-06",unconfirmed:true}],
  hoursSupplement:{url:jollasrantaBooking,checkedAt:source.checkedAt}};
}
export function jollasrantaAdmission(source) {return {...source,...structuredClone(publicOffer)};}

export function jollasrantaPublicHours(proof=mainProof,bookingProof=productProof) {
  return {
    id:jollasrantaId,url:jollasrantaUrl,extraUrl:jollasrantaBooking,through,reviewedFrom:"2027-01-01",
    matches(facility,section) {
      return facility.id===jollasrantaId&&facility.name===jollasrantaName&&facility.municipalityCode==="091"&&
        facility.operator==="Hotel Jollasranta"&&facility.sections.length===1&&section.id===jollasrantaId&&
        section.name===jollasrantaName&&section.website===jollasrantaUrl&&section.address===jollasrantaAddress&&
        section.location?.length===2&&section.location.every((value,i)=>value===jollasrantaLocation[i])&&
        section.environment==="mixed"&&section.reservationOnly===true&&!section.memberSwimming&&!section.nonPublicAccess&&!section.closure&&
        section.sources.hours.url===jollasrantaUrl&&section.sources.hoursSupplement?.url===jollasrantaBooking;
    },
    parse(html,source,venue,extraHtml) {
      const today=dateIn(source);
      if(venue!==jollasrantaId||source.url!==jollasrantaUrl||today<"2027-01-01"||today>through)throw Error("Wrong Jollasranta public programme identity");
      const owner=nordicPageFingerprint(html,jollasrantaUrl),booking=nordicPageFingerprint(extraHtml,jollasrantaBooking);
      if(owner.title!==mainTitle||owner.digest!==proof||booking.title!==productTitle||booking.digest!==bookingProof)
        throw Error("Jollasranta public sauna and avanto programme needs review");
      return jollasrantaProgramme(source);
    },
    ownsPrevious(section,parsed,now) {
      const stamps=[section.sources.hours,section.sources.hoursSupplement,...section.hours.map(h=>h.source)];
      return stamps.every(s=>s?.checkedAt&&Date.parse(s.checkedAt)<=+new Date(now))&&
        saunaTimetableKey(section)===saunaTimetableKey(parsed);
    },
    applyDetails(_facility,section,parsed) {
      const source=parsed.hours[0].source;
      // Exact same public offer only; a separately added/changed receipt is not overwritten.
      recordNordicTicket(section,{sectionId:jollasrantaId,url:jollasrantaUrl,checkedAt:jollasrantaChecked,
        proofs:[proof,bookingProof],offer:publicOffer,from:"2027-01-01T00:00:00.000Z",
        until:"2027-01-31T22:00:00.000Z"},source,true);
    },
  };
}
