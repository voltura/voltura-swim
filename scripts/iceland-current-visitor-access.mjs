// Named, verified operational services. A hotel gym is not part of a day
// spa admission unless expressly stated; drinks service is not a café room.
const checkedAt = "2026-12-31T16:47:00.000Z";
const refreshment = "Drykkir/veitingar í boði samkvæmt rekstraraðila; sérstakt kaffihús er ekki staðfest.";
export const icelandCurrentVisitorAccess = [
  {
    sectionId: "is-sundlaugin-hrafnagili",
    destination: ["Sundlaugin Hrafnagili","","6513","Sundlaugin Hrafnagili","Skólatröð 1, 605 Akureyri (dreifbýli)","outdoor",false],
    website: "https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
    url: "https://www.northiceland.is/is/afangastadir/baeir-thorp/eyjafjardarsveit/heilsuferdathjonusta-i-eyjafjardarsveit",
    checkedAt, digest: "c52801486d93083ab05212b3e059c7623196d014e03db61984451354d519e490",
    amenities: {relaxArea: "notalegt sólbaðssvæði fyrir þá sem eldri eru"},
    amenityGuidance: {relaxArea: "Sólbaðssvæði við stóru vaðlaugina samkvæmt upplýsingum Markaðsstofu Norðurlands."},
  },
  {
    sectionId: "is-sundlaugin-stokkseyri",
    destination: ["Sundlaugin Stokkseyri","","8200","Sundlaugin Stokkseyri","Stjörnusteinum 1a, 825 Stokkseyri","outdoor",false],
    url: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
    checkedAt, digest: "e1a2d784d14ef298509a3979242b8030c95aa07167347f22fffe833345b444ab",
    amenities: {cafe: "fá heitt kaffi eða djús í pottinn"},
    amenityGuidance: {cafe: refreshment},
  },
  {
    sectionId: "is-hrunalaug",
    destination: ["Hrunalaug","Hrunalaug","8710","Hrunalaug","Ás, Hrunamannahreppur, 845 Flúðir","outdoor",false],
    url: "https://hrunalaug.is/",
    checkedAt, digest: "0e3fea8ce160b26262c593c5292c30dcc40bcab2b329edf8befa0921bbfaf157",
    unknownPrior: {cafe: {url:"https://hrunalaug.is/faq.html",checkedAt:"2026-12-10T22:30:00.000Z"}},
    amenities: {cafe: "coffee, sodas, and sweets for purchase before or after your visit"},
    amenityGuidance: {cafe: refreshment},
  },
  {
    sectionId: "is-parliament-spa",
    destination: ["Parliament Spa","Iceland Parliament Hotel","0000","Parliament Spa","Thorvaldsensstræti 2, 101 Reykjavík","indoor",false],
    url: "https://www.icelandhotelcollectionbyberjaya.com/en/hotels/reykjavik/iceland-parliament-hotel/parliament-spa",
    checkedAt, digest: "0c1ad65a69a6a354f1a413c99b9cdac443366d8b79aa5f9cc1ed2625f295814a",
    amenities: {gym: "24-hour fitness center for hotel Guests"},
    amenityGuidance: {gym: "Líkamsrækt hótelgesta allan sólarhringinn. Aðgangur dagsgesta heilsulindar að líkamsrækt er ekki staðfestur."},
  },
  {
    sectionId: "is-reykjavik-edition-spa",
    destination: ["The Spa at The Reykjavík EDITION","The Reykjavík EDITION","0000","The Spa at The Reykjavík EDITION","Austurbakki 2, 101 Reykjavík","indoor",false],
    website: "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/",
    url: "https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/",
    checkedAt, digest: "bc299ba24f66f97ed4d3e897fb59753bf4e7a3ae0f8a0be3389d59c057e2fdf5",
    unknownPrior: {gym: {url:"https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/",checkedAt:"2026-12-08T00:00:00.000Z"}},
    amenities: {gym: "complimentary fitness center to hotel guests during their stay"},
    amenityGuidance: {gym: "Hótelgestir fá líkamsrækt innifalda. Aðgangur dagsgesta heilsulindar að líkamsrækt er ekki staðfestur."},
  },
  {
    sectionId: "is-natura-spa",
    destination: ["Natura Spa","Berjaya Reykjavík Natura","0000","Natura Spa","Nauthólsvegur 52, 102 Reykjavík","indoor",false],
    website: "https://www.icelandhotelcollectionbyberjaya.com/is/hotel/reykjavik/icelandair-hotel-reykjavik-natura/natura-spa",
    url: "https://www.islandshotel.is/hotels-in-iceland/hotel-reykjavik-askja/",
    checkedAt, digest: "aedd56bcb9191ecaed5319e87259b87b729008c06aa4f4ea5e95a46f0269788e",
    unknownPrior: {gym: {url:"https://www.islandshotel.is/hotels-in-iceland/hotel-reykjavik-askja/reykjavik-spa-askja/",checkedAt:"2026-12-10T21:27:00.000Z"}},
    amenities: {gym: "Lauf Bistro, a bar, spa and fitness facilities"},
    amenityGuidance: {gym: "Líkamsrækt á Hótel Reykjavík Öskju. Aðgangur dagsgesta heilsulindar að líkamsrækt er ekki staðfestur."},
  },
];
