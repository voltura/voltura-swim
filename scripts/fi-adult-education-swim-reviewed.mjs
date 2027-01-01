import { adultEducationCourseUrl } from "./fi-adult-education-swim.mjs";

// Exact published courses from the Finnish Adult Education Association
// catalogue. These are programme bookings, not public venue opening hours.
export const adultEducationSwimReviews = [
  {
    market:"fi",facilityId:"fi-harjavallan-uimahalli",sectionId:"fi-harjavallan-uimahalli",key:"babysim",
    destination:["Harjavallan uimahalli","Harjavalta","079","Harjavallan uimahalli","Yhdyskatu 2, 29200 Harjavalta","indoor",false],
    website:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",
    url:adultEducationCourseUrl("sataopisto.opistopalvelut.fi-13425"),
    checkedAt:"2027-01-01T00:48:59.798Z",validTo:"2027-03-13",
    digest:"bbbc5ff9420d9c181816eb862ebfe59ee9b2a02e8233d9803d97a944a625acc6",
    proof:"Vauvauinti Harjavallan liikunta- ja uimahalli Yhdyskatu 2 Harjavalta 29200 2027-01-16 2027-03-13 2026-2027 2026-08-01 2027-07-31 Kevätlukukausi 2027-01-16 2027-03-13 6 09:00 09:30",
    guidance:"Sataopiston ohjattu vauvauinti Harjavallan uimahallissa 16.1.–13.3.2027 lauantaisin klo 9–9.30 (8 kertaa). Vauva vähintään 3 kk ja 5 kg; ilmoittautuminen sekä kurssi- ja uintimaksu. Tarkista vapaat paikat ja tarkat päivät opistolta. Ei yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-ametistikylpyla",sectionId:"fi-ametistikylpyla",key:"classes",
    destination:["Ametistikylpylä","","758","Ametistikylpylä","Luostontie 1, 99555 Luosto","indoor",false],
    website:"https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla",
    url:adultEducationCourseUrl("revontuliopisto.opistopalvelut.fi-18718"),
    checkedAt:"2027-01-01T00:48:59.899Z",validTo:"2027-04-06",
    digest:"bddb21a402730e322c7f2fc7b357e598d2a366058abb7c8601458377c0ddd203",
    proof:"Vesijumppa A Luosto Luosto, Lapland Hotel Luostotunturi Luostontie 1 Luosto 99555 2026-09-15 2027-04-06 2026-2027 2026-08-01 2027-07-31 Syyslukukausi 2026-09-15 2026-12-01 Kevätlukukausi 2027-01-19 2027-04-06 2 07:45 08:30",
    guidance:"Revontuli-Opisto järjestää vesijumppaa Lapland Hotel Luostotunturissa. Kevään A-ryhmän julkaistu kurssijakso 19.1.–6.4.2027 tiistaisin klo 7.45–8.30. Kysy ajantasaiset päivät, paikat sekä maksu opistolta. Ei kylpylän yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-ilmajoen-uimahalli",sectionId:"fi-ilmajoen-uimahalli",key:"babysim",
    destination:["Ilmajoen uimahalli","Ilmajoki","145","Ilmajoen uimahalli","Urheilutie 2, 60800 ILMAJOKI","indoor",false],
    website:"https://api.lipas.fi/v1/sports-places/506025",
    // Municipality's exact Pore page in the reviewed seed; the collection
    // currently identifies the same facility through its LIPAS listing.
    alternateWebsite:"https://ilmajoki.fi/harrasta-ja-viihdy/liikunta/virkistysuimala-pore/",
    url:adultEducationCourseUrl("ilmajoki.opistopalvelut.fi-6232"),
    checkedAt:"2027-01-01T00:48:59.990Z",validTo:"2027-04-22",
    digest:"cf66ebc9c4fe51de528766f1e7052c89599e7fac812646beebc06d69c347682e",
    proof:"Vauva- ja perheuinti, (vauva 3 kk–1 v), kevät Uimahalli, Pore Urheilutie 2 ILMAJOKI 60800 2027-01-05 2027-04-22 2026-2027 2026-08-01 2027-07-31 Kevätlukukausi 2027-01-05 2027-04-22 4 08:30 09:00",
    reviewedPredecessor:{available:true,source:{url:"https://ilmajoki.fi/ajankohtaista/vauva-ja-perheuinti-virkistysuimala-poreessa-15-3-ja-16-3-2025/",checkedAt:"2026-12-13T01:17:00.000Z"},note:"Vauva- ja perheuintia Virkistysuimala Poreessa 28.–29.11.2026 (SUH:in koulutusviikonloppu, vauvat alkaen 3 kk / 5 kg). Ei säännöllinen viikkokurssi."},
    guidance:"Ilmajoen kansalaisopiston ohjattu vauva- ja perheuinti Poreessa keväällä 2027 (vauva 3 kk–1 v, vähintään 5 kg). Julkaistu kurssijakso 5.1.–22.4., torstain ryhmä klo 8.30–9. Kurssin aloitusinfo 5.1. klo 17–17.30 Poreessa on aloittavien vauvojen ryhmille pakollinen. Ilmoittautuminen sekä kurssi- ja uintimaksu. Tarkista vapaat paikat ja päivät opistolta. Ei yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-taivalkosken-uimahalli",sectionId:"fi-taivalkosken-uimahalli",key:"classes",
    destination:["Taivalkosken uimahalli","Taivalkoski","832","Taivalkosken uimahalli","Taivalvaarantie 2, 93400 Taivalkoski","indoor",false],
    website:"https://tieraresort.fi/uimahalli/",
    // Tiera Resort's venue and municipality's published adult education
    // programme share the exact address; the seed names the new operator.
    alternateWebsite:"https://tieraresort.fi/uimahalli/",alternateOperator:"Tiera Resort",
    url:adultEducationCourseUrl("taivalkoski.opistopalvelut.fi-4264"),
    checkedAt:"2027-01-01T00:51:07.776Z",validTo:"2027-04-20",
    digest:"48a41bd13b923630bc323897f54119b1eba9fcf6b0e456187c87835794e4ee72",
    proof:"Vesijumppa I (1 op) Uimahalli Taivalvaarantie 2 Taivalkoski 93400 2026-09-08 2027-04-20 2026-2027 2026-08-01 2027-07-31 Syyslukukausi 2026-09-08 2026-11-17 Kevätlukukausi 2027-01-19 2027-04-20 2 17:00 17:45",
    guidance:"Taivalkosken kansalaisopiston ohjattu aikuisten vesijumppa I uimahallilla, myös aloittelijoille. Kevätkausi 19.1.–20.4.2027 tiistaisin klo 17–17.45. Tarkista tarkat päivät, vapaat paikat ja maksu opistolta. Ei yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-lapland-hotels-saagan-kylpyla",sectionId:"fi-lapland-hotels-saagan-kylpyla",key:"classes",
    destination:["Lapland Hotels Saagan kylpylä","","273","Lapland Hotels Saagan kylpylä","Iso-Ylläksentie 42, 95980 Ylläsjärvi","indoor",false],
    website:"https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
    url:adultEducationCourseUrl("kolari.opistopalvelut.fi-3458"),
    checkedAt:"2027-01-01T04:45:10.410Z",validTo:"2027-04-20",
    digest:"4204648da7c14658d10d7a0a0ff5d42f58d8ca542468c5ed5427f46cd4d516a2",
    proof:"Allasjumppa, Saaga Ylläsjärvi, Saaga IsoYlläksentie 42 Ylläsjärvi 95980 2027-01-12 2027-04-20 2026-2027 2026-08-01 2027-07-31 Kevätlukukausi 2027-01-12 2027-04-20 2 18:30 19:30",
    guidance:"Kolarin kansalaisopiston ohjattu allasjumppa Saagassa 12.1.–20.4.2027 tiistaisin klo 18.30–19.30, ei viikoilla 8–10. Kurssimaksun lisäksi allasmaksu. Tarkista ilmoittautuminen, tarkat päivät ja vapaat paikat opistolta. Ei kylpylän yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-tesoman-uimahalli",sectionId:"fi-tesoman-uimahalli",key:"babysim",
    destination:["Tesoman uimahalli","Tampere","837","Tesoman uimahalli","Tuomarinkatu 7, 33310 TAMPERE","indoor",false],
    website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    url:adultEducationCourseUrl("tampere.kuntapalvelut.fi-12915"),
    checkedAt:"2027-01-01T01:12:07.856Z",validTo:"2027-05-15",
    digest:"003e3c8b0bb741eed82dde240bcbee59f1f537d990e650e0f25b86b9cfc8c39e",
    proof:"Tesoman Uimahalli, vauvauinti la klo 8.00-8.30 Tesoman Uimahalli, Tuomarinkatu 7    2027-01-16 2027-05-15 2026-2027 2026-08-01 2027-07-31 Kevätlukukausi 2027-01-16 2027-05-15 6 08:00 08:30",
    guidance:"Tampereen kaupungin ohjattu vauvauinti Tesoman uimahallilla, lauantain klo 8–8.30 ryhmän julkaistu kurssijakso 16.1.–15.5.2027. Vauva vähintään 3 kk ja 5 kg. Tarkista ilmoittautuminen, mahdolliset vapaat paikat, maksu ja tarkat päivät kaupungilta. Ei yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-tampereen-uintikeskus",sectionId:"fi-tampereen-uintikeskus",key:"babysim",
    destination:["Tampereen uintikeskus","Tampere","837","Tampereen uintikeskus","Joukahaisenkatu 7A, 33540 TAMPERE","indoor",false],
    website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    url:adultEducationCourseUrl("tampere.kuntapalvelut.fi-12931"),
    checkedAt:"2027-01-01T01:12:08.000Z",validTo:"2027-05-22",
    digest:"4a6e2e49fc3c51541edea1b865e8804384a1f8adcb40ca761bb0e2e7160355c6",
    proof:"Tampereen uintikeskus, Vauvauinti la klo 8:00 Tampereen uintikeskus, Joukahaisenkatu 7    2027-01-16 2027-05-22 2026-2027 2026-08-01 2027-07-31 Kevätlukukausi 2027-01-16 2027-05-22 6 08:00 08:30",
    guidance:"Tampereen kaupungin ohjattu vauvauinti Tampereen uintikeskuksessa, lauantain klo 8–8.30 ryhmän julkaistu kurssijakso 16.1.–22.5.2027. Vauva vähintään 3 kk ja 5 kg. Tarkista ilmoittautuminen, mahdolliset vapaat paikat, maksu ja tarkat päivät kaupungilta. Ei yleisöuintiaika.",
  },
  {
    market:"fi",facilityId:"fi-harjavallan-uimahalli",sectionId:"fi-harjavallan-uimahalli",key:"sauna",
    destination:["Harjavallan uimahalli","Harjavalta","079","Harjavallan uimahalli","Yhdyskatu 2, 29200 Harjavalta","indoor",false],
    website:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",
    // The active municipal adult-education programme explicitly confirms sauna
    // use after the pool session. The city's earlier event also independently
    // identifies sauna facilities in this same swimming hall:
    // https://www.harjavalta.fi/harjavallan-liikunta-ja-uimahalli-perheellesi-yksityiskayttoon-illaksi/
    // The current source establishes physical sauna availability for course
    // visitors only, not a public sauna-only price or separate opening hours.
    url:adultEducationCourseUrl("sataopisto.opistopalvelut.fi-13425"),
    checkedAt:"2027-01-01T06:22:36.206Z",validTo:"2027-03-13",
    digest:"bbbc5ff9420d9c181816eb862ebfe59ee9b2a02e8233d9803d97a944a625acc6",
    proof:"Allasajan jälkeen saa jäädä rauhassa saunomaan ja peseytymään.",
    guidance:"Sataopiston kevään 2027 vauvauintiryhmän kuvauksessa vahvistetaan saunominen allasajan jälkeen Harjavallan liikunta- ja uimahallissa. Saunan erillisiä yleisövuoroja tai pääsymaksua ei ole tässä lähteessä ilmoitettu.",
  },
];
