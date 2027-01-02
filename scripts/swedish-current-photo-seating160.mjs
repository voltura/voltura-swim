import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Current venue-bound source images visually inspected in memory; only immutable source
// digests are retained. The photographs establish ordinary seating, not separate spa lounges.
export const currentPhotoSeatingDossiers160=[
  // Current municipal pool photo corroborates the exact completed seating, image digest 3710c2691c3f5bbaeb8498360bc50d5bff6ac7fce21f1537305ec4596312b917. Architect's detail photograph of wood bench digest 5e3f6b4446e89f984c0aa5a732c740e29305a35f0da1dae42e3c5f4b53fad09f.
  {
    "facilityId": "forsgrenska-badet",
    "sectionId": "forsgrenska-badet",
    "destination": [
      "Forsgrénska badet",
      "Stockholms stad",
      "0180",
      "Forsgrénska badet",
      "Medborgarplatsen 6",
      "indoor",
      false
    ],
    "website": "https://motionera.stockholm/trana-gymma-simma/forsgrenska-badet/",
    "url": "https://www.filterstudio.se/forsgrenska-badet",
    "title": "FORSGRENSKA | FILTER STUDIO",
    "canonical": "https://www.filterstudio.se/forsgrenska-badet",
    "proof": "Badet behöver inte längre uppfylla tävlingskrav utan bara tjäna för rekreation.",
    "photo": "https://static.wixstatic.com/media/88de92_172e172c566748e6adc0972580f4143d~mv2.jpg/v1/crop/x_0,y_0,w_2378,h_1588/fill/w_980,h_654,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Forsgrenska_Badet_EF-09.jpg",
    "alt": "Forsgrenska_Badet_EF-09.jpg",
    "bytes": 261253,
    "digest": "36c4ee164044c5d9a3d214f332fb0518d56d7cbfd4681b690aff9e547c93711c",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://motionera.stockholm/trana-gymma-simma/forsgrenska-badet/",
        "Forsgrénska badet - Stockholms stad",
        "https://motionera.stockholm/trana-gymma-simma/forsgrenska-badet/",
        "Forsgrénska badet ligger mitt på Södermalm i Medborgarhuset."
      ]
    ],
    "guidance": "Inredningsarkitektens färdigställda bild från renoveringen 2020 visar fasta träbänkar i nischer längs bassängens väggar. Stadens nuvarande bild av simbassängen visar samma bänkar. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T15:19:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "delphinenbadet",
    "sectionId": "delphinenbadet",
    "destination": [
      "Delphinenbadet",
      "Actic",
      "1281",
      "Delphinenbadet",
      "Magistratsvägen 59",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/",
    "url": "https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/",
    "title": "Gym & bad på Actic Lund Delphinenbadet - Träna och simma",
    "canonical": "",
    "proof": "Actic Lund Delphinenbadet erbjuder en komplett träningsupplevelse med gym, simning, gruppträning och simskola.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/bassang-delphinenbadet-actic.jpg",
    "alt": "",
    "bytes": 1712119,
    "digest": "e281112a089a461df707497672ed31205ee90e5b2eb7a1336aa0a89859cc428b",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.afbostader.se/om-oss/nyhetsarkiv/2025/10/15/delphinenbadet-kvar-till-2027/",
        "Delphinenbadet kvar till 2027 - AF Bostäder",
        "",
        "I dag är badet en del av Actics träningsanläggning på Delphi."
      ]
    ],
    "guidance": "Actics aktuella bild visar vita stolar längs simbassängen. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning. Fastighetsägaren uppger att simhallen kommer att vara öppen som längst till 31 december 2027.",
    "checkedAt": "2027-01-02T15:15:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "stuguns-inomhusbad",
    "sectionId": "stuguns-inomhusbad",
    "destination": [
      "Inomhusbadet i Stugun",
      "Ragunda kommun",
      "2303",
      "Inomhusbadet i Stugun",
      "Gjurds väg 6",
      "indoor",
      false
    ],
    "website": "https://www.ragunda.se/upplevaochgora/badplatserochinomhusbad.1371.html",
    "url": "https://www.ragunda.se/upplevaochgora/nyheterupplevaochgora/nyhetsarkiv/badhusetistugunaroppet.5939.html",
    "title": "Badhuset i Stugun är öppet - Ragunda kommun",
    "canonical": "https://www.ragunda.se/upplevaochgora/nyheterupplevaochgora/nyhetsarkiv/badhusetistugunaroppet.5939.html",
    "proof": "Nu har vi öppet på badhuset i Stugun igen och önskar alla badgäster välkomna!",
    "photo": "https://www.ragunda.se/images/18.79547f9918ecba44e3b61/1712815528569/Badhuset_Stugun_730px.webp",
    "alt": "",
    "bytes": 193538,
    "digest": "aa27ad0c7c420d53f92d7daa7cf7c0dd9fbefa51481ba8efcc1f74d309c961f9",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.ragunda.se/upplevaochgora/badplatserochinomhusbad.1371.html",
        "Badplatser och inomhusbad - Ragunda kommun",
        "https://www.ragunda.se/upplevaochgora/badplatserochinomhusbad.1371.html",
        "Vid sporthallen på Hansåkerskolan i Stugun finns en simbassäng som är 6 x 16,5 meter (3 banor)."
      ]
    ],
    "guidance": "Kommunens namngivna bild av Stuguns badhus, återanvänd i det aktuella badutbudet, visar en vit stol på bassängdäcket. Uppgiften avser vanlig sittplats i inomhusbadet, inte separat spaavdelning. Ordinarie vårsäsong med bad börjar 14 januari.",
    "checkedAt": "2027-01-02T15:15:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "brickebackens-bad",
    "sectionId": "brickebackens-bad",
    "destination": [
      "Brickebackens bad",
      "Örebro kommun",
      "1880",
      "Brickebackens bad",
      "Björkrisvägen 18",
      "indoor",
      false
    ],
    "website": "https://www.orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/brickebackens-bad.html",
    "url": "https://www.orebro.se/kultur--fritid/kultur--sevardheter/offentlig-konst/konstverk/hopp-i.html",
    "title": "Hopp i - orebro.se",
    "canonical": "https://www.orebro.se/kultur--fritid/kultur--sevardheter/offentlig-konst/konstverk/hopp-i.html",
    "proof": "Placering: Brickebackens bad Ägare: Örebro kommun",
    "photo": "https://www.orebro.se/images/18.14c099e8187082663aa4a/1679471225093/HoppiFotoSusanneFlink.jpg",
    "alt": "Konst på vägg intill en bassäng.",
    "bytes": 907179,
    "digest": "87ba0c24c55180adc1b1f03bd4240035b9e710065126525b50c4c92668d21899",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/brickebackens-bad.html",
        "Brickebackens bad - orebro.se",
        "https://www.orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/brickebackens-bad.html",
        "I simhallen bedrivs motionssim, vattengymnastik och simskola."
      ]
    ],
    "guidance": "Kommunens dokumentation av konstverket Hopp i, med placering Brickebackens bad, visar fasta träbänkar längs bassängens vägg. Kommunens aktuella badinformation bekräftar att samma simhall används. Uppgiften avser vanlig sittyta vid bassängen, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T15:15:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "arjangs-bad-och-friskvardscenter",
    "sectionId": "arjangs-bad-och-friskvardscenter",
    "destination": [
      "Årjängs bad- och friskvårdscenter",
      "Årjängs kommun",
      "1765",
      "Årjängs bad- och friskvårdscenter",
      "Kvarnåsgatan 10",
      "indoor",
      false
    ],
    "website": "https://www.arjang.se/kommunalservice/startsida/upplevaochgora/arjangsbadochfriskvardscenter.8550.html",
    "url": "https://www.arjang.se/kommunalservice/startsida/upplevaochgora/arjangsbadochfriskvardscenter/bassangomradet.8640.html",
    "title": "Bassängområdet - Årjäng",
    "canonical": "https://www.arjang.se/kommunalservice/startsida/upplevaochgora/arjangsbadochfriskvardscenter/bassangomradet.8640.html",
    "proof": "Vår nya anläggning med toppmoderna bassänger och bastur är en en symbol för både hälsa och gemenskap.",
    "photo": "https://www.arjang.se/images/18.180fb71e19ed4285b0118cff/1784278616608/Stora%20bass%C3%A4ngen.jpg",
    "alt": "Stora bassängen, Årjängs simhall",
    "bytes": 163931,
    "digest": "2071fadb96e8feec44ebc353384fc954f82ea320b01d87934996758be978b5d6",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://peab.se/projekt/simhall-arjang/",
        "Simhall, Årjäng - Peab",
        "https://peab.se/projekt/simhall-arjang/",
        "samt relaxavdelning med bastu och bubbelpool."
      ]
    ],
    "guidance": "Kommunens aktuella bassängbild visar en lång fast kaklad sittkant längs bassängens vägg. Den slutförda byggentreprenaden beskriver också relaxavdelning med bastu och bubbelpool; kommunens aktuella bassänginventering bekräftar bastur och jacuzzi. Kontrollera aktuella villkor för eventuella separata relaxytor.",
    "checkedAt": "2027-01-02T15:15:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "jorns-badhus",
    "sectionId": "jorns-badhus",
    "destination": [
      "Jörns badhus",
      "Jörns Bad & Sport AB",
      "2482",
      "Jörns badhus",
      "Badhusgatan 4",
      "indoor",
      false
    ],
    "website": "https://jornsbadochsport.se/",
    "url": "https://jornsbadochsport.se/",
    "title": "JÖRNS BAD OCH SPORT",
    "canonical": "https://jornsbadochsport.se/",
    "proof": "Vi har en 16 meters bassäng som lämpar sig perfekt för motionssim.",
    "photo": "https://jornsbadochsport.se/wp-content/uploads/2023/02/bassang-2048x1535.jpg",
    "alt": "",
    "bytes": 458761,
    "digest": "02dcd1a43a4127f4222a7e481dda3e496698a1403f92949653d0c7af02497d28",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/jorns-badhus",
        "Jörns badhus - Skellefteå kommun",
        "https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/jorns-badhus",
        "Här kan du bada, motionsimma, basta och relaxa."
      ]
    ],
    "guidance": "Operatörens aktuella bild visar fasta träbänkar och sittplatser längs bassängens väggar. Kommunen bekräftar namngiven badanläggning och möjlighet till avkoppling. Uppgiften avser vanlig sittyta vid bassängen, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T15:10:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vastertorps-simhall",
    "sectionId": "vastertorps-simhall",
    "destination": [
      "Västertorps simhall",
      "Stockholms stad",
      "0180",
      "Västertorps simhall",
      "Personnevägen 90",
      "indoor",
      false
    ],
    "website": "https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/",
    "url": "https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/",
    "title": "Västertorps simhall - Stockholms stad",
    "canonical": "https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/",
    "proof": "Vi har en 25-metersbassäng för både motionssim och lek, en 12-meters undervisningsbassäng, ett stort gym och ett brett utbud av olika gruppträningsaktiviteter.",
    "photo": "https://motionera.stockholm/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/vastertorps-simhall.jpg?format=jpeg",
    "alt": "En bassäng i Västertorps simhall.",
    "bytes": 53260,
    "digest": "a1a4b2493439bc097d6aee6b2a680ccf26e93ff0f8695ed9eb7daf0a8a26f4be",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://monasimskola.com/vastertorps-simhall/",
        "Västertorps simhall - Monas simskola",
        "https://monasimskola.com/vastertorps-simhall/",
        "Västertorps sim- och idrottshall har en 25-metersbassäng."
      ]
    ],
    "guidance": "Stadens aktuella bild visar sittbänkar längs stora bassängens långsida. Uppgiften avser befintlig inomhushall, inte den planerade ersättningsbyggnaden eller en separat spaavdelning. Kontrollera driftstatus; den befintliga anläggningen planeras stänga under 2027.",
    "checkedAt": "2027-01-02T15:10:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "actic-friskvagen-varberg",
    "sectionId": "actic-friskvagen-varberg",
    "destination": [
      "Varmbadhuset Friskvågen",
      "Actic",
      "1383",
      "Varmbadhuset Friskvågen",
      "Strandgatan 5",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/",
    "url": "https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/",
    "title": "Gym & bad i Varberg – Actic Friskvågen",
    "canonical": "",
    "proof": "I vårt varmbadhus kan du njuta av ett avkopplande bad i vår 12,5-metersbassäng, som är temperad till 32 grader.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/92379183_Actic_Friskvagen_Varberg8-kopiera.jpg",
    "alt": "Actic Friskvågen Varberg simbassäng",
    "bytes": 889766,
    "digest": "48a8965e9fa4ce26d745c425bd1a6fb9429aac488195903303108764437cf2dd",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://visitvarberg.se/uppleva/varmbadhuset",
        "Varmbadhuset | Visit Varberg",
        "https://visitvarberg.se/uppleva/varmbadhuset",
        "Än idag kan du njuta av ett avkopplande bad i 12,5 metersbassängen som är fylld med 32 gradigt vatten."
      ]
    ],
    "guidance": "Actics aktuella bild från Varmbadhusets simbassäng visar fasta träbänkar längs båda långsidorna i det historiska bassängrummet. Uppgiften avser vanlig sittplats i inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T15:10:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "adalshallen-simhall",
    "sectionId": "adalshallen-simhall",
    "destination": [
      "Ådalshallen simhall",
      "Kramfors kommun",
      "2282",
      "Ådalshallen simhall",
      "Sporthallsgatan 1",
      "indoor",
      false
    ],
    "website": "https://www.kramfors.se/se--gora/idrott-och-motion/sim--och-idrottshallar/adalshallen.html",
    "url": "https://www.kramfors.se/se--gora/idrott-och-motion/sim--och-idrottshallar/adalshallen.html",
    "title": "Ådalshallen | Kramfors kommun",
    "canonical": "https://www.kramfors.se/se--gora/idrott-och-motion/sim--och-idrottshallar/adalshallen.html",
    "proof": "Simhallen är barnvänlig med två bassänger och ett badlandskap.",
    "photo": "https://www.kramfors.se/images/18.1c52ea031a0adc190d9931b/1790079683740/_M5D1463.webp",
    "alt": "En stor simbassäng med en jättestor badring.",
    "bytes": 61820,
    "digest": "843e7eef797ae6a3305ae3631af9a7f6d6d75e84afe550304783a031f24b5444",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.barnsemester.se/index.php?Itemid=52&id=2743&kommunit=105&option=com_attractions&view=attraktioner",
        "Ådalshallen Simhall (Barnsemester.se)",
        "",
        "Simhall i centrala Kramfors med flera bassänger och många olika möjligheter inom friskvården."
      ]
    ],
    "guidance": "Kommunens aktuella bild visar vilstolar samt vanliga stolar och bord längs stora bassängens kant. Uppgiften avser möblerad sittyta i simhallen, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T15:10:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "osmo-simhall",
    "sectionId": "osmo-simhall",
    "destination": [
      "Ösmo simhall",
      "Nynäshamns kommun",
      "0192",
      "Ösmo simhall",
      "Ösmo centrum 2",
      "indoor",
      false
    ],
    "website": "https://nynashamn.se/uppleva/se--gora/osmo-simhall",
    "url": "https://nynashamn.se/uppleva/se--gora/osmo-simhall",
    "title": "Ösmo simhall - Nynäshamns kommun",
    "canonical": "https://nynashamn.se/uppleva/se--gora/osmo-simhall",
    "proof": "Simhallen har tre olika bassänger för alla åldrar.",
    "photo": "https://nynashamn.se/images/18.68d8913919b355c84d646f9f/1767009409506/simhallen.jpg",
    "alt": "Simhall invändigt med stor bassäng",
    "bytes": 585793,
    "digest": "430dcb3aeae6e10c304751d0ac81e617689b2e062990b36622c9f372b29e2abb",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.osmosim.se/nyheter/2026-09/228-nyhetsbrev-september-2026/",
        "Nyhetsbrev september 2026",
        "",
        "ÖSS använder simhallen många timmar per vecka och det är vårt hemmavatten."
      ]
    ],
    "guidance": "Kommunens aktuella bild visar sittbänkar vid fönstren längs stora bassängen. Uppgiften avser vanlig sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T15:10:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "savar-simhall",
    "sectionId": "savar-simhall",
    "destination": [
      "Sävar simhall",
      "Umeå kommun",
      "2480",
      "Sävar simhall",
      "Drottningvägen 7B",
      "indoor",
      false
    ],
    "website": "https://www.umea.se/savarsimhall",
    "url": "https://www.umea.se/savarsimhall",
    "title": "Sävar simhall - Umeå kommun",
    "canonical": "https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/savarsimhall.4.7d7d901172bb372c5d38fd.html",
    "proof": "Sävar simhall är en familjevänlig och varm simhall som ger möjlighet till träning och avkoppling för alla.",
    "photo": "https://www.umea.se/images/18.174670ac18f90cfab9a23c7c/1716549937672/Savar%20simhall%202024.jpg",
    "alt": "Stora bassängen på Sävar simhall.",
    "bytes": 208998,
    "digest": "6e0509abdb5a8cf1eb5d0f528572acf487a87d477caebaf61342f98818e6f47d",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://kikaofika.se/aktiviteter/vasterbottens-lan/umea/savar-simhall/",
        "Sävar simhall i Umeå - Kika & Fika",
        "https://kikaofika.se/aktiviteter/vasterbottens-lan/umea/savar-simhall/",
        "Sävar simhall är ett inomhusbad som har en större bassäng (16 m) och en mindre plaskbassäng."
      ]
    ],
    "guidance": "Kommunens aktuella bild av stora bassängen visar blå och gröna stolar och bord längs bassängkanten. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:59:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hallefors-badhus",
    "sectionId": "hallefors-badhus",
    "destination": [
      "Hällefors badhus",
      "Hällefors kommun",
      "1863",
      "Hällefors badhus",
      "Idrottsvägen 5",
      "indoor",
      false
    ],
    "website": "https://www.hellefors.se/badhuset.html",
    "url": "https://www.sweco.se/projekt/hallefors-badhus/",
    "title": "Hällefors badhus - Sweco Sverige",
    "canonical": "https://www.sweco.se/projekt/hallefors-badhus/",
    "proof": "Med ett gemensamt entrérum med inglasad kafeteria har det nya badhuset kopplats samman med den ishall som redan fanns på platsen.",
    "photo": "https://www.sweco.se/wp-content/uploads/sites/3/2025/12/hallefors_badhus-3-800x564.jpg",
    "alt": "Entréhall med ledstråk i golvet mot spärrar, träpaneler, bänk samt bord och stolar.",
    "bytes": 82689,
    "digest": "4be84ab88b005f5e544780078b27468ed1ce811f9ce253701485aca94bd859aa",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hellefors.se/badhuset.html",
        "Badhus - Hällefors kommun",
        "https://www.hellefors.se/badhuset.html",
        "I hallen mellan ishallen och badhuset finnas ett kafé för badhusets och ishallens besökare."
      ]
    ],
    "guidance": "Arkitektens färdigställda bild visar bänk, bord och stolar i den gemensamma entrén. Kommunen bekräftar att kaféet här är till för badhusets och ishallens besökare. Uppgiften avser gemensam entré- och kafésittyta, inte bassängkanten eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:57:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vallmobadet",
    "sectionId": "vallmobadet",
    "destination": [
      "Vallmobadet",
      "Hallstahammars kommun",
      "1961",
      "Vallmobadet",
      "Vallmogatan 21",
      "indoor",
      false
    ],
    "website": "https://www.hallstahammar.se/kultur-och-fritid/bad/vallmobadet",
    "url": "https://www.hallstahammar.se/kultur-och-fritid/bad/vallmobadet/cafe-och-badbutik",
    "title": "Café och badbutik - Hallstahammars kommun",
    "canonical": "https://www.hallstahammar.se/kultur-och-fritid/bad/vallmobadet/cafe-och-badbutik",
    "proof": "Vallmobadets café och den lilla badbutiken har öppet när badet är öppet.",
    "photo": "https://www.hallstahammar.se/images/18.779ed0b819c47b777a256d8c/1771352725084/IM1_5551_Foto_Henrik_Mill_WEBB.jpg",
    "alt": "Fikastund",
    "bytes": 37827,
    "digest": "3d78e0de51bf2a0d72c409a07b50b007d9bb6fc3defee99db18f4b4244046f5e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hallstahammar.se/kultur-och-fritid/bad/vallmobadet",
        "Vallmobadet - Hallstahammars kommun",
        "https://www.hallstahammar.se/kultur-och-fritid/bad/vallmobadet",
        "Vallmobadet är ett litet och familjärt badhus i Kolbäck."
      ]
    ],
    "guidance": "Kommunens aktuella kafébild visar sittplatser vid ett bord och kafébeskrivningen anger att besökare kan ta en fikapaus. Uppgiften avser kaféets sittyta, inte bassängkanten eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:57:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "ornahallens-halsocenter",
    "sectionId": "ornahallens-halsocenter",
    "destination": [
      "Örnahallens Hälsocenter",
      "Hylte kommun",
      "1315",
      "Örnahallens Hälsocenter",
      "Dalgatan 1",
      "indoor",
      false
    ],
    "website": "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter/utbud/simhall",
    "url": "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter/utbud/simhall",
    "title": "Simhall | Hylte kommun",
    "canonical": "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter/utbud/simhall",
    "proof": "Den stora simbassängen har fyra banor fördelade på två banor för motionssim och två banor för lek.",
    "photo": "https://www.hylte.se/images/18.5f86f1b518a179b74e911e0/1692705470869/ornahallens-halsocenter-2023-09.jpg",
    "alt": "",
    "bytes": 180479,
    "digest": "9d49ea5068d1b41c7ef528c438a5ff2da6ed093d66a3686e6d818c56ca0e6235",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter",
        "Örnahallens Hälsocenter | Hylte kommun",
        "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter",
        "Oavsett ålder, kön och träningsbakgrund är alla hjärtligt välkomna att besöka Örnahallens Hälsocenter!"
      ]
    ],
    "guidance": "Kommunens aktuella bild av simhallens bassängkant visar träbänkar utmed fönstren. Uppgiften avser vanlig sittplats i inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:57:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hagadal-simhall",
    "sectionId": "hagadal-simhall",
    "destination": [
      "Hagadal sim- och sporthall",
      "Hultsfreds kommun",
      "0860",
      "Hagadal sim- och sporthall",
      "Sågdammsvägen 1",
      "indoor",
      false
    ],
    "website": "https://www.hultsfred.se/artikel/simhallens-oppettider/",
    "url": "https://www.hultsfred.se/artikel/simhallens-oppettider/",
    "title": "Simhallens öppettider | Hultsfreds kommun",
    "canonical": "https://www.hultsfred.se/artikel/simhallens-oppettider/",
    "proof": "Kontakt Hagadal sim- och sporthall",
    "photo": "https://www.hultsfred.se/files/2022/12/Hagadal-605x353.jpg",
    "alt": "Hagadal",
    "bytes": 69799,
    "digest": "dd903f348128af7cb856dad0d6677d1d76beb4edaaf44b025725a53a208db5b4",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hultsfred.se/artikel/kontakt/hagadal/",
        "Hagadal sim- och sporthall | Hultsfreds kommun",
        "https://www.hultsfred.se/artikel/kontakt/hagadal/",
        "Hagadals 25-meter bassäng Hagadal sim- och sporthall"
      ]
    ],
    "guidance": "Kommunens aktuella öppettidssida visar namngiven bild med flera stolar och bord längs simbassängen. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:57:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "sparbanken-nord-sport-och-simhall",
    "sectionId": "sparbanken-nord-sport-och-simhall",
    "destination": [
      "Sparbanken Nord sport- och simhall",
      "Arvidsjaurs kommun",
      "2505",
      "Sparbanken Nord sport- och simhall",
      "Stationsgatan 42",
      "indoor",
      false
    ],
    "website": "https://arvidsjaur.se/kulturfritid/anlaggningarochsporthallar/sparbankennordsportochsimhall.916.html",
    "url": "https://www.ncc.se/vara-projekt/ncc-bygger-arvidsjaur-nya-sport--och-simhall/",
    "title": "Nytt landmärke med ny sport- och simhall i Arvidsjaur | NCC",
    "canonical": "https://www.ncc.se/vara-projekt/ncc-bygger-arvidsjaur-nya-sport--och-simhall/",
    "proof": "bygget av den nya sport- och simhallen som invigdes lördag 6 december 2025",
    "photo": "https://res.cloudinary.com/adaptiveimages-ncc/image/upload/f_auto,dpr_auto,q_auto,fl_progressive/w_384,h_512,c_auto/optimizely/000160db-b892-431a-bedf-7226e2ceddcb/90331-en-arvidsjaurs-badhus-2-december-2025-37-90314.jpg",
    "alt": "En ny gemensam entré ramar in sport- och simhallen i Arvidsjaur.",
    "bytes": 32779,
    "digest": "5d76fec6e65a751bdfd732e6b60836d0b044216a22d85f64d45162c2a7d31d90",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://arvidsjaur.se/kulturfritid/anlaggningarochsporthallar/sparbankennordsportochsimhall.916.html",
        "Sparbanken Nord sport- och simhall - Arvidsjaurs Kommun",
        "https://arvidsjaur.se/kulturfritid/anlaggningarochsporthallar/sparbankennordsportochsimhall.916.html",
        "Arvidsjaurs mötesplats för bad, träning och avkoppling!"
      ]
    ],
    "guidance": "Entreprenörens färdigställda entrébild från december 2025 visar sittbänkar intill kassa och kafé med utsikt mot bassängen. Kommunen bekräftar aktuell verksamhet i samma anläggning. Uppgiften avser vanliga sittytor i gemensamma entrén, inte bassängkanten eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:53:00Z",
    "validTo": "2027-06-30"
  },
  // Hertsö completed seating independently specified in Boverket 2026 case-study PDF
  // https://www.boverket.se/globalassets/publikationer/dokument/2026/att-planera-och-gestalta-lokaler-och-anlaggningar-for-idrott---exempelsamling#page=124
  // Native bytes SHA dcf10a2fdf49143d0f18dc2fb2e561a25ca148022298677cd58520de7f20ab56, extracted p124 explicitly identifies Hertsö and approx. 25 cafe seats.
  {
    "facilityId": "hertso-badhus",
    "sectionId": "hertso-badhus",
    "destination": [
      "Hertsö badhus",
      "Luleå kommun",
      "2580",
      "Hertsö badhus",
      "Hertsötorget 2",
      "indoor",
      false
    ],
    "website": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/hertso-badhus.html",
    "url": "https://www.liljewall.se/projekt/hertso-badhus/",
    "title": "Hertsö badhus ‹ Liljewall – ett arkitektkontor i Göteborg, Stockholm & Malmö",
    "canonical": "https://www.liljewall.se/projekt/hertso-badhus/",
    "proof": "en mindre lekbassäng och ett café i den välkomnande entréhallen.",
    "photo": "https://www.liljewall.se/wp-content/uploads/2024/03/PD_250313_7913-w_2-1024x704.avif",
    "alt": "",
    "bytes": 74367,
    "digest": "4a9e11e610c93da8c139c57f4e0b39e48834f0843c1d9a0ac312d0f6a586a6f7",
    "mime": "application/octet-stream",
    "photoAttr": "src",
    "other": [
      [
        "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/hertso-badhus.html",
        "Hertsö badhus - Luleå kommun",
        "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/hertso-badhus.html",
        "Badhuset har en plaskbassäng för barn, en motionsbassäng, en multibassäng samt ett café."
      ]
    ],
    "guidance": "Arkitektens färdigställda anläggningsfoto visar flera bord och stolar i entrékaféet. Boverkets exempelstudie 2026 dokumenterar cirka 25 sittplatser där och kommunen bekräftar aktuell servering. Uppgiften avser kaféets sittyta, inte bassängkanten eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:48:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "burlovsbadet",
    "sectionId": "burlovsbadet",
    "destination": [
      "Burlövsbadet",
      "Burlövs kommun",
      "1231",
      "Burlövsbadet",
      "Badhusvägen 31",
      "indoor",
      false
    ],
    "website": "https://burlov.se/kulturfritid/burlovsbadet",
    "url": "https://www.liljewall.se/projekt/burlovsbadet/",
    "title": "Burlövsbadet ‹ Liljewall – ett arkitektkontor i Göteborg, Stockholm & Malmö",
    "canonical": "https://www.liljewall.se/projekt/burlovsbadet/",
    "proof": "Nu när allt är på plats kommer Burlövsbadet kunna ta emot 200 000 badgäster varje år.",
    "photo": "https://www.liljewall.se/wp-content/uploads/2023/10/f1209c_7bf56d6e372147bf9912b11e3b768bd9mv2-1-768x1024.avif",
    "alt": "",
    "bytes": 71317,
    "digest": "471ad8ce35b834061a37c65038d5afb60619932ee5abbbfdae9432ba0055e766",
    "mime": "application/octet-stream",
    "photoAttr": "src",
    "other": [
      [
        "https://burlov.se/kulturfritid/burlovsbadet/badetsbistro.4.5261febd17e2ec582e87fc61.html",
        "Badets bistro - Burlöv",
        "https://burlov.se/kulturfritid/burlovsbadet/badetsbistro.4.5261febd17e2ec582e87fc61.html",
        "Välkommen till badets bistro! Här kan du ta en paus från alla aktiviteter och fylla på med energi."
      ]
    ],
    "guidance": "Arkitektens färdigställda bild visar bord och stolar i badets bistro. Kommunen bekräftar att badgäster kan ta en paus i den aktuella bistron. Uppgiften avser vanlig kafésittyta, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:48:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "gammelstads-badhus",
    "sectionId": "gammelstads-badhus",
    "destination": [
      "Gammelstads badhus",
      "Luleå kommun",
      "2580",
      "Gammelstads badhus",
      "Stadsötorget 2B",
      "indoor",
      false
    ],
    "website": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/gammelstads-badhus.html",
    "url": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/gammelstads-badhus.html",
    "title": "Gammelstads badhus - Luleå kommun",
    "canonical": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/gammelstads-badhus.html",
    "proof": "I Gammelstads badhus finns flera bassänger och ett café.",
    "photo": "https://www.lulea.se/images/18.70acc4a71932eb01fe8af4a/1732529491055/G-stad-web--2.jpg",
    "alt": "",
    "bytes": 660923,
    "digest": "40a753cfd3c164b284159175acd42f24b1cb99ad2a94e510fe8b2cc304d514cb",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://visitlulea.se/destinationer/gammelstads-badhus/",
        "Gammelstads Badhus",
        "",
        "Besöksadress Stadsötorget 2B"
      ]
    ],
    "guidance": "Kommunens namngivna aktuella anläggningsbild visar flera röda bänkar vid stora bassängen. Visit Luleå bekräftar exakt anläggning. Uppgiften avser vanlig sittplats vid inomhusbadet, inte bubbelpoolens område som renoveras eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:48:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "fagerstahallen",
    "sectionId": "fagerstahallen",
    "destination": [
      "Fagerstahallen",
      "Fagersta kommun",
      "1982",
      "Fagerstahallen",
      "Risbrovägen 2",
      "indoor",
      false
    ],
    "website": "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen",
    "url": "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/sportcafeet",
    "title": "Sportcaféet",
    "canonical": "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/sportcafeet",
    "proof": "Här kan du njuta av såväl mat som dryck från både inom- och utomhusbadet samt idrottshallen.",
    "photo": "https://fagersta.se/images/18.1b36391b176339e297313913/1607418077458/FAG_KOMMUNALA_VERKSAMHETER_FAGERSTAHALLEN_03.jpg",
    "alt": "Bord och stolar inne på Sportcaféet",
    "bytes": 203080,
    "digest": "8612502db76fb382e7f17c819c7d8a19c8c747852222b0d7a7214445475ff693",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/simhall",
        "Simhall",
        "https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/simhall",
        "I Fagerstahallen kan vi erbjuda både inom- och utomhusbad."
      ]
    ],
    "guidance": "Kommunens namngivna Sportcafébild och besöksinformation visar bord och stolar i kaféet som nås från badet. Uppgiften avser kaféets sittyta för anläggningens besökare, inte bassängkanten eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:41:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "folkhalsocentrum-laholm",
    "sectionId": "folkhalsocentrum-laholm",
    "destination": [
      "Folkhälsocentrum",
      "Laholms kommun",
      "1381",
      "Folkhälsocentrum",
      "Bättringsvägen 4",
      "indoor",
      false
    ],
    "website": "https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall",
    "url": "https://laholmstidning.se/samhalle/nytt-morgoncafe-ska-skapa-gemenskap/6148",
    "title": "Nytt morgoncafé ska skapa gemenskap » laholmstidning.se",
    "canonical": "https://laholmstidning.se/samhalle/nytt-morgoncafe-ska-skapa-gemenskap/6148",
    "proof": "Här kan besökare slå sig ner för en kopp kaffe och samtal med andra",
    "photo": "https://laholmstidning.se/nonsec/media/2026/03/28786-2.jpg?w=730",
    "alt": "Maria Vacilcin, Johnny Mellberg och Leif Sunesson är trogna morgonbesökare på Folkhälsocentrum. Men fikat ihop har de inte gjort förrän nu. Foto: Johan Jönsson",
    "bytes": 96397,
    "digest": "af59675ca1443aa1bbff47f4979bb4a59dde9dd7062b9cb54741c0504b0ed6c3",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall",
        "Simhall - Laholms kommun",
        "https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall",
        "Tisdagar klockan 7-8 har vi morgoncafé hos oss på Folkhälsocentrum."
      ]
    ],
    "guidance": "Laholms kommuns aktuella besöksinformation bekräftar kaféet och morgonkaféet, vars lokala reportagebild visar besökare vid bord. Morgonkaféet har juluppehåll och startar igen vecka 3. Uppgiften avser kaféets sittyta, inte bassängkanten eller separat spaavdelning; kontrollera aktuella kafétider.",
    "checkedAt": "2027-01-02T14:41:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "karlsrobadet",
    "sectionId": "karlsrobadet",
    "destination": [
      "Karlsrobadet",
      "Eslövs kommun",
      "1285",
      "Karlsrobadet",
      "Västergatan 54",
      "indoor",
      false
    ],
    "website": "https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/",
    "url": "https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/",
    "title": "Karlsrobadet — Eslövs kommun",
    "canonical": "https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/",
    "proof": "På Karlsrobadet finns något för hela familjen.",
    "photo": "https://eslov.se/wp-content/uploads/karlsrobadet-simhall-3-1024x681.webp",
    "alt": "Stora inomhusbassängen",
    "bytes": 117978,
    "digest": "47da83582bc1409c933de8c9d304d7a9aefb8a00e76ce789c6b1a6dfa8d32d06",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.actic.se/hitta-gym/gym-i-eslov/eslov-karlsrobadet/",
        "Gym & bad i Eslöv - Actic Karlsrobadet",
        "",
        "Som medlem får du även tillgång till bad och simträning"
      ]
    ],
    "guidance": "Kommunens aktuella namngivna bild av stora inomhusbassängen visar en lång läktare utmed bassängsidan. Omklädningsrum och en större relaxavdelning byggs om; uppgiften avser befintlig läktare vid motionsbassängen, inte den kommande spaavdelningen.",
    "checkedAt": "2027-01-02T14:41:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "medley-nacka-simhall",
    "sectionId": "medley-nacka-simhall",
    "destination": [
      "Nacka simhall",
      "Medley",
      "0182",
      "Nacka simhall",
      "Griffelvägen 11",
      "indoor",
      false
    ],
    "website": "https://www.medley.se/nacka-simhall/",
    "url": "https://www.medley.se/nacka-simhall/bad/",
    "title": "Bad i Nacka – Medley",
    "canonical": "https://www.medley.se/nacka-simhall/bad/",
    "proof": "Välkommen att bada och simma hos oss på Nacka simhall.",
    "photo": "https://cdn.medley.se/uploads/c1af7c9c-f26c-41d5-a991-b9787f8cf63d__36ff3d2ec6e42fc137394a0d206c6d1b807d36e7.jpeg",
    "alt": "null",
    "bytes": 417510,
    "digest": "baf84fddf80fc1b426aab4db47c90db2f9ba0ccb1b5b1cf5ca99e54d890d52e2",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/",
        "Nacka simhall | Nacka kommun",
        "https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/",
        "Simhallen drivs på uppdrag av Nacka kommun av företaget Medley."
      ]
    ],
    "guidance": "Medleys aktuella namngivna Nacka-badgalleri visar en lång träbänk utmed glasväggen vid undervisningsbassängen; samma rum syns med sittande badgäst i en andra operatörsbild. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:35:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "ojeby-simhall",
    "sectionId": "ojeby-simhall",
    "destination": [
      "Öjeby simhall",
      "Piteå kommun",
      "2581",
      "Öjeby simhall",
      "Norra Björklundavägen 4",
      "indoor",
      false
    ],
    "website": "https://www.pitea.se/invanare/fritid-kultur/pitea-simhallar/ojeby-simhall/",
    "url": "https://www.pitea.se/invanare/fritid-kultur/pitea-simhallar/ojeby-simhall/ojebyns-bassanger/",
    "title": "Öjebyns bassänger - Öjeby Simhall",
    "canonical": "",
    "proof": "Stora bassängen Bassängens mått 10 x 25 m",
    "photo": "https://www.pitea.se/globalassets/tester/webbredaktorer/hanna-widman/ojeby-simhall-800x334.jpg",
    "alt": "Stora bassängen",
    "bytes": 159452,
    "digest": "0d188d27edfe3554721cc5017bda2b7a02b21cf84e8e4f719aa83d2af0ea6eb1",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://visitpitea.se/produkter/actic-pitea-ojebyns-simhall/",
        "Actic Piteå Öjebyns Simhall - Visit Piteå",
        "https://visitpitea.se/produkter/actic-pitea-ojebyns-simhall/",
        "Välkommen till Öjeby simhall samt Actic gym och träningslokaler."
      ]
    ],
    "guidance": "Kommunens namngivna bild visar flera fåtöljer och bord längs fönstren vid stora bassängen. Aktuell turistinformation bekräftar samma simhall. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:32:45Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "munksunds-simhall",
    "sectionId": "munksunds-simhall",
    "destination": [
      "Munksunds simhall",
      "Piteå kommun",
      "2581",
      "Munksunds simhall",
      "Munksundsvägen 44",
      "indoor",
      false
    ],
    "website": "https://www.pitea.se/invanare/fritid-kultur/pitea-simhallar/munksunds-simhall/",
    "url": "https://www.pitea.se/invanare/fritid-kultur/pitea-simhallar/munksunds-simhall/munksunds-bassanger/",
    "title": "Munksunds bassänger - Munksunds simhall",
    "canonical": "",
    "proof": "Munksund simhall har en bassäng",
    "photo": "https://www.pitea.se/link/e9337384ec3c453abaa39188daba8a1f.aspx?width=800&height=334",
    "alt": "Munksunds bassäng",
    "bytes": 112020,
    "digest": "2a4d366596ae4ce15455eeee9bd6d8aec14b02d87b4a6a18264e58f22d697104",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://visitpitea.se/produkter/munksunds-simhall/",
        "Munksunds Simhall - Visit Piteå",
        "https://visitpitea.se/produkter/munksunds-simhall/",
        "Förutom vanligt allmänt bad kan vi erbjuda vattengymnastik"
      ]
    ],
    "guidance": "Kommunens namngivna bild visar bänkar längs fönstren vid simbassängen. Aktuell turistinformation bekräftar samma simhall och allmänt bad. Uppgiften avser vanliga sittplatser vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:32:45Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "medley-fjaras-simhall",
    "sectionId": "medley-fjaras-simhall",
    "destination": [
      "Fjärås Simhall",
      "Medley",
      "1384",
      "Fjärås Simhall",
      "Klövervägen 1",
      "indoor",
      false
    ],
    "website": "https://www.medley.se/fjaras-simhall/",
    "url": "https://www.medley.se/fjaras-simhall/bad/",
    "title": "Badupplevelser & vattenattraktioner i Fjärås – Medley",
    "canonical": "https://www.medley.se/fjaras-simhall/bad/",
    "proof": "Välkommen att bada och simma hos oss i Fjärås Simhall & Gym.",
    "photo": "https://cdn.medley.se/uploads/470fc9ae-1e24-43a3-97c2-bc19f5b60ff4__81a73f975d6671f76f8289edeef71503baded9a3.jpeg",
    "alt": "Bild på en stor bassäng, tagen från långsidan så man ser avskiljarna i vatten",
    "bytes": 115544,
    "digest": "38b17fd0080c95411a0cf7d9a996d1785f998020af5ddb795bc89e6c13e75964",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://kungsbacka.se/uppleva-och-gora/motion-och-friluftsliv/simhallar-och-badhus",
        "Simhallar och badhus | Kungsbacka kommun",
        "https://kungsbacka.se/uppleva-och-gora/motion-och-friluftsliv/simhallar-och-badhus",
        "Både Kungsbacka badhus och Fjärås simhall drivs av den privata entreprenören Medley AB."
      ]
    ],
    "guidance": "Medleys aktuella bild visar bord och stolar bakom motionsbassängen. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:31:45Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "medley-lidingo-simhall",
    "sectionId": "medley-lidingo-simhall",
    "destination": [
      "Lidingö Simhall",
      "Medley",
      "0186",
      "Lidingö Simhall",
      "Brostugevägen 4",
      "indoor",
      false
    ],
    "website": "https://www.medley.se/lidingo-simhall/",
    "url": "https://k-m.se/2025/09/01/lidingo-simhall/",
    "title": "Lidingö simhall har invigts! - Kåver & Mellin",
    "canonical": "https://k-m.se/2025/09/01/lidingo-simhall/",
    "proof": "I lördags den 30 augusti invigdes Lidingö simhall.",
    "photo": "https://k-m.se/wp-content/uploads/2025/09/1756104659789-1009x1024.jpg",
    "alt": "",
    "bytes": 211578,
    "digest": "353415e83eec390cf8e26023ad2e1af8c80b16141e5bb392f14be092d38077b9",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.medley.se/lidingo-simhall/bad/",
        "Badupplevelser & vattenattraktioner på Lidingö – Medley",
        "https://www.medley.se/lidingo-simhall/bad/",
        "när du behöver en paus från vattenlek finns det café för att stilla hungern och bastu för att koppla av och njuta av värme."
      ]
    ],
    "guidance": "Huvudkonstruktörens färdigställda anläggningsbild från invigningen visar bord och stolar vid kafé och reception; Medley bekräftar aktuellt kafé för paus från badet. Uppgiften avser kaféets sittyta, inte bassängkanten eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:31:45Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "medley-tyreso-aquarena",
    "sectionId": "medley-tyreso-aquarena",
    "destination": [
      "Tyresö Aquarena",
      "Medley",
      "0138",
      "Tyresö Aquarena",
      "Simgatan 2",
      "indoor",
      false
    ],
    "website": "https://www.medley.se/tyreso-aquarena/",
    "url": "https://www.hemso.se/projekt/tyreso-aquarena/",
    "title": "Tyresö Aquarena - Hemsö",
    "canonical": "https://www.hemso.se/projekt/tyreso-aquarena/",
    "proof": "Badhuset i Tyresö är utvecklat och ägs av Hemsös samarbetspartner Tagebad.",
    "photo": "https://www.hemso.se/content/uploads/2023/07/Tyreso-Aquarena-1.webp",
    "alt": "",
    "bytes": 178796,
    "digest": "641e9dd75f0d563d5384cfd3db00fc60ea9d4ee4438bb7652127c5271c597142",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.medley.se/tyreso-aquarena/bad/",
        "Badupplevelser & vattenattraktioner i Tyresö – Medley",
        "https://www.medley.se/tyreso-aquarena/bad/",
        "Välkommen att bada och simma hos oss i Tyresö Aquarena."
      ]
    ],
    "guidance": "Fastighetsaktörens anläggningsfoto visar flera bord och stolar utmed fönstren vid inomhusbadet; nuvarande operatör bekräftar samma namngivna familjebad. Uppgiften avser vanlig möblerad sittyta, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:31:45Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "actic-uppsala-centralbadet",
    "sectionId": "actic-uppsala-centralbadet",
    "destination": [
      "Actic Centralbadet Uppsala",
      "Actic",
      "0380",
      "Actic Centralbadet Uppsala",
      "S:t Persgatan 4",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/",
    "url": "https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/",
    "title": "Bad på Actic Uppsala Centralbadet - Simning & avkoppling",
    "canonical": "",
    "proof": "På Actic Uppsala Centralbadet kombineras träning och avkoppling i en vacker miljö med utsikt över centrala Uppsala.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/Actic_centralbadet_bassang.jpg",
    "alt": "Träna och simma på Actic Centralbadet i Uppsala",
    "bytes": 766897,
    "digest": "08e915c86b38658c9cd61de0a33b55c1fce675c66e5d39af211f431a963458f7",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.uaf.se/hyresfastigheter/st-persgatan-2-4",
        "S:t Persgatan 2-4 - UAF - Uppsala Akademiförvaltning",
        "",
        "Centralbadet byggdes 1912 som ett exklusivt badhus med många badmöjligheter"
      ]
    ],
    "guidance": "Actics officiella bild visar flera liggstolar, bord och stolar vid motionsbassängen. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "askims-simhall",
    "sectionId": "askims-simhall",
    "destination": [
      "Askims simhall",
      "Göteborgs Stad",
      "1480",
      "Askims simhall",
      "Gärdesvägen 5",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/askimssimhall",
    "url": "https://goteborg.se/wps/portal/enheter/askims-simhall",
    "title": "Askims simhall - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a2015530171015",
    "proof": "Här finns en 25-metersbassäng och en grundare undervisningsbassäng.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/b8895ba2-c20b-4fff-a697-270fef1e29c3/items/ba15bd71-1e93-4150-9f49-6b6e15b66a53/renditions/37bfe977-8117-4ab1-9e2c-dee3c42fa0fa?binary=true",
    "alt": "Bassäng med stilla vatten. I bakgrunden syns glasfönster och en till bassäng bakom.",
    "bytes": 27579,
    "digest": "9ab138b75644f65014b77d4ede15be4dc0b4a8ad2bc3ff3e918510af7d85298e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.brucestudios.com/studio/askims-simhall-393",
        "Askims simhall | Bruce Studios",
        "https://www.brucestudios.com/studio/askims-simhall-393",
        "Gärdesvägen 5, 436 51 Hovås, Sweden"
      ],
      [
        "https://goteborg.se/wps/portal/enheter/askims-simhall/infor-ditt-besok/sa-funkar-det-hos-oss",
        "Så funkar det hos oss - Askims simhall - Göteborgs Stad",
        "https://goteborg.se/wps/portal?uri=gbglnk%3a20251113141827686",
        "Du kan även ta med dig egen fika som du kan äta antingen i simhallen eller till höger om receptionen."
      ]
    ],
    "guidance": "Göteborgs Stads aktuella bassängbild visar en bänk vid undervisningsbassängen. Kommunen anger dessutom att egen fika får ätas i simhallen eller vid receptionen. Uppgiften avser befintlig simhalls vanliga sittyta, inte den nya planerade simhallen eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "arena-skovde",
    "sectionId": "arena-skovde-barnbassang",
    "destination": [
      "Arena Skövde",
      "Skövde kommun",
      "1496",
      "Barnbassäng",
      "Egnells väg 1",
      "indoor",
      false
    ],
    "website": "https://www.arenaskovde.se/bad--simning/barnbassang/",
    "url": "https://www.arenaskovde.se/bad--simning/barnbassang/",
    "title": "Barnbassäng",
    "canonical": "",
    "proof": "Barnbassäng Om barnbassängen Öppettider",
    "photo": "https://www.arenaskovde.se/globalassets/kakelblocksbilder/1170x350px/1170x350px_barnbassang1_2204.png",
    "alt": "Barnbassängen",
    "bytes": 810369,
    "digest": "a10350ee3bd2c758e740edf4147036451f204d20b1c6a80a640187d9c644b079",
    "mime": "image/png",
    "photoAttr": "src",
    "other": [
      [
        "https://www.arenaskovde.se/bad--simning/barnbassang/om-barnbassangen/",
        "Om Barnbassängen",
        "",
        "Vår barnbassäng är anpassad för mindre barn med ett vattendjup på 70 cm till 90 cm."
      ],
      [
        "https://skovdess.web.sportadmin.se/start/?ID=74794",
        "Skövde Simsällskap — Skövde Simsällskap",
        "https://www.skovdess.com/",
        "Efter sportlovet 2027 kommer det att ske en del förändringar i vår verksamhet då Arena Skövde bad stänger för en omfattande renovering."
      ],
      [
        "https://www.arenaskovde.se/nyheter1/renovering-pa-arena-skovde/",
        "Renovering på Arena Skövde - besöksinformation",
        "",
        "22 februari 2027: Hela Arena Skövde Bad stänger för renovering"
      ]
    ],
    "guidance": "Arena Skövdes aktuella bild av den tidigare undervisningsbassängen, nu Barnbassäng, visar flera stolar vid bassängen. Uppgiften gäller denna sektion före den aviserade helrenoveringsstängningen den 22 februari 2027, inte separat spa eller andra bassänger.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-02-21"
  },
  {
    "facilityId": "badhuset-kaskad",
    "sectionId": "badhuset-kaskad",
    "destination": [
      "Badhuset Kaskad",
      "Marks kommun",
      "1463",
      "Badhuset Kaskad",
      "Varbergsvägen 4",
      "indoor",
      false
    ],
    "website": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "url": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "title": "Badhuset Kaskad | Marks kommun",
    "canonical": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "proof": "Ett badhus som passar alla åldrar – här kan du simma, träna, leka, koppla av i bubbelpoolen, fika och fira med ett plaskande roligt badkalas.",
    "photo": "https://www.mark.se/images/200.5066d17419ddcab88001a5ae/1777555490318/(2)%20IMG_8117.jpg",
    "alt": "Vattengympa i bassängen",
    "bytes": 79710,
    "digest": "473319601fc9735303a54f36636342ff2ca1da89ef3886ef5a8e5c9c4780585f",
    "mime": "image/jpeg",
    "photoAttr": "data-src",
    "other": [
      [
        "https://swimtec.se/projekt/badhuset-kaskad/",
        "Badhuset Kaskad – Swimtec",
        "https://swimtec.se/projekt/badhuset-kaskad/",
        "ytterligare en 25 meters bassäng och en varmbassäng med höj-och sänkbar botten."
      ]
    ],
    "guidance": "Marks kommuns aktuella bild av vattengympa på Kaskad visar en lång bänk vid bassängen. Kommunen anger också möjlighet till fika. Uppgiften avser vanlig sittyta vid inomhusbadet, utan att ange en viss terapibassäng eller separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "gih-badet",
    "sectionId": "gih-badet",
    "destination": [
      "GIH-badet",
      "Stockholms stad",
      "0180",
      "GIH-badet",
      "Drottning Sofias Väg 20",
      "indoor",
      false
    ],
    "website": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "url": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "title": "GIH-badet - Stockholms stad",
    "canonical": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "proof": "GIH-badet erbjuder bland annat motionssimning, lek, simskola, vattengymnastik och hopp från 1-meters och 3-meters sviktbrädor",
    "photo": "https://motionera.stockholm/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/gih-badet/gih-badet.jpg?format=jpeg",
    "alt": "En av GIH-badets bassänger.",
    "bytes": 159924,
    "digest": "0740de959b476e76130ac7c296cba6c8f83d6fb449866f4600a7d728ed0473af",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.akademiskahus.se/campus--fastigheter/stockholm/campus-gih/",
        "Campus GIH | Akademiska Hus",
        "",
        "På campus finns GIH-badet, en gemensam sim- och rekreationshall för både GIH och allmänheten."
      ]
    ],
    "guidance": "Stockholms Stads officiella bassängbild visar fasta trappstegsformade sittplatser längs en långsida och stolar vid de motsatta fönstren. Uppgiften avser vanlig sittyta och läktare i simhallen, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },

  {
    "facilityId": "hannabadet",
    "sectionId": "hannabadet",
    "destination": [
      "Hannabadet",
      "Markaryds kommun",
      "0767",
      "Hannabadet",
      "Hannabadsvägen 2",
      "indoor",
      false
    ],
    "website": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "url": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "title": "Hannabadet - Markaryd",
    "canonical": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "proof": "Hannabadet i Markaryd är en välkomnande mötesplats för bad, lek och motion.",
    "photo": "https://www.markaryd.se/images/200.44f414b916699f299a98224f/1540751330136/(2)%20Hannabadet.JPG",
    "alt": "Bild",
    "bytes": 134916,
    "digest": "e47c3190ae54798a98c32a213a11a79fdbf66c85c20ce2eaa86fbd2a8471f1cd",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.markarydssimsallskap.se/trana-med-oss/",
        "Träna med oss – Markaryds simsällskap",
        "https://www.markarydssimsallskap.se/trana-med-oss/",
        "Hannabadet i Markaryd"
      ]
    ],
    "guidance": "Markaryds kommuns aktuella besöksartikel visar stolar vid motionsbassängen, längs bassängdäckets ena sida. Uppgiften avser vanlig sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "herrljunga-sportcenter",
    "sectionId": "herrljunga-sportcenter",
    "destination": [
      "Herrljunga Sportcenter",
      "Herrljunga kommun",
      "1466",
      "Herrljunga Sportcenter",
      "Östra Parkgatan",
      "indoor",
      false
    ],
    "website": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "url": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "title": "Simma och träna - Herrljunga kommun",
    "canonical": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "proof": "Det finns ett trevligt café med enklare förtäring samt ett gym med möjlighet till gruppträning.",
    "photo": "https://www.herrljunga.se/images/18.366b317d16393e904c17ef/1528791391907/Vimplar%20simhall",
    "alt": "",
    "bytes": 211520,
    "digest": "e4a289b2d58d3994a418c3d383780698c1a1eb8279eee17b5aeca8b2f6d09172",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://demo.vgregion.se/herrljunga/produkter/herrljunga-sportcenter/",
        "Herrljunga Sportcenter",
        "https://demo.vgregion.se/herrljunga/produkter/herrljunga-sportcenter/",
        "Vattengymnastik, simskolor, babysim samt skolbad är några av de verksamheter som erbjuds i simhallen."
      ]
    ],
    "guidance": "Herrljunga kommuns aktuella simhallsbild visar flera röda stolar och bord vid bassängen. Kommunen anger dessutom ett café. Uppgiften avser vanlig besökssittyta i inomhusbadet, inte separat spaavdelning eller sporthallsläktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hoforshallens-simhall",
    "sectionId": "hoforshallens-simhall",
    "destination": [
      "Hoforshallen simhall",
      "Hofors kommun",
      "2104",
      "Hoforshallen simhall",
      "Göklundsvägen 8",
      "indoor",
      false
    ],
    "website": "https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "url": "https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "title": "Hoforshallen Simhall - Hofors kommun",
    "canonical": "https://www.hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "proof": "Öppettider och priser i hoforshallen",
    "photo": "https://hofors.se/images/18.1134465318a404f36751662/1694674253952/interna+nyheter+start2.jpg",
    "alt": "Hofors kommun",
    "bytes": 491904,
    "digest": "223304d7cecc8ad6c34c04f51cb23b111d18277000e7d75e1c29f7355f298bf4",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://gastrikland.se/sv/hoforshallen",
        "Hoforshallen | Gästriklands besöksnäring",
        "https://gastrikland.se/sv/hoforshallen",
        "Förutom 25 m. inomhusbassäng, barnbassänger, bubbelpool och café"
      ]
    ],
    "guidance": "Hofors kommuns aktuella simhallsbild visar sittgrupper med stolar och bord vid motionsbassängen. Gästriklands besöksinformation bekräftar att café ingår i badanläggningen. Uppgiften avser vanlig sittyta i simhallen, inte separat spa eller sporthallens läktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "korsavads-simhall",
    "sectionId": "korsavads-simhall",
    "destination": [
      "Korsavads simhall",
      "Simrishamns kommun",
      "1291",
      "Korsavads simhall",
      "Backgatan 50",
      "indoor",
      false
    ],
    "website": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "url": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "title": "Korsavads simhall - Simrishamns kommun",
    "canonical": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "proof": "Korsavad simhall är inrymt i Korsavadshallen. Här finns en 25-meterssbassäng samt en undervisningsbassäng, båda inomhus.",
    "photo": "https://www.simrishamn.se/images/200.403166311a01f5f1aa81c2ca/1787552701193/Korsavadshallen_Simrishamn_fotograf_Kentaroo_Tryman.jpg",
    "alt": "Korsavads simhall. Fotograf  Kentaroo Tryman.",
    "bytes": 122125,
    "digest": "0064ec9dcdbe2719532a2a458e3132a3106826d53baa54bc6badfbbb9225a058",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.osterlensim.se/start/?ID=382898",
        "Föreningen Österlen-Sim — Mer om Österlen Sim",
        "https://www.osterlensim.se/start/?ID=382898",
        "Vår verksamhet bedrivs i Korsavads simhall i Simrishamn"
      ]
    ],
    "guidance": "Simrishamns kommuns aktuella namngivna bild av Korsavads simhall visar stolar vid den stora bassängens bortre del. Uppgiften avser vanlig sittyta i simhallen, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "kristiansborgsbadet",
    "sectionId": "kristiansborgsbadet",
    "destination": [
      "Kristiansborgsbadet",
      "Actic",
      "1980",
      "Kristiansborgsbadet",
      "Vallgatan 8",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/",
    "url": "https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/",
    "title": "Gym & bad på Actic Kristiansborgsbadet - Träna och simma",
    "canonical": "",
    "proof": "Actic Västerås Kristiansborgsbadet erbjuder en komplett träningsupplevelse.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/9032_Actic_Kristiansborgsbadet_ny-scaled.jpg",
    "alt": "",
    "bytes": 1340678,
    "digest": "1589fe62657c34400fcfb77946b981508767bf8b06a15d152e4aedd18f609f60",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hemso.se/projekt/kristiansborgsbadet/",
        "Kristiansborgsbadet - Hemsö",
        "https://www.hemso.se/projekt/kristiansborgsbadet/",
        "Den 25 meter långa simbassängen, som på den djupaste delen var 3,8 meter, har grundats upp och är nu genomgående 1,4 meter djup."
      ]
    ],
    "guidance": "Actics aktuella bild av Kristiansborgsbadet visar fasta sittplatser i flera rader längs en långsida och liggstolar vid fönstren. Uppgiften gäller motionsbadets vanliga sittyta och läktare, inte det separat drivna romerska spaet.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "larslunda-simhall",
    "sectionId": "larslunda-simhall",
    "destination": [
      "Larslunda simhall",
      "Strängnäs kommun",
      "0486",
      "Larslunda simhall",
      "Arenavägen 10",
      "indoor",
      false
    ],
    "website": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "url": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "title": "Larslunda simhall - Strängnäs kommun",
    "canonical": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "proof": "I direkt anslutning till entrén finns det ett kafé och möjlighet att sitta ner.",
    "photo": "https://www.strangnas.se/images/18.63c2878d19c47c88a1435b1d/1771238941106/mfp_55565cf6ffdc48789760db71a9922ca7_Larslunda+simhall_kaf%25C3%25A9_fotoLina%25C3%2596stling_1.jpg",
    "alt": "Bild från cafeterian i simhallen",
    "bytes": 373259,
    "digest": "ffdaa49c039e2ed717cd683ff115d6521f2ea7120c198d24ac3a99a9d845b73e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://tarasljusdesign.se/projekt/larslunda-simhall",
        "Larslunda Simhall | Taras Ljusdesign",
        "https://tarasljusdesign.se/projekt/larslunda-simhall",
        "Larslunda Simhall i Strängnäs är en modern badanläggning med 25-metersbassäng"
      ]
    ],
    "guidance": "Strängnäs kommun anger möjlighet att sitta ner vid kaféet vid Larslunda simhalls entré. Den namngivna kommunbilden visar badgäster vid flera möblerade bord. Uppgiften avser vanlig besökssittyta vid caféet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "ljungandalens-bad-och-sport",
    "sectionId": "ljungandalens-bad-och-sport",
    "destination": [
      "Ljungandalens Bad & Sport",
      "Ånge kommun",
      "2260",
      "Ljungandalens Bad & Sport",
      "Badhusvägen 9",
      "indoor",
      false
    ],
    "website": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "url": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "title": "Ljungandalens Bad & Sport - Ånge kommun",
    "canonical": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "proof": "Simhall med inomhusbad, 25 x 8 meter, småbarnspooler samt varmpool, trampoliner, rutschkana.",
    "photo": "https://invanare.ange.se/images/18.26cd2d8417c025238a5d6b09/1632989552440/Ljungandalens%20bad%20&%20sport.jpg",
    "alt": "Interiörbild badhuset.",
    "bytes": 118904,
    "digest": "0341f6e171756b3a29e1c1be80e1146ca7825dbd0802252d6a193d881f23660c",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.fritidsbanken.se/fritidsbank/ange/",
        "Ånge - Fritidsbanken",
        "",
        "Välkommen till Fritidsbanken Ånge som är beläget i Ljungadalens Bad&Sport i Fränsta."
      ]
    ],
    "guidance": "Ånge kommuns officiella bild av Ljungandalens badhus visar fasta sittplatser i flera nivåer och stolar vid motionsbassängen. Uppgiften gäller vanlig sittyta vid badet, inte en separat spaavdelning eller den angränsande sporthallen.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hammarbadet",
    "sectionId": "hammarbadet",
    "destination": [
      "Hammarbadet",
      "Göteborgs Stad",
      "1480",
      "Hammarbadet",
      "Hammarkulletorget 63",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/hammarbadet",
    "url": "https://goteborg.se/wps/portal/enheter/hammarbadet",
    "title": "Hammarbadet - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a201561105226",
    "proof": "Hammarbadet ligger på Hammarkulletorget.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/80ba84bd-fa68-4023-b238-77e168ff6c5e/items/b362b289-cdfd-44be-bafe-ec7d054cece0/renditions/88a852ca-9c09-4ba2-a635-a958db1cdf41?binary=true",
    "alt": "Bassängen i Hammarbadet. Vattnet är stilla. I bakgrunden syns stora fönster och många växter längs dem.",
    "bytes": 22859,
    "digest": "9e3c8b7699e3b787476bee8556a5cb286b82b22e4b4e568cdeb1f2876b1c75ed",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.goteborg.com/guider/nordostra-goteborg",
        "Nordöstra Göteborg – kulturliv och vildmark",
        "https://www.goteborg.com/guider/nordostra-goteborg",
        "Hammarbadet i Hammarkullen är en vacker simhall med en bassäng för både vuxna och barn."
      ]
    ],
    "guidance": "Göteborgs Stads namngivna fotografi av Hammarbadets bassäng visar lång fast bänk längs fönstren med växter. Uppgiften avser ordinarie sittyta för badgäster under respektive tillträdesvillkor, inte en separat spaavdelning eller fri tillgång till bassängen.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "karra-simhall",
    "sectionId": "karra-simhall",
    "destination": [
      "Kärra simhall",
      "Göteborgs Stad",
      "1480",
      "Kärra simhall",
      "Kärra Centrum 20",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/karrasimhall",
    "url": "https://goteborg.se/wps/portal/enheter/karra-simhall",
    "title": "Kärra simhall - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a201552383235",
    "proof": "Kärra simhall ligger i Kärra centrum. Här kan du simträna, träna på gym och bada bastu.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/c3d2852f-0720-4a67-a12d-c29f178feb3d/items/c6257325-e99d-4fc9-ae2c-c9e8734cd0cc/renditions/0f97d5f3-f530-43f2-9f67-575594ac0fb0?binary=true",
    "alt": "Bassängen i Kärra simhall sedd från ett hörn. I förgrunden syns en plint och handtag till trappan ner i bassängen. Vattnet är stilla.",
    "bytes": 23613,
    "digest": "dbd5e43c6081263212eca3d52cb35496131c3ba309157521f551e308f5c6184f",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.brucestudios.com/studio/karra-simhall-395",
        "Kärra simhall | Bruce Studios",
        "https://www.brucestudios.com/studio/karra-simhall-395",
        "Kärra centrum 20, 425 34 Hisings Kärra, Sweden"
      ]
    ],
    "guidance": "Göteborgs Stads aktuella bild av Kärra simhall visar fasta bänkar längs bassängdäckets vägg. Uppgiften avser vanlig sittyta vid badet, inte separat spaavdelning eller sporthallens läktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },

  {
    "facilityId": "helsingborg-simhallsbadet",
    "sectionId": "helsingborg-simhallsbadet",
    "destination": [
      "Simhallsbadet",
      "Actic",
      "1283",
      "Simhallsbadet",
      "Södergatan 60",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/",
    "url": "https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/",
    "title": "Gym & Simhall | Actic Simhallsbadet Helsingborg",
    "canonical": "",
    "proof": "Centralt belagt i Helsingborg hittar ni Actic Simhallsbadet.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/simhallsbadet_helsingborg.jpg",
    "alt": "Träna och simma på Actic Helsingborg Simhallsbadet",
    "bytes": 1334883,
    "digest": "2940fbea8e73ddd8607515e22bd35cb7ec5d6c20b06dd3abc8f279aebb1554be",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/simhallsbadet/",
        "Simhallsbadet | Helsingborg.se",
        "https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/simhallsbadet/",
        "Badet har en 25 meter lång bassäng, undervisningsbassäng samt barnbassäng."
      ]
    ],
    "guidance": "Actics officiella fotografi av Simhallsbadet i Helsingborg visar fasta trappstegsformade sittplatser på båda långsidorna och bord och stolar vid bassängen. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "larkans-familjebad",
    "sectionId": "larkans-familjebad",
    "destination": [
      "Lärkans familjebad",
      "Sala kommun",
      "1981",
      "Lärkans familjebad",
      "Sportfältsgatan 4",
      "indoor",
      false
    ],
    "website": "https://www.sala.se/info/14135",
    "url": "https://www.sala.se/info/14135",
    "title": "Lärkans familjebad - Kultur och fritidskontoret - Sala kommun",
    "canonical": "",
    "proof": "I receptionen kan du köpa fika, glass och lättare förtäring.",
    "photo": "https://www.sala.se/resources/files/9128_Actic_Larkan_Sala_14(1).JPG",
    "alt": "",
    "bytes": 324895,
    "digest": "abdebc5cf5140e728798b01d19b0f1b31d426860aa77612d2a966d1934424823",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://hemtillsala.se/ContactOther?category=33889&id=34079",
        "Lärkans familjebad - Välkommen hem till Sala",
        "",
        "Här finns en 25-metersbassäng med banor reserverade för motionssim."
      ]
    ],
    "guidance": "Sala kommuns aktuella bild av Lärkans familjebad visar bänkar och stolar vid bassängdäcket. Uppgiften avser vanlig sittyta i simhallen; kommunen anger dessutom fika i receptionen. Separat spaavdelning är inte bekräftad.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "lycksele-simhall",
    "sectionId": "lycksele-simhall",
    "destination": [
      "Lycksele simhall",
      "Lycksele kommun",
      "2481",
      "Lycksele simhall",
      "Norra Torggatan 11",
      "indoor",
      false
    ],
    "website": "https://www.lyckselesimhall.se/",
    "url": "https://www.lyckselesimhall.se/",
    "title": "Start",
    "canonical": "",
    "proof": "På Lycksele Simhall finns något för alla.",
    "photo": "https://www.lyckselesimhall.se/uploads/1/3/4/0/134092314/dsc-1564.jpg",
    "alt": "",
    "bytes": 91068,
    "digest": "771ebd341fdda61052a8ccb8c38db1cd6493123c137643799b372dd8bf79d93b",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.lycksele.se/kommun/kultur-och-fritid/bad-och-simhall/lycksele-simhall/",
        "Lycksele simhall",
        "https://www.lycksele.se/kommun/kultur-och-fritid/bad-och-simhall/lycksele-simhall/",
        "Vår simhall har en stor bassäng, barnbassäng och ett bubbelbad."
      ]
    ],
    "guidance": "Lycksele simhalls officiella aktuella bild visar flera bord och stolar vid motionsbassängen. Uppgiften avser vanlig sittyta i inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "mora-simhall",
    "sectionId": "mora-simhall",
    "destination": [
      "Mora simhall",
      "Mora kommun",
      "2062",
      "Mora simhall",
      "Skeppshusvägen 4",
      "indoor",
      false
    ],
    "website": "https://morakommun.se/uppleva-och-gora/idrott-motion-och-aktiviteter/hallar-och-idrottsanlaggningar/mora-simhall/om-mora-simhall.html",
    "url": "https://morakommun.se/uppleva-och-gora/idrott-motion-och-aktiviteter/hallar-och-idrottsanlaggningar/mora-simhall/om-mora-simhall.html",
    "title": "Om Mora simhall - Mora kommun",
    "canonical": "https://morakommun.se/uppleva-och-gora/idrott-motion-och-aktiviteter/hallar-och-idrottsanlaggningar/mora-simhall/om-mora-simhall.html",
    "proof": "Simhallen erbjuder aktiviteter, morgonbad, djupvattenbassäng, bubbelpool, caféteria och mycket mer.",
    "photo": "https://morakommun.se/images/18.29d320e1a25a4a6a1957087/1797261809606/mora%20simhall.webp",
    "alt": "En stor simbassäng med en lång rad simbanor.",
    "bytes": 72424,
    "digest": "73aeb103e4bc49c7b19f4b2a1585158480fb2f6c9c0c78075a7bd6e185e46ff9",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.visitdalarna.se/gora/aktiviteter/mora-simhall",
        "Mora simhall | Visit Dalarna",
        "https://www.visitdalarna.se/gora/aktiviteter/mora-simhall",
        "Simhall med 25 meters bassäng, undervisningsbassäng, bubbelpool, gym, solarier, bastu samt cafeteria."
      ]
    ],
    "guidance": "Mora kommuns aktuella bassängfoto visar möblerade bord och stolar längs motionsbassängen och vid den bortre kortsidan. Uppgiften avser vanlig sittyta i simhallen, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "morbybadet",
    "sectionId": "morbybadet",
    "destination": [
      "Mörbybadet",
      "Actic",
      "0162",
      "Mörbybadet",
      "Vendevägen 94B",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/",
    "url": "https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/",
    "title": "Bad i Danderyd - Actic Mörbybadet",
    "canonical": "",
    "proof": "Actic Mörbybadet i Danderyd erbjuder ett roligt och tryggt bad för hela familjen",
    "photo": "https://www.actic.se/wp-content/uploads/2024/05/morbybadet-simning.jpg",
    "alt": "",
    "bytes": 651727,
    "digest": "fb886e52e977059e7065630d824f1368d1e338dec1ee3a5af730a61130ca11d3",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.danderydsim.se/om-foreningen/morbybadet/",
        "Mörbybadet",
        "",
        "I badets 25m bassäng har vi tillgång till tre banor under veckorna"
      ]
    ],
    "guidance": "Actics aktuella bild från Mörbybadet visar en lång träbänk vid motionsbassängens bortre sida, där besökare sitter. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "nastegardsbadet",
    "sectionId": "nastegardsbadet",
    "destination": [
      "Nästegårdsbadet",
      "Vara kommun",
      "1470",
      "Nästegårdsbadet",
      "Götgatan 9",
      "indoor",
      false
    ],
    "website": "https://vara.se/varabadhus/varabadhus/nastegardsbadet.1305.html",
    "url": "https://vara.se/varabadhus/varabadhus/nastegardsbadet.1305.html",
    "title": "Nästegårdsbadet - Vara kommun",
    "canonical": "https://vara.se/varabadhus/varabadhus/nastegardsbadet.1305.html",
    "proof": "Välkommen till Nästegårdsbadet i Kvänum!",
    "photo": "https://vara.se/images/18.aecfdbe1a133ebd20d1ebe/1791976564291/N%C3%A4steg%C3%A5rdsbadet_1512x400.jpg",
    "alt": "Två personer som simmar i bassängen på Nästegårdsbadet.",
    "bytes": 304398,
    "digest": "c1ccd983778588777f4174da451f815ccb26454e5a5a813009d2c27a21d0d673",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.vastsverige.com/vara/sportlov/vara-badhus/",
        "Vara badhus",
        "https://www.vastsverige.com/vara/sportlov/vara-badhus/",
        "Nästegårdsbadet är vårt mindre familjebad i Kvänum"
      ]
    ],
    "guidance": "Vara kommuns aktuella bassängbild visar flera orange stolar vid fönstren och en lång bänk vid bassängen. Uppgiften avser vanlig sittyta i Nästegårdsbadet, inte det separata Vara Badhus eller en spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "pontusbadet",
    "sectionId": "pontusbadet",
    "destination": [
      "Pontusbadet",
      "Luleå kommun",
      "2580",
      "Pontusbadet",
      "Bastugatan 6–8",
      "indoor",
      false
    ],
    "website": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/pontusbadet.html",
    "url": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/pontusbadet.html",
    "title": "Pontusbadet - Luleå kommun",
    "canonical": "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/pontusbadet.html",
    "proof": "Pontusbadet är Luleås mest centrala badhus och en av stadens mest ikoniska byggnader.",
    "photo": "https://www.lulea.se/images/18.70acc4a71932eb01fe8af4c/1732529563935/Pontusbadet-web--2.jpg",
    "alt": "",
    "bytes": 1036439,
    "digest": "5d462a77fc82fc2f49dcee5f73492d719935dd06573c8050971c9693d521b18e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.lansstyrelsen.se/norrbotten/besoksmal/kulturmiljoer/pontusbadet.html",
        "Pontusbadet | Länsstyrelsen Norrbotten",
        "https://www.lansstyrelsen.se/norrbotten/besoksmal/kulturmiljoer/pontusbadet.html",
        "Pontusbadet används än idag och fasadens stora glasytor öppnar sig för de badande mot Lulefjärdens vattenspegel."
      ]
    ],
    "guidance": "Luleå kommuns officiella bild av Pontusbadet visar fasta sittplatser i flera nivåer på båda långsidorna och stolar vid bassängen. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "skarholmens-simhall",
    "sectionId": "skarholmens-simhall",
    "destination": [
      "Skärholmens simhall",
      "Stockholms stad",
      "0180",
      "Skärholmens simhall",
      "Bodholmsgången 10",
      "indoor",
      false
    ],
    "website": "https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/",
    "url": "https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/",
    "title": "Skärholmens simhall - Stockholms stad",
    "canonical": "https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/",
    "proof": "Skärholmens simhall ligger mitt i Skärholmens centrum.",
    "photo": "https://motionera.stockholm/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/skarholmenssimhall.jpg?format=jpeg",
    "alt": "En simbassäng i Skärholmen simhall.",
    "bytes": 183616,
    "digest": "d7b445464e6cef389db6d91571298032c064a3bd1cc6c2f68f4942ab9a1ee804",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.brucestudios.com/studio/skarholmens-simhall-729",
        "Skärholmens simhall | Bruce Studios",
        "https://www.brucestudios.com/studio/skarholmens-simhall-729",
        "Skärholmens sim- och idrottshall ligger precis vid Skärholmens centrum."
      ]
    ],
    "guidance": "Stockholms Stads officiella bild av Skärholmens simhall visar långa bänkar längs väggen på bassängdäcket. Uppgiften avser vanlig sittyta i simhallen, inte sporthallens läktare eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "skonviks-varmbad",
    "sectionId": "skonviks-varmbad",
    "destination": [
      "Skönviks varmbad",
      "Säters kommun",
      "2082",
      "Skönviks varmbad",
      "Jönshyttevägen 5",
      "indoor",
      true
    ],
    "website": "https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/",
    "url": "https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/",
    "title": "Njut av Skönviks varmbad | Säters kommun",
    "canonical": "https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/",
    "proof": "Skönviks varmbad erbjuder möjlighet till bad, skonsam vattenträning, vattengymnastik och rekreation i 34 grader varmt vatten.",
    "photo": "https://sater.se/wp-content/uploads/2017/07/img_1489-1920x1440.webp",
    "alt": "Skönvika varmbad.",
    "bytes": 364186,
    "digest": "dcdfbdd626b19f6862f3c61a15b04762d9e266f2644bb5a5a16cb4936782fa76",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://etjanster.sater.se/oversikt/overview/59",
        "Bokning idrottsanläggningar och hallar - Säters kommun",
        "",
        "Varmbadet erbjuder möjlighet till bad, skonsam vattenträning, vattengymnastik och rekreation i 34 grader varmt vatten."
      ]
    ],
    "guidance": "Säters kommuns aktuella namngivna bild av Skönviks varmbad visar möblerade bord och stolar samt en bänk vid varmvattenbassängen. Uppgiften gäller varmbadets ordinarie besökssittyta, inte den separata Skönvikshallen eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:07:00Z",
    "validTo": "2027-06-30"
  },

  {
    "facilityId": "akersbadet",
    "sectionId": "akersbadet",
    "destination": [
      "Åkersbadet",
      "Strängnäs kommun",
      "0486",
      "Åkersbadet",
      "Skolvägen 1",
      "indoor",
      false
    ],
    "website": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/akersbadet",
    "url": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/akersbadet",
    "title": "Åkersbadet - Strängnäs kommun",
    "canonical": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/akersbadet",
    "proof": "Åkersbadet i Åkers Styckebruk ligger vid Åkerskolan och är en mindre anläggning med en 16 meters bassäng, bastu och en cafeteria.",
    "photo": "https://www.strangnas.se/images/18.63c2878d19c47c88a144a9e6/1771405528961/akersbadet_ny_balja2.jpg",
    "alt": "Renoverade bassängen i Åkersbadet",
    "bytes": 66569,
    "digest": "8ee9bc203fa7f21006926dd5b486c6f9b6ab3d48a8c59f7d5db2f323754e43c5",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar",
        "Simhallar - Strängnäs kommun",
        "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar",
        "I Strängnäs kommun finns det två simhallar. Ett på Larslunda i Strängnäs och ett i Åkers styckebruk."
      ]
    ],
    "guidance": "Strängnäs kommuns aktuella bild av den renoverade bassängen i Åkersbadet visar bord och stolar vid fönstren och en lång bänk vid bassängdäcket. Uppgiften avser vanlig sittyta vid inomhusbadet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "ostra-simhall-jokkmokk",
    "sectionId": "ostra-simhall-jokkmokk",
    "destination": [
      "Östra simhall",
      "Jokkmokks kommun",
      "2510",
      "Östra simhall",
      "Kyrkogatan 4",
      "indoor",
      false
    ],
    "website": "https://www.jokkmokk.se/kultur-och-fritid/allmaent-bad-oestra-simhall/",
    "url": "https://www.jokkmokk.se/kultur-och-fritid/allmaent-bad-oestra-simhall/",
    "title": "Allmänt bad Östra Simhall",
    "canonical": "https://www.jokkmokk.se/kultur-och-fritid/allmaent-bad-oestra-simhall/",
    "proof": "Östra simhall har öppet för allmänheten måndagar och torsdagar kl. 17.00-19.30.",
    "photo": "https://www.jokkmokk.se/media/qkth41q4/oestra-simhall3.jpg?width=1920&format=webp&v=1dd5d5f6fe974f0",
    "alt": "Simhallen Östra skolan Jokkmokk",
    "bytes": 157166,
    "digest": "78803415a7c52ef884addf2a7f35050fbbe4ff1df5c1d55548ccb07cc25a1ec1",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.jokkmokk.se/kultur-och-fritid/boka-idrotts-och-fritidsanlaeggningar/",
        "Boka idrotts- och fritidsanläggningar",
        "https://www.jokkmokk.se/kultur-och-fritid/boka-idrotts-och-fritidsanlaeggningar/",
        "Östra skolans simhall samt sporthall."
      ]
    ],
    "guidance": "Jokkmokks kommuns aktuella namngivna bild av Östra skolans simhall visar fasta sittplatser i flera rader längs bassängens ena långsida. Uppgiften gäller vanlig sittyta vid det allmänna badet, inte separat spaavdelning eller sporthallen.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "tillbergabadet",
    "sectionId": "tillbergabadet",
    "destination": [
      "Tillbergabadet",
      "Tillberga Grannskap",
      "1980",
      "Tillbergabadet",
      "Norra Klintvägen 15",
      "indoor",
      false
    ],
    "website": "https://tillberga.se/verksamhet/tillbergabadet/",
    "url": "https://tillberga.se/verksamhet/tillbergabadet/",
    "title": "Tillbergabadet - Tillberga Grannskap",
    "canonical": "https://tillberga.se/verksamhet/tillbergabadet/",
    "proof": "Välkommen till Tillbergabadet och vår 16-metersbassäng med simning och bastubad under våra öppettider.",
    "photo": "https://tillberga.se/wp-content/uploads/2026/10/tillbergabadet-1024x683.jpg",
    "alt": "",
    "bytes": 133482,
    "digest": "7c84c852ccca5b382daeffecffb06a74635f10b1f5ce15202b7aa101fd530890",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.vasteras.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad-badhus-och-simning/badanlaggningar/tillbergabadet.html",
        "Tillbergabadet - Västerås",
        "https://www.vasteras.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad-badhus-och-simning/badanlaggningar/tillbergabadet.html",
        "Tillbergabadet är ett familjebad som erbjuder bad och simning i en 16 meter lång bassäng."
      ]
    ],
    "guidance": "Tillberga Grannskaps aktuella bild visar flera möblerade bord och stolar samt liggstolar vid bassängen. Uppgiften avser vanlig besökssittyta i simhallen, inte bokat kalasutrymme eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "varby-simhall",
    "sectionId": "varby-simhall",
    "destination": [
      "Vårby simhall",
      "Södertörns Simsällskap",
      "0126",
      "Vårby simhall",
      "Vårby Allé 30 A",
      "indoor",
      false
    ],
    "website": "https://www.sodertornsim.se/sida/?ID=91165",
    "url": "https://www.sodertornsim.se/sida/?ID=91165",
    "title": "Hem — Södertörns Simsällskap",
    "canonical": "https://www.sodertornsim.se/sida/?ID=91165",
    "proof": "Simhallen har en 25-metersbassäng med fyra banor samt en mindre undervisningsbassäng.",
    "photo": "https://cdn.sportadmin.se/845/289735fea3f6c2e1feb40efd847d2922bd52350bac34f0ea3eae6bcb950971ce_L.webp",
    "alt": "",
    "bytes": 152274,
    "digest": "d4eff5dd90e5c0f75a15799b6d7564144d7bb0526ce8b85936a32444725cc352",
    "mime": "image/webp",
    "photoAttr": "src",
    "other": [
      [
        "https://www.huddinge.se/fritid-natur-och-kultur/motion-och-idrott/simhallar-huddinge/",
        "Simhallar | Huddinge kommun",
        "https://www.huddinge.se/fritid-natur-och-kultur/motion-och-idrott/simhallar-huddinge",
        "Vårby simhall Adress: Vårby Allé 30, Vårby"
      ]
    ],
    "guidance": "Södertörns Simsällskaps aktuella namngivna Vårby Simhall-sida visar flera fasta svarta bänkar längs bassängdäcket. Uppgiften avser vanlig sittyta i simhallen, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-sickla",
    "sectionId": "vattenhuset-sickla",
    "destination": [
      "Vattenhuset Sickla",
      "Vattenhuset",
      "0182",
      "Vattenhuset Sickla",
      "Smedjegatan 18",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/sickla-curanten",
    "url": "https://vattenhuset.com/vara-anlaggningar/sickla-curanten",
    "title": "Simskola & babysim i Sickla | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/sickla-curanten",
    "proof": "Här har vi glädjen att kunna erbjuda en fin och fräsch badanläggning anpassad för vår verksamhet.",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-1-dsc_4856.jpg?1714980978",
    "alt": "",
    "bytes": 6288587,
    "digest": "d01a553e48c2bc1cbd3919cd182fc92eda5f687e39c146e81f081c9d8b62d773",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.sicklakopkvarter.se/butiker/vattenhuset/",
        "Vattenhuset - simskola och bad - Sickla köpkvarter",
        "https://www.sicklakopkvarter.se/butiker/vattenhuset/",
        "Vattenhuset erbjuder simskoleverksamhet för de allra minsta och finns i nya och fräscha lokaler i Curanten."
      ]
    ],
    "guidance": "Vattenhusets aktuella fotografi från Sickla-Curanten visar flera möblerade stolar, en bänk och fåtöljer vid undervisningsbassängen. Uppgiften gäller ordinarie sittplatser för bokade kurs- eller hyresgäster, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-tyreso",
    "sectionId": "vattenhuset-tyreso",
    "destination": [
      "Vattenhuset Tyresö",
      "Vattenhuset",
      "0138",
      "Vattenhuset Tyresö",
      "Industrivägen 24",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/tyreso",
    "url": "https://vattenhuset.com/vara-anlaggningar/tyreso",
    "title": "Simskola & babysim i Tyresö | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/tyreso",
    "proof": "Här har vi en stor fin terapibassäng som är 12,5 x 6,5 meter och 0,80-1,50 djup.",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-4-dsc_2078.jpg?1679477934",
    "alt": "",
    "bytes": 434275,
    "digest": "3c3f6974a4febe8e82be87a654eac5fc173c458e89003928d4a4295f44e5d4b0",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.tyreso.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/simhallar.html",
        "Simhallar - Tyresö kommun",
        "https://www.tyreso.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/simhallar.html",
        "I Tyresö finns två simhallar, Tyresö Aquarena samt Vattenhuset."
      ]
    ],
    "guidance": "Vattenhusets aktuella fotografi av Tyresö visar soffor, fåtöljer och bord vid terapibassängen. Uppgiften avser vanliga sittplatser för bokade besökare, inte separat spaavdelning eller grannens Tyresö Aquarena.",
    "checkedAt": "2027-01-02T14:11:00Z",
    "validTo": "2027-06-30"
  },

  {
    "facilityId": "vattenhuset-alvsjo",
    "sectionId": "vattenhuset-alvsjo",
    "destination": [
      "Vattenhuset Älvsjö",
      "Vattenhuset",
      "0180",
      "Vattenhuset Älvsjö",
      "Varuvägen 9",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/alvsjo",
    "url": "https://vattenhuset.com/vara-anlaggningar/alvsjo",
    "title": "Simskola & babysim i Älvsjö | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/alvsjo",
    "proof": "Båda bassängerna är 10×10 meter med ett djup på 120-130 cm",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-2-dsc_2622.jpg?1679477827",
    "alt": "",
    "bytes": 497011,
    "digest": "14e951fbbbf283a8087255443c08b24ded6d2f3a6e61dfa26bbd6f8eb932cd1e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.dhb.se/dhb_ostra_blog/simskolor-2/",
        "Simskolor i Älvsjö | DHB",
        "https://www.dhb.se/dhb_ostra_blog/simskolor-2/",
        "Vattenhuset i Älvsjö Varuvägen 9"
      ]
    ],
    "guidance": "Vattenhusets aktuella namngivna bild av Älvsjöanläggningen visar en lång träbänk vid fönstren och fåtöljer samt bänkar vid bassängen. Uppgiften avser vanlig sittyta för bokade kurs- eller hyresgäster, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-hammarby-sjostad",
    "sectionId": "vattenhuset-hammarby-sjostad",
    "destination": [
      "Vattenhuset Hammarby Sjöstad",
      "Vattenhuset",
      "0180",
      "Vattenhuset Hammarby Sjöstad",
      "Virkesvägen 6",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/hammarby-sjostad",
    "url": "https://vattenhuset.com/vara-anlaggningar/hammarby-sjostad",
    "title": "Simskola och Babysim i Hammarby Sjöstad | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/hammarby-sjostad",
    "proof": "Bassängen är 15×4 meter med ett djup på 130 cm.",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-7-dsc_4782.jpg?1714980312",
    "alt": "",
    "bytes": 6154429,
    "digest": "8cb65bc4b7c343000340e3487289271d3836382db8c3e2d5ff98c57a2a757904",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://sjostadsguiden.se/foretag/vattenhuset-hammarby-sjostad",
        "Vattenhuset – Träning i Hammarby Sjöstad",
        "https://sjostadsguiden.se/foretag/vattenhuset-hammarby-sjostad",
        "Bassängen på Virkesvägen 6 i Mårtensdal mäter 15 gånger 4 meter"
      ]
    ],
    "guidance": "Vattenhusets aktuella bild av Hammarby Sjöstads bassäng visar sittmöbler och ett bord på bassängdäcket. Uppgiften avser vanlig sittyta för bokade gäster, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-ostermalm",
    "sectionId": "vattenhuset-ostermalm",
    "destination": [
      "Vattenhuset Östermalm",
      "Vattenhuset",
      "0180",
      "Vattenhuset Östermalm",
      "Östermalmsgatan 65",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/ostermalm",
    "url": "https://vattenhuset.com/vara-anlaggningar/ostermalm",
    "title": "Simskola & babysim på Östermalm | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/ostermalm",
    "proof": "Här finns det ett mat och amningsrum med sköna soffor, gott om barnstolar och mikrovågsugn",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-1-dsc_2516.jpg?1714980440",
    "alt": "",
    "bytes": 6193668,
    "digest": "fec30a545e8b1914668fc366a74612788468117f50397b39c928966f56760e0f",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.1177.se/hitta-vard/kontaktkort/Hela-Kroppen-Primarvardsrehab-Norrmalm-Vattenhuset-Ostermalm/",
        "Hela Kroppen Primärvårdsrehab Norrmalm - Vattenhuset, Östermalm - 1177",
        "https://www.1177.se/hitta-vard/kontaktkort/Hela-Kroppen-Primarvardsrehab-Norrmalm-Vattenhuset-Ostermalm/",
        "Hitta på plats: Vattenhuset"
      ]
    ],
    "guidance": "Vattenhuset Östermalm anger ett mat- och amningsrum med soffor och barnstolar. Aktuell bassängbild visar dessutom sittmöbler vid bassängen. Uppgiften gäller bokade besökare, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-vasastan",
    "sectionId": "vattenhuset-vasastan",
    "destination": [
      "Vattenhuset Vasastan",
      "Vattenhuset",
      "0180",
      "Vattenhuset Vasastan",
      "Sveavägen 167",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/vasastan",
    "url": "https://vattenhuset.com/vara-anlaggningar/vasastan",
    "title": "Simskola & Babysim Vasastan/Norrtull | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/vasastan",
    "proof": "Bassängen är 15×5 meter med ett djup på 140 cm.",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-2-dsc_2010.jpg?1714980177",
    "alt": "",
    "bytes": 6350371,
    "digest": "aeb3987cb53b88d8247943416b4c22aac50fd4b16b04b62d0da6cd788df42e04",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.foraldraledig.se/aktiviteter/vattenhuset-vasastannorrtull-babysim",
        "Babysim i Vattenhuset Vasastan | Föräldraledig.se",
        "https://www.foraldraledig.se/aktiviteter/vattenhuset-vasastannorrtull-babysim",
        "Vattenhuset i Vasastan erbjuder babysim och varmvattensim i en skräddarsydd, barnvänlig lokal med en 15-metersbassäng"
      ]
    ],
    "guidance": "Vattenhusets aktuella bild av Vasastans bassäng visar bekväma trästolar med dynor samt fåtöljer vid bassängen. Uppgiften gäller bokade besökare, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-bergshamra",
    "sectionId": "vattenhuset-bergshamra",
    "destination": [
      "Vattenhuset Bergshamra",
      "Vattenhuset",
      "0184",
      "Vattenhuset Bergshamra",
      "Bockholmsvägen 1",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/solnabergshamra",
    "url": "https://vattenhuset.com/vara-anlaggningar/solnabergshamra",
    "title": "Simskola & babysim i Solna | Vattenhuset",
    "canonical": "https://vattenhuset.com/vara-anlaggningar/solnabergshamra",
    "proof": "Bassängen är 12,5 x 5 m med sluttande botten 0,80-1,7 m djup",
    "photo": "https://vattenhuset.com/sites/default/files/images/anlaggningar/studiobergliden.se-2-dsc_4800.jpg?1714980502",
    "alt": "",
    "bytes": 4875017,
    "digest": "e6bb80333c55b351dd7e09f3be1fbb1819d97bab43f748e73638cfdc621ee37f",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://stockholmswimmingclub.se/our-pools/",
        "Our pools – Stockholm International Swimming Club",
        "https://stockholmswimmingclub.se/our-pools/",
        "Vattenhuset in Bergshamra and Solna Simhall in Ritorp/Frösunda."
      ]
    ],
    "guidance": "Vattenhusets aktuella bild av Bergshamras bassäng visar flera stolar och fåtöljer bredvid bassängen. Uppgiften avser vanlig sittyta för bokade besökare, inte allmänt bad, andra bassänger i byggnaden eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "trampoolin-kungsholmstorg",
    "sectionId": "trampoolin-kungsholmstorg",
    "destination": [
      "Trampoolin Kungsholmstorg",
      "Trampoolin",
      "0180",
      "Trampoolin Kungsholmstorg",
      "Södra Agnegatan 20",
      "indoor",
      true
    ],
    "website": "https://trampoolin.com/kungsholmstorg-kungsholmen/",
    "url": "https://trampoolin.com/kungsholmstorg-kungsholmen/",
    "title": "Simskola på Kungsholmen, Kungsholmstorg - Trampoolin",
    "canonical": "https://trampoolin.com/kungsholmstorg-kungsholmen/",
    "proof": "Vi bjuder på kaffe till de vuxna och barnen kan leka i vårt lekrum.",
    "photo": "https://trampoolin.com/wp-content/uploads/2026/01/Fotograf-Jenny-Thornberg-0965-scaled.jpg",
    "alt": "",
    "bytes": 418371,
    "digest": "5f46fcb794bdecf9735381cec405faae3af5895542796fd61646b6ef32489b88",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.foraldraledig.se/aktiviteter/trampoolin-kungsholmen-babysim",
        "Babysim & simskola på Trampoolin Kungsholmen | Föräldraledig.se",
        "https://www.foraldraledig.se/aktiviteter/trampoolin-kungsholmen-babysim",
        "På Trampoolin vid Kungsholmstorg får du och ditt barn plaska"
      ]
    ],
    "guidance": "Trampoolins aktuella bild av Kungsholmstorg visar lekrum med lång soffa och flera små bord. Operatören anger att familjer kan stanna kvar före eller efter badet. Uppgiften gäller vanlig besökssittyta för bokade kurs- eller hyresgäster, inte bassängdäcket, allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "vattenhuset-saltskog",
    "sectionId": "vattenhuset-saltskog",
    "destination": [
      "Vattenhuset Saltskog",
      "Vattenhuset",
      "0181",
      "Vattenhuset Saltskog",
      "Barrtorpsvägen 1",
      "indoor",
      true
    ],
    "website": "https://vattenhuset.com/vara-anlaggningar/saltskogsodertalje",
    "url": "https://www.sodertalje.se/kultur-och-fritid/boka-idrottsanlaggning/anlaggningsregister/vattenhuset-i-saltskog/",
    "title": "Vattenhuset i Saltskog - Södertälje kommun",
    "canonical": "https://www.sodertalje.se/kultur-och-fritid/boka-idrottsanlaggning/anlaggningsregister/vattenhuset-i-saltskog/",
    "proof": "Vattenhuset driver bassängen i Saltskogs allaktivitetshus och bedriver där all typ av verksamhet som är vattenrelaterade.",
    "photo": "https://www.sodertalje.se/contentassets/7bfe516322ed4a44a1ad13aa5de9e80e/vattenhusetsaltskog.jpg?preset=width660",
    "alt": "",
    "bytes": 46332,
    "digest": "fe71ff466b0f598ffb2ba51636cd6af171cca05355d565ebd5980052ffe550c0",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://vattenhuset.com/vara-anlaggningar/saltskogsodertalje",
        "Simskola & babysim i Saltskog/Södertälje | Vattenhuset",
        "https://vattenhuset.com/vara-anlaggningar/saltskogsodertalje",
        "Bassängen är 10 x 10 m med sluttande botten"
      ]
    ],
    "guidance": "Södertälje kommuns namngivna bild av Vattenhuset Saltskog visar en träsoffa, en fåtölj och bord vid bassängen. Operatören anger även mat- och amningsrum. Uppgiften gäller vanlig sittyta för bokade gäster, inte allmänt bad eller separat spaavdelning.",
    "checkedAt": "2027-01-02T14:17:00Z",
    "validTo": "2027-06-30"
  }

];
export const currentPhotoSeatingReviews160=currentPhotoSeatingDossiers160.map(({facilityId,sectionId,destination,website,url,proof,digest,guidance,checkedAt,validTo})=>({market:"se",facilityId,sectionId,key:"relaxArea",available:true,destination,website,url,proof,digest,guidance,checkedAt,validTo}));
export const isCurrentPhotoSeating160=url=>currentPhotoSeatingDossiers160.some(d=>d.url===url);
const invisible=($,n)=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const absolute=(src,url)=>{try{return new URL(src,url).href}catch{return ""}};
function article(html,url,title,canonical,proof){
 // Exact Jörn operator theme publishes its duplicate identical title.
 if(url==="https://jornsbadochsport.se/"){
  const $=load(html),titles=$("head > title"),links=$('head link[rel~="canonical" i]');
  if(titles.length===2){
   if(titles.toArray().some(n=>$(n).text().trim()!==title)||links.length!==1||links.attr("href")!==url||
      $("h1").length!==1||$("h1").text().trim()!=="JÖRNS BAD OCH SPORT"||$("base,meta[http-equiv=refresh i]").length)
    throw Error("Unverified exact Jörn duplicate-title source");
   titles.eq(1).remove();html=$.html();
  }
 }

 // Two exact completed Liljewall project pages emit their self canonical and
 // a second empty SEO canonical. Normalize only that observed extra element.
 const projectNames=new Map([
  ["https://www.liljewall.se/projekt/hertso-badhus/","Hertsö badhus"],
  ["https://www.liljewall.se/projekt/burlovsbadet/","Burlövsbadet"]
 ]);
 if(projectNames.has(url)){
  const $=load(html),links=$('head link[rel~="canonical" i]');
  if(links.length===2){
   if($("head > title").length!==1||$("head > title").text().trim()!==title||links.eq(0).attr("href")!==url||
      links.eq(1).attr("href")!==""||$("main").length!==1||$("h1").length!==1||
      $("h1").text().trim()!==projectNames.get(url)||$("base,meta[http-equiv=refresh i]").length)
    throw Error("Unverified exact Liljewall project dual canonical");
   links.eq(1).remove();html=$.html();
  }
 }
 const n=nordicPageFingerprint(html,url);
 if(n.title!==title||n.canonical!==canonical||!n.text.includes(proof))throw Error("Changed current seating venue identity or visible evidence");
 return n.text;
}
export function verifyCurrentPhotoSeating160(url,owner,others){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d||!Array.isArray(others)||others.length!==d.other.length)throw Error("Unknown current seating source");
 const $=load(owner);
 const n=$("img").filter((_,e)=>absolute($(e).attr(d.photoAttr),url)===d.photo);
 const base=$("base");
 // Göteborg's portal includes its own same-origin per-page routing base. The
 // exact root-relative DOM image must resolve to the pinned absolute image under it.
 const safeBase=base.length===0||(d.sectionId==="varby-simhall"&&base.length===1&&base.attr("href")==="/"&&n.attr("src")===d.photo)||(d.sectionId==="larkans-familjebad"&&base.length===1&&base.attr("href")==="https://www.sala.se/"&&String(n.attr("src")).startsWith("/resources/files/")&&absolute(n.attr("src"),base.attr("href"))===d.photo)||(["askims-simhall","hammarbadet","karra-simhall"].includes(d.sectionId)&&base.length===1&&String(base.attr("href")).startsWith(d.url+"/!ut/p/")&&/^https:\/\/goteborg\.se\/wps\/portal\/enheter\/[a-z-]+\/!ut\/p\/z[01]\/[A-Za-z0-9_-]+\/$/u.test(base.attr("href")??"")&&String(n.attr("src")).startsWith("/dx/")&&absolute(n.attr("src"),base.attr("href"))===d.photo);
 if(!safeBase||$("meta[http-equiv=refresh i]").length||n.length!==1||(n.attr("alt")??"")!==d.alt||invisible($,n))throw Error("Changed current seating photo binding");
 const text=article(owner,url,d.title,d.canonical,d.proof);
 return [text,...d.other.map(([u,t,c,p],i)=>article(others[i],u,t,c,p))].join(" ");
}
// The same inspected Västertorp image is randomly returned by the image CDN
// as one of two exact encoded variants. Only these pinned bytes are equivalent.
const photoVariant160=d=>d.sectionId==="vastertorps-simhall"?{mime:"image/jpeg",bytes:118822,digest:"6776d58aae40c13809cdc32830bc8ce462afed89a3259db4b5a554e316a27a2d"}:null;
export function verifiedCurrentPhotoBytes160(url,bytes,mime){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d||!(bytes instanceof Uint8Array))throw Error("Unknown current seating photograph");
 const alternate=photoVariant160(d);
 const expected=alternate&&bytes.byteLength===alternate.bytes&&(mime===undefined||mime===alternate.mime)?alternate:d;
 if(mime!==undefined&&expected.mime!==mime)throw Error("Changed current seating photo bytes");
 const exactAvif=expected.mime==="application/octet-stream"&&["hertso-badhus","burlovsbadet"].includes(d.sectionId)&&d.photo.endsWith(".avif");
 const sig=exactAvif?Buffer.from(bytes.subarray(4,12)).toString("ascii")==="ftypavif":
  expected.mime==="image/jpeg"?bytes.subarray(0,3).join(",")==="255,216,255":expected.mime==="image/png"?bytes.subarray(0,8).join(",")==="137,80,78,71,13,10,26,10":bytes.subarray(0,4).join(",")==="82,73,70,70"&&bytes.subarray(8,12).join(",")==="87,69,66,80";
 if(bytes.byteLength!==expected.bytes||!sig||createHash("sha256").update(bytes).digest("hex")!==expected.digest)throw Error("Changed current seating photo bytes");
 return d.digest;
}
export async function readCurrentPhotoSeating160(url,fetchOfficial,fetchImpl=fetch){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d)throw Error("Unknown current seating source");
 const [own,...others]=await Promise.all([fetchOfficial(url),...d.other.map(([u])=>fetchOfficial(u))]);
 const text=verifyCurrentPhotoSeating160(url,own,others);
 let photoUrl=d.photo;
 // Exact municipality image CMS alias, with only the observed same-origin
 // redirect location accepted. Do not follow arbitrary image redirects.
 if(d.sectionId==="munksunds-simhall"){
  const alias=await fetchImpl(d.photo,{redirect:"manual",headers:{accept:d.mime},signal:AbortSignal.timeout(12000)});
  const location="/contentassets/9655781fb219423c9a2da6251b4cd66b/munksunds-simhall-04-800x334.jpg?width=800&height=334";
  if(alias.status!==301||alias.url!==d.photo||alias.redirected||alias.headers.get("location")!==location||alias.headers.has("refresh")){
   await alias.body?.cancel();throw Error("Changed exact Munksund image alias");
  }
  await alias.body?.cancel();photoUrl=new URL(location,d.photo).href;
 }
 // The exact Stockholm image optimizer URL explicitly requests JPEG; its
 // observed negotiated response is WebP. Preserve the observed request and
 // continue pinning the actual returned MIME, byte length and digest.
 const photoAccept=d.sectionId==="vastertorps-simhall"?"image/jpeg":d.mime;
 const r=await fetchSourceResponse(photoUrl,{redirect:"error",headers:{accept:photoAccept},signal:AbortSignal.timeout(12000)},fetchImpl);
 const responseMime=(r.headers.get("content-type")??"").split(";")[0];
 const alternate=photoVariant160(d),expected=alternate&&responseMime===alternate.mime?alternate:d;
 // This exact Hemsö photograph is gzip transport-encoded by its CDN. HTTP
 // Content-Length is encoded size; the decoded WebP remains length/hash pinned.
 const exactTransportEncoding=d.sectionId==="medley-tyreso-aquarena"&&r.headers.get("content-encoding")==="gzip";
 if(r.status!==200||r.redirected||r.url!==photoUrl||r.headers.has("refresh")||responseMime!==expected.mime||(!exactTransportEncoding&&r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==expected.bytes)){
  await r.body?.cancel();throw Error("Current seating photograph unavailable or changed");
 }
 return {digest:verifiedCurrentPhotoBytes160(url,await readSourceResponse(r,"bytes"),responseMime),text};
}
