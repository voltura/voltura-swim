import {icelandDigitalTickets119} from "./iceland-digital-tickets119.mjs";
import {hellulaugTicketReview} from "./iceland-hellulaug-access.mjs";
import {seljavallalaugTicketReview} from "./iceland-seljavallalaug-access.mjs";
import {klausturTicketReview,dalvikWalletTicketReview} from "./iceland-public-wallet-tickets.mjs";
import { hiltonCurrentOffer,hiltonCurrentPin,hiltonCurrentUrl,hiltonCurrentDigest,hiltonTransitionAt } from "./iceland-hilton-transition.mjs";
import { icelandRenewableTickets } from "./iceland-renewable-tickets.mjs";

// Only the named ticket is priced. Keep the published age, access and date conditions.
export const icelandTicketReviews = [
  klausturTicketReview,dalvikWalletTicketReview,seljavallalaugTicketReview,hellulaugTicketReview,
  // 152: independently observed exact bilingual 2027 tariff at named Hrafnagil pool.
  // Icelandic page raw SHA 55d46e36601ad8ee2bcbe40e6e68f2d9c7b04210def1c67c8e19b4ca8b4e3f16.
  // English page SHA 999c51ee94cafa711be662ca96a4bfb216db16ed80762c8ebe4918140451a535 (10:18:00.402Z).
  // Municipal council adopted 2027 rates on 10 Dec 2026, but its pool page still says 2026:
  // https://www.esveit.is/eyjafjardarsveit/stjornsysla/skjol-og-utgefid-efni/fundargerdir/sveitarstjorn/3126
  // SHA 2c74e7ec4182f32a2ca8b2293c552cfae1582e6348bc80182f8edbbbd3387233.
  // Exact amounts from the dated directory table, not derived or individually confirmed by council.
  {sectionId:"is-sundlaugin-hrafnagili",destination:["Sundlaugin Hrafnagili","","6513","Sundlaugin Hrafnagili","Skólatröð 1, 605 Akureyri (dreifbýli)","outdoor",false],
    website:"https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",url:"https://sundlaugar.is/sundlaugasafn/ithrottamidstod-eyjafjardarsveitar/",
    checkedAt:"2027-01-02T10:19:25.411Z",digest:"1a3853ecf19227407463d90ce5dc3f04d715df18ecba7dcb5a05a1086040d6ee",
    until:"2028-01-01T00:00:00Z",proofs:["Verðskrá 2027","Börn, 6 - 17 ára Stakt gjald 360 kr. 10 miðar 3.300 kr. Árskort 3.300 kr.","Fullorðnir, 18 - 66 ára Stakt gjald 1.130 kr. 10 miðar 6.150 kr. 30 miðar 15.400 kr. Árskort 36.900 kr.","Eldri borgarar, 67 ára og eldri Stakt gjald 510 kr. 10 miðar 4.600 kr. Árskort 18.500 kr.","Námsmenn Árskort 18.500 kr.","Leiga Sundföt 1.025 kr. Handklæði 1.025 kr. Handklæði og sundföt 1.690 kr. Annað Sturta 510 kr.","Hrafnagilsskóla, 601 Eyjafirði"],
    previous:{url:"https://www.esveit.is/eyjafjardarsveit/mannlif/ithrottir-og-utivist/sundlaug-eyjafjardarsveitar",checkedAt:"2026-12-11T10:43:03.490Z",title:"Gjaldskrá fyrir sund og líkamsrækt",scope:"Stakt sund 2026",prices:["Fullorðnir 1.100 ISK","Börn 6–17 ára 350 ISK","Eldri borgarar 67+ 500 ISK"],terms:[]},
    offer:{title:"Birt gjaldskrá Hrafnagils 2027 – Sundlaugar.is",scope:"Stakur aðgangur í sundlaug og fjölskiptakort 2027",prices:["Fullorðnir 18–66 ára 1.130 ISK","Börn 6–17 ára 360 ISK","Eldri borgarar 67+ 510 ISK","Börn: 10 miðar 3.300 ISK, árskort 3.300 ISK","Fullorðnir: 10 miðar 6.150 ISK, 30 miðar 15.400 ISK, árskort 36.900 ISK","Eldri borgarar: 10 miðar 4.600 ISK, árskort 18.500 ISK","Námsmenn: árskort 18.500 ISK","Leiga: sundföt eða handklæði hvort um sig 1.025 ISK; bæði 1.690 ISK","Sturta 510 ISK"],terms:["Fjárhæðir samkvæmt sérstakri 2027 verðskrá á Sundlaugar.is. Sveitarstjórn samþykkti gjaldskrár 2027 þann 10. desember 2026 en eigin sundlaugarsíða sveitarfélagsins sýnir enn 2026 verð. Staðfestið nýju fjárhæðirnar og önnur aldurs- og afsláttarkjör hjá sundlauginni."]}},

  // 145: the current explicitly labelled 2027 directory prices agree with
  // the exact Jan 2 one-adult direct booking receipt preserved separately.
  // Operator homepage still publishes the old 2026 amounts while announcing
  // the New Year price adjustment (native 07:16:02.263Z SHA75108a104911a20415b2d9d030207bdb1b788a28f786367778d42d4dcaef276e).
  // The directory also shows an unspecified generic from-price; do not map it
  // to the named packages or infer a child age band.
  {sectionId:"is-skogarbod",destination:["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false],
    website:"https://www.forestlagoon.is/",url:"https://sundlaugar.is/en/sundlaugasafn/skogarbodin/",
    checkedAt:"2027-01-02T07:16:02.785Z",digest:"6d28c3197bb342d702a85a25ab042718f33469576c3b2ab86dec3a5cf2c65d35",
    forestStanding145:true,until:"2027-12-31T23:59:59Z",proofs:["Prices 2027","Warm package","7,790","10,950","11,950","3,890","Vaðlaskógur"],
    previous:{url:"https://www.forestlagoon.is/is",checkedAt:"2026-12-11T11:56:00.575Z",title:"Aðgangur í Skógarböðin",scope:"Warm – stakur almennur aðgangur",prices:["Warm 7.490 ISK","Handklæðaleiga 1.400 ISK","Börn 6–15 ára 3.790 ISK","Börn 5 ára og yngri ókeypis"],terms:["Calm og Delight eru aðrir pakkar. Tímabókaður miði tryggir aðeins aðgang á tilteknum tíma.","Síðasti bókunartími 18:30 fyrir börn 12 ára og yngri samkvæmt verðskrá."]},
    offer:{title:"Birt pakkaverð Skógarbaðanna 2027",scope:"Nafngreindir aðgangspakkar 2027 (ekki tiltekin tímasetning)",prices:["Hlýja (fullorðnir) 7.790 ISK","Ró (fullorðnir, drykkur og handklæði) 10.950 ISK","Unun (fullorðnir, tveir drykkir og handklæði) 11.950 ISK","Hlýja (börn, aldursbil ekki birt í þessari töflu) 3.890 ISK"],terms:["Nafngreind pakkaverð í birtri 2027 töflu sundlaugar.is; fullorðinsverðin samræmast athugaðri bókun fyrir 2. janúar 2027 kl. 10:00.","Sérstakt almennt frá-verð í töflunni er ekki staðfest verð þessara pakka. Aldurskjör barna eru ekki tilgreind í 2027 töflunni; staðfestið endanlegt verð, aldurskjör og lausan tíma við bókun."]}},
  // Exact current bilingual Grandi Spa tariff, independent native current
  // review. Historical renewable article remains unchanged; no generic
  // seed freshness is inferred. English owner page checked 18:00:57.303Z
  // 99678c3931f1e47b5b38f2a995579c2e1010f62b2220dfdd979e2edcae2da922.
  {sectionId:"is-grandi-spa",destination:["Grandi Spa","Center Hotels","0000","Grandi Spa","Seljavegur 2, 101 Reykjavík","indoor",true],
    website:"https://www.centerhotels.com/is/spa",
    url:"https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa",checkedAt:"2027-01-01T18:01:06.605Z",
    digest:"ebf95574f51887915585c74f0268a05b188c1045928cea8511034fa888ef173b",
    proofs:["Aðgangur kostar 5.900 kr. á mann.","Bóka þarf aðgang að heilsulindinni með a.m.k. 24 klst. fyrirvara.","Aðgangur er innifalið með aðgangi að heilsulindinni."],
    previous:{url:"https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa",checkedAt:"2026-12-31T17:15:19.616Z",
      title:"Verð hjá Granda spa",scope:"Stök heimsókn",prices:["Aðgangur 5.900 ISK"],terms:["Aðgangur að tækjasal er innifalinn. Bóka þarf með að minnsta kosti 24 klst. fyrirvara."]},
    offer:{title:"Verð hjá Granda spa",scope:"Stök heimsókn",prices:["Aðgangur 5.900 ISK"],terms:["Aðgangur að tækjasal er innifalinn. Bóka þarf með að minnsta kosti 24 klst. fyrirvara."]}},
  // Exact same published ordinary price and group price, current bilingual
  // owner confirmation 02 Jan. EN projection ec8e7c775b7a1655dc66618185e13a7e0ce80bd5eabc38c702658a5148c1c8bb
  // independently corroborates the price/booking terms; age-policy conflict
  // remains in the existing visitor guidance, not the tariff.
  {sectionId:"is-midgardur-spa",destination:["Miðgarður Spa","Center Hotels","0000","Miðgarður Spa","Laugavegur 120, 105 Reykjavík","mixed",true],
    website:"https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
    url:"https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa",checkedAt:"2027-01-02T03:36:17.878Z",
    digest:"d40d7444c9597ee857083e4a189e918f6cda60b0dda32cb7da6d05960460c5fa",
    proofs:["Við komu fá gestir afhent handklæði, baðsloppa og inniskó.","það kostar 4.700 kr. á mann.","Bóka þarf aðgang að spainu með a.m.k. 24 tíma fyrirvara.","5 manna hóp eða fleiri er á 4.000 kr. á mann."],
    previous:{url:"https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa",checkedAt:"2026-12-31T22:45:41.858Z",
      title:"Miðgarður Spa",scope:"Stakur aðgangur að heilsulind",prices:["Stakur aðgangur 4.700 ISK","Hópar 5+ 4.000 ISK á mann"],terms:["Handklæði, baðsloppur og inniskór innifalin. Bóka þarf með að minnsta kosti 24 tíma fyrirvara."]},
    offer:{title:"Miðgarður Spa",scope:"Stakur aðgangur að heilsulind",prices:["Stakur aðgangur 4.700 ISK","Hópar 5+ 4.000 ISK á mann"],terms:["Handklæði, baðsloppur og inniskór innifalin. Bóka þarf með að minnsta kosti 24 tíma fyrirvara."]}},
  // Current owner landing page + both named package pages checked 02 Jan:
  // /hotsprings 9a6e4b0c81dc5744859241571a6e50af0c38eac3c1132ffd0e5c68a4dbcd6e97
  // /bathhouse 72ef37742a57d4314134ff56e52ef352d1521b86b1a674d4166894d75855e2d1.
  // Both are published starting prices, not a quoted reservation price.
  {sectionId:"is-reykjabod",destination:["Reykjaböð","Reykjaböð","8717","Reykjaböð","Reykjadalur, 810 Hveragerði","mixed",false],
    url:"https://reykjabod.is/",checkedAt:"2027-01-02T03:43:10.892Z",
    digest:"5ce327c4c579c9340426807b9b40148ef65c810f82220fcf6e1cbd76931181c5",
    proofs:["Classic admission Hot Springs Pass","Price from 9,490 ISK Find out more Signature admission Hot Springs & Bathhouse Pass","Price from 18,490 ISK"],
    previous:{url:"https://reykjabod.is/",checkedAt:"2027-01-01T01:15:02.084Z",title:"Aðgangur í Reykjaböð",scope:"Stakur almennur Hot Springs Pass",prices:["Classic frá 8.900 ISK"],terms:["Signature með Bathhouse er sérpakki frá 16.900 ISK."]},
    previousAlternatives:[{url:"https://reykjabod.is/",checkedAt:"2026-12-11T12:10:22.568Z",title:"Aðgangur í Reykjaböð",scope:"Stakur almennur Hot Springs Pass",prices:["Classic frá 8.900 ISK"],terms:["Signature með Bathhouse er sérpakki frá 16.900 ISK, bundinn við 18 ára og eldri."]}],
    offer:{title:"Aðgangur í Reykjaböð",scope:"Stakur almennur Hot Springs Pass",prices:["Classic frá 9.490 ISK"],terms:["Signature með Bathhouse er sérpakki frá 18.490 ISK."]}},
  {sectionId:"is-hilton-reykjavik-spa",destination:hiltonCurrentPin,url:hiltonCurrentUrl,checkedAt:hiltonTransitionAt,digest:hiltonCurrentDigest,
    proofs:["Reykjavík Spa Hilton - Admission Spa admission: ISK 6.900 Hotel guest rate: ISK 4.590","The minimum age for access to Reykjavík Spa Hilton and massage treatments is 16 years."],
    offer:hiltonCurrentOffer},
  // Approved 2027 adult price, verified after the year rolled over. Do not retain 2026 child or discounted rates.
  {"sectionId":"is-stapalaug","destination":["Stapalaug","","2000","Stapalaug","Dalsbraut 11, 260 Reykjanesbær","mixed",false],"website":"https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug","url":"https://www.reykjanesbaer.is/stjornsysla/stjornsyslan/fundargerdir/731-fundur-baejarstjornar-reykjanesbaejar","checkedAt":"2027-01-01T03:38:19.650Z","digest":"e65ea60ba3bb1700d7b9fdaeb8c39849f7022d40ced1c2578f08e59d16184fcf","until":"2027-12-31T00:00:00Z","proofs":["Gjaldskrá Reykjanesbæjar 2027 samþykkt 11-0.","Til samanburðar verður stakur miði í Reykjanesbæ 1.350 krónur á næsta ári","stakur sundmiði fyrir fullorðna um 50 krónur eða 3,85%"],"previous":{"url":"https://www.reykjanesbaer.is/reykjanesbaer/fjarmal/gjaldskra-2026","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Reykjanesbæjar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Börn 10–18 ára 240 ISK","67 ára og eldri og öryrkjar 240 ISK"],"terms":["Frítt undir 10 ára aldri samkvæmt gjaldskrá. Börn 10–18 ára búsett í Reykjanesbæ fá fría ársáfyllingu gegn útgefnu aðgangskorti. Kortagjald á aðeins við áfyllingar á fjölskipta- og árskortum."]},"offer":{"title":"Gjaldskrá sundlauga Reykjanesbæjar 2027","scope":"Stakur aðgangur fullorðinna 2027","prices":["Fullorðnir 1.350 ISK"],"terms":["Bæjarstjórn samþykkti gjaldskrá 2027 þann 15. desember 2026. Í fundargerð er aðeins tilgreint stakt fullorðinsgjald; önnur aldurs- og afsláttarkjör 2027 eru óstaðfest."]}},
  {"sectionId":"is-sundlaug-njardvikur","destination":["Sundlaug Njarðvíkur","","2000","Sundlaug Njarðvíkur","Norðurstíg 4, 260 Reykjanesbæ","mixed",false],"website":"https://www.reykjanesbaer.is/mannlif/sundlaugar/sundlaug-njardvikur","url":"https://www.reykjanesbaer.is/stjornsysla/stjornsyslan/fundargerdir/731-fundur-baejarstjornar-reykjanesbaejar","checkedAt":"2027-01-01T03:38:19.650Z","digest":"e65ea60ba3bb1700d7b9fdaeb8c39849f7022d40ced1c2578f08e59d16184fcf","until":"2027-12-31T00:00:00Z","proofs":["Gjaldskrá Reykjanesbæjar 2027 samþykkt 11-0.","Til samanburðar verður stakur miði í Reykjanesbæ 1.350 krónur á næsta ári","stakur sundmiði fyrir fullorðna um 50 krónur eða 3,85%"],"previous":{"url":"https://www.reykjanesbaer.is/reykjanesbaer/fjarmal/gjaldskra-2026","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Reykjanesbæjar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Börn 10–18 ára 240 ISK","67 ára og eldri og öryrkjar 240 ISK"],"terms":["Frítt undir 10 ára aldri samkvæmt gjaldskrá. Börn 10–18 ára búsett í Reykjanesbæ fá fría ársáfyllingu gegn útgefnu aðgangskorti. Kortagjald á aðeins við áfyllingar á fjölskipta- og árskortum."]},"offer":{"title":"Gjaldskrá sundlauga Reykjanesbæjar 2027","scope":"Stakur aðgangur fullorðinna 2027","prices":["Fullorðnir 1.350 ISK"],"terms":["Bæjarstjórn samþykkti gjaldskrá 2027 þann 15. desember 2026. Í fundargerð er aðeins tilgreint stakt fullorðinsgjald; önnur aldurs- og afsláttarkjör 2027 eru óstaðfest."]}},
  {"sectionId":"is-vatnaverold-reykjanesbae","destination":["Vatnaveröld Reykjanesbæ","","2000","Vatnaveröld Reykjanesbæ","Sunnnubraut 31, 230 Reykjanesbæ","indoor",false],"website":"https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold","url":"https://www.reykjanesbaer.is/stjornsysla/stjornsyslan/fundargerdir/731-fundur-baejarstjornar-reykjanesbaejar","checkedAt":"2027-01-01T03:38:19.650Z","digest":"e65ea60ba3bb1700d7b9fdaeb8c39849f7022d40ced1c2578f08e59d16184fcf","until":"2027-12-31T00:00:00Z","proofs":["Gjaldskrá Reykjanesbæjar 2027 samþykkt 11-0.","Til samanburðar verður stakur miði í Reykjanesbæ 1.350 krónur á næsta ári","stakur sundmiði fyrir fullorðna um 50 krónur eða 3,85%"],"previous":{"url":"https://www.reykjanesbaer.is/reykjanesbaer/fjarmal/gjaldskra-2026","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Reykjanesbæjar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Börn 10–18 ára 240 ISK","67 ára og eldri og öryrkjar 240 ISK"],"terms":["Frítt undir 10 ára aldri samkvæmt gjaldskrá. Börn 10–18 ára búsett í Reykjanesbæ fá fría ársáfyllingu gegn útgefnu aðgangskorti. Kortagjald á aðeins við áfyllingar á fjölskipta- og árskortum."]},"offer":{"title":"Gjaldskrá sundlauga Reykjanesbæjar 2027","scope":"Stakur aðgangur fullorðinna 2027","prices":["Fullorðnir 1.350 ISK"],"terms":["Bæjarstjórn samþykkti gjaldskrá 2027 þann 15. desember 2026. Í fundargerð er aðeins tilgreint stakt fullorðinsgjald; önnur aldurs- og afsláttarkjör 2027 eru óstaðfest."]}},
  // Current 2027 operator PDF. Preserve only non-price parts of exact old visitor note.
  {"sectionId":"is-blue-lagoon","destination":["Bláa Lónið","","2300","Bláa Lónið","Norðurljósavegur 9, 240 Grindavík","outdoor",true],"website":"https://www.bluelagoon.com/day-visit/the-blue-lagoon","url":"https://www.datocms-assets.com/213834/1797958192-blue-lagoon-rate-card-2027-261222.pdf","checkedAt":"2027-01-01T01:23:06.048Z","digest":"ca382d5b84b997a0ca9cf223f8c3e47257326aa9260815a5bf9673918a292a71","pdfPage":1,"until":"2028-01-01T00:00:00Z","proofs":["Prices 2027","For individuals: prices are dynamic.","Price from ISK 13,990 ISK 16,990 ISK 21,990","All prices are per person, in Icelandic krona."],"retireOnVerifiedImport":true,"retiredPriceNote":"Comfort begins at 12,990 ISK with timed advance booking. It includes a towel, silica mask, one non-alcoholic drink, sauna, steam bath and access to the colder lagoon.","remainingNote":"Comfort includes a towel, silica mask, one non-alcoholic drink, sauna, steam bath and access to the colder lagoon.","offer":{"title":"Bláa Lónið – frá-verð 2027","scope":"Dagsgestir – einstaklingsverð, breytileg eftir tíma og eftirspurn","prices":["Comfort frá 13.990 ISK á mann","Premium frá 16.990 ISK á mann","Signature frá 21.990 ISK á mann"],"terms":["Bóka verður valinn dag og tíma. Verðið breytist eftir eftirspurn og framboði; endanlegt verð sést við bókun. Hópverð er annar gjaldliður.","Lágmarksaldur 2 ár, börn undir 15 ára í fylgd fullorðins. Sérstök barnaverð fyrir hópa eru ekki almenn einstaklingsverð."]}},
  // Operator 2027 public rate card first verified after Iceland year rollover. Changing-room prices, never per-person.
  {"sectionId":"is-blue-lagoon-retreat-spa","facilityId":"is-blue-lagoon","destination":["Bláa Lónið","","2300","Retreat Spa","Norðurljósavegur 11, 240 Grindavík","mixed",true],"website":"https://www.bluelagoon.com/day-visit/retreat-spa","url":"https://www.datocms-assets.com/213834/1798014816-rt-spa-a4-rate-card-2027-261222-2.pdf","checkedAt":"2027-01-01T01:19:49.777Z","digest":"0e08209412e150eed80fd9fcae028b457331d42abdf6e899b99cbbf22cd1f8e4","pdfPage":1,"until":"2028-01-01T00:00:00Z","proofs":["Prices 2027","5 hours","1 or 2 guests Dynamic pricing ISK 79,000-119,000 per changing room","ISK 179,000 per changing room","Guests must be 12 or older and guests under 18 must be accompanied by an adult."],"offer":{"title":"Retreat Spa – verðskrá 2027","scope":"Dagsgestir – búningsklefi fyrir einn eða tvo, ekki verð á mann","prices":["5 klst. 79.000–119.000 ISK á búningsklefa (breytilegt verð)","Heill dagur 179.000 ISK á búningsklefa"],"terms":["Búningsklefi fyrir einn eða tvo gesti; fyrirfram bókun. Lágmarksaldur 12 ár, yngri en 18 ára í fylgd fullorðins.","Aðgangur að Retreat Lagoon og Blue Lagoon, Blue Lagoon Ritual, handklæði, sloppur, inniskór og einn drykkur innifalin. Staðfestið endanlegt verð fyrir valinn tíma við bókun; verð getur breyst.","Heilsdagsmiði gildir við sveigjanlega komu frá 08:00 og brottför til 20:00. Lava Cove einkaaðgangur er annar gjaldliður."]}},
  {"sectionId":"is-sundlaugin-a-hvammstanga","destination":["Sundlaugin á Hvammstanga","","5508","Sundlaugin á Hvammstanga","Hlíðarvegi, 530 Hvammstanga","outdoor",false],"website":"https://www.hunathing.is/is/thjonusta/ithrottir-tomstundir/ithrottahus-raektin","pdfPage":1,"url":"https://www.hunathing.is/static/files/Gjaldskrar/2026/gjaldskra-ithrottamidstod-2026.pdf","checkedAt":"2026-12-31T14:34:38.545Z","digest":"2000219f6af18e53b937114badc2d626b9e67e9ad8d098e5ff49d75a22fab939","until":"2027-01-01T00:00:00Z","proofs":["Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra árið 2026","67 ára og eldri Almennt 75% örorkulífeyrisþegar 16-18 ára Sundlaug Stakur miði 1.200 600","Börn á grunnskólaaldri, stakur miði 340","Frítt fyrir börn 0-6 ára","Samþykkt á 396. fundi sveitarstjórnar þann 18. nóvember 2025."],"offer":{"title":"Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra 2026","scope":"Stakur aðgangur að sundlaug","prices":["Almennt 1.200 ISK","67 ára og eldri, 75% örorkulífeyrisþegar, 16–18 ára: 600 ISK","Börn á grunnskólaaldri 340 ISK","Börn 0–6 ára frítt"],"terms":["Þrektækjasalur og önnur þjónusta eru aðrir gjaldskrárliðir."]}},
  {"sectionId":"is-sundlaugin-a-hvammstanga","destination":["Sundlaugin á Hvammstanga","","5508","Sundlaugin á Hvammstanga","Hlíðarvegi, 530 Hvammstanga","outdoor",false],"website":"https://www.hunathing.is/is/thjonusta/ithrottir-tomstundir/ithrottahus-raektin","pdfPage":1,"url":"https://www.hunathing.is/static/files/Gjaldskrar/2027/gjaldskra-fyrir-ithrottamidstod-2027.pdf","checkedAt":"2026-12-31T14:34:37.779Z","digest":"8aead361783a92997c2df242233ad8351d1265b6f11b5bff09d04a8521ea1917","from":"2027-01-01T00:00:00Z","until":"2027-12-31T00:00:00Z","proofs":["Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra árið 2027","67 ára og eldri Almennt 75% örorkulífeyrisþegar 16-18 ára Sundlaug Stakur miði 1.200 600","Börn á grunnskólaaldri, stakur miði 340","Frítt fyrir börn 0-6 ára","Samþykkt á 409. fundi sveitarstjórnar þann 12. nóvember 2026."],"offer":{"title":"Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra 2027","scope":"Stakur aðgangur að sundlaug","prices":["Almennt 1.200 ISK","67 ára og eldri, 75% örorkulífeyrisþegar, 16–18 ára: 600 ISK","Börn á grunnskólaaldri 340 ISK","Börn 0–6 ára frítt"],"terms":["Þrektækjasalur og önnur þjónusta eru aðrir gjaldskrárliðir."]},"previous":{"url":"https://www.hunathing.is/static/files/Gjaldskrar/2026/gjaldskra-ithrottamidstod-2026.pdf","checkedAt":"2026-12-31T14:34:38.545Z","title":"Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra 2026","scope":"Stakur aðgangur að sundlaug","prices":["Almennt 1.200 ISK","67 ára og eldri, 75% örorkulífeyrisþegar, 16–18 ára: 600 ISK","Börn á grunnskólaaldri 340 ISK","Börn 0–6 ára frítt"],"terms":["Þrektækjasalur og önnur þjónusta eru aðrir gjaldskrárliðir."]},"retiredPriceNote":"Samþykkt gjaldskrá 2026 gefur 1.200 kr. fyrir stakan fullorðinsmiða í sund og 340 kr. fyrir börn á grunnskólaaldri. Gjald í líkamsrækt er sérstakur liður.","remainingNote":"Gjald í líkamsrækt er sérstakur liður.","previousAlternatives":[{"url":"https://www.hunathing.is/static/files/Gjaldskrar/2027/gjaldskra-fyrir-ithrottamidstod-2027.pdf","checkedAt":"2027-01-01T00:00:00Z","title":"Gjaldskrá Íþróttamiðstöðvar Húnaþings vestra 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Almennt 1.200 ISK","67 ára og eldri, 75% örorkulífeyrisþegar og 16–18 ára 600 ISK","Börn á grunnskólaaldri 340 ISK"],"terms":["Í sundlaugarkafla gjaldskrár kemur fram: Frítt fyrir börn 0–6 ára."]}]},
  {"sectionId":"is-bryggjusauna","destination":["Bryggjusauna","Bryggjusauna","4200","Bryggjusauna","Kristjánsgata 23, 400 Ísafjörður","mixed",true],"website":"https://www.bryggjusauna.is/","url":"https://bookings.brafasystems.com/book/bryggjusauna-isafirdi","checkedAt":"2026-12-31T14:25:31.891Z","digest":"b16ec45a41f5f6c20b0a1495e382b82bcd162dc3ba9140e434ae6391469440c9","proofs":["Stakur tími/ Single ticket Bryggjusauna 60–120 mínfrá 3.900 kr.","Einkasauna / private sauna Bryggjusauna 60–240 mínfrá 35.000 kr."],"offer":{"title":"Bryggjusauna – frá-verð í bókunarvél","scope":"Bókaðir sameiginlegir tímar og einkaleiga","prices":["Stakur tími (60–120 mín) frá 3.900 ISK","Einkasauna (60–240 mín) frá 35.000 ISK"],"terms":["Birt frá-verð, ekki staðfest verð tiltekinnar tímalengdar. Bókið í bókunarvél og staðfestið endanlegt verð og lausan tíma."]}},
  {
    // Final approved budget, 9 Dec 2026; 16 Nov proposal named under-18s,
    // but the final notice does not restate the age limit.
    // Council approval: https://www.bolungarvik.is/cdn/documents/Fundargerdir/Baejarrad-2026/Baejarstjorn_-_832-fundargerd.pdf?v=1796804989
    // Earlier proposal: https://www.bolungarvik.is/stjornsysla/upplysingar-og-midlun/frettir-og-tilkynningar/laegri-fasteignagjold-og-aukinn-studningur-vid-fjolskyldur-i-bolungarvik
    sectionId: "is-sundlaug-bolungarvikur",
    destination: ["Sundlaug Bolungarvíkur","","4100","Sundlaug Bolungarvíkur","Höfðastíg 1, 415 Bolungarvík","mixed",false],
    website: "https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar",
    url: "https://www.bolungarvik.is/stjornsysla/upplysingar-og-midlun/frettir-og-tilkynningar/fjarhagsaaetlun-2027-samthykkt",
    checkedAt: "2026-12-31T13:55:17.777Z",
    digest: "194f14f6b55cfa12312517a3a3c03926339104a7bdb019d7b339ebff30abb1f7",
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    proofs: ["Bæjarstjórn Bolungarvíkur hefur samþykkt fjárhagsáætlun fyrir árið 2027", "fríu sundi fyrir börn og ungmenni"],
    previous: {"url":"https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar","title":"Gjaldskrá Musteris vatns og vellíðunar","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.390 ISK","7–16 ára 360 ISK","Yngri en 6 ára frítt","Ellilífeyrisþegar og öryrkjar 695 ISK"],"terms":["Tækjasalur og sund kosta 1.650 ISK saman. Gjaldskrá tilgreinir ekki verð fyrir 6 ára börn."]},
    offer: {
      title: "Samþykkt fjárhagsáætlun 2027 – barnaaðgangur",
      scope: "Frítt sund fyrir börn og ungmenni; önnur gjöld óstaðfest",
      prices: ["Börn og ungmenni frítt"],
      terms: ["Samþykkt fjárhagsáætlun 2027 nefnir frítt sund fyrir börn og ungmenni. Tillagan 16. nóvember sagði yngri en 18 ára, en lokatilkynningin tilgreinir ekki aldursmörk.", "Endanleg gjaldskrá fullorðinna, eldri borgara og öryrkja hefur ekki verið staðfest. Eldri verðskrá á vef laugarinnar er ekki staðfest fyrir árið 2027."],
    },
  },
  {"sectionId":"is-sjalfsbjorg-sundlaug","destination":["Sundlaug Sjálfsbjargar","Sjálfsbjörg landssamband hreyfihamlaðra","0000","Sundlaug Sjálfsbjargar","Hátún 12, Reykjavík","indoor",false],"url":"https://sjalfsbjorg.is/starfsemin/sundlaugin/","checkedAt":"2026-12-31T12:45:13.405Z","digest":"fe7344e8855239a2a77ab0aa1fa95b55e567cf42101fe8c3c4a3a47ca2760b2e","proofs":["Sundlaug Sjálfsbjargar í Hátúni 12 er opin fyrir almenning","Aðgangskort fæst hjá okkur og kostar kr. 15.000.- Kortið gildir í sex mánuði.","Íbúum í Hátúni 10, 12 og félagsmönnum Sjálfsbjargar lsh býðst 15% afsláttur."],"offer":{"title":"Aðgangskort Sundlaugar Sjálfsbjargar","scope":"Sex mánaða aðgangskort – ekki stakur miði","prices":["Sex mánaða kort 15.000 ISK","Íbúar Hátúns 10 og 12 og félagsmenn Sjálfsbjargar 15% afsláttur"],"terms":["Heimildin lýsir tveimur tímabilum, janúar til júlí og ágúst til ársloka. Staðfestið nákvæma gildistíma hjá Sjálfsbjörgu.","Stakur miði er ekki tilgreindur."]}},
  {"sectionId":"is-sundlaugin-bodathingi","destination":["Sundlaugin Boðaþingi","Kópavogsbær","1000","Sundlaugin Boðaþingi","Boðaþing 9, 203 Kópavogur","indoor",false],"url":"https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/sundlaugin-bodathingi","checkedAt":"2026-12-31T11:26:08.744Z","digest":"ab0bda2026ca192d05c4448060c3662387702f82a3205c0aadeb3c27bb1663e3","proofs":["almenningslaug opin eldri borgurum (67+)","Opnunartími laugarinnar fyrir almenning er virka daga kl 13:30-16:00","Gjaldskráin tekur gildi 1. janúar 2027. Börn yngri en 18 ára, öryrkjar og 67 ára og eldri fá frítt í sund."],"from":"2027-01-01T00:00:00Z","until":"2027-12-31T00:00:00Z","offer":{"title":"Gjaldskrá sundlaugar 2027","scope":"Almennur aðgangur eingöngu 67 ára og eldri","prices":["67 ára og eldri frítt"],"terms":["Skólasund og sundnámskeið eru sérstök starfsemi; almennur aðgangur er eingöngu fyrir 67 ára og eldri."]}},
  {"sectionId":"is-reykjafjardarlaug","destination":["Reykjafjarðarlaug","","4604","Reykjafjarðarlaug","Bíldudalsvegur, 465 Bíldudal","outdoor",false],"website":"https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/sumarid-i-vesturbyggd/","url":"https://laug.is/laug/reykjafjardarlaug","checkedAt":"2026-12-31T11:04:42.169Z","digest":"77ad4d4094473f90609dfa652c61b58c4233f8b96fed8d4ad84d989b9fb18488","proofs":["Reykjafjarðarlaug er rúmgóð steinsteypt útilaug í Reykjarfirði við Arnarfjörð","Reykjafjarðarlaug er opin almenningi og gjaldfrjáls, en gestir eru hvattir til að skilja ekkert eftir sig og ganga vel um. Frjáls framlög má setja í styrktarkassa við laugina."],"offer":{"title":"Aðgangur samkvæmt Laug.is","scope":"Gjaldfrjáls aðgangur með valfrjálsu framlagi","prices":["Ókeypis"],"terms":["Laug.is nefnir styrktarkassa fyrir frjáls framlög. Sveitarfélagið segir að aðgengi sé háð ástandi vega."]}},
  {"sectionId":"is-ithrottahus-vopnafjardar-sauna","destination":["Sauna í Íþróttahúsi Vopnafjarðar","Vopnafjarðarhreppur","7502","Sauna í Íþróttahúsi Vopnafjarðar","Hamrahlíð 15, 690 Vopnafjörður","indoor",false],"website":"https://vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/ithrottahus","url":"https://vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/ithrottahus/verdskra","checkedAt":"2026-12-31T10:58:46.666Z","digest":"16961d81578c3de04e1c62c2d82720daec2e0d652710eaa2ef33ed7e85d0c18e","proofs":["Verðskrá yfir leigu á sal, aðgang að þreksal, sauna og fleira","Sauna Stakur tími pr. einstakling 850 kr. 5 tíma kort 3.100 kr. 10 tíma kort 5.400 kr."],"retiredPriceNote":"Stakur tími í saunu kostar 850 kr. á mann. Stakur tími í þreksal er sér gjaldskrárliður. Opnunartími íþróttahússins segir ekki hvenær saunan er opin.","offer":{"title":"Gjaldskrá saunu í Íþróttahúsi Vopnafjarðar","scope":"Stakur tími og skiptakort fyrir saunu","prices":["Stakur tími á mann 850 ISK","5 tíma kort 3.100 ISK","10 tíma kort 5.400 ISK"],"terms":["Líkamsrækt er sér gjaldskrárliður. Hafið samband vegna opnunartíma saunu; opnunartími íþróttahússins staðfestir ekki aðgengi að saunu."]}},
  {"sectionId":"is-skalakot-spa","destination":["Skálakot – heilsulind","Skálakot Manor Hotel","8613","Skálakot – heilsulind","Skálakoti, 861 Hvolsvöllur","indoor",false],"url":"https://skalakot.is/spa/","checkedAt":"2026-12-31T10:55:24.979Z","digest":"08aa35d6315442bd8d2339b19e1b9e2ec064c44b4ca7c0b791b66b3a72bc54fa","proofs":["ENJOY OUR SPA SAUNA & HOT TUB","All of our guests enjoy complimentary access to our open spa!","Day visitors can access the spa for a fee Open entrance: 4.500 isk. per person Private: 45.000 isk. per hour"],"offer":{"title":"Verðskrá heilsulindar Skálakots","scope":"Almennur aðgangur og einkaleiga","prices":["Dagsgestir 4.500 ISK á mann","Einkaaðgangur 45.000 ISK á klukkustund"],"terms":["Almennur aðgangur er innifalinn fyrir hótelgesti; gestir velja tíma við innritun. Dagsgestir geta sent bókunarbeiðni á vefnum."]}},
  {
    sectionId: "is-silfra-spa",
    destination: ["Silfra Spa","Hótel Ísland","0000","Silfra Spa","Ármúli 9, 108 Reykjavík","indoor",false],
    url: "https://www.hotelisland.is/hours-prices-silfraspa",
    checkedAt: "2026-12-31T10:49:33.910Z",
    digest: "5defa14b876c17091ccf6a80f352dabc6570cf2d94950406215528762b0a567f",
    proofs: ["ONE TIME SPA ENTRENCE FOR PUBLIC Enjoy your spa entrance with great equiped gym 4.200kr","Access to the Slifra Spa is for 16 years and older guests. Towels and bathrobes are included. Entrance fee: 4.200 ISK for public 2.500 ISK for Hótel Ísland guests"],
    offer: {
      title: "Aðgangur að Silfra Spa",
      scope: "Stakur aðgangur að heilsulind og líkamsrækt",
      prices: ["Dagsgestir 4.200 ISK","Hótelgestir 2.500 ISK"],
      terms: ["16 ára aldurstakmark. Handklæði og sloppur innifalin."],
    },
  },
  {
    // Same Nauthólsvegur venue as the former Natura Spa; retain the existing ID.
    sectionId: "is-natura-spa",
    destination: ["Natura Spa","Berjaya Reykjavík Natura","0000","Natura Spa","Nauthólsvegur 52, 102 Reykjavík","indoor",false],
    website: "https://www.icelandhotelcollectionbyberjaya.com/is/hotel/reykjavik/icelandair-hotel-reykjavik-natura/natura-spa",
    url: "https://www.reykjavikspa.is/is/reykjavik-spa-askja/",
    checkedAt: "2026-12-31T10:50:40.869Z",
    digest: "bb63a032bf1e065e022dd360e07bd6fbcee18de60828eb028ac7fd7dbfba95db",
    proofs: ["Reykjavík Spa Askja - Aðgangur Aðgangur að heilsulind: 6.900 kr. Verð fyrir hótelgesti: 3.800 kr.","Aðgangur að heilsulind fyrir 1 Price per 1 person.","Towel and robe included."],
    retiredPriceNote: "Reykjavík Spa Askja lists 6,900 ISK for spa admission and 3,800 ISK for hotel guests.",
    offer: {
      title: "Reykjavík Spa Askja – aðgangur",
      scope: "Stakur aðgangur að heilsulind",
      prices: ["Dagsgestir 6.900 ISK","Hótelgestir 3.800 ISK"],
      terms: ["Handklæði og sloppur innifalin samkvæmt bókunarlýsingu."],
    },
  },
  {"sectionId":"is-kria-fargufa","destination":["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],"website":"https://www.kriafargufa.is/","url":"https://www.kriafargufa.is/gufu-og-gaedastundir","checkedAt":"2026-12-31T10:45:37.838Z","digest":"f509dd8d239842252597497dd889a14d7278c8816d806226318397151b3dc044","proofs":["Almenn gufa er 60 mín. í Kríu fargufu og hægt er að bóka pláss fyrir 1-6 einstaklinga.","Verð í almenna gufu: Stakt skipti: kr. 4.500.-","Verð fyrir 60 mín einkagufu er kr. 24.300 (1-6 gestir) og verð fyrir 90 mín. einkagufu er kr. 33.000."],"offer":{"title":"Verðskrá Kríu fargufu","scope":"60 mínútna almenn og 60/90 mínútna einkagufa","prices":["Stakur 60 mínútna tími 4.500 ISK","Einkagufa 60 mín, 1–6 gestir 24.300 ISK","Einkagufa 90 mín 33.000 ISK"],"terms":["Almenn gufa fyrir 1–6 manns í einu; bókið pláss. Einkatíma má bóka með tölvupósti."]},"until":"2026-12-31T14:30:37.201Z"},
  {"sectionId":"is-kria-fargufa","destination":["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],"website":"https://www.kriafargufa.is/","url":"https://www.kriafargufa.is/gufu-og-gaedastundir","checkedAt":"2026-12-31T14:30:37.201Z","digest":"f509dd8d239842252597497dd889a14d7278c8816d806226318397151b3dc044","proofs":["Almenn gufa er 60 mín. í Kríu fargufu og hægt er að bóka pláss fyrir 1-6 einstaklinga.","Verð í almenna gufu: Stakt skipti: kr. 4.500.-","Verð fyrir 60 mín einkagufu er kr. 24.300 (1-6 gestir) og verð fyrir 90 mín. einkagufu er kr. 33.000.","6 skipta kort: kr. 24.300.- (Hvert skipti kr. 4.050.-)","12 skipta kort: kr. 43.200.- (Hvert skipti kr. 3.600.-)","gilda ekki í einkagufur og hádegis-hraðgufur."],"offer":{"title":"Verðskrá Kríu fargufu","scope":"60 mínútna almenn og 60/90 mínútna einkagufa","prices":["Stakur 60 mínútna tími 4.500 ISK","Einkagufa 60 mín, 1–6 gestir 24.300 ISK","Einkagufa 90 mín 33.000 ISK","6 skipta kort (60 mín almenn gufa) 24.300 ISK","12 skipta kort (60 mín almenn gufa) 43.200 ISK"],"terms":["Almenn gufa fyrir 1–6 manns í einu; bókið pláss. Einkatíma má bóka með tölvupósti.","Klippikort gilda í 60 mínútna almenna gufu, ekki einkagufu né hádegis-hraðgufu. Kaupa þarf kort fyrir bókun."]},"from":"2026-12-31T14:30:37.201Z","previous":{"url":"https://www.kriafargufa.is/gufu-og-gaedastundir","checkedAt":"2026-12-31T10:45:37.838Z","title":"Verðskrá Kríu fargufu","scope":"60 mínútna almenn og 60/90 mínútna einkagufa","prices":["Stakur 60 mínútna tími 4.500 ISK","Einkagufa 60 mín, 1–6 gestir 24.300 ISK","Einkagufa 90 mín 33.000 ISK"],"terms":["Almenn gufa fyrir 1–6 manns í einu; bókið pláss. Einkatíma má bóka með tölvupósti."]}},
  {"sectionId":"is-fosshotel-reykholt-spa","destination":["Fosshotel Reykholt – heilsulind","Íslandshótel","3609","Fosshotel Reykholt – heilsulind","Hálsasveitarvegur, 320 Reykholt","mixed",false],"website":"https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/spa/","url":"https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/spa/","checkedAt":"2026-12-31T10:45:38.064Z","digest":"7c4f57dcb32bf0ef1fe41e49711d489a942d2fd2f8aa4b3b1d976a0b2f5fe2d7","proofs":["Spa and gym Rates: Adults 2.800 isk per person per stay No fee for children accompanied by adult(s) Walk-in visitors 4.000 ISK per person per stay"],"offer":{"title":"Verðskrá Fosshotel Reykholt heilsulindar","scope":"Heilsulind og líkamsrækt – daggestir og hótelgestir","prices":["Dagsgestir 4.000 ISK á mann fyrir dvöl","Hótelgestir 2.800 ISK á fullorðinn fyrir dvöl"],"terms":["Börn í fylgd fullorðinna eru gjaldfrjáls samkvæmt verðskrá."]}},
  {"sectionId":"is-meisauna-akureyri","destination":["MeiSauna Akureyri","MeiSauna","6000","MeiSauna Akureyri","Við Menningarhúsið Hof, Akureyri","mixed",true],"website":"https://booksauna.is/","url":"https://booksauna.is/","checkedAt":"2026-12-31T10:38:33.103Z","digest":"e07d612643b051d044ed26eb06d24d7b3d8d405752340ff73f43fe14bc5d3f10","proofs":["Klippikort Komdu oftar og borgaðu minna. 5, 10, 15 eða 20 skipti í sameiginlega tíma með allt að 20% afslætti. Gildir í 4 ár","5 skipti – 9.975 kr. 10 skipti – 18.900 kr. 15 skipti – 26.775 kr. 20 skipti – 33.600 kr."],"offer":{"title":"Klippikort í sameiginlega saunu","scope":"Fjölskiptakort, ekki verð fyrir stakan tíma","prices":["5 skipti 9.975 ISK","10 skipti 18.900 ISK","15 skipti 26.775 ISK","20 skipti 33.600 ISK"],"terms":["Kort gilda í 4 ár fyrir sameiginlega tíma. Verð staks tíma og einkaleigu fæst við bókun; hér er aðeins birt verð klippikorta."]},"until":"2026-12-31T14:22:14.107Z"},
  {"sectionId":"is-meisauna-akureyri","destination":["MeiSauna Akureyri","MeiSauna","6000","MeiSauna Akureyri","Við Menningarhúsið Hof, Akureyri","mixed",true],"website":"https://booksauna.is/","url":"https://booksauna.is/","checkedAt":"2026-12-31T14:22:14.107Z","digest":"750635a87984cbdb39433ed44f9e2fa0d519f2f0a46f5a5b697869fa8c9d6c62","proofs":["Klippikort Komdu oftar og borgaðu minna. 5, 10, 15 eða 20 skipti í sameiginlega tíma með allt að 20% afslætti. Gildir í 4 ár","5 skipti – 9.975 kr. 10 skipti – 18.900 kr. 15 skipti – 26.775 kr. 20 skipti – 33.600 kr.","ALDA // Aðgangur // Single Ticket Lengd 60 mínútur Verð 2.100 ISK á mann Sameiginlegur tími, allt að 10 manns","Odin Aðgangur // Single Ticket Aðgangur // Single Ticket Lengd 60 mínútur Verð 2.100 ISK á mann","60 minut Einkaleiga // Private Rental 60 minutes","90 Minut Einkaleiga // Private Rental 90 min"],"offer":{"title":"MeiSauna – aðgangur og einkaleiga","scope":"Bókaðir 60/90 mínútna tímar í Alda eða Odin og klippikort","prices":["Sameiginlegur 60 mínútna tími 2.100 ISK á mann","Einkaleiga 60 mín, 1–3 / 4–6 / 7–8 / 9–10 gestir: 10.000 / 15.000 / 17.000 / 21.000 ISK","Einkaleiga 90 mín, 1–3 / 4–6 / 7–8 / 9–10 gestir: 12.000 / 16.000 / 21.000 / 25.000 ISK","5 skipti 9.975 ISK","10 skipti 18.900 ISK","15 skipti 26.775 ISK","20 skipti 33.600 ISK"],"terms":["Verðin eru þau sömu fyrir Alda og Odin í birtri bókunarvél. Bókið tíma; sameiginlegur tími tekur allt að 10 gesti.","Klippikortin gilda í 4 ár fyrir sameiginlega tíma. Staðfestið laus sæti og raunverulegt verð við bókun."]},"from":"2026-12-31T14:22:14.107Z","previous":{"url":"https://booksauna.is/","checkedAt":"2026-12-31T10:38:33.103Z","title":"Klippikort í sameiginlega saunu","scope":"Fjölskiptakort, ekki verð fyrir stakan tíma","prices":["5 skipti 9.975 ISK","10 skipti 18.900 ISK","15 skipti 26.775 ISK","20 skipti 33.600 ISK"],"terms":["Kort gilda í 4 ár fyrir sameiginlega tíma. Verð staks tíma og einkaleigu fæst við bókun; hér er aðeins birt verð klippikorta."]}},
  {"sectionId":"is-hvanndalir-spa","destination":["Hvanndalir Lodge – heilsulind","Hvanndalir Lodge","6250","Hvanndalir Lodge – heilsulind","Aðalgata 14, 625 Ólafsfjörður","mixed",false],"website":"https://hvanndalir.is/is/","url":"https://hvanndalir.is/wp-content/uploads/2025/12/Spa-Menu-Icelandic.pdf","checkedAt":"2026-12-31T10:37:26.377Z","digest":"351adde1c1e068606981002ff5e497f784ac520c28d9998e38e5933ecfea723e","proofs":["Aðgangur í Spa Njóttu þess að slaka á í heilsulindinni og heita pottinum á útisvæðinu. *Innifalið fyrir hótelgesti 2 klukkutstundir 5.500.-","Spa & Búbblur Bættu glasi af freyðivíni við upplifunina. 2 klukkustundir 7.500.-"],"offer":{"title":"Verðskrá heilsulindar Hvanndala","scope":"Tveggja klukkustunda aðgangur","prices":["Aðgangur 5.500 ISK","Aðgangur með freyðivíni 7.500 ISK"],"terms":["Venjulegur aðgangur innifalinn fyrir hótelgesti."]},"pdfPage":1},
  {
    sectionId: "is-laugaras-lagoon",
    destination: ["Laugarás Lagoon","Laugarás Lagoon","8721","Laugarás Lagoon","Skálholtsvegur 1, Laugarás","outdoor",false],
    website: "https://www.laugaraslagoon.is/",
    url: "https://www.laugaraslagoon.is/is/algengar-spurningar",
    checkedAt: "2026-12-31T10:28:09.673Z",
    digest: "cbd5d5f77dd8bb3062f1e0a320f28e408805043ee1df3ac70d9df06c78644335",
    until: "2027-01-02T03:33:17.608Z",
    proofs: ["Verð fyrir aðgang í baðlónið er breytilegt og fer eftir tíma, dagsetningu og bókunarstöðu","Birki aðgangur er frá 6.900–9.900 kr., Lerki aðgangur frá 9.400–12.400 kr., Ösp frá 16.900–19.900 kr. og Björk frá 20.900–23.900 kr.","Börn og ungmenni á aldrinum 5–15 ára eru velkomin í baðlónið okkar í fylgd með fullorðnum.","Um hópa (15 einstaklingar eða fleiri) eru hins vegar föst hópaverð samkvæmt verðskrá"],
    offer: {
      title: "Birt verðbil í Laugarás Lagoon",
      scope: "Birki, Lerki, Ösp og Björk",
      prices: ["Birki 6.900–9.900 ISK","Lerki 9.400–12.400 ISK","Ösp 16.900–19.900 ISK","Björk 20.900–23.900 ISK"],
      terms: ["Verð fer eftir dagsetningu, tíma og framboði. Staðfestið verð í bókunarvél. Hópar 15 eða fleiri hafa sérstök hópaverð.", "Börn 5–15 ára þurfa fylgd fullorðins; börnum yngri en 5 ára er ekki heimill aðgangur að lóninu."],
    },
  },
  {
    sectionId: "is-laugaras-lagoon",
    destination: ["Laugarás Lagoon","Laugarás Lagoon","8721","Laugarás Lagoon","Skálholtsvegur 1, Laugarás","outdoor",false],
    website: "https://www.laugaraslagoon.is/",
    url: "https://www.laugaraslagoon.is/is/algengar-spurningar",
    checkedAt: "2027-01-02T03:33:17.608Z",
    digest: "9b5fb7c2c1fb7d5b338c25bfb3608dd34357a1d8a6513fd13d79af66bb296170",
    proofs: ["Verð fyrir aðgang í baðlónið er breytilegt og fer eftir tíma, dagsetningu og bókunarstöðu","Birki aðgangur er frá 7.900–10.900 kr., Lerki aðgangur frá 10.400–13.400 kr., Ösp frá 16.900–19.900 kr. og Björk frá 20.900–23.900 kr.","Börn og ungmenni á aldrinum 5–15 ára eru velkomin í baðlónið okkar í fylgd með fullorðnum.","Um hópa (15 einstaklingar eða fleiri) eru hins vegar föst hópaverð samkvæmt verðskrá"],
    // Current owner FAQ observed 02 Jan, with matching English and gift-card
    // ranges. Retire only the exact old package receipt and its stale prose.
    previous: {
      url: "https://www.laugaraslagoon.is/is/algengar-spurningar",
      checkedAt: "2027-01-01T01:45:27.358Z",
      title: "Birt verðbil í Laugarás Lagoon",
      scope: "Birki, Lerki, Ösp og Björk",
      prices: ["Birki 6.900–9.900 ISK","Lerki 9.400–12.400 ISK","Ösp 16.900–19.900 ISK","Björk 20.900–23.900 ISK"],
      terms: ["Verð fer eftir dagsetningu, tíma og framboði. Staðfestið verð í bókunarvél. Hópar 15 eða fleiri hafa sérstök hópaverð.", "Börn 5–15 ára þurfa fylgd fullorðins; börnum yngri en 5 ára er ekki heimill aðgangur að lóninu."],
    },
    retireOnVerifiedImport: true,
    retiredPriceNote: "Almennur Birki-aðgangur kostar 6.900–9.900 ISK eftir tíma og framboði og innifelur útisvæðið, búningsklefa og skáp. Handklæðaleiga kostar 1.200 ISK.",
    remainingNote: "Almennur Birki-aðgangur innifelur útisvæðið, búningsklefa og skáp. Handklæðaleiga kostar 1.200 ISK.",
    offer: {
      title: "Birt verðbil í Laugarás Lagoon",
      scope: "Birki, Lerki, Ösp og Björk",
      prices: ["Birki 7.900–10.900 ISK","Lerki 10.400–13.400 ISK","Ösp 16.900–19.900 ISK","Björk 20.900–23.900 ISK"],
      terms: ["Verð fer eftir dagsetningu, tíma og framboði. Staðfestið verð í bókunarvél. Hópar 15 eða fleiri hafa sérstök hópaverð.", "Börn 5–15 ára þurfa fylgd fullorðins; börnum yngri en 5 ára er ekki heimill aðgangur að lóninu."],
    },
  },
  {
    // September 4 council meeting 449 explicitly delayed the approved tariff
    // until 2 January 2027; free use of the facility only until year-end:
    // https://www.hvalfjardarsveit.is/is/stjornsysla/fundargerdir-og-skyrslur/allar-fundargerdir/sveitarstjorn/1605
    sectionId: "is-heidarborg",
    website: "https://laug.is/laug/heidarborg",
    destination: ["Heiðarborg","","3511","Heiðarborg","Skólastíg, 301 Akranesi (dreifbýli)","indoor",false],
    url: "https://www.hvalfjardarsveit.is/static/files/Gjaldskrar/verdskra-heidarborg.pdf",
    checkedAt: "2026-12-31T10:26:19.564Z",
    digest: "70d0e57d6909d8ba122dfe8e0dee3e14c038a9f3bdf13ff4380e51e362d27a5c",
    pdfPage: 1,
    proofs: ["Sund 13 - 18 ára Fullorðnir ** 67 ára og eldri ** * Stakt gjald * 400. - 900. - 400. -","Gjaldfrjálst er í sund fyrir 13 ára og yngri. Börn byrja að greiða 1. júní árið sem þau verða 14 ára.","Verðskrá fyrir 67 ára og eldri gildir einnig fyrir einstaklinga á endurhæfinga og örorkulífeyri gegn framvísun örorkuskírteini.","Gjaldskráin skal endurskoðuð eigi síðar en 6 mánuðum frá gildistöku hennar."],
    from: "2027-01-02T00:00:00Z",
    until: "2027-07-02T00:00:00Z",
    offer: {
      title: "Gjaldskrá Heiðarborgar",
      scope: "Stakur sundmiði frá 2. janúar 2027",
      prices: ["Fullorðnir 900 ISK","Börn og ungmenni 400 ISK samkvæmt aldursreglu","67 ára og eldri 400 ISK","Börn 13 ára og yngri frítt samkvæmt aldursreglu"],
      terms: ["Börn byrja að greiða 1. júní árið sem þau verða 14 ára. Gjaldskrá merkir barna- og ungmennaverð 13–18 ára; staðfestið fullorðinsviðmið í afgreiðslu.", "400 ISK gildir einnig fyrir endurhæfinga- og örorkulífeyrisþega gegn örorkuskírteini.", "Fylgdarmaður barns fær frítt gegn framvísun umönnunarkorts vegna sérstakrar umönnunar."],
    },
  },
  {
    sectionId: "is-myvatn-nature-baths",
    destination: ["Earth Lagoon Mývatn","","6613","Earth Lagoon Mývatn","Jarðbaðshólum, 660 Mývatni","mixed",false],
    website: "https://www.earthlagoon.is/is",
    url: "https://www.earthlagoon.is/",
    checkedAt: "2026-12-31T06:00:11.789Z",
    until: "2027-01-01T11:47:02.422Z",
    digest: "1de727f69831c28f875a7dc77fb64c73b9f4414540819af4c7f07a666af4195a",
    proofs: ["Prices may vary depending on the time of day & attendance.","Earth essential From 7.900 ISK Access to the lagoon, hot tub and steam bath","EARTH SIGNATURE From 9.900 ISK Access to the lagoon, hot tub and steam bath","Free entrance for children 5 years and younger accompanied by an adult","Pricing From 7.400 ISK for adults"],
    offer: {
      title: "Birt frá-verð hjá Earth Lagoon Mývatn",
      scope: "Kjarni (Earth Essential) og Kvika (Earth Signature)",
      prices: ["Kjarni frá 7.900 ISK","Kvika frá 9.900 ISK","Börn 5 ára og yngri frítt í fylgd fullorðins samkvæmt almennu verðskránni"],
      terms: ["Verð breytist eftir tíma dags og aðsókn. Á forsíðunni er einnig auglýst almennt frá-verð 7.400 ISK án þess að tilgreina pakka; pakka-verðin hér að ofan eru birt sérstaklega. Athugið verð við bókun.", "Kyrrð (Earth Exclusive) er sérstakur pakki."],
    },
  },
  {
    // Both operator pages reviewed in desktop, iPhone and iPad layouts.
    // Old 7,400 responsive copies are hidden across all devices.
    // Native visible edition 45bad445dcbb363bba93a93b36a8da87222a5d8b7463f3ad4d212b44922656f5
    // https://www.earthlagoon.is/is checked 2027-01-01T11:47:04.807Z.
    sectionId: "is-myvatn-nature-baths",
    destination: ["Earth Lagoon Mývatn","","6613","Earth Lagoon Mývatn","Jarðbaðshólum, 660 Mývatni","mixed",false],
    website: "https://www.earthlagoon.is/is",
    url: "https://www.earthlagoon.is/",
    checkedAt: "2027-01-01T11:47:02.422Z",
    until: "2027-01-02T13:51:10.933Z",
    earthVisibleTariff: true,
    digest: "2abc2bbe1ed21307faebf505b0b00000e60e39343b24dd5ff4832567db127f30",
    proofs: ["Prices may vary depending on the time of day & attendance.","Earth essential From 7.900 ISK Access to the lagoon, hot tub and steam bath","EARTH SIGNATURE From 9.900 ISK Access to the lagoon, hot tub and steam bath","Free entrance for children 5 years and younger accompanied by an adult","Pricing From 7.900 ISK for adults"],
    previous: {url:"https://www.earthlagoon.is/",checkedAt:"2027-01-01T08:45:47.444Z",title:"Birt frá-verð hjá Earth Lagoon Mývatn",scope:"Kjarni (Earth Essential) og Kvika (Earth Signature)",prices:["Kjarni frá 7.900 ISK","Kvika frá 9.900 ISK","Börn 5 ára og yngri frítt í fylgd fullorðins samkvæmt almennu verðskránni"],terms:["Verð breytist eftir tíma dags og aðsókn. Á forsíðunni er einnig auglýst almennt frá-verð 7.400 ISK án þess að tilgreina pakka; pakka-verðin hér að ofan eru birt sérstaklega. Athugið verð við bókun.", "Kyrrð (Earth Exclusive) er sérstakur pakki."]},
    offer: {title:"Birt frá-verð hjá Earth Lagoon Mývatn",scope:"Kjarni (Earth Essential) og Kvika (Earth Signature)",prices:["Kjarni frá 7.900 ISK","Kvika frá 9.900 ISK","Börn 5 ára og yngri frítt í fylgd fullorðins samkvæmt almennu verðskránni"],terms:["Verð breytist eftir tíma dags og aðsókn. Athugið verð við bókun.", "Kyrrð (Earth Exclusive) er sérstakur pakki."]},
  },
  {
    // Official bilingual advertised package floors changed on the inspected
    // January 2 edition. Exact hidden-copy validator passed for both languages.
    // Native visible edition 915e8cf5d9c5fda2270b5cda96d9721e7b02da7348e84eabd1dfab7195b7aa56
    // https://www.earthlagoon.is/is checked 2027-01-02T13:51:11.864Z.
    // The booking calendar had unavailable slots and USD prices; no claim of
    // a specific purchasable slot, price guarantee or premium package hierarchy.
    sectionId:"is-myvatn-nature-baths",
    destination:["Earth Lagoon Mývatn","","6613","Earth Lagoon Mývatn","Jarðbaðshólum, 660 Mývatni","mixed",false],
    website:"https://www.earthlagoon.is/is",
    url:"https://www.earthlagoon.is/",
    checkedAt:"2027-01-02T13:51:10.933Z",
    earthVisibleTariff:true,
    digest:"ed7f6de69d4a2e84cb52e1cf700e3716d81b05d0166b34dc1c21f01d7ba3b98e",
    proofs:["Prices may vary depending on the time of day & attendance.","Earth essential From 9.900 ISK Access to the lagoon, hot tub and steam bath","EARTH SIGNATURE From 9.400 ISK Access to the lagoon, hot tub and steam bath","EARTH EXCLUSIVE From 72.200 ISK","Free entrance for children 5 years and younger accompanied by an adult","Pricing From 9.400 ISK for adults"],
    previous:{url:"https://www.earthlagoon.is/",checkedAt:"2027-01-01T11:47:02.422Z",title:"Birt frá-verð hjá Earth Lagoon Mývatn",scope:"Kjarni (Earth Essential) og Kvika (Earth Signature)",prices:["Kjarni frá 7.900 ISK","Kvika frá 9.900 ISK","Börn 5 ára og yngri frítt í fylgd fullorðins samkvæmt almennu verðskránni"],terms:["Verð breytist eftir tíma dags og aðsókn. Athugið verð við bókun.", "Kyrrð (Earth Exclusive) er sérstakur pakki."]},
    offer:{title:"Birt frá-verð hjá Earth Lagoon Mývatn",scope:"Kjarni (Earth Essential) og Kvika (Earth Signature)",prices:["Kjarni frá 9.900 ISK","Kvika frá 9.400 ISK","Börn 5 ára og yngri frítt í fylgd fullorðins samkvæmt almennu verðskránni"],terms:["Auglýst frá-verð á ensku og íslensku síðunum þann 2. janúar 2027. Verð breytist eftir tíma dags og aðsókn; staðfestið laus pláss og endanlegt verð áður en bókað er. Þetta er ekki tryggt kaupverð.", "Kyrrð (Earth Exclusive) er sérstakur pakki sem auglýstur er frá 72.200 ISK."]},
  },
  {
    // Final 2027 tariff approved unanimously; p. 2 names each venue and age group.
    // https://www.vesturbyggd.is/stjornsysla/baejarstjorn-og-nefndir/fundargerdir/baejarstjorn/2612003F/
    sectionId: "is-bylta",
    website: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",
    url: "https://vesturbyggd.oneportal.is/meetingsearch2/displaydocument.aspx?itemid=2kj9Hr89GEaMsKyJq0oeBQ&meetingid=g0cEcmNz4Udj23XP875Gg1&filename=Gjaldskr%C3%A1%202027_seinni%20umr%C3%A6%C3%B0a.pdf",
    checkedAt: "2026-12-31T13:52:21.203Z",
    proofs: ["Íþróttamiðstöðar 2027 Sundlaug", "67 ára og eldri og öryrkjar - Bylta", "Stakur tími 465", "Stakur tími - Bylta 930", "Börn að 18 ára aldri greiða ekki í sund"],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Bylta Bíldudal","","4604","Bylta Bíldudal","Hafnarbraut 15, 465 Bíldudal","indoor",false],
    digest: "0ea811135f1979b1574082927342fc735286b1d5514f873c70d02a6b666aab04",
    pdfPage: 2,
    offer: {
      title: "Gjaldskrá Byltu 2027",
      scope: "Stakur aðgangur að potti og gufu 2027",
      prices: ["Fullorðnir 930 ISK","67 ára og eldri og öryrkjar 465 ISK"],
      terms: ["Gjaldskrá tilgreinir gjaldfrjálst sund fyrir yngri en 18 ára; staðfestið sérstaklega hvort það gildi um pott og gufu í Byltu, þar sem engin sundlaug er."],
    },
  },
  {
    sectionId: "is-geosea",
    website: "https://www.geosea.is/",
    url: "https://www.geosea.is/prices",
    checkedAt: "2026-12-30T04:23:26.292Z",
    // Superseded as of the first verified changed price observation, not
    // a claim about when the operator changed its price.
    until: "2027-01-01T11:24:17.795Z",
    proofs: ["Börn 6-16 ára (0-5 ára og yngri frítt í fylgd með fullorðnum) 3.990 krónur Fullorðnir 7.490 krónur"],
    destination: ["GeoSea Sjóböð","","6100","GeoSea Sjóböð","Vitaslóð 1, 640 Húsavík","indoor",false],
    digest: "eaed1b3a15a7110f9b3a2db20ae8cee44b89a54b6c091db9760805d65d962f1e",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur",
      prices: ["Fullorðnir 7.490 kr.","Börn 6–16 ára 3.990 kr.","Börn 0–5 ára í fylgd fullorðins fá frítt."],
      terms: [],
    },
  },

  {
    sectionId: "is-geosea",
    website: "https://www.geosea.is/",
    url: "https://www.geosea.is/prices",
    checkedAt: "2027-01-01T11:24:17.795Z",
    destination: ["GeoSea Sjóböð","","6100","GeoSea Sjóböð","Vitaslóð 1, 640 Húsavík","indoor",false],
    digest: "afc7ab2b3002f591c3b5cdda4adee590bec18ed731dd174c808d4161f8fce608",
    proofs: ["Börn 6- 16 ára (Frítt fyrir 0-5 ára) 4.900 krónur Fullorðnir 8.900 krónur", "Börn 6-16 ára (0-5 ára og yngri frítt í fylgd með fullorðnum) 4.900 krónur Fullorðnir 8.900 krónur"],
    previous: {url:"https://www.geosea.is/prices",checkedAt:"2026-12-31T08:46:06.447Z",title:"Aðgangseyrir",scope:"Stakur aðgangur",prices:["Fullorðnir 7.490 kr.","Börn 6–16 ára 3.990 kr.","Börn 0–5 ára í fylgd fullorðins fá frítt."],terms:[]},
    // The operator's two languages agree on ordinary adult and child
    // amounts, but ambiguous discount entries are intentionally excluded.
    offer: {title:"Aðgangseyrir",scope:"Stakur aðgangur",prices:["Fullorðnir 8.900 ISK","Börn 6–16 ára 4.900 ISK","Börn 0–5 ára frítt í fylgd fullorðins"],terms:["Staðfestið afsláttarverð hjá GeoSea; verðskrá birtir ósamræmdar upphæðir fyrir afsláttarhópa."]},
  },
  {
    sectionId: "is-gudlaug",
    website: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
    url: "https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-gudlaugar",
    checkedAt: "2026-12-30T04:23:49.520Z",
    proofs: ["Stakur miði fyrir 0-9 ára Ókeypis Stakur miði 10-17 ára 50% af almennu gjaldi (frítt með fullorðnum) kr. 1.400 Stakur miði fyrir 18 ára og eldri kr. 2.800 Stakur miði fyrir öryrkja og eldri borgara kr. 1.400"],
    destination: ["Guðlaug","","3000","Guðlaug","Langasandi, 300 Akranesi","outdoor",false],
    digest: "89cb223ac5daebf02445fd67bb70d72ba686592b5f33125e343b0a8bc803362f",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur",
      prices: ["18 ára og eldri 2.800 kr.","10–17 ára 1.400 kr., frítt í fylgd fullorðins","0–9 ára frítt","Öryrkjar og eldri borgarar 1.400 kr."],
      terms: [],
    },
  },
  {
    sectionId: "is-heidarbaer",
    url: "https://www.heidarbaer.is/sundlaug",
    checkedAt: "2026-12-30T04:22:09.152Z",
    proofs: ["Fullorðnir: 1.200 kr","Eldriborgarar og öryrkjar: 900 kr"],
    destination: ["Heiðarbær","","6100","Heiðarbær","Heiðarbæ, 641 Húsavík (dreifbýli)","outdoor",false],
    digest: "1a89f0e012b31529613685c12b5d4a7306cd543fa631d5499c08e3dd5046043a",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur",
      prices: ["Fullorðnir 1.200 kr.","Eldri borgarar og öryrkjar 900 kr."],
      terms: [],
    },
  },
  {
    sectionId: "is-hilton-reykjavik-spa",
    until: "2027-01-01T03:50:24.405Z",
    website: "https://www.hiltonreykjavikspa.is/en/spa",
    url: "https://www.hiltonreykjavikspa.is/heilsulind",
    checkedAt: "2026-12-31T16:25:00.000Z",
    proofs: ["Stakur aðgangur í Hilton Reykjavík Spa og líkamsrækt er 6.900 kr.","Aðgangur að heilsulindinni kostar 4.590 kr. fyrir hótelgesti.","Aðgangur er innifalinn i Executive herbergjum og svítum.","Einnig fá þeir sem eru með Hilton Honors Gull og Demanta aðlild aðgang að heilsulindinni.","Aldurstakmark í Hilton Reykjavik Spa er 16 ára"],
    previous:{url:"https://www.hiltonreykjavikspa.is/heilsulind",checkedAt:"2026-12-30T15:46:49.614Z",title:"Aðgangseyrir",scope:"Heilsulind og líkamsrækt",prices:["Stakur aðgangur 6.900 kr."],terms:["Aldurstakmark 16 ára."]},
    destination: ["Hilton Reykjavík Spa","Hilton Reykjavík Nordica","0000","Hilton Reykjavík Spa","Suðurlandsbraut 2, 108 Reykjavík","mixed",false],
    digest: "854669125f2416106741f25858c85829f08a3c0354c9394ca865663a3b4fcccd",
    offer: {
      title: "Aðgangseyrir",
      scope: "Heilsulind og líkamsrækt",
      prices: ["Stakur aðgangur 6.900 kr.","Hótelgestir 4.590 kr.","Executive herbergi og svítur: innifalið","Hilton Honors Gull og Demantar: innifalið"],
      terms: ["Aldurstakmark 16 ára. Aðgangur að líkamsrækt er allan sólarhringinn fyrir hótelgesti; heilsulindin hefur sérstakan opnunartíma."],
    },
  },
  {
    sectionId: "is-hreyfing-spa",
    website: "https://www.hreyfing.is/gjafakort/spa-adgangur/",
    url: "https://www.hreyfing.is/hreyfing-spa/medferdir/spa-adgangur-og-hopar/",
    checkedAt: "2026-12-31T05:06:00.000Z",
    proofs: ["Aðgangur að spa og heilsurækt","Sloppur og handklæði Fyrir 1 6.900 kr. á mann Bóka tíma"],
    destination: ["Hreyfing Spa","Hreyfing","0000","Hreyfing Spa","Álfheimum 74, 104 Reykjavík","mixed",false],
    digest: "dd03328d43d7e0719258de640d092f95991b5dab0a4aed1792079a97393e3182",
    previous: {"url":"https://www.hreyfing.is/hreyfing-spa/medferdir/spa-adgangur-og-hopar/","checkedAt":"2026-12-30T04:23:49.112Z","title":"Aðgangseyrir","scope":"Heilsulind og líkamsrækt","prices":["Aðgangur fyrir einn 6.900 kr."],"terms":["Sloppur og handklæði eru innifalin."]},
    offer: {
      title: "Aðgangseyrir",
      scope: "Heilsulind og líkamsrækt",
      prices: ["Aðgangur fyrir einn 6.900 kr."],
      terms: ["Sloppur og handklæði eru innifalin."],
    },
  },
  {
    sectionId: "is-nautholsvik",
    website: "https://reykjavik.is/ylstrondin",
    url: "https://reykjavik.is/ylstrondin/gjaldskra",
    checkedAt: "2027-01-01T10:33:57.642Z",
    proofs: ["Stakt gjald Verð Fullorðnir 2.100 kr. Börn 0–9 ára í fylgd forráðamanna* 0 kr. Börn 10–17 ára* 410 kr. Handhafar TR örorkuskírteinis** 0 kr.","Miðað er við afmælisdag við ákvörðun aldursflokks.","Gjaldfrjáls aðgangur handhafa örorkuskírteinis frá TR gildir einu sinni á dag gegn framvísun skírteinis."],
    destination: ["Ylströndin í Nauthólsvík","","0000","Ylströndin í Nauthólsvík","Nauthólsvegi 106, 102 Reykjavík","outdoor",false],
    digest: "59278b970a54a3058c0e863daea470cb2b0a62af85b55adf71e31f0ef5279aaf",
    previous: {"url":"https://reykjavik.is/ylstrondin/gjaldskra","checkedAt":"2026-12-31T08:46:06.447Z","title":"Aðgangseyrir","scope":"Stakt gjald fyrir aðstöðu","prices":["Fullorðnir 2.100 kr.","Börn 10–17 ára 400 kr.","Börn 0–9 ára í fylgd forráðamanna fá frítt."],"terms":["Aldur miðast við afmælisdag.","Handhafar örorkuskírteinis frá TR fá frítt einu sinni á dag gegn framvísun skírteinis."]},
    previousAlternatives: [{"url":"https://reykjavik.is/ylstrondin/gjaldskra","checkedAt":"2026-12-30T04:55:20.047Z","title":"Aðgangseyrir","scope":"Stakt gjald fyrir aðstöðu","prices":["Fullorðnir 2.100 kr.","Börn 10–17 ára 400 kr.","Börn 0–9 ára í fylgd forráðamanna fá frítt."],"terms":["Aldur miðast við afmælisdag.","Handhafar örorkuskírteinis frá TR fá frítt einu sinni á dag gegn framvísun skírteinis."]}],
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakt gjald fyrir aðstöðu",
      prices: ["Fullorðnir 2.100 kr.","Börn 10–17 ára 410 kr.","Börn 0–9 ára í fylgd forráðamanna fá frítt."],
      terms: ["Aldur miðast við afmælisdag.","Handhafar örorkuskírteinis frá TR fá frítt einu sinni á dag gegn framvísun skírteinis."],
    },
  },
  {
    sectionId: "is-parliament-spa",
    website: "https://www.icelandhotelcollectionbyberjaya.com/en/hotels/reykjavik/iceland-parliament-hotel/parliament-spa",
    url: "https://www.icelandhotelcollectionbyberjaya.com/is/hotel/reykjavik/iceland-parliament-hotel-1/parliament-spa",
    checkedAt: "2026-12-30T04:24:40.348Z",
    proofs: ["Aðgangur í heilsulindina ásamt handklæði og slopp er 9.500 kr. Dagpassi fyrir hótelgesti er 5.500 kr.","Lágmarksaldur í heilsulindinni er 16 ár."],
    destination: ["Parliament Spa","Iceland Parliament Hotel","0000","Parliament Spa","Thorvaldsensstræti 2, 101 Reykjavík","indoor",false],
    digest: "08d33bca3c07a7092b9f5c25a886a72de6b029f6434670b5c448bf7f2856eacf",
    offer: {
      title: "Aðgangseyrir",
      scope: "Aðgangur í heilsulind",
      prices: ["Aðgangur með handklæði og slopp 9.500 kr.","Dagpassi fyrir hótelgesti 5.500 kr."],
      terms: ["Lágmarksaldur 16 ár."],
    },
  },
  {
    sectionId: "is-reykjavik-edition-spa",
    website: "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/",
    url: "https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/",
    checkedAt: "2026-12-30T04:24:40.593Z",
    proofs: ["Spa access is available to guests aged 18 and over, with an access fee of ISK 4,350 for hotel guests and ISK 10,000 for non-hotel guests."],
    destination: ["The Spa at The Reykjavík EDITION","The Reykjavík EDITION","0000","The Spa at The Reykjavík EDITION","Austurbakki 2, 101 Reykjavík","indoor",false],
    digest: "bc299ba24f66f97ed4d3e897fb59753bf4e7a3ae0f8a0be3389d59c057e2fdf5",
    offer: {
      title: "Aðgangseyrir",
      scope: "Aðgangur að heilsulind",
      prices: ["Gestir utan hótelsins 10.000 kr.","Hótelgestir 4.350 kr."],
      terms: ["18 ára aldurstakmark."],
    },
  },
  {
    sectionId: "is-riverside-spa-selfoss",
    url: "https://www.hotelselfoss.is/is/spa",
    checkedAt: "2026-12-30T04:22:10.173Z",
    proofs: ["Aðgangur í baðstofu fyrir hótelgesti 3.000kr Aðgangur að baðstofu fyrir aðra gesti 5.000kr"],
    destination: ["Riverside Spa","Hótel Selfoss","8200","Riverside Spa","Eyravegur 2, 800 Selfoss","indoor",true],
    digest: "f73188ff2d41df254d9e1f4d3fef02bbe977a8e9d676a861f629d72789230914",
    offer: {
      title: "Aðgangseyrir",
      scope: "Aðgangur að baðstofu",
      prices: ["Almennt gjald 5.000 kr.","Hótelgestir 3.000 kr."],
      terms: [],
    },
  },
  {
    sectionId: "is-salalaug",
    website: "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug",
    url: "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar",
    checkedAt: "2026-12-30T04:21:50.666Z",
    proofs: ["Gjaldskráin tekur gildi 1. janúar 2027. Börn yngri en 18 ára, öryrkjar og 67 ára og eldri fá frítt í sund. Þjónusta Skipti Verð Verð á skipti Stakt gjald 1 1.360 kr."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Salalaug","","1000","Salalaug","Versölum 3, 201 Kópavogi","indoor",false],
    digest: "df60f278197f50da8111583b7b9c983c4ad4a6bda9f068037e2524d42b63412e",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur frá 1. janúar 2027",
      prices: ["Almennt gjald 1.360 kr.","Börn yngri en 18 ára, öryrkjar og fólk 67 ára og eldra fá frítt."],
      terms: [],
    },
  },
  {
    sectionId: "is-sundlaug-kopavogs",
    website: "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",
    url: "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar",
    checkedAt: "2026-12-30T04:21:52.390Z",
    proofs: ["Gjaldskráin tekur gildi 1. janúar 2027. Börn yngri en 18 ára, öryrkjar og 67 ára og eldri fá frítt í sund. Þjónusta Skipti Verð Verð á skipti Stakt gjald 1 1.360 kr."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Kópavogslaug","","1000","Kópavogslaug","Borgarholtsbraut 17, 200 Kópavogi","mixed",false],
    digest: "df60f278197f50da8111583b7b9c983c4ad4a6bda9f068037e2524d42b63412e",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur frá 1. janúar 2027",
      prices: ["Almennt gjald 1.360 kr.","Börn yngri en 18 ára, öryrkjar og fólk 67 ára og eldra fá frítt."],
      terms: [],
    },
  },
  {
    sectionId: "is-sundlaug-patreksfjardar",
    website: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/",
    url: "https://vesturbyggd.oneportal.is/meetingsearch2/displaydocument.aspx?itemid=2kj9Hr89GEaMsKyJq0oeBQ&meetingid=g0cEcmNz4Udj23XP875Gg1&filename=Gjaldskr%C3%A1%202027_seinni%20umr%C3%A6%C3%B0a.pdf",
    checkedAt: "2026-12-31T13:52:21.203Z",
    proofs: ["Íþróttamiðstöðar 2027 Sundlaug", "67 ára og eldri og öryrkjar - Brattahlíð og sundlaug Tálknafjarðar", "Stakur tími 700", "Stakur tími - Brattahlíð og sundlaug Tálknafjarðar 1.410", "Börn að 18 ára aldri greiða ekki í sund"],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Sundlaug Patreksfjarðar","","4604","Sundlaug Patreksfjarðar","Aðalstræti 55, 450 Patreksfirði","outdoor",false],
    digest: "0ea811135f1979b1574082927342fc735286b1d5514f873c70d02a6b666aab04",
    pdfPage: 2,
    offer: {
      title: "Gjaldskrá sundlauga Vesturbyggðar 2027",
      scope: "Stakur sundmiði 2027",
      prices: ["Fullorðnir 1.410 ISK","67 ára og eldri og öryrkjar 700 ISK","Yngri en 18 ára frítt"],
      terms: [],
    },
  },
  {
    sectionId: "is-sundlaug-talknafjardar",
    website: "https://laug.is/laug/sundlaug-talknafjardar",
    url: "https://vesturbyggd.oneportal.is/meetingsearch2/displaydocument.aspx?itemid=2kj9Hr89GEaMsKyJq0oeBQ&meetingid=g0cEcmNz4Udj23XP875Gg1&filename=Gjaldskr%C3%A1%202027_seinni%20umr%C3%A6%C3%B0a.pdf",
    checkedAt: "2026-12-31T13:52:21.203Z",
    proofs: ["Íþróttamiðstöðar 2027 Sundlaug", "67 ára og eldri og öryrkjar - Brattahlíð og sundlaug Tálknafjarðar", "Stakur tími 700", "Stakur tími - Brattahlíð og sundlaug Tálknafjarðar 1.410", "Börn að 18 ára aldri greiða ekki í sund"],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Sundlaug Tálknafjarðar","","4604","Sundlaug Tálknafjarðar","Sveinseyri, 461 Tálknafirði","outdoor",false],
    digest: "0ea811135f1979b1574082927342fc735286b1d5514f873c70d02a6b666aab04",
    pdfPage: 2,
    offer: {
      title: "Gjaldskrá sundlauga Vesturbyggðar 2027",
      scope: "Stakur sundmiði 2027",
      prices: ["Fullorðnir 1.410 ISK","67 ára og eldri og öryrkjar 700 ISK","Yngri en 18 ára frítt"],
      terms: [],
    },
  },
  {
    sectionId: "is-sundlaugin-a-drangsnesi",
    url: "https://www.drangsnes.is/sundlaugin-a-drangsnesi",
    checkedAt: "2026-12-30T04:21:52.183Z",
    proofs: ["16 ára og eldri 900 kr.","Aldraðir og öryrkjar 450 kr.","Börn undir 16 ára synda frítt","Athugið að verðskráin getur breyst með litlum fyrirvara"],
    destination: ["Sundlaugin á Drangsnesi","","4902","Sundlaugin á Drangsnesi","Grundargötu 15 Sundlaugin Drangsnesi, 520 Drangsnesi","mixed",false],
    digest: "bae2058bfe59966c71b65a4a67efa5fc481adb65b0ba274d47669f1d8d64ca10",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur",
      prices: ["16 ára og eldri 900 kr.","Aldraðir og öryrkjar 450 kr.","Börn yngri en 16 ára fá frítt."],
      terms: ["Verð geta breyst með litlum fyrirvara."],
    },
  },
  {
    sectionId: "is-sundlaugin-laugaskardi",
    website: "https://www.hveragerdi.is/is/mannlif/hvad-er-i-hvergerdi/sundlaugin-laugaskardi",
    url: "https://www.hveragerdi.is/static/files/Gjaldskrar/2027/gjaldskra-fyrir-sundlaugina-i-laugaskardi.pdf",
    checkedAt: "2026-12-30T08:03:17.739Z",
    proofs: ["Gjaldskrá fyrir Sundlaugina Laugaskarði í Hveragerði 2027","Fullorðnir kr. 1.540.- Börn (til 18 ára aldurs) kr. 0.-","Öryrkjar og einstaklingar 67 ára og eldri fá ókeypis aðgang að Sundlauginni í Laugaskarði.","tekur gildi frá 1. janúar 2027."],
    previous: {"url":"https://www.hveragerdi.is/is/stjornkerfi/fjarmal-og-gjaldskrar/gjaldskrar","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá Sundlaugarinnar í Laugaskarði 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.500 ISK","Börn 440 ISK","67 ára og eldri frítt","Öryrkjar frítt"],"terms":["Frítt fyrir börn undir 18 ára búsett í Hveragerði og nemendur í Grunnskólanum í Hveragerði sem búa í Ölfusi."]},
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    destination: ["Sundlaugin Laugaskarði","","8716","Sundlaugin Laugaskarði","Laugaskarði, 810 Hveragerði","outdoor",false],
    digest: "3f26ffc1e88dfec21f0e97adba5be3381679015872090513f33c68a7dfbb8f20",
    pdfPage: 1,
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur 2027",
      prices: ["Fullorðnir 1.540 ISK","Börn til 18 ára aldurs frítt","Öryrkjar og einstaklingar 67 ára og eldri frítt"],
      terms: [],
    },
  },
  {
    sectionId: "is-vok-baths",
    website: "https://www.vokbaths.is/",
    url: "https://www.vokbaths.is/hours-prices",
    checkedAt: "2026-12-30T04:24:33.049Z",
    until: "2027-01-01T11:39:13.005Z",
    proofs: ["Adults (16+) ISK 7.690 Students ISK 5.290 Seniors (67+) ISK 5.290 Disabled ISK 5.290 Youth (6-15) ISK 3.590 Children (0-5) Free"],
    destination: ["Vök Baths","","7400","Vök Baths","Vök, við Urriðavatn, 701 Egilsstöðum (dreifbýli)","outdoor",false],
    digest: "568e73ea491940ac36fd82d9aaf2fdaa225529cbb2e5357d41bc2353d3f28079",
    offer: {
      title: "Aðgangseyrir",
      scope: "Stakur aðgangur",
      prices: ["Fullorðnir frá 16 ára aldri 7.690 kr.","Námsmenn, fólk 67 ára og eldra og fatlað fólk 5.290 kr.","6–15 ára 3.590 kr.","0–5 ára frítt."],
      terms: [],
    },
  },
  {
    // Both current operator languages match in the actual rendered cards.
    // Native visible edition digest: 53758431d84d32f420439ef10c99ad61ef2835d26e877fd24438fd7fa63ce6bf
    // https://www.vokbaths.is/is/pricing checked 2027-01-01T11:39:13.375Z.
    sectionId: "is-vok-baths",
    website: "https://www.vokbaths.is/",
    url: "https://www.vokbaths.is/hours-prices",
    checkedAt: "2027-01-01T11:39:13.005Z",
    vokVisibleTariff: true,
    destination: ["Vök Baths","","7400","Vök Baths","Vök, við Urriðavatn, 701 Egilsstöðum (dreifbýli)","outdoor",false],
    digest: "fd9b87704843e20f1033124b83a020640de5b20916a8b7293b0fad901ff30f69",
    proofs: ["Infants (0-5 years old): Free Children (6-15 years old): ISK 3,990 ISK 8,990 Book Now The essential Vök Baths experience","Slaka - Relax ISK 10,190 Book Now Enhanced relaxation package"],
    previous: {url:"https://www.vokbaths.is/hours-prices",checkedAt:"2026-12-31T14:46:59.814Z",title:"Aðgangseyrir",scope:"Stakur aðgangur",prices:["Fullorðnir frá 16 ára aldri 7.690 kr.","Námsmenn, fólk 67 ára og eldra og fatlað fólk 5.290 kr.","6–15 ára 3.590 kr.","0–5 ára frítt."],terms:[]},
    offer: {title:"Aðgangseyrir",scope:"Stakur aðgangur",prices:["Almennur Slaka-miði 8.990 ISK","Börn 6–15 ára 3.990 ISK","Börn 0–5 ára frítt"],terms:["Njóta og Dekra eru sérstakir pakkar. Nýtt verð fyrir aðra afsláttarhópa er ekki staðfest á birtu verðskránni."]},
  },
  {
    sectionId: "is-thelamork",
    url: "https://jonasarlaug.is/yfirlit?code=ESUND",
    checkedAt: "2026-12-31T09:47:00.000Z",
    digest: "0094daffa9a039fa644eb23f91215e6857d4bc61ec9bd7ea8c4adfb1c2a402ed",
    destination: ["Þelamörk","","6515","Þelamörk","Þelamerkurskóla, 604 Akureyri (dreifbýli)","mixed",false],
    proofs: ["Íþróttamiðstöðin á Þelamörk","Stakt gjald Stak gjald í sund Verð 1.300 kr. Áfram Halda áfram án auðkenningar"],
    retiredPriceNote: "Samkvæmt gjaldskrá 2026 kostar eitt sund 1.300 ISK fyrir fullorðna (16 ára og eldri samkvæmt gjaldskránni).",
    offer: {
      title: "Stakt gjald í Jónasarlaug",
      scope: "Stakur sundmiði í opinberri vefverslun",
      prices: ["Stakur sundmiði 1.300 ISK"],
      terms: ["Vefverslunin sýnir stakan sundmiða; sérstök aldurs- og afsláttargjöld koma ekki fram á þessari síðu."],
    },
  },
  {
    sectionId: "is-giljabodin",
    url: "https://www.husafell.com/activities/husafell-canyon-baths",
    checkedAt: "2026-12-31T09:49:00.000Z",
    digest: "2af1abc8ccf7a09179072ac1bbc99f0cd859c6b5ccf3f3173e86d8233c6b8069",
    destination: ["Giljaböðin í Húsafelli","","3609","Giljaböðin í Húsafelli","Húsafelli, 320 Reykholti ","outdoor",true],
    proofs: ["Easy Year round 1:45 hours From 10.900 ISK book now","Included Local, English-speaking guide Transport to and from Hotel Húsafell Entrance to geothermal pools Gratuities Towel"],
    retiredPriceNote: "Guided tour only, year-round, 1:45 h, from 10,900 ISK; max 16 per outing; booking required.",
    remainingNote: "Guided tour only, year-round, 1:45 h; max 16 per outing; booking required.",
    offer: {
      title: "Húsafell Canyon Baths guided tour",
      scope: "Published starting price for guided tour including bath access",
      prices: ["Guided tour from 10,900 ISK"],
      terms: ["Includes English-speaking guide, return transport from Hotel Húsafell, entrance to geothermal pools and towel. Advance booking required; private group tours priced separately."],
    },
  },
  {
    sectionId: "is-pollurinn",
    url: "https://www.westfjords.is/en/place/pollurinn",
    checkedAt: "2026-12-31T10:01:00.000Z",
    digest: "9d31bc6511b15ebffdf72a568f991e289bd27eea8190cf41550a2c13676943bc",
    destination: ["Pollurinn við Tálknafjörð","","4604","Pollurinn við Tálknafjörð","Tálknafjarðarvegur, Tálknafjörður","outdoor",false],
    proofs: ["Admittance is free but there is a donation box."],
    offer: {
      title: "Aðgangur í Pollinn",
      scope: "Aðgangur að heitu pottunum",
      prices: ["Ókeypis aðgangur"],
      terms: ["Styrktarkassi á staðnum; frjáls framlög."],
    },
  },
  {
    sectionId: "is-pottarnir-a-drangsnesi",
    website: "https://www.drangsnes.is/pottarnir-a-drangsnesi",
    url: "https://www.westfjords.is/en/place/drangsnes-hot-pots",
    checkedAt: "2026-12-31T10:01:00.000Z",
    digest: "fdd7a797ef7038d2c480c93c9ed99e64d44c838451c74494e7c240fa0987d82d",
    destination: ["Pottarnir á Drangsnesi","Kaldrananeshreppur","4902","Pottarnir á Drangsnesi","Drangsnes, 520 Drangsnes","outdoor",false],
    proofs: ["The hot natural pools in Drangsnes are right along the shoreline in the middle of the village","Admission: free donations."],
    offer: {
      title: "Aðgangur að pottunum á Drangsnesi",
      scope: "Strandpottarnir, ekki sundlaugin í Drangsnesi",
      prices: ["Frjáls framlög"],
      terms: ["Ferðamálasamtök Vestfjarða tilgreina frjáls framlög í stað fastrar gjaldtöku."],
    },
  },
  {
    sectionId: "is-sundlaugin-a-birkimel",
    url: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/sundlaugin-a-birkimel/",
    checkedAt: "2026-12-31T10:06:08.552Z",
    digest: "79da0f188ddd9a1b813a37b7fa2e5aec9e94414b6ae2f3f8ee727a60f49a37fd",
    destination: ["Sundlaugin á Birkimel","","4604","Sundlaugin á Birkimel","Barðarstrandarvegur, 451 Patreksfirði","outdoor",false],
    proofs: ["1.700 kr. Stakur miði, almennt gjald","Sundlaugin í Laugarnesi við Birkimel á Barðaströnd","Hún er opin daglega yfir sumartímann."],
    offer: {
      title: "Birt aðgangsverð Laugarneslaugar á Birkimel",
      scope: "Stakur almennur miði yfir sumartímann",
      prices: ["Almennt gjald 1.700 ISK"],
      terms: ["Laugin er sumaropin. Nákvæmar opnunardagsetningar fyrir næsta sumartímabil hafa ekki verið birtar á þessari síðu."],
    },
  },
  ...icelandRenewableTickets,
  ...icelandDigitalTickets119,
];
