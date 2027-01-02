import {kuumaCurrentProgramme} from "./fi-kuuma-current-programme.mjs";
import {teivaanHolidayRoute} from "./fi-teivaan-hehku-current-hours.mjs";
import {tykkimakiJanuaryRoute} from "./fi-tykkimaki-january-programme.mjs";
import { saunaHours, saunaTimetableKey } from "./fi-sauna-hours.mjs";
import {saunaReviews} from "./fi-reviewed-sauna-hours.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

// These operator pages publish public sessions separately from admission.
// Require the original entry-only programme or an identical current import.
export const saunaRenewals = [
  {
    id: "fi-rantasauna-iitti", code: "142",
    name: "Rantasauna", environment: "indoor",
    url: "https://radallaresort.fi/saunat/rantasauna/",
    proof: "2920aa7a75892477bf243628db0c5f81db6e977c147d009a81a788c6b28ff9cb",
    prior: "d4c999f7bda06dcaee3b2f28432dc5c7cf77f4d9e7c3b1797dea2759ad186af3",
    through: "2027-03-26",
    supplement: {url:"https://radallaresort.fi/info/aukioloajat/",proof:"e9e598fe6f8baadd9399096b9bb7915940c001dc8e2c570b3d7233d0f89f5569"},
    sessions: [
      { label: "Ilmoitetut avoimet ranta- ja lauttasaunavuorot",
        times: "? ? ? ? ? ? ?", start: "2027-01-22",
        notes: ["Avoimet vuorot vain ilmoitettuina päivinä klo 16–21. Saunominen lauttasaunassa, pukuhuoneet ja suihkut rantasaunalla.",
          "Erikoistapahtumat, brunssisaunat ja majoittujien vuorot erikseen."] },
    ],
    changes: Object.fromEntries([
      "2027-01-22","2027-01-27","2027-01-29","2027-02-03","2027-02-05","2027-02-10","2027-02-17","2027-02-19",
      "2027-02-24","2027-02-26","2027-03-03","2027-03-05","2027-03-10","2027-03-12","2027-03-17","2027-03-19","2027-03-24","2027-03-26",
    ].map(date=>[date,"16-21"])),
  },
  {
    id: "fi-forum-sauna-turku",
    code: "853",
    name: "Forum Sauna",
    environment: "indoor",
    url: "https://forumsauna.fi/",
    // Current visible homepage (including the dated social captions)
    // reconfirms the Friday public sauna; Jan 1 remains unconfirmed.
    proof: "e7d0c7f8a5f3b939697314a56de7c2d2f7974c299db26b6517c45184cf90037b",
    prior: "f4b91a8b20a1a64087913a99419ebde09ea5f78d399af7f57dc1a101631cfa5a",
    through: "2027-01-31",
    sessions: [
      { label: "Yleinen saunavuoro", times: "- - - - 15-18 - -",
        notes: ["Muut saunavuorot ja hoidot ajanvarauksella."] },
    ],
  },
  {
    id: "fi-katismaan-saaren-sauna-sakyla",
    code: "783",
    name: "Katismaan Saaren sauna",
    environment: "indoor",
    url: "https://katismaansaari.fi/aukioloajat/",
    website: "https://katismaansaari.fi/sauna/",
    // Current native owner 2027-01-01 reaffirms ordinary hours and
    // Jan 1/2/6; the earlier Dec 31 exception remains historical evidence.
    // The independently pinned sauna supplement is unchanged.
    proof: "4b7d6d3538d5eb20323eae8cce97d74850edfb05496dc4b006651e690a207691",
    prior: "8e52edf20bf66a6c1d06af0796d7b48ccca5d28ec4cd7f2625bb39cb3189c9ce",
    currentPrior:["f2e3c7c1090ec24f06c9df4b3dbbc0a586fc187979dc672e1d8e2da8da7ffb1b"],
    supplement:{url:"https://katismaansaari.fi/sauna/",proof:"c87afdeb589a054d0f3c238071643075e9b43fea1e8d3458e5ef057d7c8cad1a"},
    through: "2027-02-28",
    sessions: [
      { label: "Katismaan saaren sekasaunat", waterOpen:true, times: "- 16-21 16-21 16-21 16-21.30 8-12+14-21.30 14-21",
        notes: ["Kaksi sekasaunaa tiistaista sunnuntaihin. Lauantain aamusauna klo 8–12."] },
    ],
    changes: { "2026-12-31": "14-21.30", "2027-01-01": "14-21.30", "2027-01-02": "8-12+14-21.30" },
    normal: ["2027-01-06"],
  },
  {
    id: "fi-avantosauna-lauteet-siilinjarvi",
    code: "749",
    name: "Avantosauna Lauteet",
    environment: "mixed",
    url: "https://lauteetsauna.fi/ohjeet-saunomaan-tulijalle/",
    website: "https://lauteetsauna.fi/",
    before: "https://lauteetsauna.fi/",
    proof: "328b94553540e7b0e5f6db93af0ae718b9256e5a8fc2c8d0f1beb67feac66b9e",
    prior: "7b13d708d1f13ce1b9a9ce23428d62dabbdb6b0194e61ea1c1edfd1c6e50fcab",
    currentPrior:["1aa710b9e2e4958c30d9efe35f0964824c725abce0e6e70e681e71c47a3ded94"],
    through: "2027-08-31",
    sessions: [
      { label: "Talviuintisauna", waterOpen:true, times: "- 16-22 16-22 16-22 16-22 13-22 13-22",end:"2027-05-31",
        notes: ["Osta kertaranneke pukutilojen eteisen automaatista. Maanantaisin sauna on varattu huoltoon ja yksityistilaisuuksiin."] },
      {label:"Kesän yleisösauna",times:"- - - - 16-22 16-22 16-22",start:"2027-06-01",notes:["Kesällä vain kertamaksu; kausijäsenyys ei ole voimassa. Uinnin kellonaikoja ei vahvistettu."]},
    ],
  },
  {
    id: "fi-rukatonttu-kuusamo",
    code: "305",
    name: "Rukatonttu",
    environment: "indoor",
    url: "https://rukatonttu.fi/",
    website: "https://rukatonttu.fi/sauna/",
    proof: "a62dae43b2723c36d0d50733654e371f3490c7d9d9996b48b6f8868ab7c67911",
    prior: "8ddbdd83bca84a46d2911cd2e309d39e779e59b1bd41555bae19cf4e85c867b2",
    additionalPrior:["0fc970efa49328519468be8379e56a2878626b47da031b27305d85d620f1cf9e"],
    through: "2027-01-31",
    supplement: { url: "https://rukatonttu.fi/sauna/", proof: "b4c1765d736b1b5e5f3f91b05d1734af77c1787ce24f21c31a0c893cc2f03334" },
    sessions: [
      { label: "Yleinen saunavuoro ja avanto", waterOpen:true, times: "17-21 17-21 17-21 17-21 17-21 17-21 17-21",
        notes: ["Naisille ja miehille on erilliset saunat. Ota oma pyyhe mukaan."] },
    ],
  },
  {
    id: "fi-kaupinojan-sauna-tampere",
    code: "837",
    name: "Kaupinojan sauna",
    environment: "indoor",
    url: "https://talviuimarit.fi/",
    proof: "3a5196bd43cf94ec6acb650789c3a57c52cd42b9eb70e34c697a3fea57affb7e",
    prior: "2f42ff42018d128c4f0f8baad0270feafe54610d95f63751d06efc23ca771fe7",
    currentPrior:["ee42345bd19ceb47170d802bf97d5b976cc0d97d6a0a4d34defc10f2f9a172c9"],
    through: "2027-01-31",
    supplement: { url: "https://talviuimarit.fi/2026/11/27/joulunajan-aukiolot-holiday-opening-hours/", proof: "05446acc652d27e69d45f2f231a58246864347e9cc7704e58d810892b938f9a4" },
    sessions: [
      { label: "Kaupinojan sauna", waterOpen:true, times: "15-21.15 15-21.15 15-21.15 15-21.15 15-21.15 12-21.15 12-21.15",
        notes: ["Ei ennakkovarausta. Kuukauden toinen tiistai on huoltopäivä.",
          "Hiljainen vuoro ke ja su klo 19–21 sekä klo 12–13 päivinä, jolloin sauna aukeaa klo 12. Pikkusauna on aina hiljainen."] },
    ],
    entryLabel: "Sisäänpääsy",
    entry: "15-20.30 15-20.30 15-20.30 15-20.30 15-20.30 12-20.30 12-20.30",
    changes: {
      "2026-12-31": "15-21.15 15-20.30", "2027-01-01": "12-21.15 12-20.30",
      "2027-01-06": "12-21.15 12-20.30", "2027-01-12": "-",
    },
  },
  {
    id: "fi-teivaan-hehku-lahti",
    code: "398",
    name: "Teivaan Hehku",
    environment: "indoor",
    url: "https://teivaanhehku.fi/",
    proof: "d3c9c197543aedc4a1d9f9b611ccb8fa1de4fbcc780b141addde3bb6057d176d",
    prior: "60128f40e8242f10a7b8c792005474a098e3c961b8f1ac7c76f3f803165c11d7",
    additionalPrior:["5d9ccbaf64c71de51a6b4c601b899706bd01575b160992d2ad511650a106a5fe"],
    through: "2027-01-31",
    sessions: [
      { label: "Yleinen saunavuoro", waterOpen:true, times: "14-21 14-21 14-21 14-21 6.30-22 8.30-22 11-21",
        notes: ["Suosittelemme varaamaan kahden tunnin vuoron etukäteen. Auringonottovuorot eivät ole saunavuoroja.",
          "Puusauna lämpenee noin tunnin kuluttua avaamisesta, jos sitä ei ole varattu yksityiskäyttöön."] },
    ],
  },
  {
    id: "fi-kotiharjun-sauna-helsinki",
    code: "091",
    name: "Kotiharjun sauna",
    environment: "indoor",
    url: "https://www.kotiharjunsauna.fi/",
    proof: "c0bca6b4a1dcb95d543ee371a912a88c64386266bb3f174c8d98b205434164f4",
    prior: "b4b319329e2a96c17b16a0cfb88f14a6c7ae002fdead8420152ebab8c6da3354",
    through: "2027-01-31",
    sessions: [
      { label: "Kotiharjun yleinen sauna", times: "- 14-21.30 14-21.30 14-21.30 14-21.30 14-21.30 14-21.30",
        notes: ["Yleiset saunat erikseen miehille ja naisille. Saunomisaika klo 21.30 asti."] },
    ],
    entry: "- 14-20 14-20 14-20 14-20 14-20 14-20", entryLabel: "Sisäänpääsy",
    changes: { "2026-12-31": "-", "2027-01-01": "-" },
  },
  {
    id: "fi-loyly-helsinki",
    code: "091",
    name: "Löyly",
    environment: "indoor",
    url: "https://www.loylyhelsinki.fi/info",
    website: "https://www.loylyhelsinki.fi/yleinensauna",
    proof: "a587e87ab1f039c39665dbc1740197c708165200d0dd51c80d8f5e12da12bc70",
    // January 2 native weekly timetable retains every current slot.
    // The other page now delivers seven hidden Webflow templates rather
    // than one server-selected current-day banner; independent /info is
    // the complete public timetable, never the unrendered templates.
    january2Proof: "60b1de96645854c494cf8058ae46c0a3a1eafaaac14aabc558ce82e832cbbc1f",
    january2TemplateProof: "ded3c7c3cdbd798863ab2cc1042032dd702ec22ac8c7664783e18aa520673a55",
    prior: "ddc3865cd09c331d299b2104eb22087203191401bfa624842d3bc2a1444db271",
    through: "2027-01-31",
    supplement: { url: "https://www.loylyhelsinki.fi/yleinensauna", proof: "7f1bcb6bc32cc24471cd4c5649743e79e75dcf16afd75ceb3bef195b8e0e2ba4" },
    sessions: [
      { label: "Löylyn yleinen sauna", times: "12-22 12-22 9-11+13-22 12-22 13-23 9-11+13-23 11-21",
        notes: ["Kahden tunnin vuoro. Ennakkovarausta suositellaan. Sekasaunassa käytetään uima-asua. Meriuinti säävarauksella."] },
    ],
    changes: { "2026-12-31": "12-22", "2027-01-01": "12-22" },
  },
  {
    id: "fi-rajaportin-sauna-tampere",
    code: "837",
    name: "Rajaportin sauna",
    environment: "indoor",
    url: "https://www.rajaportinsauna.fi/",
    website: "https://www.rajaportinsauna.fi/sauna.html",
    proof: "2370aa2d6726391b27ae3a6a5a46d3bace2bb6de8ec3dd2c7f2a4e07a082576f",
    currentPrior:["a72fff41e2e85086814ba9e3d466df09ce5f33fe3fbfcd084ca06d3ac48837b2"],
    prior: "3c729fe735a903706e9a4fb8e94f18e0d7fd3c0824b5c3d36ca2c6203c18f2e2",
    through: "2027-01-31",
    supplement: { url: "https://www.rajaportinsauna.fi/sauna.html", proof: "5cbc50b5fa961e313c0dc0cbf8f84344376fde77e49f3bb1f2d76b987b5ab816" },
    sessions: [
      { label: "Rajaportin sauna", times: "16-22 - 16-22 - 14-22 14-22 -",
        notes: ["Sekasauna 31.12., 14.1. ja 28.1. klo 16–23. Pukuhuoneet ja lauteet yhteiset. Ruuhkan aikana saunomisaika on kaksi tuntia."] },
    ],
    changes: { "2026-12-31": "16-23", "2027-01-01": "14-22", "2027-01-06": "16-22", "2027-01-14": "16-23", "2027-01-28": "16-23" },
  },
  {
    id: "fi-kylpylanrannan-sauna-heinola",
    code: "111",
    name: "Kylpylänrannan sauna",
    environment: "mixed",
    url: "https://www.rantakylpyla.fi/sauna",
    website: "https://www.rantakylpyla.fi/",
    proof: "5bcfa70975b862251aaba2455237c874725d39eb88556ae587afca3f0b0d3244",
    prior: "2eab22fd82127162fef1a785ef9cd76b9d6f7ad40b97e0c514cfeeb4d6125139",
    through: "2027-01-31",
    sessions: [
      { label: "Kylpylänrannan sauna", times: "- - 18-21/women 18-21 - - 18-21",
        notes: ["Tammikuussa keskiviikkoisin naisten sauna ja torstaisin sekä sunnuntaisin sekasauna. Pe ja la vain tilaussaunat."] },
    ],
    entry: "- - 18-19.30/women 18-19.30 - - 18-19.30", entryLabel: "Lipunmyynti ja sisäänpääsy",
    changes: { "2026-12-30": "?", "2026-12-31": "15.30-18" },
  },
  {
    id: "fi-merimaskun-rantamakasiini-naantali",
    code: "529",
    name: "Merimaskun Rantamakasiini",
    environment: "indoor",
    url: "https://www.rantamakasiini.fi/",
    // Current holiday list and winter weekday programme reconfirmed.
    proof: "51b13de9b487a1ad1e6d4cc972590e8ff8b3b9899e4b319be227e54b81f13de8",
    prior: "b8f3e673a48fcf366d78a4563edbd33bb52f270fb8925b98ba434246b0ab95c5",
    currentPrior:["ca53979f49a3b3d184e4365699306efd6424f3b1d6c4ec114eaf9b855044a4eb"],
    through: "2027-01-31",
    sessions: [
      { label: "Kylmäuinti ja sauna", waterOpen:true, times: "- 18-21 - - - 12-20 -", notes: ["Talvikausi 2026–2027."] },
    ],
    changes: { "2026-12-31": "12-20", "2027-01-02": "12-20", "2027-01-05": "18-21", "2027-01-09": "12-20" },
  },
  {
    id: "fi-saunaravintola-kuuma-tampere",
    code: "837",
    name: "Saunaravintola Kuuma",
    environment: "indoor",
    url: "https://www.saunaravintolakuuma.fi/saunat/",
    proof: "d47c68aaae7a07c7465aef9cd9bd9db1df315b3ed47ae8dbc90d3bc806a18544",
    prior: "b815eca06c5c5b44fe483ea8f7a62c777493901cbf67d8313620b2dea850f49c",
    through: "2027-01-31",
    supplement: { url: "https://www.saunaravintolakuuma.fi/kuuman-aamusaunat-palvelevat-pitkalle-kevaaseen-2027/", proof: "eec1d44040c88102270c30eea365495cddc5b1f0cb90b7fc58ac578f785103ad" },
    sessions: [
      { label: "Aamusauna", times: "- 6-7.30+7.30-9+9-10.30 6-7.30+7.30-9+9-10.30 6-7.30+7.30-9+9-10.30 6-7.30+7.30-9+9-10.30 - -" },
      { label: "Yleinen saunavuoro", times: "11-22 11-22 11-23 11-23 11-23 12-23 12-21",
        notes: ["Osta lippu ravintolan kassalta. Vuoro kestää 1,5 tuntia. Saunatiloissa käytetään uima-asua."] },
    ],
  },
  {
    id: "fi-kulttuurisauna-helsinki",
    code: "091",
    name: "Kulttuurisauna",
    environment: "indoor",
    url: "https://kulttuurisauna.fi/",
    // Jan 1 native bilingual edition retains both exact ordinary timetables,
    // last-entry cutoffs and Jan 13 transition; elapsed Dec closures stay historical.
    proof: "51a12e8c3589490e58c1c5acf17c510092d3a948fd1874b8e9b398cecb7a584d",
    prior: "d364db7d0e92b5f03d0be1d0575c119232cccb80143dc6b8768b5d61137269c5",
    additionalPrior:["ab3e10ee96df75443c922ab6d67884043cc4613cc820ecd585bd9d7c0c12c340"],
    currentPrior:["e52fb8287d4224dde0d76e7c26189ca977c89f98e88aafe4b26c6374d7b485e9","6d9dad3de4411fe8a0672524b331c511e15a41374ddb27a85c5aacb89e722d6e"],
    through: "2027-01-31",
    booking: true,
    bookablePublic: true,
    sessions: [
      { label: "Aamu- ja iltavuorot",
        waterOpen: true,
        times: "- - 16-20/reserved 16-20/reserved 8-11.30+16-20/reserved 8-11.30+16-20/reserved 8-11.30+16-20/reserved",
        notes: ["Aamulla ilman ajanvarausta. Iltavuoro vaatii ennakkovarauksen. Perjantai-ilta on hiljainen.",
          "Varaus on 90 minuuttia. Yli kahden henkilön ryhmät eivät pääse yleisövuorolle."] },
    ],
    entryLabel: "Sisäänpääsy",
    entry: "- - 16-18.45/reserved 16-18.45/reserved 8-10.30+16-18.45/reserved 8-10.30+16-18.45/reserved 8-10.30+16-18.45/reserved",
    changes: { "2026-12-30": "-", "2026-12-31": "-" },
  },
  {
    id: "fi-olosauna",
    code: "564",
    name: "Olosauna",
    environment: "indoor",
    url: "https://www.olosauna.fi/",
    before: "https://www.olosauna.fi/joulun-aukioloajat/",
    proof: "e59201c195c6d1416135e187aa187b7eca1606f1df84c4e9a0f3a5950b72c16c",
    prior: "177a71121dee767900c9191124e81b97db89cea0202b1a45ec9dace15d04c119",
    through: "2027-02-28",
    supplement: { url: "https://www.olosauna.fi/joulun-aukioloajat/", proof: "94bcff31b47de04fbda6ff5bfcae2a3a471e38276a559e3d60691bb6352fb245" },
    booking: true,
    sessions: [
      { label: "Olosaunan yleisövuorot",
        times: "14-21/reserved 14-21/reserved 14-21/reserved 14-21/reserved 14-22/reserved 12-22/reserved 12-18/reserved",
        notes: ["Varaa saunavuoro etukäteen varauskalenterista."] },
    ],
  },
  {
    id: "fi-lenkkisauna-asikkala",
    code: "016",
    name: "Lenkkisauna",
    environment: "indoor",
    url: "https://asikkala.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat2/",
    proof: "c31671b9db46fe64d8522d6b4eeef5d95e1745b855c3c0a166ca5f84fcda7cae",
    prior: "ab1b10453a1a33ab72a72dc356fc80bf4abb3c6b0a39a2198072bffaedce772c",
    through: "2027-04-30",
    sessions: [
      { label: "Lenkkisauna", times: "- 16-21/men 17-21/women 16-21/men - - -",
        notes: ["Liikuntahallin alakerrassa. Saunassa on kesätauko toukokuusta elokuuhun. Tarkista pyhien ajat kunnalta."] },
    ],
  },
  {
    id: "fi-pappilanniemen-avantouintipaikka-hattula",
    code: "082",
    name: "Pappilanniemen avantouintipaikka",
    environment: "mixed",
    url: "https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/",
    proof: "2bad22ed1b4e8c654e6ae27b655b4ecc2adffd9d26aa36df5c0776a1917ba5e4",
    prior: "89bfac3e6bfb8b311b3d0bedf77d4dd361ddfc4251aad4bf5cb17d38fcac21de",
    currentPrior:["783e11a32824363f323bec9d563e486ce919d0693741bbe387f22672347a4f97"],
    through: "2027-02-28",
    sessions: [
      { label: "Sauna ja pukuhuoneet", times: "- - 17-21 - - - 16-21",
        notes: ["Saunaan voi ostaa kertalipun. Uimassa voi käydä milloin tahansa käyttämättä sisätiloja."] },
      {label:"Talviuinti ilman sisätilojen käyttöä",waterOpen:true,times:"0-24 0-24 0-24 0-24 0-24 0-24 0-24",notes:["Kunta ilmoittaa, että ilman sisätilojen käyttöä uimaan voi mennä milloin tahansa. Tämä ei ole saunan tai pukuhuoneiden aukioloaika."]},
    ],
    entryLabel:"Vapaa pääsy uimaan ilman sisätiloja",entry:"0-24 0-24 0-24 0-24 0-24 0-24 0-24",
    normal:["2026-12-31","2027-01-01","2027-01-06"],
    sessionChanges:{"2027-01-06":{"Sauna ja pukuhuoneet":"?"}},
  },
  {
    id: "fi-kontiolahden-avantouimarit",
    code: "276",
    name: "Kontiolahden Avantouimarit",
    environment: "indoor",
    url: "https://kontiolahdenavantouimarit.blogspot.com/p/yleista.html",
    website: "https://visitkontiolahti.fi/kontiolahden-avantouimarit/",
    proof: "7c6c97cd6a1358dca8f69d22a214ad6b2ac90e064cd84a996ab7fd054d8c9ee3",
    prior: "5d44930442951cfc6ba617b25bd1ea6410523b825f58ac90cadf98dd74edf37d",
    additionalPrior:["899d7c4d19bcd259132fc7dca4e0a0691ffa99080e714e9f67fb39f2b22593f0"],
    through: "2027-05-31",
    supplement: { url: "https://kontiolahdenavantouimarit.blogspot.com/p/hinnasto.html", proof: "acd1d3b8864118143c5a0697cdf6ad3ffc6e2db10498e32f08659ce769966faa" },
    sessions: [
      { label: "Talvikauden yleisövuorot", waterOpen:true, times: "- 17-20 - 17-20 - 15-20 -", end: "2027-04-30",
        notes: ["Vierailijat voivat saunoa yleisövuoroilla kertamaksulla."] },
      { label: "Toukokuun yleisövuorot", waterOpen:true, times: "- 17-20 - 17-20 - 17-20 -", start: "2027-05-01" },
      {label:"Avantouinti saunavuorojen ulkopuolella",times:"? ? ? ? ? ? ?",waterOpen:true,useSupplement:true,notes:["Saunavuorojen ulkopuolella erillinen avannon kausilippu, ei vahvistettuja kellonaikoja."]},
    ],
  },
  {
    id: "fi-sataman-viilu-sauna-jyvaskyla",
    code: "179",
    name: "Sataman Viilu - Sauna",
    environment: "indoor",
    url: "https://satamanviilu.fi/saunaan/",
    proof:"5e0b69d2bfbe455be258380fe538473e3cdc4fa2499f0c61abb1fcfa3441ce34",
    supplement:{url:"https://satamanviilu.fi/saunainfo/",proof:"0661af185935767ebf551a7d79a728467a42326be5dd098ac034bc1ead09c797"},
    prior: "5bd8168358a716518d147dff166d6ca827eebbd191bae439234d8be1e2e0e665",
    currentPrior:["75e28e6eb37460c561de0701fd58bc7e05fd8b417292e3d58511bf10083b536e"],
    through:"2027-02-28",
    changes:{"2026-12-31":"?"},
    sessions:[
      {label:"Viilun yleinen saunamaailma",start:"2027-01-01",waterOpen:true,
        times:"10-20.30 10-20.30 10-20.30/adults 10-20.30/adults 10-21.30/adults 10-21.30/adults 10-17.30",
        notes:["Aukioloajat voimassa 1.1.–28.2.2027. Sauna-info: su–ti ei ikärajaa eikä anniskelua; ke–la saunat K18. Varaa kahden tunnin vuoro ennakkoon suosituksen mukaisesti tai saavu ilman varausta saatavuuden mukaan. Järvivesiallas ja porealtaat, ei uimavalvontaa."]},
      {label:"Aamusauna Sisu ja Valo sekä järvivesiallas",start:"2027-01-01",waterOpen:true,
        times:"- - - 7-10/adults 7-10/adults - -",
        notes:["Torstain ja perjantain aamusauna klo 7–10, vain Sisu- ja Valo-saunat sekä järvivesiallas. Loiste ja porealtaat aukeavat klo 10. Ke–la sauna-info ilmoittaa ikärajan K18."]},
    ],
  },
  {
    id: "fi-veteraanimajan-sauna-iitti",
    code: "142",
    name: "Veteraanimajan sauna",
    environment: "mixed",
    url: "https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/",
    proof: "eb74635daf86108cfe1c20432c58f2ba1ced91f95a764d40a1119d4ec3793653",
    prior: "32daf1c178dceacb6117bde730d638e7df775869bd336df303b808ef4c692a40",
    currentPrior:["34366c32cc33f5bfeb8736863b0832b9724573a840cd7ae55b6aa5f08a2af393"],
    through: "2027-09-30",
    sessions: [
      { label: "Veteraanimajan talvisauna", waterOpen:true, times: "16-20 - 16-20 16-20 - 16-20 -", end: "2027-05-31",
        notes: ["Kertalippu tai avainkortti tarvitaan. Molempia saa Iitti-pisteestä."] },
      { label: "Veteraanimajan kesäsauna", waterOpen:true, times: "- - 17-21 - - - -", start: "2027-06-01",
        notes: ["Kertalippu tai avainkortti tarvitaan. Molempia saa Iitti-pisteestä."] },
    ],
  },
  {
    id: "fi-niihaman-sauna-tampere",
    code: "837",
    name: "Niihaman sauna",
    environment: "indoor",
    url: "https://www.niihamanulkoilumaja.fi/sauna/",
    proof: "faeee96fc0bdf4d0c3d69643064d1fe741b8d5087b41310e53dbf4ffeab2afaf",
    prior: "6160b6d7c3053802b94c20e0aabe3c6a4a52f61707cf13857a8f6e56b93ab495",
    currentPrior:["c1bb700c9a35415bc4cd70df4fb166aa91f3146704966150ce0a572e7926aad3"],
    through: "2027-02-28",
    sessions: [
      { label: "Niihaman yleinen sekasauna", waterOpen:true, times: "- 16-19 16-19 16-19 - - -",
        notes: ["Ei ennakkovarausta. Sekasaunassa käytetään uima-asua."] },
    ],
  },
];

function culturalSauna(review) {
  const prior = saunaHours(review);
  const updated = saunaHours({ ...review,
    sessions: [{
      label: "Aamu- ja iltavuorot 13.1. alkaen",
      waterOpen: true,
      times: "- - 8-10+15-19/reserved 8-10+15-19/reserved 8-10+15-19/reserved 9-14 9-14",
      notes: [...review.sessions[0].notes, "Viikonloppuisin ei ole iltavuoroa."],
    }],
    entry: "- - 8-9+15-17.45/reserved 8-9+15-17.45/reserved 8-9+15-17.45/reserved 9-13 9-13",
  });
  const calendar = "2027-01-13";
  return {
    ...prior,
    reviewedFrom:"2026-12-30",
    matches(facility, section) {
      // The former section-wide booking flag hid walk-in mornings. Leave
      // independent access statuses and unrelated booking sources alone.
      return !section.sources.booking && !section.sources.status &&
        prior.matches(facility, { ...section, reservationOnly: true }) &&
        Boolean(section.reservationOnly) === (saunaTimetableKey(section) === review.prior);
    },
    parse(html, source, key) {
      const first = prior.parse(html, source, key);
      const later = updated.parse(html, source, key);
      const exceptions=first.exceptions.filter(e => e.to < calendar);
      // The publisher explicitly preserves the unconfirmed entry exception
      // for Epiphany. The same current owner page confirms ordinary sessions,
      // not a special January 6 gate; retain that exact unknown on rechecks.
      if (dateIn(source)>="2027-01-02"&&exceptions.some(e=>e.from==="2027-01-06"&&e.to==="2027-01-06"&&e.unconfirmed===true&&!e.kind)) {
        exceptions.push({from:"2027-01-06",to:"2027-01-06",kind:"entry",unconfirmed:true});
      }
      return { hours: [...first.hours.map(h => ({...h, validTo: "2027-01-12"})),
        ...later.hours.map(h => ({...h, validFrom: calendar}))],exceptions };
    },
    applyDetails(_facility, section) {
      section.reservationOnly = false;
    },
  };
}

export function winterSaunaRenewal(review) {
  return review.id === "fi-kulttuurisauna-helsinki" ? culturalSauna(review) :
    review.id === "fi-teivaan-hehku-lahti" ? teivaanHolidayRoute(review) : saunaHours(review);
}

export function finnishSaunaRoute(original, now) {
  const day=dateIn({checkedAt:now});
  if(original?.id==="fi-rantasauna-lohja" && day>="2027-01-02"){
    // The operator's dedicated venue page and its current season-pass
    // product independently publish the same exact weekly programme and
    // conflicting March 28/31 end dates. The dedicated page avoids unrelated
    // changing storefront inventory without weakening evidence boundaries.
    const prior=saunaReviews.find(r=>r.id===original.id);
    return saunaHours({...prior,website:prior.url,before:prior.url,
      url:"https://www.kolmekampusta.fi/fi/meista/tilat/kisakallion-rantasauna",
      proof:"3efb337e72667f9c161ecf433b8a4bd7112cb62f1ebd4bdda654bf310149a3fa",
      additionalPrior:[...(prior.currentPrior??[]),"183d442a70bd848888f315be2a6d013cdc07869012a8d49c9d599f7e8f654d67"],currentPrior:[]});
  }
  if(original?.id==="fi-mukkulan-kartanon-rantasaunat" && day>="2027-01-02"){
    // Current owner repeats the exact sauna closure until January 10 and
    // still advertises rental only. Never infer reopening public sessions.
    const prior=saunaReviews.find(r=>r.id===original.id);
    return saunaHours({...prior,proof:"2e948f8fc3f09664baf878e929fe38af952306dd9716f3d6fc20c8cd9de7b087",
      currentPrior:[...(prior.currentPrior??[]),"5798f5f3f5500353c7e1b5a2415354504ebf83cdb7c580bf9ec69a4adcbacf88"]});
  }
  const review = original && saunaRenewals.find(r => r.id === original.id);
  if (!review || dateIn({checkedAt: now}) < "2026-12-30") return tykkimakiJanuaryRoute(original,now);
  return review.id==="fi-saunaravintola-kuuma-tampere" ? kuumaCurrentProgramme(review) : winterSaunaRenewal(review);
}
