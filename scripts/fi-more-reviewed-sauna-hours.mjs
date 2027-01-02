import { saunaHours } from "./fi-sauna-hours.mjs";

// The two series at Kiilopää overlap by one hour. Retain the actual
// bookable starts rather than publishing a six-hour drop-in period.
const sixDays = times => [...Array(6).fill(times), "-"].join(" ");

export const winterSaunaReviews = [
  {
    id: "fi-caf-laiturin-sauna-kotka",
    code: "285",
    name: "Café Laiturin sauna",
    environment: "indoor",
    url: "https://marinacafelaituri.fi/kylmavesiuinti/",
    proof: "11063dda5f9030465abf13d9cb446270fdb1007051b5bcdda2f411fa7cc18b4e",
    prior: "d49a36e3c4e70bd439d9431c21287e2ca004d35dc517e99727dc96208495643d",
    additionalPrior:["382c55c671707aa1338b32e03feb9f67753f3dd809f5cc174399ae58faef96c8"],
    bookablePublic:true,
    through: "2027-05-01",
    sessions: [
      { label: "Aamu-uinti ilman saunaa", waterOpen:true, times: "7-10 7-10 7-10 7-10 7-10 - 7-10" },
      { label: "Kylmävesiuinti ja sauna", waterOpen:true, times: "12-21 12-21/reserved 12-21 12-21/reserved 12-21 8-10+12-21 12-21/reserved",
        notes: ["Ti, to ja su varaa iltapäivän 1,5 tunnin vuoro verkosta. Muina päivinä voit tulla ilman ajanvarausta.",
          "Lauantain klo 8–10 uintiin kuuluu sauna. Sekasaunassa käytetään uima-asua."] },
    ],
  },
  {
    id: "fi-kiikoisten-rantasauna-sastamala",
    code: "790",
    name: "Kiikoisten Rantasauna",
    environment: "indoor",
    url: "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/",
    proof: "20c622815bddded382f9c8a82a1556af2631ef38696dbe5ff2df1af8700a79ab",
    prior: "2ba89c5957daed28c38af103b15b00b5092f05561cb1c7bb20a2284dcb1cd617",
    currentPrior:["746488d49d54857a9cfa19e0f2cea48061a05f7083686910435c022d7e3ec452"],
    through: "2027-01-31",
    sessions: [
      { label: "Kiikoisten talvikauden yleisövuoro", waterOpen:true, times: "- - 16-20 - 16-20 - 16-20",
        notes: ["Tarkista kauden kesto ja poikkeukset kaupungin varauskalenterista tai Kiikoisten avantouimareilta."] },
    ],
  },
  {
    id: "fi-harrin-uimarannan-sauna",
    code: "010",
    name: "Harrin uimarannan sauna",
    environment: "indoor",
    url: "https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html",
    proof: "59592688ec5ac3e20b7913f27f38502db0ea863f49d8886c52af2e232cb298ba",
    prior: "a9bdac4e5010f122b39f5f23e747fac019da268859bcb4787ffe05d603dd2b5b",
    additionalPrior:["c8e5c4668fa7d17cd995ca8ccc21007f7b52e23392a6064b79be067427608c12"],
    through: "2027-08-31",
    sessions: [
      { label: "Talviuintisauna kertamaksulla", waterOpen:true, times: "16-21 - 16-21 - - 16-21 -", end: "2027-05-31",
        notes: ["Kertamaksulla voi käydä klo 16–21. Avantouimareiden sauna on avoinna klo 21.30 asti."] },
      { label: "Kesäsauna", times: "- - 18-21 - - - -", start: "2027-06-01",
        notes: ["Tarkista kesän kertakäynnin ehdot Alavuden Avantouimareilta."] },
    ],
  },
  {
    id: "fi-vetolan-sauna",
    code: "010",
    name: "Vetolan sauna",
    environment: "indoor",
    url: "https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html",
    proof: "59592688ec5ac3e20b7913f27f38502db0ea863f49d8886c52af2e232cb298ba",
    prior: "97fa7c6b374c33841a466e4d9c1e126d7c73b20908b8d604cfb2a38c48f85b6d",
    additionalPrior:["6c6e04134e4adc34cdba6d0e4302e866547cc304bdbca40e561a6660355207aa"],
    through: "2027-04-30",
    sessions: [
      { label: "Vetolan sauna ja uinti", waterOpen:true, times: "- - - 18-21 - - -",
        notes: ["Talvikausi on lokakuusta huhtikuuhun. Kertamaksu maksetaan paikan päällä lippaaseen."] },
    ],
  },
  {
    id: "fi-iso-sauna-loppi",
    code: "433",
    name: "Iso sauna",
    environment: "indoor",
    url: "https://www.rayskala.fi/palvelut/talviuinti-avantouinti/",
    proof: "0bb661b5e8c386838a14d8ed20bb850788f45cd8ea93796317cae7343cfc302c",
    prior: "3f76c9caad35e03407b193a2dd49578f4ccab1e52cc3b2903e788736d7a0a9cd",
    additionalPrior: ["92afcf882fdb4310181e5575c9eee259bf15e41dcdfae003f256578ebecd9db8"],
    changes: { "2026-12-31": "17-19/women+19-21/men" },
    currentPrior:["b525e8d31109d4bf06fbfbd6ba4155ab906bf8415aff4908abe6b5afbc53fe65"],
    through: "2027-03-31",
    supplement: { url: "https://www.rayskala.fi/", proof: "a5dc537681bccd8236b8fbe8a50af9bb3d1b47de714b9bf060880ebd64dd9235" },
    sessions: [
      { label: "Iso sauna", waterOpen:true, times: "- - - - 17-19/women+19-21/men 17-19/women+19-21/men -",
        notes: ["Löylyhuoneessa ei käytetä uima-asua. Tarkista vuorojen muutokset Räyskälän etusivulta."] },
    ],
  },
  {
    id: "fi-rayskalan-avantouintisauna-loppi",
    code: "433",
    name: "Räyskälän avantouintisauna",
    environment: "mixed",
    url: "https://www.rayskala.fi/palvelut/talviuinti-avantouinti/",
    proof: "0bb661b5e8c386838a14d8ed20bb850788f45cd8ea93796317cae7343cfc302c",
    prior: "cd95e184ae427048593c4d88562d97bac1f6824374269ee45fee85695cf5d8f2",
    currentPrior:["38507b1ea5a33e3c67ca0b5d50c01ed5c0956d726abd19953429718f96d2014b"],
    through: "2027-03-31",
    supplement: { url: "https://www.rayskala.fi/", proof: "a5dc537681bccd8236b8fbe8a50af9bb3d1b47de714b9bf060880ebd64dd9235" },
    sessions: [
      { label: "Avantouintisauna", waterOpen:true, times: "17-21 - 17-21 - - - -",
        notes: ["Sekasauna, uimapuku pakollinen. Poistu klo 21 mennessä.",
          "Avantouimarit voivat myös käyttää Ison saunan perjantain ja lauantain erillisiä naisten ja miesten vuoroja."] },
    ],
  },
  {
    id: "fi-suolijarven-sauna-tampere",
    code: "837",
    name: "Suolijärven sauna",
    environment: "indoor",
    url: "https://juttusauna.fi/suolijarven-sauna/",
    proof: "47328270cd34271fb4b8aad6db538794693aa6b5a43b4f5f12c6dd2b40381dbf",
    prior: "fb3e5f073e0c45cc13283b2b09e0f87c88c60bcba35902b2596a673495181a7a",
    additionalPrior:["f3d4c611e767affc4cb9fff25d1a726766cdf915dd8dac0bd37d8b0afcd83e14"],
    through: "2027-01-31",
    sessions: [
      { label: "Yleinen saunavuoro", waterOpen:true, times: "- 16.25-20.45 16.25-20.45 16.25-20.45 16.25-20.45 13.25-17.45 13.25-18.45",
        notes: ["Varaa tunnin laudepaikka etukäteen tai kysy vapaata vuoroa paikan päällä.",
          "Pukuhuoneet ja suihkut ovat käytettävissä myös ennen vuoroa ja sen jälkeen. Pukutilat sulkeutuvat klo 21."] },
    ],
  },
  {
    id: "fi-sipoonjoen-perinnesauna-sipoo",
    code: "753",
    name: "Sipoonjoen perinnesauna",
    environment: "indoor",
    url: "https://saunotus.fi/saunavuorot/",
    website: "https://saunotus.fi/",
    before: "https://saunotus.fi/",
    proof: "056ff9de1fc96ec411b04d5d2b07b7061482bc314b202ad809ebd4305e803f3c",
    prior: "864cf30ec2306ab5cadbbe3c35029d30975b6063788171baa3d5aa9e0b4b1ace",
    currentPrior:["a2f581df27b881b5ada43a4c0709bbdb1927a65753333e82c0dbe33ae0aaf840"],
    bookablePublic:true,
    through: "2027-01-31",
    sessions: [
      { label: "Savusaunan yleisövuorot", waterOpen:true, times: "16-19/menReserved 16-19/womenReserved 16-19/reserved 17-19/reserved - 14-19/reserved 14-19/reserved",
        notes: ["Varaa paikka etukäteen. Maanantai on miesten vuoro ja tiistai naisten vuoro. Keskiviikon sekavuoro on hiljainen. Jätä puhelin ja keskustelut saunan ulkopuolelle.",
          "Torstain ja viikonlopun yleinen sekavuoro kestää kaksi tuntia. Käytä uima-asua.","Saunavuoro sisältää lämmin- ja kylmävesialtaat; joessa uimisen aukioloa ei vahvistettu."] },
    ],
  },
  {
    id: "fi-usva-spa-helsinki",
    code: "091",
    name: "USVA Spa by Terhen",
    environment: "indoor",
    url: "https://usvaspa.fi/info/",
    website: "https://usvaspa.fi/",
    before: "https://usvaspa.fi/",
    proof: "3e1f55ac0bc80c850a5c58e1c926c5d515997b2fcf7634427acdd2c032c28b53",
    prior: "e4b3c4c81bf1294572ec26c10525e3fb632627d40cf097a5c42da8f919fdd5fe",
    through: "2027-01-31",
    sessions: [
      { label: "Day Spa", times: "10-18 10-18 10-18 10-20 10-20 10-20 12-18",
        notes: ["Ikäraja on 16 vuotta. Varmista paikka varaamalla etukäteen.",
          "Näiden aikojen ulkopuoliset suomalaisen saunan vuorot on tarkoitettu hotellivieraille ja USVA Clubin jäsenille."] },
    ],
  },
  {
    id: "fi-hickaro-resort-kokkola",
    code: "272",
    name: "Hickarö Resort Sauna & Spa",
    environment: "mixed",
    url: "https://www.hickaroresort.fi/saunat",
    proof: "0399033bd6a4642de97eb029d0b1aaa2a33d1026f201fd878b0c0fbd9d913177",
    prior: "6781395ccb9df694b3996a4c95d8e05fd735c71631b358b5af134e1273299e30",
    currentPrior:["ea936e5698a65946023474f900cb21ecfac9831d42d0f1cc51cc71e66ccfd0c1"],
    bookablePublic:true,
    through: "2027-01-31",
    sessions: [
      { label: "Sauna & Spa", waterOpen:true, times: "15-20.30/reserved 15-20.30/reserved 15-20.30/reserved 15-20.30/reserved 15-21.30/reserved 12-21.30/reserved 12-19.30/reserved",
        notes: ["Varaa oma 1,5 tunnin saunavuoro. Tiistain erilliset aamuvuorot on tarkoitettu vain naisille. Yhteisissä saunoissa on käytettävä uima-asua. Ulkoporeallas ja kesä- sekä talviuinti ovat osa saunakäyntiä."] },
    ],
  },
  {
    id: "fi-juurikkasaari-jyvaskyla",
    code: "179",
    name: "Juurikkasaari",
    environment: "indoor",
    url: "https://www.juurikkasaari.fi/saunat-ja-aktiviteetit/saunamaailma-talvi/",
    proof: "8c4782b7241de0966e214fce10f51af2628447400e9315a274ba9ee666a4f420",
    prior: "89e67a5727620e0f10d6305e72cb37254d4703f01af09573e0fffd6dc0f4e8fd",
    currentPrior:["385b103b5438e0788f0d4dc577c35d0babcc757457ba288c4c590d2b1fbd441e"],
    through: "2027-05-06",
    sessions: [
      { label: "Talvikauden yleisövuoro", waterOpen:true, times: "- - 15-19 - - - -",end:"2027-01-31",
        notes: ["Keskiviikon sekasaunassa käytetään uima-asua. Maksu etukäteen tai juhlatalolla saavuttaessa.",
          "Torstai-illan avantosauna on jäsenten vuoro."] },
      {label:"Avantouinti kausijäsenyydellä",waterOpen:true,times:"0-24/seasonPass 0-24/seasonPass 0-24/seasonPass 0-24/seasonPass 0-24/seasonPass 0-24/seasonPass 0-24/seasonPass",end:"2027-05-05",notes:["Kausijäsenyys oikeuttaa rajattomaan talviuintiin; avanto pidetään uintivalmiina 24/7. Kausi päättyy 6.5.2027, viimeisen päivän kellonaikaa ei ilmoitettu."]},
      {label:"Pukutilat kausijäsenyydellä",times:"6-22/seasonPass 6-22/seasonPass 6-22/seasonPass 6-22/seasonPass 6-22/seasonPass 6-22/seasonPass 6-22/seasonPass",end:"2027-05-05",notes:["Pukuhuoneet, suihku ja WC avantouinnin aikana klo 6–22."]},
    ],
    normal:["2026-12-31","2027-01-01","2027-01-06","2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-30","2027-05-01"],
    sessionChanges:{"2027-01-06":{"Talvikauden yleisövuoro":"?"}},
  },
  {
    id: "fi-kiilopaan-savusauna-inari",
    code: "148",
    name: "Kiilopään savusauna",
    environment: "indoor",
    url: "https://www.kiilopaa.fi/kuurakaltio-savusauna-ja-uintipaikka",
    proof: "3569da0e3d4c21d5ad37b4db5d3a5d3a6e5cc43bf6dda4254035ab61b328da24",
    prior: "09e5314d58e163d5e9bfc258b8e9eaed8c82f2791e6333d32b46e26fe3a7c16e",
    currentPrior:["16451b20ad0a65773329a89b9c436a633c5d555b72e4eacc2827d3ad3f6f1182"],
    bookablePublic:true,
    through: "2027-01-31",
    sessions: [
      { label: "Saunamaailma, vuorot klo 14.30, 16.30 ja 18.30", waterOpen:true, times: sixDays("14.30-16/reserved+16.30-18/reserved+18.30-20/reserved"),
        notes: ["Varaa 1,5 tunnin vuoro. Saman päivän varaukset ja lippujen nouto ennen vuoroa vastaanotosta."] },
      { label: "Saunamaailma, vuorot klo 15, 17 ja 19", waterOpen:true, times: sixDays("15-16.30/reserved+17-18.30/reserved+19-20.30/reserved"),
        notes: ["Paikkoja voi varata kuluvalle ja seuraavalle viikolle. Saman päivän varaukset vain vastaanotosta."] },
    ],
  },
  {
    id: "fi-oittaan-saunat",
    code: "049",
    name: "Oittaan saunat",
    environment: "indoor",
    url: "https://www.oittaanetti.fi/",
    proof: "6b6308bc02b88bf31820316915dc853d162b180ce934e70abe0fe681ebc54a90",
    prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
    through: "2027-01-31",
    sessions: [
      { label: "Oittaan saunat", times: "- 10-20 10-20 10-20 10-16 10-16 10-16",
        notes: ["Naisten ja miesten erilliset saunat ovat avoinna ravintolan aukioloaikoina."] },
    ],
    changes: { "2026-12-31": "-", "2027-01-01": "-" },
  },
  {
    id: "fi-pitkajarven-sauna-kokemaki",
    code: "271",
    name: "Pitkäjärven sauna",
    environment: "indoor",
    url: "https://www.pitkajarvi.fi/rantasauna",
    proof: "47fd849df051a5f0821f8d5d36e5a40ca14f9a88777fc2b80dfbe8336d166538",
    prior: "d58701145725bb074083ee341de45fb578e97d9718a178b9e1d3d1211264219f",
    currentPrior:["f347b46cb00f2eeb2c9955db6db3a369881f5ff94c4a584dbf27df59a427c777"],
    through: "2027-01-31",
    sessions: [
      { label: "Rantasaunan yleisövuoro", waterOpen:true, times: "- - 16-20 - 18-22 8-12 16-20",
        notes: ["Muina aikoina sauna on varattavissa yksityiskäyttöön. Talvella laiturin päässä on avanto."] },
    ],
  },
  {
    id: "fi-marine-sauna-rauma",
    code: "684",
    name: "Marine Sauna",
    environment: "indoor",
    url: "https://www.satamarine.fi/saunat/",
    website: "https://www.satamarine.fi/kahvila/",
    before: "https://www.satamarine.fi/kahvila/",
    proof: "18b842b9cbe0b75994a8b76645e964e91144986b95b930029947af4badeaa0cf",
    prior: "1ca40ab5d5facb6f36a1bbc3558be6021ebf1fe693c717f058ccae0da1408aeb",
    currentPrior:["59be84b0c5749db86c153508d58eca0dc30f260c6bdccbb9cb5cc005ea9fd193"],
    through: "2027-01-31",
    sessions: [
      { label: "Marine Sauna", waterOpen:true, times: "15-22 15-22 6-11+15-22 15-22 6-11+15-22 8-22 12-22",
        notes: ["Sekasaunoihin voi tulla ilman ennakkovarausta. Majakkasauna ti ja la klo 15–22, yksityistilaisuuden aikana korvaava sauna.",
          "Palju pe klo 15–22, la klo 10–22 ja su klo 12–22."] },
    ],
  },
  {
    id: "fi-villa-vihta-ikaalinen",
    code: "143",
    name: "Villa Vihta",
    environment: "indoor",
    url: "https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",
    proof: "35b58abef76f641f556ef0183df19934c535f407df4e421355a4b755bebebb6b",
    prior: "e815d893a4394d7a994ff859deccf3e41993f2a1f205b7542fc637dd23ab9e83",
    currentPrior:["29cd1e6df598f67993f355a94f1092f6b95a1a909f34c51b072e15fdf22af731"],
    through: "2027-01-31",
    sessions: [
      { label: "Sauna ja avanto", waterOpen:true, times: "- 17-19.45 - 17-19.45 - - 17-19.45",
        notes: ["Siirry pukuhuoneisiin klo 19.45 ja poistu klo 20 mennessä. Avantoa saa käyttää vain saunavuorojen aikana."] },
    ],
    entry: "- 17-19.30 - 17-19.30 - - 17-19.30",
    changes: { "2026-12-30": "-", "2026-12-31": "-", "2027-01-01": "-", "2027-01-02": "-", "2027-01-03": "-" },
  },
  {
    id: "fi-kolpan-talviuintipaikka",
    code: "171",
    name: "Kolpan talviuintipaikka",
    environment: "outdoor",
    url: "https://www.joroinen.fi/en/leisure-and-culture/sports-facilities/outdoor-sports-facilities/",
    proof: "ff4d3398148c36362d1a42ee2d2a2d7d82f25abdc2b6e47b77050a8faf040404",
    prior: "c3b668b0355e01b947e4cfa74c2cf4f1f76055dbd1f614023828951ffae233d8",
    currentPrior:["a3f0bb1dd702f731c0356a49f15544ad5f92763a303d56d9f5c6c0dd28d38bb8"],
    through: "2027-01-31",
    sessions: [
      { label: "Kolpan sauna avaimen haltijoille", waterOpen:true, times: "- 17-19.15/men+19.15-22/women - 16-19.30/women+19.30-22/men - - -",
        notes: ["Kausimaksu ja kirjastosta noudettava henkilö- tai perhekohtainen avain vaaditaan. Avain on saman talouden käyttöön.",
          "Käyttöoikeuden hankkineet sopivat keskenään lämmitysvuoroista."] },
      {label:"Talviuinti kausiavaimella",waterOpen:true,times:"? ? ? ? ? ? ?",notes:["Talviuintipaikka on käytössä kausiavaimen haltijoille. Veden kellonaikoja ei julkaistu; naisten ja miesten vuorot koskevat saunaa."]},
    ],
  },
  {
    id: "fi-hellnas-marina-sauna-voyri",
    code: "946",
    name: "Hellnäs Marina sauna",
    environment: "mixed",
    url: "https://www.vora.fi/visitvora/aktiviteter/bastur/",
    website: "https://www.vora.fi/",
    before: "https://www.vora.fi/",
    proof: "1a55fec9b180614b16b8305f2b8dc9d0aeea48675d48134653f2402ece2a6fdc",
    prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
    through: "2027-01-31",
    sessions: [
      { label: "Hellnäs Marinan sauna", times: "10-20 10-20 10-20 10-20 10-20 10-20 10-20",
        notes: ["Sauna lämmitetään päivittäin. Ota yhteyttä satamaan ja varaa aika ennen käyntiä."] },
    ],
  },
];

export const winterSaunaHours = winterSaunaReviews.map(review => {
  const published = saunaHours(review);
  if (review.id !== "fi-caf-laiturin-sauna-kotka") return published;
  // The checked-in Kotka seed uses the café's name and separate holiday
  // rows; the published catalogue still uses the sauna's name and ranges.
  // Both share the operator's pool URL and coordinates.
  const seeded = saunaHours({ ...review, name: "Marina Cafe Laituri",
    prior: "fa079e009eab559cb4c059e28326f533ed0c25003406d0ffc4dc86d9737fc0eb" });
  return {
    ...published,
    matches(facility, section) {
      return published.matches(facility, section) ||
        facility.name === "Marina Cafe Laituri" && facility.operator === "Perheyhtiö JP Laine" &&
        section.location?.[0] === 60.45859 &&
        section.location[1] === 26.95117 && seeded.matches(facility, section);
    },
    ownsPrevious(section, replacement, now) {
      return published.ownsPrevious(section, replacement, now) ||
        section.name === "Marina Cafe Laituri" && seeded.ownsPrevious(section, replacement, now);
    },
  };
});

// The old municipality event now redirects to its home page. Nakkilan
// Verstas lists nine separate winter events; the information-only link
// on 7 January at 18:00 confirms that registration is already closed.
const formerEvent = "https://nakkila.fi/tapahtuma/avanto-ja-savusauna-3/";
const smokeSauna = "https://www.nakkilanverstas.fi/savusauna";
export const nakkilaReview = {
  id: "fi-nakkilan-verstaan-avantosauna", code: "531", name: "Nakkilan Verstaan avantosauna", environment: "mixed",
  url: "https://www.nakkilanverstas.fi/tapahtumat", before: formerEvent, website: smokeSauna,
  // January 2 exact native complete event-list edition: all nine dates,
  // times, venue and booking controls remain identical, including the
  // information-only Jan 7 18:00; unrelated concert package text changed.
  proof: "d290da1e5b5b050f235132cbc4db5942370f97151ba298a03521d9272c863f1a",
  prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  through: "2027-03-04",
  supplement: { url: smokeSauna, proof: "c53174d7a91f2c15d9cd814b39cd181d0c3edb5b736937bd3d8529938c853274" },
  sessions: [
    { label: "Avanto ja savusauna", times: "? ? ? ? ? ? ?",
      notes: ["Varaa paikka tapahtumasivulta ja tarkista vapaat vuorot. Sekasaunaan mahtuu 10 henkilöä.",
        "Maksa ravintolan tiskillä ennen vuoron alkua."] },
  ],
  changes: {
    "2027-01-07": "16.30-18/reserved+19.30-21.30/reserved",
    "2027-02-04": "16.30-18/reserved+18-19.30/reserved+19.30-21.30/reserved",
    "2027-03-04": "16.30-18/reserved+18-19.30/reserved+19.30-21.30/reserved",
  },
};
const nakkila = saunaHours(nakkilaReview);
export const nakkilaPool = {
  ...nakkila,
  matches(facility, section) {
    return [formerEvent, smokeSauna].includes(section.website) &&
      nakkila.matches(facility, { ...section, website: smokeSauna });
  },
};
