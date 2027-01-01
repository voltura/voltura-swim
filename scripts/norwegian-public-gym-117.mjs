import {isDeepStrictEqual} from "node:util";
// Individually reviewed current operator and independent completed building
// inventories, with exact separately located dry-gym offers. Applies only to
// ordinary bathing services, not neighboring property or private equipment.
const pinned = [
  {
    "sectionId": "no-kulturbadet-sandnessjoen",
    "website": "https://www.kulturbadet.no/basseng",
    "destination": [
      "Kulturbadet Sandnessjøen",
      "Kulturbadet",
      "1820",
      "Kulturbadet Sandnessjøen",
      "Torolv Kveldulvsons gate 10, 8800 Sandnessjøen",
      "indoor",
      false
    ],
    "url": "https://l2.no/prosjekt/sandnessjoen-bad-og-kulturhus",
    "checkedAt": "2027-01-01T19:21:32.706Z",
    "digest": "d6e1ca348b772c44ece74327e488c519f7e4669db38f0860ba78a8462c5bbe8a",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "bibliotek, vestibyle, kafé og svømmebasseng med direkte tilknytning til selve byen."
    },
    "amenityGuidance": {
      "gym": "Kulturbadet tilbyr basseng, vannaktiviteter og egne kulturtilbud, ikke et ordinært offentlig tørrtreningssenter som del av badebesøket. Feel24 Lyngåsen i Novikveien 109 er et separat treningssenter. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-boler-bad",
    "website": "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/",
    "destination": [
      "Bøler bad",
      "Oslo kommune",
      "0301",
      "Bøler bad",
      "Bølerlia 3D, 0691 OSLO",
      "indoor",
      false
    ],
    "url": "https://www.ingenia.no/prosjekter/boler-bad",
    "checkedAt": "2027-01-01T19:23:16.664Z",
    "digest": "ed6462f609f67030e83d1b72810f8973410ed7087839ec7602ac9895bf09a8f9",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "inngang, kontor, garderober og teknisk over- og underetasje."
    },
    "amenityGuidance": {
      "gym": "Bøler bad er et ordinært svømmebad; den dokumenterte badebygningen og badets tilbud omfatter ikke eget offentlig tørrtreningssenter for badegjester. EVO i Utmarkveien 1 er et eget treningssenter. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-kjenn-folkebad",
    "website": "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/",
    "destination": [
      "Kjenn folkebad",
      "Lørenskog kommune",
      "3222",
      "Kjenn folkebad",
      "Hasselveien 4, 1470 Lørenskog",
      "indoor",
      true
    ],
    "url": "https://www.hkark.no/prosjekter/offentlig/kjenn-folkebad",
    "checkedAt": "2027-01-01T19:24:24.515Z",
    "digest": "d076b7fe61b51d7a74abc1da885f64d44efcd5356896a87867d7c733eb988b6c",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "Garderobearealene er bygget om for bedre funksjonalitet og brukeropplevelse, og ankomstsonene er utvidet og modernisert med nytt kontor, billettskranke og attraktive sitteområder i korridoren mot garderobene."
    },
    "amenityGuidance": {
      "gym": "Kjenn folkebad sitt ordinære badetilbud omfatter ikke et eget offentlig tørrtreningssenter. Friskis i Kjennhallen og skolens idrettstilbud er separate tilbud, ikke en del av folkebadet. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-fjellhamar",
    "website": "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    "destination": [
      "Fjellhamar",
      "Lørenskog kommune",
      "3222",
      "Fjellhamar",
      "Marcus Thranes vei 96, 1472 Fjellhamar",
      "indoor",
      false
    ],
    "url": "https://pob.no/alle-prosjekter/fjellhamar-skole-og-flerbrukshall/",
    "checkedAt": "2027-01-01T19:25:29.036Z",
    "digest": "34d52f701ef96e880876822e46c4bb8863a26f2db3fdbab783dc0673fc3ed6e0",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "en dobbel flerbrukshall, svømmehall med to bassenger og en parkeringskjeller med ca. 80 plasser."
    },
    "amenityGuidance": {
      "gym": "Fjellhamar svømmehall tilbyr badebassengene, ikke et ordinært offentlig tørrtreningssenter som del av badet. Flerbrukshallene og Elavit i Øvre Grønliveien 2 er separate tilbud. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-nannestad-svommehall",
    "website": "https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    "destination": [
      "Nannestad svømmehall",
      "Nannestad kommune",
      "3238",
      "Nannestad svømmehall",
      "Smedstuvegen 6",
      "indoor",
      false
    ],
    "url": "https://nordengen.no/referanser/nannestad-svommehall",
    "checkedAt": "2027-01-01T19:26:29.865Z",
    "digest": "623092a47f18bf4704b5aac981c3c67d586734d84a39c4a1e61842a1e65f1da7",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "Bassenget og garderobene er plassert i hovedetasjen, mens toppetasjen, som er noe mindre enn de øvrige 2 etasjene, er ventilasjonsrommet."
    },
    "amenityGuidance": {
      "gym": "Det ordinære offentlige badetilbudet i Nannestad svømmehall omfatter ikke et eget tørrtreningssenter. Den tilknyttede idrettshallen og EVO i Teiealleen 5 er separate tilbud. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-ulsteinbadet",
    "website": "https://www.ulsteinarena.no/ulsteinbadet",
    "destination": [
      "Ulsteinbadet",
      "Ulstein kommune",
      "1516",
      "Ulsteinbadet",
      "Vikemyra 2, 6065 Ulsteinvik",
      "indoor",
      false
    ],
    "url": "https://www.lsa.no/prosjekter/offentlig/ulstein-arena",
    "checkedAt": "2027-01-01T19:31:33.268Z",
    "digest": "ad6eede99b89d5af4c1ba621add33b74d6317704fb9e25f84fe544672e7fd1cb",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "Ulstein Arena er et samlingssted for idrett og kultur i Ulsteinvik og består av en flerbrukshall, bibliotek, badeanlegg og en klatrehall."
    },
    "amenityGuidance": {
      "gym": "Ulsteinbadet sitt ordinære badetilbod har ikkje eige offentleg tørrtreningssenter for badegjester. Klatrehall og fleirbrukshall er separate aktivitetar, og Sporty i Kyrkjegata 22 og Varleitevegen 9 er eigne treningssenter. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  },
  {
    "sectionId": "no-toyenbadet",
    "website": "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/toyenbadet/",
    "destination": [
      "Tøyenbadet",
      "Oslo kommune",
      "0301",
      "Tøyenbadet",
      "Helgesens gate 90, 0563 Oslo",
      "indoor",
      false
    ],
    "url": "https://www.afgruppen.no/prosjekter/bygg/nye-toyenbadet/",
    "checkedAt": "2027-01-01T19:32:18.252Z",
    "digest": "60f105c31fe25d1834998738f04c699f15eeeea5108493a33a81babf97dc24b6",
    "publicGymValidTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ],
    "amenities": {
      "gym": "Flerbrukshallen er i tilknytning til badeanlegget. Det er tilrettelagt for innendørs ballidrett"
    },
    "amenityGuidance": {
      "gym": "Tøyenbadets ordinære badeanlegg tilbyr vannaktiviteter, ikke et eget ordinært offentlig tørrtreningssenter som del av badet. Flerbrukshallen med ballidrett er et separat tilbud, og Fresh Fitness Ensjø i Gladengveien 1 er et eget treningssenter. Gjelder ikke fysisk utstyr i private rom eller andre idrettstilbud. Ny kontroll senest 30. juni 2027."
    }
  }
];
export const norwegianPublicGym117Reviews=pinned.map(r=>structuredClone(r));
export function matchesNorwegianPublicGym117(section,review,proof){
 const r=pinned.find(x=>x.sectionId===section.id);
 return Boolean(r&&isDeepStrictEqual(r,review)&&section.name===r.destination[3]&&
  section.address===r.destination[4]&&section.website===r.website&&section.environment===r.destination[5]&&
  Boolean(section.reservationOnly)===r.destination[6]&&proof===r.amenities.gym);
}
