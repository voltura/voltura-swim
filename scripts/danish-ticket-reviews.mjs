import {svendborg2027Reviews} from "./danish-svendborg-tariffs159.mjs";
import {morudTariffUrl,morudTariffDigest} from "./danish-morud-tariff120.mjs";
import {alhedeHolidayPoster,alhedeHolidayDigest,alhedeHolidayFrom,alhedeHolidayUntil} from "./danish-alhede-holiday-tariff.mjs";
// Only the named ticket is priced. Keep the published age, access and date conditions.
export const danishTicketReviews = [
  ...svendborg2027Reviews,
  {
    sectionId:"dk-morud-friluftsbad",website:"https://www.visitfyn.dk/fyn/oplevelser/morud-friluftsbad-gdk623265",
    destination:["Morud Friluftsbad","Morud Friluftsbad","480","Morud Friluftsbad","Idrætsvej 9, 5462 Morud","outdoor",false],
    url:morudTariffUrl,checkedAt:"2027-01-01T20:20:30Z",until:"2027-05-31T22:00:00Z",morudPublicTariff:true,digest:morudTariffDigest,
    proofs:["Børn under 1 år – Gratis","Enkeltbillet tilskuer – 25 kr.","Enkeltbillet børn u/ 14 år – 45 kr.","Enkeltbillet voksne – 45 kr.",
      "Motionssvømning (uden billet eller sæsonkort) – 25 kr.","Morud Friluftsbad, Idrætsvej 9, 5462 Morud"],
    offer:{title:"Entré – operatørens prisliste",scope:"Aktuelt vist, udateret friluftsbadstakst",
      prices:["Voksen 45 kr.; barn under 14 år 45 kr.; barn under 1 år gratis.",
        "Tilskuer 25 kr. (ikke badebillet).","Motionssvømning uden billet eller sæsonkort 25 kr. (særskilt tilbud)."],
      terms:["Satserne er vist på operatørens udaterede prisside; 2027-sæsonens datoer og endelige priser er ikke særskilt bekræftet. Den almindelige voksenbilletrække angiver ikke en aldersgrænse. Kontrollér sæson, drift og pris før besøg."]},
  },
  {
    sectionId:"dk-bellahoej",website:"https://svoemkbh.kk.dk/swimming-facilities/open-air-pools/bellahoej",
    destination:["Bellahøj Friluftsbad","Københavns Kommune","101","Bellahøj Friluftsbad","Bellahøjvej 1–3, 2700 Brønshøj","outdoor",false],
    url:"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027?language=da",
    checkedAt:"2027-01-01T07:14:19.546Z",digest:"d226d571de028e609ba87395c2eba6cd6886700673df529ff91955f7fcc3884c",
    bellahoejOutdoorTariff:true,until:"2027-08-31T22:00:00Z",
    proofs:["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Alle børn under 7 år har gratis adgang."],
    offer:{title:"Entré 2027",scope:"Almindelig kommunal enkeltbillet til Bellahøj Friluftsbad",
      prices:["Voksen 60 kr.","Barn 7–14 år 32 kr.","Børn under 7 år gratis"],
      terms:["Kommunens takstkatalog og særskilte friluftsbadspolitik bekræfter almindelig takst. Indgang via Bellahøj Svømmestadion; friluftsbadet henviser til samme billetsystem.",
        "Friluftsbadets sæson er 1. juni–31. august. Vinterlukket; kontrollér aktuelle sommeråbningstider og billetvilkår før besøg.",
        "Grøn tid, særkort og andre billetprodukter er ikke bekræftet særskilt for friluftsbadet."]},
  },
  {
    sectionId:"dk-aeroe-svoemmehal",website:"https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal",
    url:"https://www.visitaeroe.dk/aeroe/explore/ferieaabent-i-aeroe-svoemmehal-gdk1140605",checkedAt:"2027-01-01T01:39:30.417Z",from:"2027-02-15T09:00:00Z",until:"2027-02-21T23:00:00Z",
    destination:["Ærø Svømmehal","Ærø Kommune","492","Ærø Svømmehal","Markgade 1, 5960 Marstal","indoor",false],
    digest:"820a7fe6b653a12402ccd1f63c2e3c7bdbf6add7141b96cb1a788cac84f66a24",
    proofs:["Markgade 1 5960 Marstal","Indgang koster 36 kr. pr. person, og du betaler via Mobile Pay inde i svømmehallen.","15 Februar 2027 Mandag 10:00 AM–02:00 PM","21 Februar 2027 Søndag 10:00 AM–02:00 PM"],
    offer:{title:"Entré – vinterferien 2027",scope:"Kun VisitÆrøs annoncerede ferieåbent 15.–21. februar 2027",
      prices:["36 kr. pr. person – ferieåbent"],terms:["Feriearrangementet er annonceret kl. 10–14 den 15.–21. februar. Betaling med MobilePay i svømmehallen.","Børn under 12 år skal være i følge med voksen. Tjek den aktuelle åbning og pris før besøget. Dette er ikke dokumentation for øvrige 2027-datoer."]},
  },

  {
    sectionId:"dk-lemvig-idraets-kulturcenter",website:"https://lemvig-idraets-og-kulturcenter.dk/newlook/default.asp?f=skiftprefix",
    url:"https://lemvig-idraets-og-kulturcenter.dk/newlook/proc_info.asp?side=5",checkedAt:"2026-12-31T19:06:45.585Z",
    destination:["Lemvig Idræts & Kulturcenter","","665","Lemvig Idræts & Kulturcenter","Christinelystvej 8, 7620 Lemvig","indoor",false],
    digest:"849aafeba345e61040fe815a13e778555d6b8ef1aeb0ed5d754846ae5b58764f",
    proofs:["Forsiden > Svømmehal > Billetter & priser","Priser svømmehal Éntre Pris Voksne 50,- Børn 40,- Pensionister 40,-",
      "10-turs kort Pris Voksne 425,- Børn 315,- Pensionister 315,-",
      "6 måneder Pris Voksne 1015,- Børn 570,- Pensionister 570,-",
      "Årskort Pris Voksne 1799,- Børn & Pensionister 1035,- Familie 2299,-",
      "20 turs morgensvømning Pris Voksne 540,- Børn 540,- Pensionister 540,-"],
    offer:{title:"Entré",scope:"Operatørens prisliste for svømmehallen",
      prices:["Voksen 50 kr.","Barn 40 kr.","Pensionist 40 kr.","10 ture voksen 425 kr.; barn eller pensionist 315 kr.",
        "6 måneder voksen 1.015 kr.; barn eller pensionist 570 kr.","Årskort voksen 1.799 kr.; barn eller pensionist 1.035 kr.",
        "Familieårskort 2.299 kr.","20 ture morgensvømning 540 kr."],
      terms:["Satserne er vist på operatørens prisside; aldersgrænser og eventuelle ændringer fremgår ikke af tabellen. Tjek aktuelle åbningstider og vilkår hos operatøren."]},
  },
  {
    sectionId:"dk-snejbjerg-svoemmehal",website:"https://www.snejbjergsvoemmehal.dk/",
    url:"https://www.snejbjergsvoemmehal.dk/priser/",checkedAt:"2026-12-31T15:56:36.796Z",
    destination:["Snejbjerg Svømmehal","","657","Snejbjerg Svømmehal","Skolesvinget 1, 7400 Herning","indoor",false],
    digest:"ea12b590fafe026f4726846507cecbd83ac437ce1a285e49df0cf84cad368f7c",
    proofs:["Bemærk priserne er gældende pr. 01-04-2018 Barn/pensionist, enkelt: 15 kr. Barn/pensionist 10-besøg: 120 kr. Voksen, enkelt: 25 kr. Voksen, 10-besøg: 200 kr.",
      "Betal med MobilePay / kontant Du betaler din billet hos billetsælgeren, inden svømmeturen."],
    offer:{title:"Entré",scope:"Operatørens aktuelt viste priser for offentlig svømning",
      prices:["Voksen 25 kr.","Barn eller pensionist 15 kr.","10 besøg voksen 200 kr.","10 besøg barn eller pensionist 120 kr."],
      terms:["Betal før svømningen hos billetsælgeren med MobilePay eller kontanter. Operatørens aktuelle prisside angiver ikrafttræden 1. april 2018; kontrollér eventuelle ændringer for 2027."]},
  },

  {
    sectionId:"dk-valhal-havbad",website:"https://vandogidraetsby.vallensbaek.dk/valhal/faciliteter",
    url:"https://www.vallensbaek.dk/nyheder/2023/jun/livreddere-paa-valhal-havnebad",checkedAt:"2026-12-31T15:37:19.506Z",
    destination:["Valhal havbad","Vallensbæk Kommune","187","Valhal havbad","Vallensbæk Strandpark, 2665 Vallensbæk Strand","outdoor",false],
    digest:"d38e7c882ccd44288c0a5ad8027bc7d5ea19743bd381127be80f0124b5514ff1",
    proofs:["gratis at benytte alle udendørsfaciliteterne i både åbningstiden og uden for åbningstiden."],
    offer:{title:"Gratis adgang",scope:"Kun havbadets udendørsfaciliteter",
      prices:["Udendørs havbad gratis"],
      terms:["Kommunen indførte gratis udendørsadgang i 2023. De indendørs faciliteter kræver fortsat medlemskab af en badeforening. Se aktuelle adgangs- og badeforhold hos kommunen."]},
  },
  {
    sectionId:"dk-bogense-soebad",website:"https://www.visitfyn.dk/fyn/oplevelser/bogense-soebad-gdk942904",
    url:"https://www.visitfyn.dk/fyn/oplevelser/bogense-soebad-gdk942904",checkedAt:"2026-12-31T15:37:18.810Z",
    destination:["Bogense Søbad","Nordfyns Kommune","480","Bogense Søbad","Østre Havnevej 30, 5400 Bogense","outdoor",false],
    digest:"07f7d4580684305d4ef36e81c9f9edb9e37098a7b34fbf2385e2ad05061df859",
    proofs:["Det er gratis at bruge sauna og bruser ved Bogense Søbad.",
      "Er du gæst på Nordfyn? Så kan du få udleveret en midlertidig kode til omklædningsrum, bruser og sauna ved turistkontoret i Bogense",
      "Bor du på Nordfyn? Så skal du have en personlig kode gennem en nordfynsk forening."],
    offer:{title:"Gratis sauna og bruser",scope:"Søbadets sauna og bruser – kode kræves",
      prices:["Sauna og bruser gratis med adgangskode"],
      terms:["Gæster på Nordfyn kan få en midlertidig kode ved VisitNordfyn (Vestre Havnevej 9B, 64 81 20 44). Lokale skal have personlig kode via en nordfynsk forening. Saunaen er normalt i drift ca. 15. september–25. maj. Se aktuelle tider og forhold."]},
  },
  {
    sectionId:"dk-nimat-spa",website:"https://arthurhotels.com/hotel-kong-arthur/wellness/nimat-spa/",
    url:"https://nimat.dk/en/the-rituals/",checkedAt:"2026-12-31T15:31:16.202Z",
    destination:["Ni’mat Spa","Ni’mat Spa","101","Ni’mat Spa","Nørre Søgade 11, 1370 København K","indoor",true],
    digest:"df76caf70b5c7b037739862ebd0a0da3338ca535e05b49586fe0dd81a4a229e8",
    proofs:["The individual Rituals cannot be purchased separately.","The Water Temple is included in 5 of our 6 packages",
      "Package 1: Foot Ritual or Facial Ritual + Water Temple","Price pr. person 700 kr. Duration: 3 hours Package 2:",
      "Package 3: Hair Ritual + Water Temple","Price pr. person 600 kr. Book online Buy gift card Duration: 2 hours Package 4: Warm Body Wrap + Water Temple",
      "Price pr. person 600 kr. Book online Buy gift card Duration: 3 hours Package 5:",
      "Price pr. person 950 kr. Book online Buy gift card Duration: 2 hours Package 6: Self-made Hamam + Water Temple",
      "Price pr. person 700 kr. Book online Buy gift card Our Rituals Read more about our Rituals Duration: 60 minutes Water Temple","Price pr. person 350 kr. Duration: 30 minutes"],
    offer:{title:"Vandtemplet og spa-pakker",scope:"Operatørens ritualer og kombinationspakker pr. person",
      prices:["Vandtemplet 60 min. som tilkøb 350 kr.","Fod- eller ansigtsritual + Vandtemplet 2 timer 700 kr.",
        "Hårritual + Vandtemplet 2 timer 600 kr.","Kropsindpakning + Vandtemplet 2 timer 600 kr.",
        "Hårritual og fod- eller ansigtsritual + Vandtemplet 3 timer 950 kr.","Selvgjort hamam + Vandtemplet 2 timer 700 kr."],
      terms:["Vandtemplet kan ikke købes som selvstændigt ritual; køb det sammen med en behandling eller en pakke. Pakkernes varighed er for hele oplevelsen, ikke kun Vandtemplet. Bestil tid og se aktuelle aldersregler."]},
  },
  {
    sectionId:"dk-vandhalla",website:"https://www.vandhalla.dk/priser",url:"https://www.vandhalla.dk/priser",
    checkedAt:"2026-12-31T15:12:23.755Z",
    destination:["Vandhalla","Egmont Højskolen","727","Vandhalla","Villavej 25, 8300 Odder","indoor",false],
    digest:"772ec0dc0ef4f2cc3dd7cbb978a2db5898069489bbc4d31d2656fb72affe38f3",
    proofs:["Priser i offentlig åbningstid: Stort bassin - voksne - børn (under 15 år 50 kr. 30 kr. Fuld adgang (stort bassin, varmtvandsbassin, sauna, vandrutsjebane) - voksne - børn under 15 år 70 kr. 50 kr.",
      'Ledsagere kan komme ind til "børnepris" ved forevisning af ledsagerkort.'],
    offer:{title:"Entré",scope:"Offentlig adgang; vælg stort bassin eller fuld adgang",
      prices:["Stort bassin: voksen 50 kr., barn under 15 år 30 kr.","Fuld adgang: voksen 70 kr., barn under 15 år 50 kr."],
      terms:["Fuld adgang omfatter stort bassin, varmtvandsbassin, sauna og vandrutsjebane.","Ledsager betaler børnepris mod fremvisning af ledsagerkort. Klubadgang har egne vilkår."]},
  },

  {
    sectionId:"dk-vorbasse-svoemmehal",website:"https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html",
    url:"https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal/priser.html",checkedAt:"2026-12-31T14:34:42.748Z",
    destination:["Vorbasse Svømmehal","Vorbasse Fritidscenter","530","Vorbasse Svømmehal","Drivvejen 1, 6623 Vorbasse","indoor",false],
    digest:"4a68c0f2bdf0559d85162c3afee5cbbcc87e35058ffb34631efbbf889f5df32d",vorbassePoster:true,
    proofs:["NY – Prisliste Vorbasse Svømmehal – NY. Gældende fra d. 1/1 2025","Enkelt billet Barn 30 kr. Enkelt billet Voksen 60 kr.",
      "Barn 1 klip / voksen 2 klip. 10 turs klippekort 245 kr. 30 turs klippekort 600 kr. 50 turs klippekort 775 kr.",
      "0-1 år gratis; 2-15 år børn; 16–derover voksen. Månedskort offentlig åbningstid: 99 kr."],
    offer:{title:"Entré",scope:"Operatørens aktuelt viste prisliste, gældende fra 1. januar 2025",
      prices:["Barn 0–1 år gratis","Barn 2–15 år 30 kr.","Voksen fra 16 år 60 kr.","10 klip 245 kr., 30 klip 600 kr., 50 klip 775 kr.","Månedskort offentlig åbningstid 99 kr."],
      terms:["Barn bruger 1 klip, voksen 2 klip. Priserne er fra den fortsat linkede prisliste, som trådte i kraft 1. januar 2025; eventuelle 2027-ændringer er endnu ikke bekræftet."]},
  },
  {
    sectionId:"dk-svommecenter-falster",website:"https://www.guldborgsund.dk/borger/kultur-idraet-og-oplevelser/fritid-og-idraet/svoemmehaller",
    url:"https://www.svoemvelvaere.dk/priser/980",checkedAt:"2026-12-31T14:33:13.203Z",
    destination:["SvømmeCenter Falster","Guldborgsundhallerne","376","SvømmeCenter Falster","Kringelborg Alle 3, 4800 Nykøbing Falster","indoor",false],
    digest:"5c1efc7a54679d8631aea9384194fcee3099f2b6804d11842d32b558b118b6b3",
    proofs:["Priser i Svømmecentrene på Falster","Priser offentlig svømning Voksne kr. 65,- Børn kr. 45,- Pensionister kr. 50,- Morgensvømning kr. 50,- Unge (15-20 år) kr. 50,-",
      "12-turskort offentlig svømning Voksne kr. 650,- Børn (4-14 år)kr. 450,- Pensionister kr. 500,- Morgensvømning kr. 500,- Unge (15-20 år) kr. 500,-",
      "1/2 årskort offentlig svømning Voksne kr. 1575,- Børn (4-14 år) kr. 600,- Pensionister kr. 1100,- Morgensvømning kr. 1100,- Unge (15-20 år) kr. 1100,-",
      "Årskort offentlig svømning Voksne kr. 2700,- Børn (4-14 år) kr. 1000,- Pensionister kr. 1600,- Morgensvømning kr. 1600,- Unge (15-20 år) kr. 1600,-",
      "Børneprisen dækker børn i alderen fra 4-14 år. Børn under 4 år er gratis, men skal være iført babybuks eller anden form for ble.",
      "Ledsagerkort giver mulighed for at have én gratis ledsager. Der skal fremvises gyldigt ledsagerkort."],
    offer:{title:"Entré",scope:"Offentlig svømning i Nykøbing Falster",
      prices:["Voksen 65 kr.","Barn 4–14 år 45 kr.","Børn under 4 år gratis","Ung 15–20 år eller pensionist 50 kr.","Morgensvømning 50 kr.",
        "12-turskort voksen 650 kr., barn 450 kr., ung/pensionist/morgensvømning 500 kr.",
        "Halvårskort voksen 1.575 kr., barn 600 kr., ung/pensionist/morgensvømning 1.100 kr.",
        "Årskort voksen 2.700 kr., barn 1.000 kr., ung/pensionist/morgensvømning 1.600 kr."],
      terms:["Børn under 4 år skal bruge babybuks eller anden ble. Til BabyPlask kræves centrets specielle babybukser (leje 10 kr. eller køb 150 kr.).",
        "Pensionister skal kunne fremvise pensionistkort; én ledsager gratis med gyldigt ledsagerkort."]},
  },

  {
    sectionId:"dk-saeby-svoemmebad",website:"https://saebysvoemmebad.dk/",
    url:"https://saebysvoemmebad.dk/priser/",checkedAt:"2026-12-31T14:30:56.791Z",from:"2026-12-31T23:00:00Z",until:"2027-12-30T23:00:00Z",
    destination:["Sæby Svømmebad","","813","Sæby Svømmebad","Rådhuspladsen 3, 9300 Sæby","indoor",false],
    digest:"1cbeca2d2def52ee1734b254ceaf4c361018cfb690610ea85ed4f60e2927b1c9",saebyPosters:true,
    proofs:["Priser & Betalingsløsninger Gælder fra 1. januar 2027","Priser 2027 – Barn under 2 år Gratis; Barn 2–15 år 40 kr.; Voksen (16 år og derover) 72 kr.",
      "Morgensvømning 06.00–07.00 52 kr.; Morgenwellness 06.00–07.00 82 kr.; Dagwellness 108 kr.; Familiedag 76 kr.",
      "10-turskort Barn 369 kr.; Voksen 635 kr.; Wellness 1.000 kr.; Svømmehal 299 kr./md.",
      "Praktiske oplysninger 2027 – Familiedag: Prisen er pr. person. Første fredag i måneden fra kl. 14.00 og alle fredage i skolernes ferie fra kl. 11.00.",
      "Børn til og med 10 år skal være i følge med en voksen på mindst 16 år. Børn fra 11 år må bade alene.",
      "10-turskort Gyldigt i 2 år fra købsdatoen. Kan benyttes af flere personer ved henvendelse i caféen."],
    offer:{title:"Entré",scope:"Dagskort og svømmekort 2027",
      prices:["Barn under 2 år gratis","Barn 2–15 år 40 kr.","Voksen fra 16 år 72 kr.","Morgensvømning 06–07 52 kr.","Morgenwellness 06–07 82 kr.","Dagwellness 108 kr.",
        "Familiedag 76 kr. pr. person","10-turskort barn 369 kr., voksen 635 kr., wellness 1.000 kr.","Svømmehal abonnement 299 kr./md."],
      terms:["Familiedag første fredag i måneden fra kl. 14 og alle fredage i skolernes ferie fra kl. 11. Se aktuelle åbningstider; wellness har særskilt adgang.",
        "Børn til og med 10 år skal følges af en voksen på mindst 16 år. Ubrugte dagsbilletter refunderes ikke.",
        "10-turskort er gyldige i 2 år og kan deles ved henvendelse i caféen. Månedsabonnement har 3 måneders binding.",
        "Vandtræning, IR-sauna og Seriegus er ekstra tilkøb (entré + 20 kr.); Seriegus bookes online. Platinkort sælges ikke længere; eksisterende kort kan bruges og tankes op i 2027–2028."]},
  },
  {
    sectionId:"dk-friluftsbadet-badesoeen",website:"https://xn--badesen-u1a.albertslund.dk/",
    url:"https://albertslund.dk/om-kommunen/takster/takster-2026-2027",checkedAt:"2026-12-31T14:29:10.349Z",from:"2026-12-31T23:00:00Z",until:"2027-12-30T23:00:00Z",
    destination:["Friluftsbadet Badesøen","Albertslund Kommune","165","Friluftsbadet Badesøen","Skallerne 14, 2620 Albertslund","outdoor",false],
    digest:"e77cf93ba08d9307b890be5f0921d1cc0a7f5aa1d9fb43a5c629dbe61cae11d1",
    proofs:["Svømmehaller, Fitnesscenter og Friluftsbadet Badesøen 2026 2027","Badesøen Enkeltbillet - online, børn (0-14 år) 50,00 55,00 Enkeltbillet - online, voksen 85,00 90,00 Enkeltbillet - online, pensionist 55,00 60,00",
      "Enkeltbillet - dørsalg , børn (0-14 år) 55,00 60,00 Enkeltbillet - dørsalg, voksen 95,00 100,00 Enkeltbillet - dørsalg, pensionist 65,00 70,00",
      "Albertslundkort, børn (0-14 år) 470,00 500,00","Sæsonkort (udenbysborgere), voksen 780,00 780,00",
      "Hverdag efter kl. 17.00, børn (0-14 år) 30,00 35,00 Hverdag efter kl. 17.00, voksen 65,00 70,00 Hverdag efter kl. 17.00, pensionist 55,00 60,00",
      "Taksterne for folke- og førtidspensionister gælder for pensionister, bosiddende i Albertslund Kommune. Øvrige pensionister betaler almindelig voksentakst."],
    offer:{title:"Entré",scope:"Friluftsbadet Badesøen – kommunens sæsonpriser 2027",
      prices:["Online: barn 0–14 år 55 kr., voksen 90 kr., lokal pensionist 60 kr.","Dørsalg: barn 0–14 år 60 kr., voksen 100 kr., lokal pensionist 70 kr.",
        "Hverdage uden for skolernes sommerferie online: barn 45 kr., voksen 75 kr., lokal pensionist 55 kr.",
        "Hverdage uden for skolernes sommerferie dørsalg: barn 55 kr., voksen 85 kr., lokal pensionist 60 kr.",
        "Hverdage efter kl. 17: barn 35 kr., voksen 70 kr., lokal pensionist 60 kr.","Albertslundkort 500 kr.; sæsonkort for udenbysborgere 780 kr."],
      terms:["Pensionistpris gælder folke- og førtidspensionister bosiddende i Albertslund Kommune; øvrige pensionister betaler voksentakst.",
        "Taksterne bekræfter priserne for 2027, ikke sæsonens åbningsdatoer. Se badets aktuelle sæson og åbningstider før besøg."]},
  },

  {
    sectionId:"dk-svendborg-svoemmeland",website:"https://www.svendborgsvoemmeland.dk/da/",
    url:"https://www.svendborgsvoemmeland.dk/da/priser/",
    checkedAt:"2026-12-31T13:07:19.340Z",until:"2026-12-31T23:00:00Z",
    destination:["Svendborg Svømmeland","","479","Svendborg Svømmeland","Ryttervej 7, 5700 Svendborg","indoor",false],
    digest:"8fcb2c9ab3cc9c97c0db5cd30c7ab68dac3ab9bdd0cbd1333e0ba1cd22fde2f4",
    proofs:["Priser pr. 1. januar 2026","Barn indtil 3 år 20,- - - Barn fra 3 til og med 17 år 36,- - - Pensionist 36,- - - Voksen (fra 18 år) 72,- - - Studerende v/fremvisning af studiekort 46,-",
      "Svømmekort (barn el. pensionist 1 klip/voksen 2 klip) - 310,- 570,-","Halv- og helårskort 6 mdr. 12 mdr. Voksen 2.250,- 3.700,- Morgensvømning 1.300,- 2.100,- Barn/pensionist 1.450,- 2.100,-"],
    offer:{title:"Entré",scope:"Sidst offentliggjorte årstakster – 2026",
      prices:["Voksen fra 18 år 72 kr.","Barn 3–17 år eller pensionist 36 kr.","Barn under 3 år 20 kr.","Studerende 46 kr.",
        "Morgensvømning 46 kr., 20 klip 725 kr.","Svømmekort 10/20 klip 310/570 kr.","Halvår/år voksen 2.250/3.700 kr.; barn/pensionist 1.450/2.100 kr.",
        "Morgensvømning halvår/år 1.300/2.100 kr.","Sauna 30 kr., pensionist 20 kr.","Holdtræning tillæg 15 kr., 20 klip 275 kr."],
      terms:["Takster 2027 endnu ikke bekræftet. Studierabat kræver studiekort. Voksen bruger to klip, barn/pensionist ét.",
        "Morgensvømning hverdage 06–08, ikke helligdage. Rabatkort gælder også Centrumpladsen, der kun har morgensvømning på hverdage.",
        "Klippe-, halvårs- og årskort refunderes/byttes ikke."]},
  },
  {
    sectionId:"dk-svoemmehallen-paa-centrumpladsen",website:"https://www.svendborgsvoemmeland.dk/da/svoemmehal/aabningstider/",
    url:"https://www.svendborgsvoemmeland.dk/da/svoemmehal/priser/",
    checkedAt:"2026-12-31T13:07:19.838Z",until:"2026-12-31T23:00:00Z",
    destination:["Svømmehallen på Centrumpladsen","Svendborg Svømmeland","479","Svømmehallen på Centrumpladsen","Centrumpladsen 3, 5700 Svendborg","indoor",false],
    digest:"1369b30df4c840edab6face6330408d5625c0a8db8e5155a32b3849937556c96",
    proofs:["Barn Pensionist Morgensvømning Enkelt kr. 36,- kr. 36,- kr. 46,- 10 klip kr. 310,- kr. 310,- - 20 klip kr. 570,- kr. 570,- kr. 725,-",
      "Gældende priser pr 1. januar 26.","Svømning i tidsrummet kl. 6.30-8.00 på hverdage i svømmehallen på Centrumpladsen (ikke ferier og helligdage)"],
    offer:{title:"Entré",scope:"Morgensvømning – sidst offentliggjorte årstakster 2026",
      prices:["Barn eller pensionist 36 kr.","Morgensvømning 46 kr.","Barn/pensionist 10/20 klip 310/570 kr.","Morgensvømning 20 klip 725 kr."],
      terms:["Takster 2027 endnu ikke bekræftet. Offentlig svømning hverdage 06.30–08, ikke ferier og helligdage.",
        "Klippekort købes i Svendborg Svømmeland på Ryttervej 70 og gælder i begge svømmehaller."]},
  },

  ...[
    ["dk-frederikssund-svoemmehal","Frederikssund Svømmehal","Kornvænget 2c, 3600 Frederikssund",true,64,32,468,857,4212,217,370,2106,12,62,31],
    ["dk-slangerup-svoemmehal","Slangerup Svømmehal","Idrætsvej 5, 3550 Slangerup",false,47,24,337,619,3060,159,278,1526,9,45,23],
  ].map(([sectionId,name,address,both,adult,child,a10,a20,annual,c10,c20,ca,spectator,oldAdult,oldChild])=>({
    sectionId,website:"https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider",
    url:"https://www.frederikssund.dk/kommunen/oekonomi/budget-2027/takster2027/svoemmehaller2027",
    checkedAt:"2026-12-31T12:59:07.015Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:[name,"Frederikssund Idrætsanlæg","250",name,address,"indoor",false],
    digest:"a158d5a9bda0b39217d6e992b8d2039b22152e49af8bb4715a6a1cc7cbd85976",
    proofs:["Billetpriser i svømmehaller 2027:",both?"Frederikssund svømmehal Takster for ny svømmehal":"Slangerup svømmehal Takster for svømmehaller",
      "Voksne "+adult+" kr. Voksne - 10 ture "+a10+" kr. Voksne - 20 ture "+a20+" kr. Voksne årskort "+annual.toLocaleString("da-DK")+" kr.",
      "Børn "+child+" kr. Børn - 10 ture "+c10+" kr. Børn - 20 ture "+c20+" kr. Børn - Årskort "+ca.toLocaleString("da-DK")+" kr.",
      "Armbånd til klippe- og årskort 59 kr. Fødselsdagsarrangement - billetter købes udover 362 kr. Ledsager til handicappet med ledsagerkort - gratis entré 0 kr. Tilskuere "+spectator+" kr."],
    previous:{url:"https://idraet.frederikssund.dk/Svoemmehaller/Koeb-Billet",checkedAt:"2026-12-30T20:46:23.148Z",title:"Entré",scope:"Enkeltbillet",
      prices:["16–64 år "+oldAdult+" kr. i 2026 og "+adult+" kr. i 2027","Barn 0–15 år eller pensionist fra 65 år "+oldChild+" kr. i 2026 og "+child+" kr. i 2027"],terms:[]},
    offer:{title:"Entré",scope:name+" – kommunens 2027-takster",
      prices:["Voksen 16–64 år "+adult+" kr.","Barn 0–15 år eller pensionist "+child+" kr.",
        "Voksen 10 ture "+a10+" kr.","Voksen 20 ture "+a20+" kr.","Voksen årskort "+annual.toLocaleString("da-DK")+" kr.",
        "Barn eller pensionist 10 ture "+c10+" kr.","Barn eller pensionist 20 ture "+c20+" kr.",
        "Barn eller pensionist årskort "+ca.toLocaleString("da-DK")+" kr.",
        "Armbånd til klippe-/årskort 59 kr.","Tilskuer "+spectator+" kr.","Fødselsdagsarrangement 362 kr. + billetter"],
      terms:["Pensionistpris gælder fra 65 år eller ved ret til førtidspension. Ledsager med gyldigt ledsagerkort gratis.",
        "Hallerne er kontantfri. Billet kan købes i automaten ved indgangen eller online. Rabat- og årskort kræver armbånd.",
        both?"Frederikssunds årskort gælder i begge svømmehaller.":"Slangerups billetter og kort har egen pris og adgang; Frederikssund kræver særskilt adgang eller et årskort til begge haller. Ingen kompensation for Slangerups lukkedage."]},
  })),
  ...[
    ["dk-asnaes-svoemmehal","Asnæs Svømmehal","Teglværkskrogen 4, 4550 Asnæs","asnaes","2026-12-30T18:46:16.158Z",
      ["Fra 18 år 50 kr., i skoleferier 60 kr.","Barn 0–17 år 30 kr.","Pensionist eller studierabat 40 kr., i skoleferier 50 kr."]],
    ["dk-nykoebing-sjaelland-svoemmehal","Nykøbing Sjælland Svømmehal","A Ladingsvej 1B, 4500 Nykøbing Sj","nykoebing-sj","2026-12-31T11:15:27.779Z",
      ["Fra 18 år 50 kr. eller 60 kr. i skoleferierne","Barn 0–17 år 30 kr."]],
    ["dk-vig-svoemmehal","Vig Svømmehal","Ravnsbjergvej 25, 4560 Vig","vig","2026-12-30T17:45:23.913Z",
      ["Fra 18 år 50 kr. eller 60 kr. i skoleferierne","Barn 0–17 år 30 kr."]],
  ].map(([sectionId,name,address,slug,priorAt,priorPrices])=>{
    const website="https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/"+slug+"/";
    return {sectionId,website,url:"https://www.odsherred.dk/da/foelge-politik-og-udvikling/oekonomi-og-resultater/taksterbrugerbetalinger/",
      checkedAt:"2026-12-31T12:58:01.509Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
      destination:[name,"Odsherred Kommune","306",name,address,"indoor",false],
      digest:"5322e9f4dfc40ea16dc12888248604e8dfd2d260e97a9f9bd8f91469fe7ac34f",
      proofs:["Takster/brugerbetalinger 2027 Svømmehaller",
        "Voksne (fra fyldte 18 år) - pr. gang - 60 kr. Voksne (fra fyldt 18 år) - pr. gang - skolernes ferieperioder - 70 kr.",
        "Voksne (fra fyldte 18 år) - 10-turskort - 450 kr.",
        "Børn (0-17 år) - pr. gang - 40 kr. Børn (0-17 år) - pr. gang - skolernes ferieperioder - 50 kr. Børn (0-17 år) - 10-turskort - 300 kr.",
        "Pensionister og studierabatordning - pr. gang - 50 kr. Pensionister og studierabatordning - pr. Gang - skolernes ferieperioder - 60 kr.",
        "Pensionister og studierabatordning - 10-turskort - 350 kr. Morgensvømning - månedskort* - 400 kr. Bad/sauna - pr. gang - 30 kr.",
        "Højskoler og efterskolers leje af svømmehal pr. time - 750 kr. Leje pr. time - hele hallen ekskl. livreddere (ønskes livredder er prisen yderligere 250 kr. pr. time) - 750 kr."],
      previous:{url:website,checkedAt:priorAt,title:"Entré",scope:"Enkeltbillet",prices:priorPrices,terms:[]},
      offer:{title:"Entré",scope:"Odsherred Kommunes svømmehalstakster 2027",
        prices:["Voksen fra 18 år 60 kr.; i skoleferier 70 kr.","Barn 0–17 år 40 kr.; i skoleferier 50 kr.",
          "Pensionist eller studierabat 50 kr.; i skoleferier 60 kr.","10-turskort voksen 450 kr.",
          "10-turskort barn 300 kr.","10-turskort pensionist/studerende 350 kr.",
          "Morgensvømning månedskort 400 kr.","Bad/sauna 30 kr. pr. gang",
          "Privat leje hele hallen 750 kr./time uden livredder; livredder 250 kr. ekstra/time"],
        terms:["De særskilte skoleferietakster gælder i skolernes ferieperioder. Den enkelte svømmehals adgangs- og åbningstider er uændrede af takstlisten.",
          "Månedskort til morgensvømning og bad/sauna er selvstændige takster, ikke almindelig svømmeentré; tjek hallens konkrete adgangsvilkår.",
          "Helhalsleje aftales særskilt; høj- og efterskolers lejetakst er 750 kr./time.",
          "Den enkelte hals side viste 2026-priser før årsskiftet; denne takstliste er kommunens særskilt offentliggjorte 2027-oversigt."]}};
  }),
  ...[
    ["dk-jelling-friluftsbad","Jelling Friluftsbad","Mølvangvej 53, 7300 Jelling","jelling-friluftsbad","10 stk. poletter"],
    ["dk-give-friluftsbad","Give Friluftsbad","Skovbakken 34, 7323 Give","give-friluftsbad","10-turs kort"],
  ].map(([sectionId,name,address,slug,passes])=>({
    sectionId,website:"https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/"+slug+"/",
    url:"https://www.vejle.dk/media/eq5fpisp/20-takster.pdf",pdfPage:38,
    checkedAt:"2026-12-31T12:51:48.555Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:[name,"Vejle Kommune","630",name,address,"outdoor",false],
    digest:"171a6ada4739d909179cccdcf450d43b6cb022a8c39108ec68812961b30c651e",
    proofs:["Takster 116 Kultur- og Idrætsudvalget 2026 2027 Idrætsområdet",name,
      "Dagsbillet, voksne 50 50",
      // This row's lone 40 is physically in the 2027 column, x=534, not the blank 2026 column.
      "Dagsbillet, børn 3-14 år. Børn under 3 år er gratis 40",
      passes+" 410 420","Sæsonkort til et friluftsbad giver fri adgang både i Jelling og i Give 930 500"],
    offer:{title:"Entré",scope:"Kommunens vedtagne takster 2027, når friluftsbadet er åbent",
      prices:["Voksen 50 kr.","Barn 3–14 år 40 kr.","Barn under 3 år gratis",
        "10 klip 420 kr.","Sæsonkort – Jelling og Give 500 kr."],
      terms:["Taksterne er kommunens vedtagne 2027-priser. 2027-sæsonens datoer er endnu ikke bekræftet.",
        "Friluftsbadets egen hjemmeside viser fortsat ældre priser og en depositumfrist fra 2025. Tjek billetautomatens aktuelle 2027-priser; kommunens vedtagne takstliste er grundlaget her.",
        "Sæsonkortet giver fri adgang i både Give og Jelling, når de er åbne. Leje af hele friluftsbadet er en særskilt takst."]},
  })),
  {
    sectionId:"dk-boerkop-svoemmehal",website:"https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/boerkop-svoemmehal/",
    url:"https://www.vejle.dk/media/eq5fpisp/20-takster.pdf",pdfPage:38,
    checkedAt:"2026-12-31T12:51:48.555Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:["Børkop Svømmehal","Vejle Kommune","630","Børkop Svømmehal","Skolebakken 1, 7080 Børkop","indoor",false],
    digest:"171a6ada4739d909179cccdcf450d43b6cb022a8c39108ec68812961b30c651e",
    proofs:["Takster 116 Kultur- og Idrætsudvalget 2026 2027 Idrætsområdet","Børkop Svømmehal Entrebillet, voksne 50 50",
      "10-turs kort, voksne 410 420","Børn 3 - 14 år og pensionister. Børn under 3 år gratis 40 40",
      "10-turs kort børn og pensionister 330 340","Svømmehal med livredder pr. time hele hallen 980 1.000",
      "Svømmehal uden livredder pr. time hele hallen 725 745"],
    previous:{url:"https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/boerkop-svoemmehal/",
      checkedAt:"2026-12-31T09:50:00.000Z",title:"Entré",scope:"Dagsbillet",
      prices:["Voksen fra 15 år 50 kr.","Barn 3–14 år eller pensionist 40 kr.","Barn under 3 år gratis."],
      terms:["Betaling fysisk ved billetautomat.","Gratis ledsager til person med handicap med ledsagekort.","Blebørn skal bruge både engangsbadeble og tætsluttende badebukser."]},
    offer:{title:"Entré",scope:"Kommunens vedtagne takster 2027",
      prices:["Voksen fra 15 år 50 kr.","Barn 3–14 år eller pensionist 40 kr.","Barn under 3 år gratis.",
        "10-turskort voksen 420 kr.","10-turskort barn/pensionist 340 kr.",
        "Privat leje af hele hallen med livredder 1.000 kr./time","Privat leje uden livredder 745 kr./time"],
      terms:["Dagsbilletpriserne er uændrede. 10-turskortpriser er de vedtagne 2027-priser; hallens egen side viste før årsskiftet 400/320 kr. Tjek billetautomatens aktuelle priser.",
        "Hallens aktuelle vejledning: betaling fysisk ved billetautomat; gratis ledsager med ledsagekort. Blebørn skal bruge engangsbadeble og tætsluttende badebukser.",
        "Hallens aktuelle vejledning angiver minimum 2 timers leje. Privat leje er en særskilt aftale, ikke offentlig svømmetid."]},
  },
  {
    sectionId:"dk-braendesgaardshaven",website:"https://www.braendesgaardshaven.com/pages/planlaeg-besoget",
    url:"https://www.braendesgaardshaven.com/pages/planlaeg-besoget",checkedAt:"2026-12-31T12:42:37.751Z",until:"2027-09-04T22:00:00Z",
    destination:["Brændesgårdshaven Vandland","Brændesgårdshaven","400","Brændesgårdshaven Vandland","Højevejen 4, 3740 Svaneke","outdoor",false],
    digest:"f4591144d703154012435ad35f362525b3898cdaa3ea820ff4512bc0bde068de",
    proofs:["Priser 2027 Én billet – hele parken Pris pr. person fra fyldt 4 år. Børn 0–3 år er gratis. Alle forlystelser, vandland og dyrepark er gratis, når entréen er betalt.",
      "Forsommer 2. maj – 27. juni Dagsbillet 155 kr. Familiebillet (maks. 5) 610 kr. Senior 60+ 65 kr. Vandland åbner d. 5. juni.",
      "Højsæson 28. juni – 8. august Dagsbillet 175 kr. Familiebillet (maks. 5) 710 kr. Senior 60+ 65 kr.",
      "Sensommer 9. august – 4. september Dagsbillet 155 kr. Familiebillet (maks. 5) 610 kr. Senior 60+ 65 kr.",
      "Gæster med gyldigt ledsagerkort (DSB, Børneledsagerkort, DH eller Dansk Blindesamfund) kan tage en ledsager over 18 år med gratis."],
    offer:{title:"Parkentré",scope:"Vandlandets åbne dage i sæsonen 2027",
      prices:["5.–27. juni og 9. august–4. september: 155 kr. pr. person fra 4 år",
        "28. juni–8. august: 175 kr. pr. person fra 4 år",
        "Familiebillet (maks. 5): 610 kr. i lavsæson, 710 kr. i højsæson",
        "Senior 60+ 65 kr.","Børn 0–3 år gratis"],
      terms:["Parkbilletten inkluderer vandland, når det er åbent; lavsæson kun på udvalgte dage, børnevandland kun i højsæsonen.",
        "Gyldigt ledsagerkort giver én gratis ledsager over 18 år. Senior- og sæsonkortpriser kan ikke kombineres med andre rabatter eller Kom Igen-kortet.",
        "Ved torden, regn og driftsforhold kan vandlandet lukke. Bekræft åbning før besøg."]},
  },
  {
    sectionId:"dk-sommerland-sjaelland",website:"https://sommerlandsj.dk/da/page/priser-og-tider",
    url:"https://sommerlandsj.dk/da/page/priser-og-tider",checkedAt:"2026-12-31T12:42:38.485Z",until:"2027-09-12T22:00:00Z",
    destination:["Sommerland Sjælland Vandland","Sommerland Sjælland","306","Sommerland Sjælland Vandland","Gl. Nykøbingvej 169, 4572 Nørre Asmindrup","outdoor",false],
    digest:"2f1330cf8d0589e9c79f5ad8a6d33838c31dd91f8c699d30aa1bf4e95e01f91f",
    proofs:["Priser for billetter og sæsonkort i 2027","Endagsbillet for gæster fra 3-64 år Fra DKK 349,- juli pris: DKK fra 359,-",
      "OBS: Skal købes minimum 7 dage før. Fra DKK 299,-","OBS: Skal købes minimum 3 dage før. Fra DKK 319,- juli pris: DKK fra 329,-",
      "Fleksibel online-billet - køb billet online til en valgfri dato (kan ikke kombineres med andre rabatter) Fra DKK 349,- juli pris: DKK fra 359,-",
      "65+ billet - inkl. gratis* opgradering til sæsonkort Fra DKK 349,- juli pris: DKK fra 359,-",
      "Børn 0-2 år (billet er ikke nødvendig) DKK 0,-","også vandlandet Den Blå Lagune"],
    offer:{title:"Parkentré",scope:"2027 – vandlandet Den Blå Lagune inkluderet, når åbent",
      prices:["Endagsbillet 3–64 år fra 349 kr.; juli fra 359 kr.",
        "Early bird datospecifik fra 299 kr., mindst 7 dage før","Online datospecifik fra 319 kr.; juli fra 329 kr., mindst 3 dage før",
        "Fleksibel onlinebillet fra 349 kr.; juli fra 359 kr.","65+ dagsbillet fra 349 kr.; juli fra 359 kr.","Børn 0–2 år gratis"],
      terms:["Dette er operatørens fra-priser; den konkrete pris ses ved køb. Vandland er inkluderet i parkbilletten, når det er åbent.",
        "65+ dagsbillet kan opgraderes gratis på besøgsdagen inden udgang mod legitimation. Rabatbilletterne kan ikke kombineres med andre rabatter.",
        "Tjek parkens aktuelle åbningsdag og vandlandets særskilte tider og driftsstatus, før du køber."]},
  },
  {
    sectionId:"dk-hasmark-strand-badeland",website:"https://firstcamp.dk/destinationer/hasmark-strand-fyn/badeland",
    url:"https://firstcamp.dk/destinationer/hasmark-strand-fyn/badeland",checkedAt:"2026-12-31T12:42:39.167Z",
    destination:["Hasmark Strand Badeland","First Camp","480","Hasmark Strand Badeland","Strandvejen 205, 5450 Otterup","indoor",false],
    digest:"714a91c7d88d48b4ed97c2f81c7f6f05a093cc5cd8abc3e7fcdab869a659b7bf",
    proofs:["Bemærk, at adgang til poolen i perioden uge 26–32 kun er for overnattende gæster.",
      "Brug af badelandet er gratis for vores overnattende gæster. For eksterne gæster koster entrebillet 65 kr. per person. Børn under 3 år er gratis.",
      "Badelandet har vinterlukket 8/11 2026 – 18/3 2027."],
    offer:{title:"Badelandsentré",scope:"Senest offentliggjorte gæstepris; særskilt 2027-takst ikke bekræftet",
      prices:["Ekstern gæst 65 kr. pr. person","Børn under 3 år gratis","Overnattende gæster gratis"],
      terms:["Dagsgæster har ikke adgang i uge 26–32; kun overnattende gæster i de uger.",
        "Vinterlukket til og med 18. marts 2027. Den tilgængelige åbningstidsoversigt er mærket 2026; tjek 2027-pris og adgang før besøg."]},
  },
  {
    sectionId:"dk-tropeland-ved-sandersvig-camping",website:"https://sandersvig.dk/camping-med-badeland/",
    url:"https://sandersvig.dk/camping-med-badeland/",checkedAt:"2026-12-31T12:42:38.995Z",
    destination:["Tropeland ved Sandersvig Camping","Sandersvig Camping","510","Tropeland ved Sandersvig Camping","Espagervej 15, 6100 Haderslev","indoor",false],
    digest:"5ea6b0efa9881549c712bc68eb47bf8ce7ae538a58322bb4ab9f3ffa77db3e33",
    proofs:["Åbner til påske 2027","Der er en gratis tur om dagen inkluderet i prisen, uanset om du er campist her på pladsen, eller bor i en af vores luksus hytter.",
      "Skulle i få lyst til at komme ind flere gang på en dag, så koster det 12,5 pr. person, pr. gang.",
      "Badelandet er også åbent for dem som ikke overnatter på pladsen, der kan købes adgang i informationen i denne åbningstid. Indgang 50 kr. Børn under 3 år er gratis."],
    offer:{title:"Badelandsentré",scope:"Dagsgæster og overnattende – senest offentliggjorte pris",
      prices:["Dagsgæst 50 kr. pr. person","Børn under 3 år gratis",
        "Campist eller hyttegæst: 1 tur pr. dag inkluderet","Ekstra tur samme dag for overnattende 12,50 kr. pr. person"],
      terms:["Eksterne gæster køber adgang i informationen i badelandets åbningstid.",
        "Operatøren annoncerer genåbning til påske 2027, men præcis dato og særskilt årstakst er ikke angivet. Tjek pris og tid før besøg.",
        "Forældre skal holde opsyn med børn."]},
  },
  {
    sectionId:"dk-sauna85-nexoe",website:"https://www.sauna85.dk/saunagus-bornholm/",url:"https://www.sauna85.dk/saunagus-bornholm/",
    checkedAt:"2026-12-31T12:37:42.677Z",
    destination:["Sauna85 Nexø","Sauna85","400","Sauna85 Nexø","Sdr. Hammer 3, 3730 Nexø","mixed",true],
    digest:"0505f4b9d41b79e5992f5f7cface7ce0552fdae541a60bfdb262d8bd87bc344a",
    proofs:["Derudover koster saunagus kun 100 kr. for medlemmer (normalpris 160 kr.)",
      "Fast medlemskab · 250 kr. om måneden","Medlemskabet starter 1. januar 2027.",
      "Adgang til åben sauna hver dag kl. 7–10 og kl. 17–21 1 gratis saunagus hver måned 1 gratis vennepas hver måned",
      "Er der saunagus i tidsrummet, er saunaen booket til gusen."],
    offer:{"title":"Saunagus og medlemskab","scope":"Nexø – booket saunagus; særskilt medlemskab","prices":["Saunagus normalpris 160 kr. pr. person","Bornholmeren medlemskab 250 kr. pr. måned","Ekstra saunagus for medlemmer 100 kr. pr. person"],"terms":["Medlemskabet starter 1. januar 2027 og inkluderer én saunagus og ét vennepas pr. måned. Ingen binding, 30 dages opsigelse.","Åben sauna kl. 7–10 og 17–21 er kun for medlemmer; ved booket gus er saunaen optaget. Gæster booker saunagus og ser aktuelle pladser i operatørens booking."]},
  },
  {
    sectionId:"dk-aire",website:"https://beaire.com/en/aire-ancient-baths-copenhagen",
    url:"https://beaire.com/en/aire-ancient-baths-copenhagen/experiences/ancient-baths",checkedAt:"2026-12-31T12:27:24.273Z",
    destination:["AIRE Ancient Baths København","AIRE Ancient Baths","101","AIRE Ancient Baths København","Ny Carlsberg Vej 101, 1799 København","indoor",true],
    digest:"f99cb7ba21939f49eb09ef11f6023726b7036e5025df5a5f4dd7927045e64f14",
    proofs:["Ancient Baths · Copenhagen","Total duration 90 min 750 kr. per person Gift Book Thermal baths",
      "Ultimate Baths 90 min · Baths Only 900 kr. per person","Couples Escape Baths 90 min · Baths Only 1700 kr. per couple",
      "Beer Soak 90 min · Baths Only 1750 kr. per person","Recovery Baths 60 min · Baths Only 500 kr. per person"],
    offer:{title:"Termalbade",scope:"Booket AIRE-oplevelse i København",
      prices:["Ancient Baths, 90 min 750 kr. pr. person","Recovery Baths, 60 min 500 kr. pr. person",
        "Ultimate Baths, 90 min 900 kr. pr. person","Couples Escape Baths, 90 min 1.700 kr. pr. par",
        "Beer Soak, 90 min 1.750 kr. pr. person"],
      terms:["Priserne er for de navngivne oplevelser og deres angivne samlede varighed; andre behandlinger har deres egne priser.",
        "Se de aktuelle ledige tider og vilkår i operatørens booking."]},
  },
  ...[
    ["dk-sauna85-amager","Sauna85 Amager","amager","Yderlandsvej 1, 2300 København S","Yderlandsvej",false],
    ["dk-sauna85-nordvest","Sauna85 Nordvest","nordvest","Rentemestervej 64, 2400 København NV","Rentemestervej",true],
  ].map(([sectionId,name,slug,address,place,breakfast])=>({
    sectionId,website:"https://www.sauna85.dk/lokationer/#"+slug,url:"https://www.sauna85.dk/billetter-klippekort/",
    checkedAt:"2026-12-31T12:29:56.918Z",cssTariff:true,
    destination:[name,"Sauna85","101",name,address,"mixed",true],
    digest:"985b04fef27cf6a6ce487c6e7013deeb4f0194e3cb5733ae9ba6225511c9ccc1",
    proofs:["Klippekort til København kan bruges på Amager og i Nordvest.","Aldersgrænse: 15 år",
      "5 Tickets København Gælder i 365 dage 800 DKK 1000 DKK","10 Tickets København Gælder i 365 dage 1500 DKK 2000 DKK",
      "50 Tickets København Gælder i 365 dage 7000 DKK 10000 DKK",
      "Copenhagen former prices crossed out by the active tariff stylesheet",
      "Special events billetter","1 Ticket "+place+" Gælder i 365 dage 200 DKK",
      ...(breakfast?["Saunagus + Tekno Eatery morgenmad Rentemestervej 64 295 DKK"]:[])],
    offer:{title:"Saunagus og klippekort",scope:"København – "+place+" og fælles klippekort",
      prices:["1 billet ("+place+", under Special events) 200 kr.","5 klip, København 800 kr.",
        "10 klip, København 1.500 kr.","50 klip, København 7.000 kr.",
        ...(breakfast?["Saunagus + morgenmad, Tekno Eatery 295 kr."]:[])],
      terms:["Københavner-klippekort gælder på Amager og i Nordvest i 365 dage. De aktuelle viste klippekortpriser er rabatpriser; tidligere priser er overstreget.",
        "Fra 15 år. Billetter refunderes ikke, men kan videregives. Afbestilling senest 24 timer før gusen giver billetten tilbage på kontoen; derefter ikke.",
        "Den navngivne enkeltbillet står under særlige arrangementer. Book tid; se gældende vilkår og plads hos operatøren."]},
  })),
  {
    sectionId:"dk-djurs",website:"https://djurssommerland.dk/priser-og-billetter/",
    url:"https://djurssommerland.dk/priser-og-billetter/",checkedAt:"2026-12-31T12:16:18.672Z",
    until:"2027-08-22T22:00:00Z",
    destination:["Djurs Sommerland Vandland","Djurs Sommerland","706","Djurs Sommerland Vandland","Randersvej 17, 8581 Nimtofte","outdoor",false],
    digest:"037fee3835efd0912896c65817a89956f5578c4c1fe9d37c0d959a588071c5b5",
    proofs:["17. apr. - 20. jun. 21. jun. - 11. jul. 12. jul. - 7. aug. 8. aug. - 25. sep.",
      "1 dags-billet 2027 399 375 375 350 375 399 kr. Fri adgang til alle forlystelser Pr. person 3-64 år",
      "Personer over 65 år: 375 350 350 325 350 375 kr. Kan kun købes i parken - husk legitimation",
      "Børn 0-2 år gratis entre. Husk legitimation."],
    offer:{title:"Parkentré",scope:"1-dagsbillet i Vandlandets sæson 2027 (5. juni–22. august)",
      prices:["5.–20. juni: 3–64 år 399 kr.; over 65 år 375 kr.",
        "21. juni–7. august: 3–64 år 375 kr.; over 65 år 350 kr.",
        "8.–22. august: 3–64 år 350 kr.; over 65 år 325 kr.","Børn 0–2 år gratis."],
      terms:["Parkbillet inkluderer forlystelserne; Vandlandets egen sæson er 5. juni–22. august 2027. Tjek parkens og Vandlandets åbningstid på besøgsdagen.",
        "Billetter for personer over 65 år købes i parken med legitimation. Prisliste angiver 3–64 og over 65 år: spørg parken om den præcise pris for en 65-årig.",
        "Med gyldigt ledsagerkort kan en ledsager over 18 år medtages gratis; se parkens handicappolitik. Forbehold for prisændringer."]},
  },
  {
    sectionId:"dk-sauna-house-nordhavn",website:"https://saunahouse.dk/en/locations/nordhavn",
    url:"https://saunahouse.dk/priser",checkedAt:"2026-12-31T12:16:18.673Z",
    destination:["Sauna House Nordhavn","Sauna House","101","Sauna House Nordhavn","Dunkerquegade 31, 2150 København","indoor",false],
    digest:"a951883308780184d7d1184065c1a62c0b4e2b8297ca0a5614a68329bccc77a0",
    proofs:["Nordhavn · Saunagus","1 x gus Medlem 140 kr.pr. gus Ikke-medlem 275 kr.pr. gus",
      "3 x gus Medlem 375 kr.125 kr. pr. gus Ikke-medlem 700 kr.233 kr. pr. gus",
      "5 x gus Medlem 575 kr.115 kr. pr. gus Ikke-medlem 1.100 kr.220 kr. pr. gus",
      "7 x gus Medlem 630 kr.90 kr. pr. gus Ikke-medlem 1.500 kr.214 kr. pr. gus",
      "Nordhavn · Dagspas","Et dagspas giver adgang til alle Sauna Houses faciliteter i én sammenhængende dag.",
      "Medlemsrabat på 50% fratrækkes ved betaling 328 kr. pr. dag"],
    offer:{title:"Dagsbillet og saunagus",scope:"Nordhavn, ikke Aarhus Ø – dagspas og booket saunagus",
      prices:["Dagspas 328 kr.","1 gus, ikke-medlem 275 kr.","3 gus, ikke-medlem 700 kr.",
        "5 gus, ikke-medlem 1.100 kr.","7 gus, ikke-medlem 1.500 kr.",
        "1 gus, medlem 140 kr.","3 gus, medlem 375 kr.","5 gus, medlem 575 kr.","7 gus, medlem 630 kr."],
      terms:["Dagspas giver adgang til alle faciliteter i én sammenhængende dag; begrænset antal og kan være utilgængelige ved høj belægning.",
        "Dagspas: 50 % medlemsrabat fratrækkes ved betaling. Gus bookes separat; se aktuelle pladser i operatørens booking.",
        "Dette er Nordhavns priser. Medlemskab har egne priser og tilgængelighed."]},
  },
  {
    sectionId:"dk-feriecenter-samso",website:"https://feriecentersamso.dk/aktiviteter/",
    url:"https://feriecentersamso.dk/aktiviteter/",checkedAt:"2026-12-31T12:16:52.277Z",
    destination:["Camping og Feriecenter Samsø","Camping og Feriecenter Samsø","741","Camping og Feriecenter Samsø","Kåsenvejen 5, 8305 Samsø","outdoor",false],
    digest:"3d652c67297c876e22a72bb48609ca9e424e81155a99e8b5b8a1db4bf6a377ab",
    proofs:["Indgang pr. pers. kr. 50,- (børn u. 3 år GRATIS). Gratis for overnattende gæster.",
      "Indgangsprisen inkluderer fri adgang til swimmingpool (åben fra d. 1/6-1/9)"],
    offer:{title:"Dagsbillet til aktiviteter",scope:"Senest offentliggjorte aktivitetsentré; pool kun i sæsonen",
      prices:["50 kr. pr. person","Børn under 3 år gratis","Overnattende gæster gratis"],
      terms:["Indgangsprisen inkluderer poolen, når den er åben. Poolens særskilte side angiver 1. juni–31. august.",
        "Den tilgængelige aktivitetsoversigt henviser til 2026; ingen særskilt 2027-takst er bekræftet. Tjek pris og åbning før besøg."]},
  },
  {
    sectionId:"dk-kattegat-strand-camping-pool",website:"https://kattegatstrandcamping.dk/dagsbesoeg/",
    url:"https://kattegatstrandcamping.dk/om-campingpladsen/swimmingpool/",checkedAt:"2026-12-31T12:04:58.099Z",
    destination:["Kattegat Strand Camping Pool","Kattegat Strand Camping","846","Kattegat Strand Camping Pool","Dokkedalvej 100, 9560 Hadsund","outdoor",false],
    digest:"60f79f9f1ae3e499369a1c1d0148f520fec388252e151c834b0c12a4b1443a0a",
    proofs:["Du kan få adgang til hele campingpladsen, inklusiv vores opvarmede swimmingpool, for kun DKK 80,- pr. person.",
      "når du bor på campingpladsen har du gratis adgang","Swimmingpoolen åbner op i Kristi Himmelfartsferien den 6. maj 2027"],
    offer:{title:"Entré",scope:"Dagsgæster – campingpladsen inkl. pool",
      prices:["Dagsgæst 80 kr. pr. person.","For overnattende campinggæster er adgang inkluderet."],
      terms:["Poolen er sæsonåben; uden for sommerferien vejrafhængig. Ingen livredder; børn skal være under opsyn.",
        "Se operatørens aktuelle driftsstatus. Dagsprisen er ikke en reservation."]},
  },
  {
    sectionId:"dk-koege-svoemmeland",website:"https://svoemmeland.dk/",url:"https://svoemmeland.dk/priser",
    checkedAt:"2026-12-31T12:04:28.175Z",until:"2026-12-31T23:00:00Z",
    destination:["Køge Svømmeland","","259","Køge Svømmeland","Ølbycenter 104, 4600 Køge","indoor",false],
    digest:"a755b6067c94e0a73c26dfc6c5824e5271573d5649c74ee3562d2649b97b8f04",
    proofs:["Priser 2026 Svømmebad Voksne Ungdom (16-20 år) Pensionist (+67 år) Barn (0-15 år)",
      "Enkeltbillet Man-fredag ekskl. skoleferie 81,- 53,- 53,- 40,-",
      "Enkeltbillet Lør-, søn- og helligdage samt skoleferier 93,- 61,- 61,- 47,-","Husk en 10-krone i pant til skabene."],
    offer:{title:"Entré",scope:"Svømmebad – 2026-priser",
      prices:["Hverdage uden for skoleferier: voksen 81 kr., ung 16–20 år 53 kr., pensionist +67 år 53 kr., barn 0–15 år 40 kr.",
        "Weekend, helligdage og skoleferier: voksen 93 kr., ung 16–20 år 61 kr., pensionist +67 år 61 kr., barn 0–15 år 47 kr.",
        "5 ture: voksen 330 kr., ung/pensionist 220 kr., barn 170 kr.","10 ture: voksen 580 kr., ung/pensionist 375 kr., barn 290 kr."],
      terms:["Motion inkl. svømmebad har særskilte takster. Garderobeskab kræver 10 kr. i pant.",
        "Dankort, MobilePay og kontanter; online enkeltbillet til ferie/weekend."]},
  },
  {
    // The operator's shop was independently checked after Danish midnight.
    // These are current purchasable web tickets, not the expired 2026 general
    // price list; make no claim about weekday tickets or other categories.
    sectionId:"dk-koege-svoemmeland",website:"https://svoemmeland.dk/",
    url:"https://shop.svoemmeland.dk/DK/heldagsbillet-ferietid",checkedAt:"2026-12-31T23:34:03.660Z",
    destination:["Køge Svømmeland","","259","Køge Svømmeland","Ølbycenter 104, 4600 Køge","indoor",false],
    digest:"359773ed08b06a10e423205fd0c85769929df742fc600ce018ca5100ffcc32ca",
    proofs:["I ferietid eller i weekender sælges enkeltbilletter online til voksne, unge/studerende og børn.",
      "Voksen Webbillet Ferietid Enkeltbillet gyldig til og med datoen angivet under QR-koden . Scan din billet direkte i vores adgangsmøller fra din mobilskærm eller udskriv og medbring din billet på papir. 93,00 kr.",
      "Ung (16-20 år) Webbillet Ferietid Enkeltbillet for ungdom 16-20 år. Gyldig til og med datoen angivet under QR-koden . Scan din billet direkte i vores adgangsmøller fra din mobilskærm eller udskriv og medbring din billet på papir. 61,00 kr.",
      "Barn (0-15 år) Webbillet Ferietid Enkeltbillet for barn under 16 år. Gyldig til og med datoen angivet under QR-koden . Scan din billet direkte i vores adgangsmøller fra din mobilskærm eller udskriv og medbring din billet på papir. 47,00 kr.",
      "Pensionist (67+) Webbillet Ferietid Enkeltbillet gyldig til og med datoen angivet under QR-koden . Scan din billet direkte i vores adgangsmøller fra din mobilskærm eller udskriv og medbring din billet på papir. Pensionister skal forevise dokumentation for alder 67+ eller pensionsbevis fra kommunen efter adgang gennem møllesystem ved receptionen i Køge Svømmeland. 61,00 kr.",
      "Køge Svømmeland Ølbycenter 104 4600 Køge"],
    offer:{title:"Entré",scope:"Web-heldagsbillet – ferietid eller weekend",
      prices:["Voksen 93 kr.","Ung 16–20 år 61 kr.","Barn 0–15 år 47 kr.","Pensionist fra 67 år 61 kr."],
      terms:["Billet købes online og gælder til og med datoen på QR-koden. Pensionister skal fremvise dokumentation for alder eller pensionsbevis.",
        "Garderobeskab kræver 10 kr. i pant. Andre takster er ikke bekræftet af denne webbillet."],
    },
  },
  {
    sectionId:"dk-kraftvaerket-videbaek-svoemmehal",url:"https://kraftvaerket-videbaek.dk/traen-bevaeg-dig/svoemmehal/",
    checkedAt:"2026-12-31T12:04:29.236Z",
    destination:["Kraftværket Videbæk Svømmehal","Kraftværket Videbæk","760","Kraftværket Videbæk Svømmehal","Vestervang 28, 6920 Videbæk","indoor",false],
    digest:"d43cc33bb60edd441c7937696d4a8ca6ff0d2448036ba0bccd4245224c75798e",
    proofs:["Pris: u. 2 år er gratis. Fra 2-16 år 35 kr. og 17+ år 50 kr."],
    offer:{title:"Entré",scope:"Operatørens offentliggjorte svømmehalstakst",
      prices:["Fra 17 år 50 kr.","Barn 2–16 år 35 kr.","Barn under 2 år gratis."],
      terms:["Tjek aktuel åbning inden besøg; prislisten er ikke en bekræftet genåbningsdato."]},
  },
  ...[
    ["dk-kastrup-svoemmehal","Kastrup Svømmehal","kastrup-svommehal","Røllikevej 4, 2770 Kastrup","faa87ea58f4a3e42c10f230f97acfcef77a208316055a21cc555d2571431474d","2026-12-31T11:59:15.044Z",true],
    ["dk-vestamager-svoemmehal","Vestamager Svømmehal","vestamager-svommehal","Ugandavej 91, 2770 Kastrup","6db14fa986ab4d342b4d390a3fcef7e3581fab63db73add809281ad6bfa8249c","2026-12-31T11:59:15.138Z",false],
  ].map(([sectionId,name,slug,address,digest,checkedAt,warm])=>{
    const website="https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/"+slug+"/";
    return {sectionId,website,url:website+"priser/",checkedAt,digest,
      destination:[name,"Tårnby Kommune","185",name,address,"indoor",false],
      proofs:["Svømmehallen er gratis for børn under 2 år. Børn 2-17 år.","Du betaler samme pris som børn, når du modtager offentlig pension.",
        "En enkeltbillet giver adgang til en af Tårnbys Kommunes svømmehaller og kan kun bruges én gang.",
        warm?"Børn Enkeltbillet: 30 kroner. Varmtvandsbassin: 30 kroner. 10-turskort: 205 kroner.":
         "Børn Enkeltbillet: 30 kroner. 10-turskort: 205 kroner.",
        warm?"Voksne Enkeltbillet: 50 kroner. Varmtvandsbassin: 50 kroner. 10-turskort: 415 kroner.":
         "Voksne Enkeltbillet: 50 kroner. 10-turskort: 415 kroner."],
      offer:{title:"Entré",scope:"Kommunens offentliggjorte billetpriser",
        prices:["Voksen 50 kr.","Barn 2–17 år eller offentlig pensionist 30 kr.","Barn under 2 år gratis",
          ...(warm?["Varmtvandsbassin: voksen 50 kr., barn 30 kr."]:[]),
          "10-turskort: voksen 415 kr., barn 205 kr.","Årskort, voksen: Tårnby-borger 1.950 kr., udenbys 2.800 kr.",
          "Årskort, barn: Tårnby-borger 830 kr., udenbys 1.250 kr."],
        terms:["Online-enkeltbillet gyldig i 90 dage fra køb; ved udskrift i billetautomaten skal den bruges straks.",
          "Årskort er personligt og gælder én adgang dagligt; klippekort er gyldigt ét år og kan deles.",
          ...(warm?["Køb billet senest én time før lukketid. Den navngivne varmtvandsbillet er ikke oplyst som et tillæg."]:[]),
          "Betalingskort og MobilePay; begrænset kontantbetaling. Priserne er ikke mærket med et særskilt år."]}};
  }),
  {
    sectionId:"dk-holstebro-friluftsbad",url:"https://www.holstebro.dk/friluftsbad",checkedAt:"2026-12-31T11:59:03.428Z",
    destination:["Holstebro Friluftsbad","Holstebro Kommune","661","Holstebro Friluftsbad","Boldhusgade 1, 7500 Holstebro","outdoor",false],
    digest:"4ea6168ebbb0ad6244d898632b2669ed903b4b003e52f77f365932c8d0bc9feb",
    proofs:["Tak for i år! Ses igen i 2027.","Billetpriser Børn 0-17 år: 30 kr. Voksne 18-67 år: 40 kr. Seniorer 68 år+: 30 kr.",
      "Sæsonkort Børn 0-17 år: 350 kr. Voksne 18-67 år: 400 kr. Seniorer 68 år+: 300 kr.","Kun badende gæster skal betale for indgang."],
    offer:{title:"Entré",scope:"Senest offentliggjorte sæsonpriser",
      prices:["Voksen 18–67 år 40 kr.","Barn 0–17 år 30 kr.","Senior 68+ 30 kr.",
        "Sæsonkort: voksen 400 kr., barn 350 kr., senior 300 kr."],
      terms:["Kun badende gæster betaler entré. Køb ved indgangen med MobilePay, Dankort eller kontanter.",
        "Friluftsbadet er lukket for sæsonen. Særskilte takster for sommeren 2027 er endnu ikke bekræftet."]},
  },
  ...[
    ["2026","A5_h%C3%B8j_Prisliste_august_2026.jpg","3a0f6fefd8ff1d7e8e2db2791b78d43e465c07d3fd657de8e82f0db3ca0149ce","2026-12-31T11:56:52.458Z",30,60,262,930,1444],
    ["2027","Prisliste_2027_Grafik_til_www.jpg","0eebc1f15c0aff4b691b71fc1a2ca305e8ad18cd22ef26fb32706252e0937936","2026-12-31T11:56:52.641Z",35,65,275,977,1516],
  ].map(([year,file,digest,checkedAt,child,adult,ten,fifty,hundred])=>{
    const previousUrl="https://herningbad.dk/sites/default/files/inline-images/A5_h%C3%B8j_Prisliste_august_2026.jpg";
    const offer=(yr,c,a,t,f,h)=>({title:"Entré",scope:"Svømmehal – priser "+yr,
      prices:[`Voksen fra 15 år ${a} kr. (2 adgangsbilletter)`,`Barn 4–14 år ${c} kr. (1 adgangsbillet)`,
        "Barn 0–3 år gratis",`10 adgangsbilletter ${t} kr.`,`50 adgangsbilletter ${f} kr.`,`100 adgangsbilletter ${h} kr.`],
      terms:["Voksne bruger to adgangsbilletter pr. besøg; børn bruger én. Pakkerne er antal adgangsbilletter, ikke voksenbesøg.",
        "Dampbad, sauna og almindelig daglig saunagus er inkluderet. Oprettelse eller erstatning af armbånd 20 kr."]});
    return {sectionId:"dk-herning-svoemmehal",website:"https://herningbad.dk/",
      url:"https://herningbad.dk/sites/default/files/inline-images/"+file,imagePoster:true,digest,checkedAt,
      destination:["Herning Svømmehal","","657","Herning Svømmehal","Brændgårdvej 20, 7400 Herning","indoor",false],
      ...(year==="2027"?{from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
        previous:{url:previousUrl,checkedAt:"2026-12-31T11:56:52.458Z",...offer("2026",30,60,262,930,1444)}}:
        {until:"2026-12-31T23:00:00Z"}),
      proofs:[`1 adgangsbillet - for ét barn ${child},00 DKK`,`2 adgangsbilletter - for én voksen ${adult},00 DKK`,
        "0 til og med 3 år = gratis adgang. 4 til og med 14 år = barn 15 år og derover = voksen",
        "Dampbad, sauna og almindelig daglig saunagus er inklusiv alle kort/adgangsbilletter"],
      offer:offer(year,child,adult,ten,fifty,hundred)};
  }),
  {
    sectionId:"dk-ishoej-svoemmehal",website:"https://ishojsvommehal.dk/",
    url:"https://ishojsvommehal.dk/priser/",checkedAt:"2026-12-31T11:56:52.708Z",until:"2026-12-31T23:00:00Z",
    destination:["Ishøj Svømmehal","","183","Ishøj Svømmehal","Ishøj Store Torv 14, 2635 Ishøj","indoor",false],
    digest:"1585b81d6f7fe9f868d947fccacda94eaec48b8e3e7a5f5dfa6f50db70d9b69f",
    proofs:["Enkelt entré 2026 Ishøj borgere / gæster fra andre kommuner Barn27,- / 45,- (0-15 år) Ung37,- / 55,- (16-25 år)",
      "Voksen50,- / 68,- Pensionist27,- / 45,- Familiebillet83,- / 129,- Min. 1 voksen + 1 barn. Max. 2 voksne + 3 børn.",
      "Babysvøm 1 lektion107,- (1 voksen + baby. Tilmeld via booking)"],
    offer:{title:"Entré",scope:"Enkeltbilletter 2026 – Ishøj-borgere / andre gæster",
      prices:["Voksen 50 / 68 kr.","Barn 0–15 år 27 / 45 kr.","Ung 16–25 år 37 / 55 kr.","Pensionist 27 / 45 kr.",
        "Familiebillet 83 / 129 kr.","Babysvøm 1 lektion (1 voksen + baby) 107 kr."],
      terms:["Ishøj-borgere skal fremvise sundhedskort ved hvert køb; pensionister yngre end folkepensionsalderen skal vise pensionsmeddelelse.",
        "Familiebillet mindst 1 voksen + 1 barn, højst 2 voksne + 3 børn; kun til fremmødte. Babysvømning kræver booking."]},
  },
  {
    sectionId:"dk-kai-vandkulturhuset-papiroeen-wellness",facilityId:"dk-kai-vandkulturhuset-papiroeen",
    website:"https://kai.kk.dk/vand/kai-wellness",url:"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt:"2026-12-31T11:54:15.629Z",until:"2027-12-31T23:00:00Z",
    destination:["KAI Vandkulturhuset på Papirøen","Københavns Kommune","101","KAI Wellness","Papirøen 47, 1436 København K","indoor",true],
    digest:"b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    // The operator's current /billetter/priser table expressly titles the
    // identical four 2026 amounts "Wellness i KAI og Kurbad i Øbro-Hallen"
    // and links to this adopted 2027 municipal tariff schedule.
    proofs:["Kurbad hverdag enkeltbillet 144 148","Kurbad weekend enkeltbillet 198 204",
      "Kurbad pensionist hverdag enkeltbillet 67 69","Kurbad pensionist weekend enkeltbillet 79 81",
      "Kurbad pensionist hverdag årskort 1.969 2.024","Kurbad pensionist weekend årskort 1.969 2.024"],
    offer:{title:"Entré",scope:"KAI Wellness – booking af timeslot",
      prices:["2026 – hverdag 144 kr., weekend 198 kr.","2027 – hverdag 148 kr., weekend 204 kr.",
        "Pensionist i 2026 – hverdag 67 kr., weekend 79 kr.","Pensionist i 2027 – hverdag 69 kr., weekend 81 kr.",
        "Pensionistårskort 1.969 kr. i 2026 / 2.024 kr. i 2027"],
      terms:["Særskilt wellnessbillet, fra 15 år. Tidsbooking online op til 14 dage frem; Øbro-Hallens Kurbad-billetter kan ikke bruges i KAI.",
         "Priserne følger kommunens fælles wellness- og kurbadtakster. Tjek driftsstatus for bassiner og ledige bookinger."]},
  },
  {
    sectionId:"dk-hobro-svoemmehal",website:"https://www.hobroic.dk/aabningstider-priser/",
    url:"https://www.hobroic.dk/wp-content/uploads/2026/01/infoskaerm-prisliste-hobor-svoemmehal.jpg",imagePoster:true,
    checkedAt:"2026-12-31T11:50:46.608Z",
    destination:["Hobro Svømmehal","Hobro Idrætscenter","846","Hobro Svømmehal","Amerikavej 22, 9500 Hobro","indoor",false],
    digest:"8e4b9b811fae7d2baf80bae6c8c2d73db37afda34e2b31724e4660e589259c6a",
    proofs:["Voksen (15+) kr. 45,-","Klippekort (10 klip) kr. 405,-","Barn (3-15 år) kr. 35,-",
      "Klippekort (10 klip) kr. 315,-","Babyer (0-3 år) gratis","Omklædning (gæster) Kr. 40,-",
      "Priserne er gældende fra 1/1-2026"],
    retiredPriceNote:"Den offentlige prisliste fra 1. januar 2026 angiver 45 kr. for en voksen enkeltbillet, men voksen- og børnegrænser overlapper ved 15 år. Spørg centeret om prisen for en 15-årig.",
    offer:{title:"Entré",scope:"Svømmehal og sauna – prisliste fra 1. januar 2026",
      prices:["Voksen 15+ 45 kr.","Barn 3–15 år 35 kr.","Baby 0–3 år gratis","10 klip, voksen 405 kr.","10 klip, barn 315 kr.",
        "Omklædning (gæster) 40 kr."],
      terms:["Operatørens aldersgrænser overlapper ved 3 og 15 år; spørg centret om den korrekte billet.",
        "Svømmebilletter købes i caféen; morgensvømmere køber hos livredderen. Gratis adgang for All Inclusive-medlemmer.",
        "Dette er den fortsat offentliggjorte prisliste med startdato 1. januar 2026; en særskilt 2027-takst er ikke bekræftet."]},
  },
  {
    sectionId:"dk-lem-svoemmebad",website:"https://lemboldklub.dk/svoemning/",
    url:"https://www.xn--lemsvmmebad-kgb.dk/svommebad.html",checkedAt:"2026-12-31T11:51:10.928Z",
    destination:["Lem Svømmebad","Fonden Lem Svømmebad","760","Lem Svømmebad","Kirkegade 40, 6940 Lem St.","indoor",true],
    digest:"ed0424b6746270d3e05c6121abcb2552d18ea08208f2c21d6f7a95b1854c56a0",
    proofs:["Svømmehallen kan lejes til privat brug – pris 780,-kr pr time. Exklusiv livredder"],
    offer:{title:"Privat leje",scope:"Leje af svømmehallen efter aftale",
      prices:["780 kr. pr. time, ekskl. livredder."],
      terms:["Book direkte hos Fonden Lem Svømmebad. Dette er privat leje, ikke offentlig enkeltentré; holdtilmelding har egne vilkår."]},
  },
  {
    sectionId:"dk-skanderborg-svoemmehal",website:"https://vandvirke.dk/information/reglement/",
    url:"https://vandvirke.dk/information/priser/",checkedAt:"2026-12-31T11:50:46.348Z",until:"2026-12-31T23:00:00Z",
    destination:["Vandvirke Skanderborg Svømmehal","Vandvirke","746","Vandvirke Skanderborg Svømmehal","Højvangens Torv 14, 8660 Skanderborg","indoor",false],
    digest:"fc4d8c155b6eb9fb8852e1229badb7875344790a214b1652d0b9bc4340b8987e",
    proofs:["Herunder findes de gældende priser for 2026.","Enkeltbillet Voksen KR. 75.- Enkeltbillet +67 eller PENSIONIST /BARN <16 ÅR KR. 50,-",
      "Klippekort 10 klip Voksen KR. 600,- Klippekort 10 klip PENSIONIST eller +67 ÅR /BARN <16 ÅR KR. 400,-",
      "Øvrige Spabad (10 min.) KR. 10,- Øvrige Saunagus KR. 25,-","ledsagerkort ikke kan benyttes i Vandvirke Skanderborg",
      "Ved afhentning af armbånd vil der blive opkrævet et depositum på 30,- kr."],
    offer:{title:"Entré",scope:"Priser 2026",
      prices:["Voksen 75 kr.","Over 67 år, pensionist eller barn under 16 år 50 kr.",
        "10 klip, voksen 600 kr.","10 klip, pensionist, over 67 år eller barn under 16 år 400 kr.",
        "Spabad (10 minutter) 10 kr.","Saunagus 25 kr."],
      terms:["Ledsagerkort kan ikke benyttes i Vandvirke. Dette er et billetvilkår, ikke oplysning om fysisk adgang.",
        "Billet ombyttes ved ankomst til armbånd; depositum 30 kr. Medlemskaber er personlige."]},
  },
  ...[
    ["dk-vestbad","Vestbad","https://vestbad.dk/newlook/","indoor"],
    ["dk-vestbad-friluftsbad","Vestbad Friluftsbad","https://vestbad.halbooking.dk/newlook/proc_info.asp?side=25","outdoor"],
  ].map(([sectionId,name,website,environment])=>({
    sectionId,facilityId:"dk-vestbad",website,url:"https://vestbad.halbooking.dk/newlook/proc_info.asp?side=15",
    checkedAt:"2026-12-31T11:44:42.653Z",until:"2026-12-31T23:00:00Z",
    destination:["Vestbad","Vestbad","153",name,"Nykær 26, 2605 Brøndby",environment,false],
    digest:"4c4814ae9c7b9f4df2d4fdf73df2dd318ce7ff2309494bfd66f84655f34ce521",
    proofs:["Enkeltbillet Svøm/Friluftsbad, voksen 60,- Enkeltbillet Svøm/Friluftsbad, barn, u/16 år 30,-",
      "Familiebillet Svøm/Friluftsbad, 2 voksne/2 børn 150,-","Alle enkeltbilletter og familiebilletter giver adgang til friluftsbadet",
      "Tilkøb - Friluftsbad 50,-","For at få adgang til friluftsbadet, skal dette tilkøbes til månedsabonnementet/armbåndet, som skal indeholde adgang til svøm",
      "Børn under 12 år har kun adgang i Vestbad Svøm ifølge med en badende voksen over 18 år."],
    offer:{title:"Entré",scope:"Svømmehal og friluftsbad – 2026-priser",
      prices:["Voksen 60 kr.","Barn under 16 år 30 kr.","1 voksen + 2 børn 105 kr.","1 voksen + 3 børn 125 kr.",
        "1 voksen + 4 børn 145 kr.","2 voksne + 1 barn 130 kr.","2 voksne + 2 børn 150 kr.","2 voksne + 3 børn 170 kr.","2 voksne + 4 børn 190 kr.",
        "Månedsarmbånd, friluftsbad som tilkøb 50 kr."],
      terms:["Enkelt- og familiebilletter giver adgang til friluftsbadet, når det er åbent; det er ikke et løfte om åbning.",
        "Månedsarmbånd kræver tilkøb til friluftsbadet og adgang til svøm. Barn under 12 år skal være med en badende voksen over 18 år.",
        "Takster for 2027 skal bekræftes i Vestbads egen prisliste."]},
  })),
  {
    sectionId:"dk-vestbad-wellness",facilityId:"dk-vestbad",
    website:"https://vestbad.halbooking.dk/newlook/proc_info.asp?side=25",
    url:"https://vestbad.halbooking.dk/newlook/proc_liste.asp",
    checkedAt:"2026-12-31T11:48:35.504Z",until:"2027-01-07T09:00:00Z",
    destination:["Vestbad","Vestbad","153","Vestbad Wellness","Nykær 26, 2605 Brøndby","indoor",true],
    digest:"786752de23f95b201288b6881a50c22f5ea32765d311b8d750450d781bf3d582",
    proofs:["Hverdags Wellness (kun online booking) Man 4. jan 2027 18:00 - 20:00 DKK 175,00",
      "Formiddags wellness (kun online booking) Tir 5. jan 2027 10:00 - 12:00 DKK 149,00",
      "Hverdags Wellness (kun online booking) Ons 6. jan 2027 18:30 - 20:30 DKK 175,00",
      "Formiddags wellness (kun online booking) Tor 7. jan 2027 10:00 - 12:00 DKK 149,00"],
    offer:{title:"Wellness-arrangementer",scope:"Fire annoncerede arrangementer 4.–7. januar 2027",
      prices:["4. januar kl. 18–20, Hverdags Wellness 175 kr.",
        "5. januar kl. 10–12, Formiddags wellness 149 kr.",
        "6. januar kl. 18.30–20.30, Hverdags Wellness 175 kr.",
        "7. januar kl. 10–12, Formiddags wellness 149 kr."],
      terms:["Kun online booking; tjek aktuelle pladser, aldersgrænser og de faciliteter, der indgår i arrangementet.",
        "Disse priser gælder kun de navngivne arrangementer, ikke almindelig svømmeentré."]},
  },
  {
    sectionId:"dk-grenaa-svoemmehal",website:"https://www.grenaaic.dk/",
    url:"https://www.grenaaic.dk/",checkedAt:"2026-12-31T11:37:45.574Z",
    destination:["Grenå Svømmehal","","707","Grenå Svømmehal","Ydesvej 2, 8500 Grenå","indoor",false],
    digest:"31037f2fba29067ff5d3af0e812c82fc51b45fcb5d19a0a9eabdc6858b23c6a3",
    proofs:["SVØMMEHAL 55 kr.","BADSTUE 95 kr."],
    offer:{title:"Entré",scope:"Svømmehal og separat badstue",prices:["Svømmehal 55 kr.","Badstue 95 kr."],
      terms:["Den aktuelle prisliste angiver ingen særpriser for børn eller pensionister. Badstue er en særskilt billet."]},
  },
  {
    sectionId:"dk-nibe-svoemmebad",
    website:"https://www.aalborg.dk/mit-liv/fritid-og-oplevelser/sport-og-idraet/svoemmehaller-med-offentlig-aabningstid/",
    url:"https://www.aalborg.dk/media/4a1on1wk/budget-2027-30_bind-1.pdf",pdfPage:169,
    checkedAt:"2026-12-31T11:41:48.939Z",until:"2027-12-31T23:00:00Z",
    destination:["Nibe Svømmebad","Aalborg Kommune","851","Nibe Svømmebad","Skovbrynet 33, 9240 Nibe","indoor",false],
    digest:"16d3dd2b2478bd8fc9249e915eb40b43a17b4b59c9a9522431572cde9fa9a189",
    proofs:["Nibe Svømmebad Børn under 15 år Enkeltbillet 16,00 17,00 10 turskort 126,00 153,00",
      "Voksne Enkeltbilletter 26,00 28,00 10-turs kort 243,00 252,00",
      "Pensionister Enkeltbillet 17,00 18,00 10-turs kort 132,00 162,00",
      "Pensionisttakster forudsætter forevisning af pensionsbrev."],
    offer:{title:"Entré",scope:"Kommunens vedtagne takster i 2026 og 2027",
      prices:["Voksen: 26 kr. i 2026 / 28 kr. i 2027","Barn under 15 år: 16 kr. i 2026 / 17 kr. i 2027",
        "Pensionist: 17 kr. i 2026 / 18 kr. i 2027","10-turskort, voksen: 243 kr. i 2026 / 252 kr. i 2027",
        "10-turskort, barn under 15 år: 126 kr. i 2026 / 153 kr. i 2027","10-turskort, pensionist: 132 kr. i 2026 / 162 kr. i 2027"],
      terms:["Pensionisttakst kræver fremvisning af pensionsbrev. Se den kommunale takstoversigt side 169."]},
  },
  {
    sectionId:"dk-haraldslund-vand-og-kulturhus",website:"https://haraldslund.com/",
    url:"https://www.aalborg.dk/media/4a1on1wk/budget-2027-30_bind-1.pdf",pdfPage:170,
    checkedAt:"2026-12-31T11:41:48.939Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:["Haraldslund Vand- og Kulturhus","Aalborg Kommune","851","Haraldslund Vand- og Kulturhus","Kastetvej 83, 9000 Aalborg","indoor",false],
    digest:"16d3dd2b2478bd8fc9249e915eb40b43a17b4b59c9a9522431572cde9fa9a189",
    previous:{url:"https://haraldslund.com/priser",checkedAt:"2026-12-30T21:16:35.909Z",title:"Entré",
      scope:"Svømning, hele dagen",prices:["Voksen 53 kr.","Pensionist 40 kr.","Barn 3–14 år 38 kr."],terms:[]},
    proofs:["Haraldslund Enkeltbilletter - voksne: Enkeltbillet i tidspunktet 7 - 14 47,00 50,00 Enkeltbillet i tidsrummet 14 – 20.45 53,00 56,00",
      "Enkeltbilletter - Pensionist: Enkeltbillet i tidspunktet 7 - 14 37,00 39,00 Enkeltbillet i tidsrummet 14 – 20.45 40,00 42,00",
      "Enkeltbilletter - Barn: Enkeltbillet i tidspunktet 7 - 14 35,00 37,00 Enkeltbillet i tidsrummet 14 – 20.45 38,00 40,00"],
    offer:{title:"Entré",scope:"Svømning – kommunens vedtagne takster i 2027",
      prices:["Voksen kl. 7–14: 50 kr.","Voksen kl. 14–20.45: 56 kr.",
        "Pensionist kl. 7–14: 39 kr.","Pensionist kl. 14–20.45: 42 kr.",
        "Barn kl. 7–14: 37 kr.","Barn kl. 14–20.45: 40 kr."],
      terms:["Beløb fra kommunens takstoversigt side 170; tidsrummene er takstkategorier, ikke åbningstider.",
        "Den nuværende operatørprisliste afgrænser den billige billet til hverdage med indgang inden kl. 14 og barn til 3–14 år; tjek de detaljerede billetvilkår for 2027.",
        "Pensionisttakst kræver fremvisning af pensionsbrev."]},
  },
  {
    sectionId:"dk-gigantium-svoemmehal",website:"https://gigantium.dk/svoemmehal/",
    url:"https://gigantium.dk/priser/",checkedAt:"2026-12-31T11:41:16.295Z",until:"2026-12-31T23:00:00Z",
    destination:["Gigantium Svømmehal","Aalborg Kommune","851","Gigantium Svømmehal","Willy Brandts Vej 31, 9220 Aalborg Ø","indoor",false],
    digest:"e1cdaf5850e338ee5238fdf5d99b03d8ccfa733507da99c8c209653e6a54d74b",
    proofs:["Hverdage før kl. 14:00 Voksen 51,- Pensionist 35,- Barn 3-14 år 33,-",
      "Hverdage efter kl. 14:00 + weekend/helligdage Voksen 59,- Pensionist 46,- Barn 3-14 år 44,-",
      "Hverdage før kl. 14:00 Voksen 71,- Pensionist 57,-","Hverdage efter kl. 14:00 + weekend/helligdage Voksen 97,- Pensionist 85,-",
      "Svømmehal + Wellness >18 år"],
    offer:{title:"Entré",scope:"Enkeltbilletter 2026",
      prices:["Svømmehal, hverdage før kl. 14: voksen 51 kr., pensionist 35 kr., barn 3–14 år 33 kr.",
        "Svømmehal, hverdage efter kl. 14 samt weekend og helligdage: voksen 59 kr., pensionist 46 kr., barn 3–14 år 44 kr.",
        "Svømmehal + wellness, hverdage før kl. 14: voksen 71 kr., pensionist 57 kr.",
        "Svømmehal + wellness, hverdage efter kl. 14 samt weekend og helligdage: voksen 97 kr., pensionist 85 kr."],
      terms:["Wellness er angivet for gæster over 18 år. Gyldigt pensionistbevis kræves.",
        "Rabatter kan ikke kombineres; se operatørens rabatvilkår."]},
  },
  {
    sectionId:"dk-gigantium-svoemmehal",website:"https://gigantium.dk/svoemmehal/",
    url:"https://www.aalborg.dk/media/4a1on1wk/budget-2027-30_bind-1.pdf",pdfPage:172,
    checkedAt:"2026-12-31T11:41:48.939Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:["Gigantium Svømmehal","Aalborg Kommune","851","Gigantium Svømmehal","Willy Brandts Vej 31, 9220 Aalborg Ø","indoor",false],
    digest:"16d3dd2b2478bd8fc9249e915eb40b43a17b4b59c9a9522431572cde9fa9a189",
    previous:{url:"https://gigantium.dk/priser/",checkedAt:"2026-12-31T11:41:16.295Z",title:"Entré",scope:"Enkeltbilletter 2026",
      prices:["Svømmehal, hverdage før kl. 14: voksen 51 kr., pensionist 35 kr., barn 3–14 år 33 kr.",
        "Svømmehal, hverdage efter kl. 14 samt weekend og helligdage: voksen 59 kr., pensionist 46 kr., barn 3–14 år 44 kr.",
        "Svømmehal + wellness, hverdage før kl. 14: voksen 71 kr., pensionist 57 kr.",
        "Svømmehal + wellness, hverdage efter kl. 14 samt weekend og helligdage: voksen 97 kr., pensionist 85 kr."],
      terms:["Wellness er angivet for gæster over 18 år. Gyldigt pensionistbevis kræves.","Rabatter kan ikke kombineres; se operatørens rabatvilkår."]},
    proofs:["Gigantium - vand & wellness Svømmehal hverdage før kl 14 Barn 33,00 37,00 Voksen 51,00 55,00 Pensionist 35,00 39,00",
      "Svømmehal hverdage efter kl 14 og weekend/helligdage Barn/pensionist 44,00 47,00 Voksen 59,00 63,00 Pensionist 46,00 49,00",
      "Svømmehal + Wellness - hverdage før kl 14 Voksen 71,00 89,00 Pensionist 57,00 71,00",
      "Svømmehal +Wellness - hverdage efter kl 14 og weekend/helligdage Voksen 97,00 121,00 Pensionist 85,00 106,00"],
    offer:{title:"Entré",scope:"Kommunens vedtagne enkeltbillettakster 2027",
      prices:["Svømmehal, hverdage før kl. 14: voksen 55 kr., pensionist 39 kr., barn 37 kr.",
        "Svømmehal, hverdage efter kl. 14 samt weekend og helligdage: voksen 63 kr., barn 47 kr.",
        "Svømmehal + wellness, hverdage før kl. 14: voksen 89 kr., pensionist 71 kr.",
        "Svømmehal + wellness, hverdage efter kl. 14 samt weekend og helligdage: voksen 121 kr., pensionist 106 kr."],
      terms:["Kommunens takstoversigt side 172 har to forskellige beløb for pensionist efter kl. 14 og weekend/helligdage (47 og 49 kr.); tjek derfor pensionistprisen hos Gigantium.",
        "Se Gigantiums egen prisliste for de præcise aldersgrænser, dokumentation og rabatvilkår."]},
  },
  {
    sectionId: "dk-kildeskovshallen",
    website: "https://kildeskovshallen.gentofte.dk/",
    url: "https://kildeskovshallen.gentofte.dk/svoemmehal/entrepriser/",
    checkedAt: "2026-12-31T09:42:00.000Z",
    until: "2027-12-31T23:00:00Z",
    destination: ["Kildeskovshallen","","157","Kildeskovshallen","Adolphsvej 25, 2820 Gentofte","indoor",false],
    digest: "d9da23eae896f61dfebce748a5a9dad5db049012e3894816a76a3e7fb683d65f",
    // V1 used the generic entrance guidance on the tariff page. The specific
    // current renovation article supersedes that guidance; migrate only the
    // exact previous offer, keeping independently reviewed tariffs intact.
    previous: {url:"https://kildeskovshallen.gentofte.dk/svoemmehal/entrepriser/",checkedAt:"2026-12-31T09:42:00.000Z",
      title:"Entré",scope:"Enkeltbillet – juli 2026 til december 2027",
      prices:["Voksen fra 16 år 50 kr.","Barn 2–15 år 25 kr.","Baby 0–1 år inkl. én voksen fra 16 år 60 kr.",
        "Pensionist 25 kr.","Studerende 25 kr.","Ledsager til barn 2–15 år 5 kr.","Barn med handicap 2–15 år 20 kr.",
        "Voksen med handicap over 16 år 35 kr.","Pensionist med handicap 20 kr."],
      terms:["Børn under 10 år skal være under konstant opsyn af en voksen fra 16 år.",
        "Pensionistbillet kræver dokumentation; studiebillet kræver gyldigt dansk studiekort.",
        "Ledsager til person med handicap er gratis med personligt handicapledsagerkort.",
        "Handicapomklædningen er lukket 1. juli 2026 til 2. januar 2028; almindelig omklædning kan benyttes med handicapbillet.",
        "Handicapbilletter virker kun ved handicapindgangen; øvrige billetter ved hovedindgangen.",
        "Kun bassiner og tider åbne for offentlig svømning er tilgængelige; se de begrænsede åbningstider."]},

    proofs: [
      "Billettype juli - dec. 2026 2027 Adgangsbillet baby inkl. voksen 60 kr. 60 kr.",
      "Billettype juli - dec. 2026 2027 Adgangsbillet børn 2 - 15 år 25 kr. 25 kr.",
      "Billettype juli - dec. 2026 2027 Adgangsbillet voksen fra 16 år 50 kr. 50 kr.",
      "Adgangsbillet pensionist 25 kr. 25 kr.","Adgangsbillet studerende 25 kr. 25 kr.",
      "Adgangsbillet, barn m. handikap 20 kr. 20 kr.","Adgangsbillet voksen m. handikap 35 kr. 35 kr.",
      "Adgangsbillet pensionist m. handikap 20 kr. 20 kr.","Ledsager til barn 2 - 15 år 5 kr. 5 kr.",
      "Handicapomklædningen er lukket fra den 1. juli 2026 til den 2. januar 2028",
      "En ledsagerbillet til en person med handicap er gratis, dog skal et personligt handicapledsagerkort kunne fremvises.",
      "Offentlige gæster vil kunne benytte 25 M bassinet, Børnebassinet og Springbassinet i ændrede åbningstider.",
    ],
    offer: {
      title:"Entré",scope:"Enkeltbillet – juli 2026 til december 2027",
      prices:["Voksen fra 16 år 50 kr.","Barn 2–15 år 25 kr.","Baby 0–1 år inkl. én voksen fra 16 år 60 kr.",
        "Pensionist 25 kr.","Studerende 25 kr.","Ledsager til barn 2–15 år 5 kr.","Barn med handicap 2–15 år 20 kr.",
        "Voksen med handicap over 16 år 35 kr.","Pensionist med handicap 20 kr."],
      terms:["Børn under 10 år skal være under konstant opsyn af en voksen fra 16 år.",
        "Pensionistbillet kræver dokumentation; studiebillet kræver gyldigt dansk studiekort.",
        "Ledsager til person med handicap er gratis med personligt handicapledsagerkort.",
        "Handicapomklædningen er lukket 1. juli 2026 til 2. januar 2028; almindelig omklædning kan benyttes med handicapbillet.",
        "Den normale handicapindgang er lukket under renoveringen. Gående gæster med handicapkort, der kan benytte almindelig omklædning, kan bruge herre- eller dameomklædningen; se svømmehallens aktuelle adgangsvejledning.",
        "Kun bassiner og tider åbne for offentlig svømning er tilgængelige; se de begrænsede åbningstider."],
    },
  },
  {
    sectionId: "dk-fladsaa-svoemmehal",
    url: "https://fladsaahallen.dk/svoemmehallen-2?mobile_ver=0",
    checkedAt: "2026-12-31T09:28:00.000Z",
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-31T23:00:00Z",
    destination: ["Fladså Svømmehal","Fladsåhallen","370","Fladså Svømmehal","Mogenstrup Parkvej 10, 4700 Næstved","indoor",false],
    digest: "b6375bcc2e87244baf814df3f0ba9977648ffb02c10b9007baed2c5e4db39da2",
    proofs: ["Billetpriser pr. 1.januar 2027 Voksne Enkeltbillet 45 kr. 10-turskort 400 kr. Årskort 1500 kr.", "Børn under 14 år Enkeltbillet 35 kr. 10-turskort 280 kr.", "Seniorer 67 + år Enkeltbillet 35 kr. 10-turskort 280 kr. Årskort 1000 kr.", "betaling i svømmehallen via mobile pay ell. visa/dankort"],
    previous: {url:"https://fladsaahallen.dk/svoemmehallen-2?mobile_ver=0",checkedAt:"2026-12-30T09:46:15.320Z",title:"Entré",scope:"Enkeltbillet",prices:["Voksen 40 kr.","Barn under 14 år eller pensionist over 65 år 30 kr."],terms:[]},
    offer: {
      title:"Entré",scope:"Enkeltbillet fra 1. januar 2027",
      prices:["Voksen 45 kr.","Barn under 14 år 35 kr.","Senior fra 67 år 35 kr.","10-turskort, voksen 400 kr.","10-turskort, barn eller senior 280 kr."],
      terms:["Betaling i svømmehallen via MobilePay eller Visa/Dankort."],
    },
  },
  {
    sectionId: "dk-herfoelge-svoemmehal",
    website: "https://svoemmeland.dk/herfoelge-svoemmehal.16879.aspx",
    url: "https://www.ksk.dk/page/offentligt-aaben",
    checkedAt: "2026-12-31T06:38:40.000Z",
    proofs: ["Priser pr. 1. januar 2027 til 31. december 2027:", "Voksenbillet (18-64 år) kr. 55,- Barn (0-17 år) kr. 42,- Pensionist (65+ år) kr. 42,-",
      "Alle billetter og 10 turskort (kun kontant eller MobilePay)", "Børn kun adgang sammen med voksen"],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-31T23:00:00Z",
    destination: ["Herfølge Svømmehal","Køge Svømmeklub","259","Herfølge Svømmehal","Scheelsvej 2A, 4681 Herfølge","indoor",false],
    digest: "31c8d8d0fb53448848fff6cca4cfdaf30bd40c3c0fa7c0032bfdbb6c31f5ede2",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet 2027",
      prices: ["Voksen 18–64 år 55 kr.", "Barn 0–17 år 42 kr.", "Pensionist fra 65 år 42 kr."],
      terms: ["Kun kontant eller MobilePay. Børn skal være sammen med en voksen."],
    },
  },
  {
    sectionId: "dk-gammelbro-camping-badeland",
    website: "https://gammelbro.dk/oplevelser/badeland/",
    url: "https://gammelbro.dk/praktisk/prisliste/",
    checkedAt: "2026-12-31T04:54:40.229Z",
    proofs: ["Prisliste 2027", "Badeland /pers 25 DKK Badeland udefra /pers 60 DKK Morgensvømning /pers kræver specialkort 15 DKK"],
    previous: {"title":"Adgang","url":"https://gammelbro.dk/oplevelser/badeland/","checkedAt":"2026-12-08T11:01:21.916Z","prices":["Ikke campinggæster: 60 DKK","Morgensvømning: 15 DKK"],"terms":["Offentlig adgang i svømmehallens sæson uden for højsæsonen. Se aktuelle datoer hos campingpladsen."]},
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Gammelbro Camping Badeland","Gammelbro Camping","510","Gammelbro Camping Badeland","Gammelbrovej 62, 6100 Haderslev","indoor",false],
    digest: "0f8525ec91d67862ecfeb89a5d9e2c725b9eab9eb30581016cc5e3bb0634e65a",
    offer: {
      title: "Entré",
      scope: "Badeland – prisliste 2027",
      prices: ["Gæster udefra 60 DKK pr. person.", "Campinggæster 25 DKK pr. person.", "Morgensvømning 15 DKK pr. person; specialkort kræves."],
      terms: ["Tjek badelandets aktuelle sæson og adgang; prislisten viser ikke i sig selv offentlige åbningstider."],
    },
  },
  {
    sectionId: "dk-aarhus-svoemmestadion",
    website: "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/",
    url: "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/priser",
    checkedAt: "2026-12-31T09:44:00.000Z",
    until: "2026-12-31T23:00:00Z",
    destination: ["Aarhus Svømmestadion","Aarhus Kommune","751","Aarhus Svømmestadion","F.Vestergaards Gade 3, 8000 Århus C","indoor",false],
    digest: "7f606252b0b6797136ec8470fef6f7620a5f82d7dfcdd6b6be9b06795653e41c",
    proofs: ["Du kan vælge mellem forskellige billettyper, når du skal besøge Aarhus Svømmestadion.","Priser (gældende fra 1. januar 2026) Fra 1. januar 2027 træder der nye priser i kraft.","Børn til og med 2 år kommer gratis i svømmehallen ifølge en betalende voksen.","Enkeltbillet Barn (3-14 år) 31 kr. Ung (15-25 år) 36 kr. Voksen (26-66 år) 57 kr. Senior (fra 67 år inkl. førtidspensionister) 36 kr.","Vi tager imod kortbetaling og MobilePay.","Alle børn og unge ml. 8 og 14 år skal have et svømmepas for at komme alene i svømmehallen."],
    offer: {"title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","8–14-årige skal have svømmepas for at besøge badet alene."]},
  },
  {
    sectionId: "dk-aarhus-svoemmestadion",
    website: "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/",
    previous: {"url":"https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/priser","checkedAt":"2026-12-31T09:44:00.000Z","title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","8–14-årige skal have svømmepas for at besøge badet alene."]},
    url: "https://vigirbyenpuls.dk/nyheder/2026/priser-pr-1-januar-2027",
    checkedAt: "2026-12-30T05:14:24.822Z",
    proofs: ["Fra 1. januar 2027 træder de nye priser i kraft.","Enkeltbillet Barn (3-14 år) 32 kr. Ung (15-25 år) 38 kr. Voksen (26-66 år) 60 kr. Senior (fra 67 år inkl. førtidspensionister) 38 kr."],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Aarhus Svømmestadion","Aarhus Kommune","751","Aarhus Svømmestadion","F.Vestergaards Gade 3, 8000 Århus C","indoor",false],
    digest: "3aa2c23de7c4639bced2a0fb20d5711c28858dada6c36496ea2e144997fa0513",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet fra 1. januar 2027",
      prices: ["Voksen 26–66 år 60 kr.","Ung 15–25 år 38 kr.","Barn 3–14 år 32 kr.","Senior fra 67 år eller førtidspensionist 38 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-aars-svoemmehal",
    url: "https://www.svommecenter.vesthimmerland.dk/aabningstider-og-priser",
    checkedAt: "2026-12-30T04:21:52.981Z",
    proofs: ["Barn (0-14 år) 37 kr.","Voksen (15 år +) 54 kr.","Familiebillet (max 4 pers. heraf to voksne) 134 kr."],
    destination: ["Svømmecenter Vesthimmerland","Vesthimmerlands Kommune","820","Svømmecenter Vesthimmerland","Løgstørvej 65, 9600 Aars","indoor",false],
    digest: "1876b822a7ae4ab9be50675e618841b81b4dc12f42b5b748e467e226685de6b1",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 54 kr.","Barn 0–14 år 37 kr.","Familie på højst fire personer, heraf to voksne, 134 kr."],
      terms: [],
    },
  },

  // The adopted municipal 2027 schedule confirms the three common public
  // swimming tariffs. The named operators confirm shared card usage and deposit.
  ...[
    ["dk-bov-svoemmehal","Bov Svømmehal","Aabenraa Kommune","Plantagevej 2B, 6330 Padborg","https://aktivaabenraa.dk/svoemmehaller/bov-svoemmehal","https://aktivaabenraa.dk/svoemmehaller/bov-svoemmehal/priser","2026-12-31T05:45:05.691Z"],
    ["dk-roedekro-svoemmehal","Rødekro Svømmehal","Aabenraa Kommune","Østergade 61, 6230 Rødekro","https://aktivaabenraa.dk/svoemmehaller/priser-og-aabningstider","https://aktivaabenraa.dk/svoemmehaller/priser-og-aabningstider","2026-12-31T11:15:27.779Z"],
    ["dk-tinglev-svoemmehal","Tinglev Svømmehal","","Nørreagervej 58, 6360 Tinglev","https://aktivaabenraa.dk/svoemmehaller/tinglev-svoemmehal/","https://aktivaabenraa.dk/svoemmehaller/tinglev-svoemmehal/priser","2026-12-31T04:46:52.186Z"],
  ].map(([sectionId,name,operator,address,website,previousUrl,previousAt])=>({
    sectionId,website,url:"https://aabenraa.dk/media/3kjgqdd2/takster-til-hjemmesiden.pdf",
    checkedAt:"2026-12-31T16:12:32.141Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",pdfPage:8,
    destination:[name,operator,"580",name,address,"indoor",false],
    digest:"a08f583ae84945111278690dc72d68e362c22aeeb396e2df9048530032d8d74b",
    proofs:["Takster 2027 BRUGERBETALINGER. 2026 2027","Børn 0-17 år 35,00 35,00 2",
      "Pensionister - Borger i Aabenraa kommune 35,00 35,00 2 Studerende - Borger i Aabenraa kommune 35,00 35,00 2",
      "10-turs kort 280,00 280,00 2 20-turs kort 525,00 525,00 2 Voksne Enkelt billet 55,00 55,00 2 10-turs kort 440,00 440,00 2 20-turs kort 825,00 825,00 2"],
    previous:{url:previousUrl,checkedAt:previousAt,title:"Entré",scope:"Enkeltbillet",
      prices:["Voksen 55 kr.","Barn 35 kr.","Pensionist, førtidspensionist eller studerende 35 kr."],
      terms:["Pensionister og studerende skal bo i Aabenraa Kommune og kunne vise legitimation."]},
    offer:{title:"Entré",scope:"Aabenraa Kommunes takster for de kommunale svømmehaller 2027",
      prices:["Voksen 55 kr.","Barn 0–17 år 35 kr.","Pensionist eller studerende bosat i Aabenraa Kommune 35 kr.",
        "10 ture voksen 440 kr.; barn eller berettiget pensionist/studerende 280 kr.",
        "20 ture voksen 825 kr.; barn eller berettiget pensionist/studerende 525 kr."],
      terms:["Pensionister (inkl. førtidspensionister) og studerende skal bo i Aabenraa Kommune og fremvise legitimation.",
        "Ifølge operatøren gælder turkort i Bov, Rødekro og Tinglev i ét år fra købsdato med 30 kr. i depositum for armbånd. Kun adgang under hallens bekræftede offentlige åbningstider."]},
  })),
  {
    sectionId:"dk-albertslund-svoem-og-fitness",
    website:"https://xn--svmogfitness-wjb.albertslund.dk/faciliteter/svoemmehallen/",
    url:"https://albertslund.dk/om-kommunen/takster/takster-2026-2027",checkedAt:"2026-12-31T16:12:05.972Z",
    from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:["Albertslund Svøm & Fitness","Albertslund Kommune","165","Albertslund Svøm & Fitness","Nyvej 9, 2620 Albertslund","indoor",false],
    digest:"e77cf93ba08d9307b890be5f0921d1cc0a7f5aa1d9fb43a5c629dbe61cae11d1",
    proofs:["Svømmehaller, Fitnesscenter og Friluftsbadet Badesøen 2026 2027 Svømmehaller - i vintermånederne Enkeltbillet, børn (0-14 år) 25,00 25,00 Enkeltbillet, voksen 50,00 50,00 Enkeltbillet, pensionist 40,00 40,00 Familiebillet (2 voksne og 2 børn) 130,00 130,00",
      "Hverdage mellem kl. 12-16, børn (0-14 år) 20,00 20,00 Hverdage mellem kl. 12-16, voksen 40,00 40,00 Hverdage mellem kl. 12-16, pensionist 40,00 40,00 Saunagus 40,00 50,00",
      "Taksterne for folke- og førtidspensionister gælder for pensionister, bosiddende i Albertslund Kommune. Øvrige pensionister betaler almindelig voksentakst."],
    previous:{url:"https://xn--svmogfitness-wjb.albertslund.dk/priser",checkedAt:"2026-12-30T18:46:16.158Z",
      title:"Entré",scope:"Almindelig enkeltbillet til svømmehallen",prices:["Voksen 50 kr.","Barn 0–14 år 25 kr."],terms:[]},
    offer:{title:"Entré",scope:"Kommunal takst 2027 – svømmehallen i vintermånederne",
      prices:["Voksen 50 kr.","Barn 0–14 år 25 kr.","Berettiget pensionist 40 kr.","Familie 2 voksne og 2 børn 130 kr.",
        "Hverdage kl. 12–16: voksen 40 kr., barn 20 kr., berettiget pensionist 40 kr.","Saunagus 50 kr."],
      terms:["Pensionistpris gælder folke- og førtidspensionister bosiddende i Albertslund Kommune; øvrige pensionister betaler voksentakst. Fitness og friluftsbadet Badesøen har særskilte takster."]},
  },
  {
    sectionId: "dk-albertslund-svoem-og-fitness",
    website: "https://xn--svmogfitness-wjb.albertslund.dk/faciliteter/svoemmehallen/",
    url: "https://xn--svmogfitness-wjb.albertslund.dk/priser",
    checkedAt: "2026-12-30T04:33:28.858Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Svøm Svøm 12-16 Svøm og Fitness Fitness Enkeltbillet Barn (0-14år) 25,-","Enkeltbillet voksen 50,-"],
    destination: ["Albertslund Svøm & Fitness","Albertslund Kommune","165","Albertslund Svøm & Fitness","Nyvej 9, 2620 Albertslund","indoor",false],
    digest: "38776f0985591e49e445a6303642ccb347301444f324874e9ddc3900625a9724",
    offer: {
      title: "Entré",
      scope: "Almindelig enkeltbillet til svømmehallen",
      prices: ["Voksen 50 kr.","Barn 0–14 år 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-aqua-forum",
    website: "https://forumhorsens.dk/aqua-forum/",
    url: "https://forumhorsens.dk/aqua-forum/billetpriser/",
    checkedAt: "2026-12-30T04:34:45.350Z",
    proofs: ["Barn Voksen Pensionist Enkeltbillet 33 55 33","Børn til og med 2 år har gratis adgang. Børn under 8 år har kun adgang i følge med en badende voksen (min. 18 år)"],
    previous: {"url":"https://forumhorsens.dk/aqua-forum/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Enkeltbillet voksen 55; barn/pensionist 33; under 2 gratis; børn under 8 kun med badende voksen 18+","prices":["Voksen: 55 kr"],"terms":[]},
    destination: ["Aqua Forum","Forum Horsens","615","Aqua Forum","Langmarksvej 53, 8700 Horsens","indoor",false],
    digest: "f70df88aa1b010d1a394fb2648a95e19bd6fe284b005ef94bcba68437103b872",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn eller pensionist 33 kr.","Børn til og med 2 år gratis"],
      terms: ["Børn under 8 år skal følges med en badende voksen på mindst 18 år."],
    },
  },
  {
    sectionId: "dk-arden-svoemmehal",
    website: "https://arden-hallerne.dk/DK/Sv%C3%B8mmehal.aspx",
    url: "https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal/Priser.aspx",
    checkedAt: "2026-12-30T04:23:14.956Z",
    proofs: ["Voksen (15+): 45 kr. Barn (2-14 år): 35 kr.* Baby (0-1 år): 15 kr.*"],
    destination: ["Arden Svømmehal","","846","Arden Svømmehal","Hvarrevej 6, 9510 Arden","indoor",false],
    digest: "308acc20466874b21b1dc61b177b904dfe3b886d0f5d2047dc23e02d46c7e63d",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 45 kr.","Barn 2–14 år 35 kr.","Baby 0–1 år 15 kr."],
      terms: ["Almindeligt medlemskab af Arden Fitness giver gratis adgang i den offentlige åbningstid."],
    },
  },
  {
    sectionId: "dk-arena-aabenraa",
    url: "https://arenaaabenraa.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:21:54.124Z",
    proofs: ["Voksen Barn* (0-14 år) Pensionist* Enkeltbillet 50,- 50,- 50,-"],
    destination: ["Arena Aabenraa","","580","Arena Aabenraa","Hjelmalle 3, 6200 Aabenraa","indoor",false],
    digest: "b5c7210405cfbe8312ab4acbb0c311f6c8f43e39ae2dbf4653e9b439f5328031",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen, barn 0–14 år eller pensionist 50 kr."],
      terms: ["Billetsalget slutter 30 minutter før lukketid."],
    },
  },
  {
    sectionId: "dk-arrild-svoemmehal",
    website: "https://arrild-svoemmehal.dk/",
    url: "https://arrild-svoemmehal.dk/information/priser/",
    checkedAt: "2026-12-30T06:38:17.127Z",
    proofs: ["Voksne 60 kr.","Børn 0-2 år 10 kr. Børn 3-15 år 30 kr.","Pensionist/Studerende fra og med 65 år 45 kr.","Børn under 8 år må kun benytte svømmehallen ifølge med en voksen. (18+ år) Babyer 0 til og med 3 år skal være iført badeble SAMT tætsluttende badebukser"],
    previous: {"url":"https://arrild-svoemmehal.dk/information/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne 60 kr; children 3-15: 30 kr (homepage), 0-2: 10 kr; pensionist/student 65+: 45 kr; prices valid from 01-01-2025; family annual card 2026: 3300 kr","prices":["Voksen: 60 kr"],"terms":[]},
    destination: ["Arrild Svømmehal","","550","Arrild Svømmehal","Arrild Ferieby 9, 6520 Toftlund","indoor",false],
    digest: "a5a92819bd27ddeda33c9ee3f719977aa272ff1e6195be4fa541ac43c0c7e15f",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 60 kr.","Børn 3–15 år 30 kr.","Børn 0–2 år 10 kr.","Pensionist eller studerende fra 65 år 45 kr."],
      terms: ["Børn under 8 år skal følges med en voksen på mindst 18 år.","Børn til og med 3 år skal bruge både badeble og tætsluttende badebukser."],
    },
  },
  {
    sectionId: "dk-asnaes-svoemmehal",
    url: "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/asnaes/",
    checkedAt: "2026-12-30T04:21:23.965Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Voksne (fra fyldte 18 år) 50 kr.","Voksne (fra fyldt 18 år) i skolernes ferieperioder 60 kr.","Børn (0-17 år) 30 kr.","Pensionister og studierabatordning 40 kr.","Pensionister og studierabatordning i skolernes ferieperioder 50 kr."],
    destination: ["Asnæs Svømmehal","Odsherred Kommune","306","Asnæs Svømmehal","Teglværkskrogen 4, 4550 Asnæs","indoor",false],
    digest: "fb6467525eb1c34b2f447a05ee3d157da24491fb8fe96658c53df501ed64aff4",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 18 år 50 kr., i skoleferier 60 kr.","Barn 0–17 år 30 kr.","Pensionist eller studierabat 40 kr., i skoleferier 50 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-avedoere-svoemmehal",
    website: "https://aic.hvidovre.dk/aabningstider",
    url: "https://aic.hvidovre.dk/svoemmehallen",
    checkedAt: "2026-12-30T04:35:17.903Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Barn Enkelt tur 20 kr.","Voksen Enkelt tur 45 kr.","Barn/voksen Enkelt tur 65 kr.","Tilskuer Enkelt tur 45 kr."],
    destination: ["Avedøre Idrætscenter Svømmehal","Hvidovre Kommune","167","Avedøre Idrætscenter Svømmehal","Trædrejerporten 1, 2650 Hvidovre","indoor",false],
    digest: "a5dd576ccd6e8a578d78c195593f38d91c356154b7251674fa0f3483b2a5cbcf",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 45 kr.","Barn 20 kr.","Barn og voksen 65 kr.","Tilskuer 45 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-badeanstalten-spanien",
    website: "https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/",
    url: "https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/priser",
    checkedAt: "2026-12-31T09:44:00.000Z",
    until: "2026-12-31T23:00:00Z",
    destination: ["Badeanstalten Spanien","Aarhus Kommune","751","Badeanstalten Spanien","Spanien 1, 8000 Århus C","indoor",false],
    digest: "75737a0558a634b20be1d8d271b4c18a13abd4e20870f942b7e1f93353e5a79e",
    proofs: ["Du kan vælge mellem forskellige billettyper, når du skal besøge Badeanstalten Spanien.","Priser (gældende fra 1. januar 2026) Fra 1. januar 2027 træder der nye priser i kraft.","Børn til og med 2 år kommer gratis i svømmehallen ifølge en betalende voksen.","Enkeltbillet Barn (3-14 år) 31 kr. Ung (15-25 år) 36 kr. Voksen (26-66 år) 57 kr. Senior (fra 67 år inkl. førtidspensionister) 36 kr.","Vi tager imod kortbetaling og MobilePay.","En billet til svømmehallen giver adgang til omklædningsfaciliteterne og svømmehallen.","Du skal udover tilkøbsbilletten til Grossererbadet også betale alm. entré til Badeanstalten Spanien.","Børn og unge mellem 8 og 14 år har dog mulighed for at få et svømmepas og med dette svømmepas kan de komme ind i badet uden at have en voksen med."],
    offer: {"title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","Entréen omfatter svømmehallen; Grossererbadet kræver særskilt billet.","Børn under 8 år skal være sammen med en voksen; 8–14-årige kan besøge badet alene med svømmepas."]},
  },
  {
    sectionId: "dk-badeanstalten-spanien",
    website: "https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/",
    previous: {"url":"https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/priser","checkedAt":"2026-12-31T09:44:00.000Z","title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","Entréen omfatter svømmehallen; Grossererbadet kræver særskilt billet.","Børn under 8 år skal være sammen med en voksen; 8–14-årige kan besøge badet alene med svømmepas."]},
    url: "https://vigirbyenpuls.dk/nyheder/2026/priser-pr-1-januar-2027",
    checkedAt: "2026-12-30T05:14:24.822Z",
    proofs: ["Fra 1. januar 2027 træder de nye priser i kraft.","Enkeltbillet Barn (3-14 år) 32 kr. Ung (15-25 år) 38 kr. Voksen (26-66 år) 60 kr. Senior (fra 67 år inkl. førtidspensionister) 38 kr."],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Badeanstalten Spanien","Aarhus Kommune","751","Badeanstalten Spanien","Spanien 1, 8000 Århus C","indoor",false],
    digest: "3aa2c23de7c4639bced2a0fb20d5711c28858dada6c36496ea2e144997fa0513",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet fra 1. januar 2027",
      prices: ["Voksen 26–66 år 60 kr.","Ung 15–25 år 38 kr.","Barn 3–14 år 32 kr.","Senior fra 67 år eller førtidspensionist 38 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-bavnehoej",
    website: "https://svoemkbh.kk.dk/swimming-facilities/open-air-pools/bavnehoej",
    url: "https://svoemkbh.kk.dk/billetter/priser",
    checkedAt: "2026-12-30T04:55:11.112Z",
    proofs: ["Havnebadene , Helgoland Badeanstalt , Bavnehøj Friluftsbad og badezonerne 0,-"],
    destination: ["Bavnehøj Friluftsbad","Københavns Kommune","101","Bavnehøj Friluftsbad","Enghavevej 90, 2450 København SV","outdoor",false],
    digest: "45dd86dad0678a01df1b38216b3d11096677a31b473a6cc8c5f53a42a82dc061",
    offer: {
      title: "Entré",
      scope: "Udendørsanlæg",
      prices: ["Gratis adgang"],
      terms: [],
    },
  },
  {
    sectionId: "dk-bellahoej-svoemmestadion",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/bellahoej-svoemmestadion",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","På Bellahøj Svømmestadion gælder grøn tid 8-15.","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 8–15 har lavere priser."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Bellahøj Svømmestadion","Københavns Kommune","101","Bellahøj Svømmestadion","Bellahøjvej 1–3, 2700 Brønshøj","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Grøn tid på hverdage kl. 8–15 har lavere priser."],
    },
  },
  {
    sectionId: "dk-billund-bad",
    website: "https://billund-bad.dk/",
    url: "https://billund-bad.dk/billetpriser/",
    checkedAt: "2026-12-30T04:33:36.197Z",
    proofs: ["Enkeltbillet til børn, 0-14 år 30 kr. Enkeltbillet til voksen 60 kr.","Wellness 60 kr. Wellness + svømmehal 85 kr."],
    previous: {"url":"https://billund-bad.dk/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen 60kr swim only; wellness 60kr; wellness+svømmehal 85kr; barn 0-14 30kr","prices":["Voksen svømmehal: 60 kr","Voksen wellness: 60 kr","Voksen wellness+svømmehal: 85 kr"],"terms":[]},
    destination: ["Billund Bad","","530","Billund Bad","Aastvej 8, 7190 Billund","indoor",false],
    digest: "6bb2263f680ca75e1c8a950df6ef4228d22e66db3c87f48e5e676cb02f02d101",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Svømmehal, voksen 60 kr.","Svømmehal, barn 0–14 år 30 kr.","Wellness 60 kr.","Wellness og svømmehal 85 kr."],
      terms: [],
    },
  },

  // Both named municipal public baths publish the same ordinary tariff.
  // The adopted budget's p. 220 has current 2027 and separate prior 2026 columns.
  ...[
    ["dk-birkeroed-svoemmehal","Birkerød Svømmehal","Bistrupvej 7, 3460 Birkerød","https://rudersdal.dk/kultur-og-fritid/idraetsanlaeg/birkeroed-idraetscenter","https://rudersdal.dk/kultur-og-fritid/svoemmehaller/birkeroed-svoemmehal","2026-12-30T21:46:46.142Z","Pris pr. adgangsbånd"],
    ["dk-rundforbi-svoemmehal","Rundforbi Svømmehal","Egebækvej 118, 2850 Nærum","https://rudersdal.dk/kultur-og-fritid/svoemmehaller/rundforbi-svoemmehal","https://rudersdal.dk/kultur-og-fritid/svoemmehaller/rundforbi-svoemmehal","2026-12-31T08:45:38.200Z","Entré pr. armbånd"],
  ].map(([sectionId,name,address,website,oldUrl,oldAt,oldScope])=>({
    sectionId,website,url:"https://rudersdal.dk/media/4756/download?inline",pdfPage:220,
    checkedAt:"2026-12-31T16:16:28.970Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:[name,"Rudersdal Kommune","230",name,address,"indoor",false],
    digest:"d13239809e08bdf1fe8b1998e0fc1b80a5d1eb658c7ba462968a8584f1081db8",
    proofs:["2027 2026","Svømmehal, entré Voksne, pr. billet 50 45 Voksne, kort á 10 klip 350 330 Voksne, kort á 20 klip 650 600 Voksne, månedskort 400 400 Voksne, årskort 3.000 3.000",
      "Børn 0-18 år og pensionister, pr. billet 30 25 Børn 0-18 år og pensionister, kort á 10 klip 250 200 Børn 0-18 år og pensionister, kort á 20 klip 350 300 Børn 0-18 år og pensionister, månedskort 225 200 Børn 0-18 år og pensionister, årskort 2.000 1.800",
      "Familiebillet, 1 voksen og 1 barn 70 65 Familiebillet, 1 voksen og 2 børn 90 85 Familiebillet, 1 voksen og 3 børn 110 105 Familiebillet, 1 voksen og 4 børn 130 125 Familiebillet, 2 voksne og 1 barn 110 105 Familiebillet, 2 voksne og 2 børn 130 125 Familiebillet, 2 voksne og 3 børn 150 145 Familiebillet, 2 voksne og 4 børn 170 165"],
    previous:{url:oldUrl,checkedAt:oldAt,title:"Entré",scope:oldScope,prices:["Voksen 45 kr.","Barn eller pensionist 25 kr."],terms:[]},
    offer:{title:"Entré",scope:"Rudersdal Kommunes vedtagne svømmehalstakster 2027",
      prices:["Voksen 50 kr.","Barn 0–18 år eller pensionist 30 kr.",
        "Voksen 10 klip 350 kr., 20 klip 650 kr., månedskort 400 kr., årskort 3.000 kr.",
        "Barn 0–18 år eller pensionist 10 klip 250 kr., 20 klip 350 kr., månedskort 225 kr., årskort 2.000 kr.",
        "Familie 1 voksen + 1/2/3/4 børn: 70/90/110/130 kr.",
        "Familie 2 voksne + 1/2/3/4 børn: 110/130/150/170 kr."],
      terms:["Taksterne er fra kommunens vedtagne budget for 2027; se hallen for aktuelle åbningstider, adgang og kortbetingelser."]},
  })),
  {
    sectionId: "dk-birkeroed-svoemmehal",
    website: "https://rudersdal.dk/kultur-og-fritid/idraetsanlaeg/birkeroed-idraetscenter",
    url: "https://rudersdal.dk/kultur-og-fritid/svoemmehaller/birkeroed-svoemmehal",
    checkedAt: "2026-12-30T04:24:34.781Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Børn/pensionister 25 kr.","Voksne 45 kr."],
    destination: ["Birkerød Svømmehal","Rudersdal Kommune","230","Birkerød Svømmehal","Bistrupvej 7, 3460 Birkerød","indoor",false],
    digest: "a91b306f3621830b8c2f3344c2049c56a2b2895d8d57bbe679fc7f3d174841d6",
    offer: {
      title: "Entré",
      scope: "Pris pr. adgangsbånd",
      prices: ["Voksen 45 kr.","Barn eller pensionist 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-bjerringbro-svoemmehal",
    website: "https://bjerringbroip.dk/aabningstider/",
    url: "https://bjerringbroip.dk/bjerringbro-svoemmehal-for-hele-familien/",
    checkedAt: "2026-12-30T04:24:34.825Z",
    proofs: ["Voksen Svømmehal 50 kr. Adgang til svømmehallens faciliteter. Barn / pensionist Svømmehal 40 kr. Til og med 14 år og fra 65 år.","Voksen Svømmehal + sauna & spa 125 kr.","Barn / pensionist Svømmehal + sauna & spa 115 kr. Børn under 16 år med en voksen."],
    previous: {"url":"https://bjerringbroip.dk/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Swim+sauna&spa adult 125 kr, child/pensionist 115 kr; children under 16 sauna&spa only with adult; under 10 swim only with adult","prices":["Voksen: 50 kr"],"terms":[]},
    destination: ["Bjerringbro Svømmehal","Bjerringbro Idræts- & Kulturcenter","791","Bjerringbro Svømmehal","Vestre Ringvej 7, 8850 Bjerringbro","indoor",false],
    digest: "d6e5ce9129b9e8b62e4923efcb7f4f8792b2730a135eba8dfaf7f96c89fbb6ad",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Svømmehal, voksen 50 kr.","Svømmehal, barn til og med 14 år eller pensionist fra 65 år 40 kr.","Svømmehal med sauna og spa 125 kr. for voksne og 115 kr. for børn og pensionister"],
      terms: ["Børn under 16 år skal følges med en voksen i sauna og spa."],
    },
  },
  {
    sectionId: "dk-bolbro-svoemmehal",
    url: "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-bolbro",
    checkedAt: "2026-12-31T13:20:37.412Z",
    previous:{"url":"https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-bolbro","checkedAt":"2026-12-31T12:45:27.066Z","title":"Entré","scope":"Almindelig svømmebillet","prices":["Voksen 44 kr.","Barn under 14 år 22 kr.","Folke-, førtids- og seniorpensionist 29 kr."],"terms":[]},
    proofs: ["Barn* Voksen Pensionist** Entrébillet 22,- 44,- 29,- 12 turs rabatkort 220,- 440,- 290,- 30 turs rabatkort 450- 900,- 590,- Årskort 1650,- 3300,- 2175,-", "Dankort og MobilePay). Turkort og årskort skal købes via denne side.", "Ledsageren skal være fyldt 18 år, og altid være til stede ved den handicappede.", "Børn under 14 år **Folke- og førtids- og seniorpensionister", "Billetpris med adgang til: Varmtvandsbassin og legeland (max 1 time) Barn* Voksen Pensionist** 1 billet 32,- 64,- 44,-"],
    destination: ["Bolbro Svømmehal","Odense Idrætspark","461","Bolbro Svømmehal","Middelfartsvej 180, 5200 Odense V","indoor",false],
    digest: "527a645eca55969a9319756aec4e9cecd0e3687e05b6e7996b0d30da4bf28b7e",
    offer: {
      title: "Entré",
      scope: "Almindelig svømmebillet",
      prices: ["Voksen 44 kr.", "Barn under 14 år 22 kr.", "Folke-, førtids- og seniorpensionist 29 kr.", "12 ture voksen/barn/pensionist 440/220/290 kr.", "30 ture voksen/barn/pensionist 900/450/590 kr.", "Årskort voksen/barn/pensionist 3.300/1.650/2.175 kr.", "Varmtvandsbassin og legeland (højst 1 time) – enkelt voksen/barn/pensionist 64/32/44 kr.", "Varmtvandsbassin og legeland (højst 1 time) – 12 ture 640/320/440 kr., 30 ture 1.350/675/920 kr., år 4.400/2.200/3.025 kr. (voksen/barn/pensionist)."],
      terms: ["Enkeltbillet i automat med Dankort eller MobilePay; tur- og årskort købes online.", "Gratis ledsager mindst 18 år med gyldigt ledsagerkort og den nødvendige NemBillet-profil; gæsten betaler egen entré.", "Børnerabat kræver evt. sygesikringsbevis; pensionist dokumenterer pension med meddelelse højst 1 år gammel."],
    },
  },
  {
    sectionId: "dk-bosei-svoemmehal",
    url: "https://www.bosei.dk/om-bosei/offentlig-svomning/",
    checkedAt: "2026-12-30T04:21:54.689Z",
    proofs: ["Enkeltbillet, voksen kr. 50,- Enkeltbillet, pensionist kr. 45,- Enkeltbillet, barn 4-15 år kr. 35,- Enkeltbillet, barn 0-3 år kr. 0,-"],
    destination: ["Bosei Svømmehal","","390","Bosei Svømmehal","Evensølundvej 5, 4720 Præstø","indoor",false],
    digest: "426ac67ebd7d3357e402cf2bd97f998657ae398d5b1a5a13918f4bdd3992a33e",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Pensionist 45 kr.","Barn 4–15 år 35 kr.","Børn 0–3 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-bov-svoemmehal",
    website: "https://aktivaabenraa.dk/svoemmehaller/bov-svoemmehal",
    url: "https://aktivaabenraa.dk/svoemmehaller/bov-svoemmehal/priser",
    checkedAt: "2026-12-30T04:33:20.621Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Børn, pensionister* og studerende* Voksne Enkelt billet 35 kr. 55 kr.","Kun gældende for pensionister, førtidspensionister og studerende bosat i Aabenraa Kommune."],
    destination: ["Bov Svømmehal","Aabenraa Kommune","580","Bov Svømmehal","Plantagevej 2B, 6330 Padborg","indoor",false],
    digest: "0282c1280944e13a664e6dd362d946c38d4181609f8b38fc53eb474946ddeb57",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 35 kr.","Pensionist, førtidspensionist eller studerende 35 kr."],
      terms: ["Pensionister og studerende skal bo i Aabenraa Kommune og kunne vise legitimation."],
    },
  },
  {
    sectionId: "dk-braedstrup-svoemmehal",
    website: "https://sportshallerne.dk/",
    url: "https://sportshallerne.dk/aabningstider-og-priser/",
    checkedAt: "2026-12-30T04:24:34.842Z",
    proofs: ["Enkelt billet Børn & Pensionister 30,- Enkelt billet Voksne (16+) 45,-","Familiebillet 1-2 voksne, max 4 børn 130,- Børn under 2 år Gratis 0,-"],
    previous: {"url":"https://sportshallerne.dk/aabningstider-og-priser/","checkedAt":"2026-12-11T12:41:00.000Z","title":"Entré","scope":"Almindelig svømning","prices":["Voksen (16+): 45 kr","Barn og pensionist: 30 kr","Familie: 130 kr","Under 2 år: gratis"],"terms":[]},
    destination: ["Brædstrup Svømmehal","","615","Brædstrup Svømmehal","Rådhusgade 1, 8740 Brædstrup","indoor",false],
    digest: "9d6763792bbe1fb430526aba18f3b4e7f06fe281f267fda3a8baad99fc323245",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 45 kr.","Barn eller pensionist 30 kr.","Børn under 2 år gratis","Familie med 1–2 voksne og højst 4 børn 130 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-bramming-svoemmehal",
    url: "https://svdk.dk/priser-bramming/",
    checkedAt: "2026-12-30T04:21:38.840Z",
    proofs: ["Entrepriser Barn (0 år) kr. 0,- Barn (1-2 år) kr. 22,- Barn (3 - 15 år) kr. 38,-","Voksen kr. 57,-","Førtids- og folkepensionist kr. 39,-"],
    previous: {"url":"https://svdk.dk/aabningstider-bramming/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen kr.57; morgensvømning voksen kr.55; barn 3-15 kr.38","prices":["Voksen: 57 kr"],"terms":[]},
    destination: ["Bramming Svømmehal","Svømmestadion Danmark","561","Bramming Svømmehal","Idræts Allé 10, 6740 Bramming","indoor",false],
    digest: "8080633f39281a54271ffd193a902d2d6553971fae6b4c57071ab938539c1a7b",
    offer: {
      title: "Entré",
      scope: "Almindelig entré",
      prices: ["Voksen 57 kr.","Barn 3–15 år 38 kr.","Barn 1–2 år 22 kr.","Børn under 1 år gratis","Førtids- eller folkepensionist 39 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-brande-svoemmecenter",
    url: "https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/",
    checkedAt: "2026-12-30T04:21:54.870Z",
    proofs: ["Børnebillet gælder t.o.m 16 år. Enkeltbillet 35 kr.","Voksenbillet Enkeltbillet 55 kr.","Pensionistbillet Enkeltbillet 40 kr."],
    previous: {"url":"https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/","checkedAt":"2026-12-11T09:00:00.000Z","title":"Entré","scope":"Voksen enkeltbillet; barn ≤16 35, pensionist 40","prices":["Voksen: 55 kr"],"terms":[]},
    destination: ["Brande Svømmecenter","Brande Hallerne","756","Brande Svømmecenter","Ole Bendix Vej 1, 7330 Brande","indoor",false],
    digest: "a34b390e06a286ce541137d75f245786e39293399d47c1ad0d99c7b9a4f0c352",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn til og med 16 år 35 kr.","Pensionist 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-center-thyregod",
    url: "https://centerthyregod.dk/svommehal-badeland",
    checkedAt: "2026-12-30T04:21:54.894Z",
    proofs: ["Voksen kr. 55,00 Barn (0-14 år) kr. 35,00"],
    destination: ["Center Thyregod Svømmehal og Badeland","Vejle Kommune","630","Center Thyregod Svømmehal og Badeland","Søndergade 27E, 7323 Give","indoor",false],
    digest: "c557125502ce2a3013bde6e3b0ddea9777bb4547e96a80537b9d3c0bbd8e0c9c",
    offer: {
      title: "Entré",
      scope: "Dag- og morgensvømning",
      prices: ["Voksen 55 kr.","Barn 0–14 år 35 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-dronning-ingrid-hallerne",
    url: "https://farsoehallerne.dk/dronning-ingrid-hallerne/svoemmehallen",
    checkedAt: "2026-12-31T13:16:22.113Z",
    previous:{url:"https://farsoehallerne.dk/dronning-ingrid-hallerne/svoemmehallen",checkedAt:"2026-12-30T22:46:35.426Z",title:"Entré",scope:"Enkeltbillet",prices:["Fra 15 år 35 kr.","Barn 2–14 år 25 kr.","Pensionist 25 kr."],terms:["Pensionistprisen gælder ikke efterlønnere."]},
    proofs: ["Børn 2-14 år 25 kr. 180 kr. 450 kr.","Voksne 15 år 35 kr. 270 kr. 600 kr.","Pensionister Ikke efterlønnere 25 kr. 180 kr. 450 kr."],
    destination: ["Dronning Ingrid Hallerne","","820","Dronning Ingrid Hallerne","Jeppe Aakjærs Vej 27, 9640 Farsø","indoor",false],
    digest: "6d5bcdc4059dfd28bf151d615ddaecb13100293336673ce0c8a88c5a597bf3b8",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 35 kr.","Barn 2–14 år 25 kr.","Pensionist 25 kr.","10/30 ture voksen 270/600 kr.; barn eller pensionist 180/450 kr."],
      terms: ["Pensionistprisen gælder ikke efterlønnere."],
    },
  },
  {
    sectionId: "dk-durup-svoemmehal",
    url: "https://durup-hallen.dk/svommehal",
    checkedAt: "2026-12-30T04:21:55.159Z",
    proofs: ["0-2 år: Gratis 3-14 år: 20,- Voksen: 35,-"],
    destination: ["Durup Svømmehal","","779","Durup Svømmehal","Idrætsvej 15, 7870 Roslev","indoor",false],
    digest: "9b4b2c7e8f0514eaca1edf25a8e39e3da181ad16b4e9fa1eba19f888939a4703",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 35 kr.","Barn 3–14 år 20 kr.","Børn 0–2 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-ebeltoft-svoemmehal",
    website: "https://www.ebic.dk/",
    url: "https://www.ebic.dk/faciliteter/svoemmehallen/",
    checkedAt: "2026-12-30T04:35:44.808Z",
    proofs: ["Voksen (over 12 år) kr. 50,00 Pensionist kr. 40,00 Barn (0-12 år) kr. 40,00"],
    destination: ["Ebeltoft Svømmehal","","706","Ebeltoft Svømmehal","Østeralle 17, 8400 Ebeltoft","indoor",false],
    digest: "71f6c546835f7a1f067bb0d6a6c321d95d82a7fd41b13af92d871dc2403dd062",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Over 12 år 50 kr.","Barn 0–12 år eller pensionist 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-egelund-svoemmehal",
    url: "https://bmi-egelund.dk/svomning/abningstider/",
    checkedAt: "2026-12-30T04:21:55.208Z",
    proofs: ["Voksen 30 kr. Fra 15 år og op efter Barn (4-14 år) 20 kr. Børn under 3 år svømmer gratis Pensionist 20 kr. Over 60 år Familie 60 kr. En familie består af 2 børn og 2 voksne"],
    previous: {"url":"https://bmi-egelund.dk/svomning/abningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen fra 15 år 30 kr.; barn 4-14 20; pensionist 60+ 20; familie 60; under 3 gratis","prices":["Voksen: 30 kr"],"terms":[]},
    destination: ["Egelund Svømmehal","BMI Egelund","751","Egelund Svømmehal","Bredgade 5, 8340 Malling","indoor",false],
    digest: "ae65d3fbd59bc88d632e53f88268a3196f579c0b07b564a2045d81f3dfe4136e",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 30 kr.","Barn 4–14 år 20 kr.","Børn under 3 år gratis","Pensionist over 60 år 20 kr.","Familie med 2 børn og 2 voksne 60 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-emdrup-bad",
    website: "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/emdrup-bad",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","I weekenderne gælder grøn tid i den første morgentime i Emdrup Bad, Frankrigsgade Svømmehal, Hillerødgade Bad, Vesterbro Bad og Sundby Bad.","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Emdrup Bad","Københavns Kommune","101","Emdrup Bad","Bredelandsvej 20, 2100 København Ø","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."],
    },
  },
  {
    sectionId: "dk-erritsoe-idraetscenter",
    website: "https://eic.dk/svoemmehal-generelt/",
    url: "https://eic.dk/svoemmehal-priser/",
    checkedAt: "2026-12-30T04:56:49.988Z",
    proofs: ["Voksen (fra fyldt 15 år) 1 klip = 45,-","Børn (ikke fyldt 15 år) 1 klip = 30,-","Studerende & fra fyldt 65 år 1 klip = 40 ,-"],
    destination: ["Erritsø Idrætscenter","","607","Erritsø Idrætscenter","Krogsagervej 40, 7000 Fredericia","indoor",false],
    digest: "4fa5b7b2c815f33ceb670f70edfb1de257df1c565ce5496e9899c143fef26545",
    offer: {
      title: "Entré",
      scope: "Ét klip til svømmehallen",
      prices: ["Fra 15 år 45 kr.","Under 15 år 30 kr.","Studerende og gæster fra 65 år 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-faarup-sommerland",
    url: "https://www.faarupsommerland.dk/billetter-og-priser/",
    checkedAt: "2026-12-30T04:21:55.309Z",
    proofs: ["Når entréen først er betalt, er alle forlystelser og Aquaparken gratis","Prisen på almindelige billetter varierer fra 249 kr. til 399 kr.","Børn 0-2 år er gratis. På personalets forlangende skal dokumentation for alder kunne fremvises."],
    destination: ["Fårup Sommerland Aquapark","Fårup Sommerland","849","Fårup Sommerland Aquapark","Pirupvejen 147, 9492 Blokhus","outdoor",false],
    digest: "2f2a376f31663a5a0126a574817393d6807ac1881851f5d390748bab700f7da7",
    offer: {
      title: "Entré",
      scope: "Dagsbillet til Fårup Sommerland",
      prices: ["Almindelig billet 249–399 kr.","Børn 0–2 år gratis"],
      terms: ["Aquaparken er inkluderet i parkens entré, når vandlandet er åbent.","Medbring dokumentation for barnets alder."],
    },
  },
  {
    sectionId: "dk-faxe-svoemmehal",
    website: "https://faxehallerne.dk/",
    url: "https://faxehallerne.dk/faxe_svoemmehal/",
    checkedAt: "2026-12-30T04:24:35.278Z",
    proofs: ["Voksen 40,00 300,00 Barn under 16 år 25,00 150,00 Barn under 4 år Gratis"],
    destination: ["Faxe Svømmehal","","320","Faxe Svømmehal","Rådhusvej 6A, 4640 Faxe","indoor",false],
    digest: "8f48ec387cb007dcebdac4558065706c99063afd9a00b6239f6a28db13e3f505",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 40 kr.","Barn under 16 år 25 kr.","Børn under 4 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-fisketorvet",
    website: "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/fisketorvet",
    url: "https://svoemkbh.kk.dk/billetter/priser",
    checkedAt: "2026-12-30T04:55:11.112Z",
    proofs: ["Havnebadene , Helgoland Badeanstalt , Bavnehøj Friluftsbad og badezonerne 0,-"],
    destination: ["Havnebadet Fisketorvet","Københavns Kommune","101","Havnebadet Fisketorvet","Kalvebod Brygge 55, 1560 København V","outdoor",false],
    digest: "45dd86dad0678a01df1b38216b3d11096677a31b473a6cc8c5f53a42a82dc061",
    offer: {
      title: "Entré",
      scope: "Udendørsanlæg",
      prices: ["Gratis adgang"],
      terms: [],
    },
  },
  {
    sectionId: "dk-fjerritslev-svoemmehal",
    url: "https://icjb.dk/svommehal/",
    checkedAt: "2026-12-30T04:21:55.445Z",
    proofs: ["Billetpriser: Børn 20 kr. Voksne 30 kr."],
    destination: ["Fjerritslev Svømmehal","Idrætscenter Jammerbugt","849","Fjerritslev Svømmehal","Brøndumvej 14, 9690 Fjerritslev","indoor",false],
    digest: "90a4dc4fa4315382d889fe1645c19df93e3db852415ac3322bf13c7b41fbf24a",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 30 kr.","Barn 20 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-fjordgaarden",
    website: "https://hotelfjordgaarden.dk/da/spa/dagspa",
    url: "https://hotelfjordgaarden.dk/da/kurbad/kurbadsdag",
    checkedAt: "2026-12-30T06:03:58.518Z",
    proofs: ["KurbadsRO Velkommen til en dag i kurbadet pris fra kr. 625","MorgenRO Lækker morgenmad og kurbad pris fra kr. 665","FrokostRO Frokost i restauranten og en dosis RO i kurbadet pris fra kr. 675","Aldersgrænsen i kurbadet er 16 år."],
    destination: ["Fjordgaarden Kurbad","Fjordgaarden","760","Fjordgaarden Kurbad",null,"mixed",false],
    digest: "d51b39c7fffa31ba65258755d4c81f43149a12b86b9e5760618c211a9acaceac",
    offer: {
      title: "Entré",
      scope: "Dagspa",
      prices: ["KurbadsRO fra 625 kr.","MorgenRO med morgenmad fra 665 kr.","FrokostRO med frokost fra 675 kr."],
      terms: ["Aldersgrænsen er 16 år."],
    },
  },
  {
    sectionId: "dk-fladsaa-svoemmehal",
    url: "https://fladsaahallen.dk/svoemmehallen-2?mobile_ver=0",
    checkedAt: "2026-12-30T04:21:55.627Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Billetpriser Voksen","40 kr. Barn u/14 + pens. o/65 år","30 kr."],
    destination: ["Fladså Svømmehal","Fladsåhallen","370","Fladså Svømmehal","Mogenstrup Parkvej 10, 4700 Næstved","indoor",false],
    digest: "9bd7f8c2ba8db9a001e2e40cb8d2037e09f8f10b1eb13eaf7930c4f6fa145f45",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 40 kr.","Barn under 14 år eller pensionist over 65 år 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-flintholm-svoemmehal",
    website: "https://frederiksbergbadene.frederiksberg.dk/flintholm-svoemmehal",
    url: "https://frederiksbergbadene.frederiksberg.dk/priser",
    checkedAt: "2026-12-31T13:44:52.169Z",
    proofs: ["Se priser for Frederiksberg Svømmehal og Flintholm Svømmehal nedenfor.", "Svømmebilletten gælder i to timer.", "Børn (0-15 år) Enkeltbillet 41 kr. - Fra 1/1-27 42 kr.", "Voksne Ved køb i receptionen", "Enkeltbillet 72 kr. Fra 1/1-27 74 kr.", "Enkeltbillet, kun 25 meter* 54 kr. Fra 1/1-27 56 kr. 46 kr. Fra 1/1-27 47 kr. 31 kr. Fra 1/1-27 32 kr.", "Enkelt voksen + barn under 3 år 81 kr. Fra 1/1-27 84 kr.", "Månedsabonnementerne har automatisk fornyelse", "På grund af stor efterspørgsel er adgangen til Familieområdet (Flintholm Svømmehal) i weekender, på helligdage samt i skoleferier begrænset til 1 time fra kl. halv til halv.", "Månedsabonnement Pensionist/studerende Flintholm ma-fr 8.30-14"],
    until: "2027-12-30T23:00:00Z",
    destination: ["Flintholm Svømmehal","Frederiksberg Badene","147","Flintholm Svømmehal","Bernhard Bangs Alle 41, 2000 Frederiksberg","indoor",false],
    digest: "503e1a9cd77f5a3260706f286a6868ce866752fe453ab2de9b9e96ee12ba1a9d",
    previous: {"url": "https://frederiksbergbadene.frederiksberg.dk/priser", "checkedAt": "2026-12-31T11:15:27.779Z", "title": "Entré", "scope": "Enkeltbillet i receptionen", "prices": ["Voksen 72 kr. i 2026 og 74 kr. i 2027", "Barn 0–15 år 41 kr. i 2026 og 42 kr. i 2027"], "terms": ["Svømmebilletten gælder i to timer."]},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet i receptionen",
      prices: ["Voksen 72 kr. i 2026 og 74 kr. i 2027", "Barn 0–15 år 41 kr. i 2026 og 42 kr. i 2027", "Voksen online 61 kr. i 2026; 63 kr. i 2027 (hverdage før kl. 14 uden for skoleferier 43/44 kr.)", "Kun 25 m: voksen reception 54/56 kr., online 46/47 kr., online hverdage før kl. 14 uden for skoleferier 31/32 kr. (2026/2027)", "Barn 0–15 år 12 klip 410 kr. i 2026; 420 kr. i 2027", "Pensionist bosat i Frederiksberg Kommune 54 kr. i 2026; 56 kr. i 2027; med helbredskort kun 25 m gratis", "25 min. baby-/varmtvandsbassin voksen + barn under 3 år 81/84 kr.; 12 klip 810/840 kr.; tillæg 24/25 kr. (2026/2027)", "Månedsabonnement hverdage 304/313 kr.; hverdage kl. 8.30–14 201/207 kr.; LUKSUS alle dage 499/514 kr. (2026/2027)", "Pensionist/studerende LUKSUS hverdage kl. 8.30–14 måned 201/207 kr., år 1.196/1.233 kr. (2026/2027)", "Babyhold 2–6/6–12 mdr. 8 uger 1.064 kr.; 1–3 år 12 uger 1.596 kr.; drop-in 145 kr. i 2026, 150 kr. i 2027", "Pensionist/studerende Flintholm hverdage kl. 8.30–14 måned 98/101 kr., år 598/617 kr. (2026/2027)", "Familieområde reservation 10 kr./person"],
      terms: ["Svømmebilletten gælder i to timer.", "Medmindre andet er angivet: 25 m og familieområdet/familiehallen. Onlinebilletter og abonnement kræver brugerprofil og armbånd (100 kr. depositum). Børneklip og årskort købes i receptionen; abonnementer fornyes automatisk og gælder max. én gang om dagen. De angivne lokale pensionist-/studerenderabatter kræver bopæl i Frederiksberg Kommune og dokumentation; efterløn giver ikke pensionistrabat. Ledsager med ledsagekort har gratis adgang uden reservation.", "Flintholm: billet kun 25 m kan bruges alle dage. Familieområdet i weekender, helligdage og skoleferier begrænset til én time (halv til halv); anbefalet reservation 10 kr./person; yderligere time kræver både ny reservation og ny svømmebillet. Flintholm-rabatkort gælder kun Flintholm."],
    },
  },
  {
    sectionId: "dk-flintholm-svoemmehal-kurbad",
    facilityId: "dk-flintholm-svoemmehal",
    website: "https://frederiksbergbadene.frederiksberg.dk/aabningstider",
    url: "https://frederiksbergbadene.frederiksberg.dk/priser",
    checkedAt: "2026-12-31T13:44:52.169Z",
    proofs: ["Se priser for Frederiksberg Svømmehal og Flintholm Svømmehal nedenfor.", "Kurbadsbilletten giver adgang til 1 time og 50 minutter i kurbadet", "Du skal være fyldt 16 år for at benytte kurbadet.", "Enkeltbillet uden saltvandsbassin/varmtvandsbassin 214 kr. Fra 1/1-27 221 kr. Enkeltbillet med saltvandsbassin/varmtvandsbassin 238 kr. Fra 1/1-27 245 kr.", "Klippekort uden saltvandsbassin/varmtvandsbassin (6 klip) 1.070 kr. Fra 1/1-27 1.105 kr.", "Som pensionist er det ikke muligt at bestille plads og købe billetter online. Dette skal ske ved fysisk fremmøde i receptionen."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Flintholm Svømmehal","Frederiksberg Badene","147","Flintholm Kurbad","Bernhard Bangs Alle 41, 2000 Frederiksberg","indoor",false],
    digest: "503e1a9cd77f5a3260706f286a6868ce866752fe453ab2de9b9e96ee12ba1a9d",
    previous: {"url": "https://frederiksbergbadene.frederiksberg.dk/priser", "checkedAt": "2026-12-31T11:15:27.779Z", "title": "Entré", "scope": "Kurbad", "prices": ["Uden saltvands- eller varmtvandsbassin 214 kr. i 2026 og 221 kr. i 2027", "Med saltvands- eller varmtvandsbassin 238 kr. i 2026 og 245 kr. i 2027"], "terms": ["Kurbadet er for gæster fra 16 år. Billetten gælder i 1 time og 50 minutter i kurbadet."]},
    offer: {
      title: "Entré",
      scope: "Kurbad",
      prices: ["Uden saltvands- eller varmtvandsbassin 214 kr. i 2026 og 221 kr. i 2027", "Med saltvands- eller varmtvandsbassin 238 kr. i 2026 og 245 kr. i 2027", "6 klip uden/med saltvands- eller varmtvandsbassin 1.070/1.190 kr. i 2026; 1.105/1.225 kr. i 2027", "Pensionist enkeltbillet uden/med bassin 179/203 kr. i 2026; 185/209 kr. i 2027", "Pensionist 6 klip uden bassin 895 kr. i 2026; 925 kr. i 2027"],
      terms: ["Kurbadet er for gæster fra 16 år. Billetten gælder i 1 time og 50 minutter i kurbadet.", "Adgang til 25 m-bassinet inden for dets åbningstid; ikke adgang til familieområdet/familiehallen. Pensionisttakst kun hverdage før kl. 15 uden for skoleferier; dokumentation og sundhedskort, køb i receptionen, ingen efterlønsrabat."],
    },
  },
  {
    sectionId: "dk-floeng-svoemmehal",
    website: "https://floengsv.dk/aabningstider-og-priser",
    url: "https://floengsv.dk/aabningstider-og-priser/priser",
    checkedAt: "2026-12-30T04:55:54.430Z",
    proofs: ["Priserne i Taastrup og Fløng Svømmehal stiger fra 1. januar 2027. Prisen for enkeltbilletter for børn og pensionister stiger 1 kr. – fra 25 til 26 kr. For voksne stiger prisen 2 kr. – fra 50 til 52 kr.","Børn (under 16 år)"],
    until: "2027-12-30T23:00:00Z",
    destination: ["Fløng Svømmehal","Høje-Taastrup Kommune","169","Fløng Svømmehal","Fløng Byvej 24, 2640 Hedehusene","indoor",false],
    digest: "33f26761cada01d0118fbc9dd68021d8aa80492db36af608389c8bc11883411b",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr. i 2026 og 52 kr. i 2027","Barn under 16 år 25 kr. i 2026 og 26 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId: "dk-forum-faaborg-svoemmehal",
    website: "https://forumfaaborg.dk/svoemmehal/",
    url: "https://forumfaaborg.dk/om-svoemmehal/",
    checkedAt: "2026-12-30T04:24:03.341Z",
    proofs: ["Priser: Voksne: 60 kr. Børn 0-14 år: 30 kr.","Har du armbånd med enten blåt medlemskab eller flex-medlemskab, kan du frit benytte svømmehallen i den offentlige åbningstid."],
    destination: ["Forum Faaborg Svømmehal","","430","Forum Faaborg Svømmehal","Sundvænget 4, 5600 Faaborg","indoor",false],
    digest: "1187734fb54003271a6645dc8741d0ce2a1ab0fc13f60e3f8eafbe6bb8e7f93d",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 60 kr.","Barn 0–14 år 30 kr."],
      terms: ["Armbånd med blåt medlemskab eller flex-medlemskab giver adgang i den offentlige åbningstid."],
    },
  },
  {
    sectionId: "dk-frankrigsgade",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/frankrigsgade",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","I weekenderne gælder grøn tid i den første morgentime i Emdrup Bad, Frankrigsgade Svømmehal, Hillerødgade Bad, Vesterbro Bad og Sundby Bad.","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Frankrigsgade Svømmehal","Københavns Kommune","101","Frankrigsgade Svømmehal","Frankrigsgade 35, 2300 København S","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."],
    },
  },
  {
    sectionId: "dk-fredericia-idraetscenter",
    website: "https://www.fic.dk/da",
    url: "https://www.fic.dk/da/svoem-leg/priser",
    checkedAt: "2026-12-30T04:57:58.730Z",
    proofs: ["Børn (0-2 år) Børn (3-14 år) Voksen (fra 15 år)","Billet til svømmehal (obligatorisk) 16 kr. 37 kr. 57 kr."],
    destination: ["Fredericia Idrætscenter","Fredericia Idrætscenter","607","Fredericia Idrætscenter","Vestre Ringvej 100, 7000 Fredericia","indoor",false],
    digest: "f1de0ccb2bb95ce84382ccfa4340f48f8fb66f279aa2ea694b18a3ba0b154d03",
    offer: {
      title: "Entré",
      scope: "Billet til svømmehallen",
      prices: ["Fra 15 år 57 kr.","Barn 3–14 år 37 kr.","Barn 0–2 år 16 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-frederiksberg-svoemmehal",
    website: "https://frederiksbergbadene.frederiksberg.dk/frederiksberg-svoemmehal",
    url: "https://frederiksbergbadene.frederiksberg.dk/priser",
    checkedAt: "2026-12-31T13:44:52.169Z",
    proofs: ["Se priser for Frederiksberg Svømmehal og Flintholm Svømmehal nedenfor.", "Svømmebilletten gælder i to timer.", "Børn (0-15 år) Enkeltbillet 41 kr. - Fra 1/1-27 42 kr.", "Voksne Ved køb i receptionen", "Enkeltbillet 72 kr. Fra 1/1-27 74 kr.", "Enkeltbillet, kun 25 meter* 54 kr. Fra 1/1-27 56 kr. 46 kr. Fra 1/1-27 47 kr. 31 kr. Fra 1/1-27 32 kr.", "Enkelt voksen + barn under 3 år 81 kr. Fra 1/1-27 84 kr.", "Månedsabonnementerne har automatisk fornyelse", "Kan benyttes alle dage i Flintholm Svømmehal og mandag-fredag i Frederiksberg Svømmehal uden for Frederiksberg Kommunes skoleferier."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Frederiksberg Svømmehal","Frederiksberg Badene","147","Frederiksberg Svømmehal","Helgesvej 29, 2000 Frederiksberg","indoor",false],
    digest: "503e1a9cd77f5a3260706f286a6868ce866752fe453ab2de9b9e96ee12ba1a9d",
    previous: {"url": "https://frederiksbergbadene.frederiksberg.dk/priser", "checkedAt": "2026-12-31T11:15:27.779Z", "title": "Entré", "scope": "Enkeltbillet i receptionen", "prices": ["Voksen 72 kr. i 2026 og 74 kr. i 2027", "Barn 0–15 år 41 kr. i 2026 og 42 kr. i 2027"], "terms": ["Svømmebilletten gælder i to timer."]},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet i receptionen",
      prices: ["Voksen 72 kr. i 2026 og 74 kr. i 2027", "Barn 0–15 år 41 kr. i 2026 og 42 kr. i 2027", "Voksen online 61 kr. i 2026; 63 kr. i 2027 (hverdage før kl. 14 uden for skoleferier 43/44 kr.)", "Kun 25 m: voksen reception 54/56 kr., online 46/47 kr., online hverdage før kl. 14 uden for skoleferier 31/32 kr. (2026/2027)", "Barn 0–15 år 12 klip 410 kr. i 2026; 420 kr. i 2027", "Pensionist bosat i Frederiksberg Kommune 54 kr. i 2026; 56 kr. i 2027; med helbredskort kun 25 m gratis", "25 min. baby-/varmtvandsbassin voksen + barn under 3 år 81/84 kr.; 12 klip 810/840 kr.; tillæg 24/25 kr. (2026/2027)", "Månedsabonnement hverdage 304/313 kr.; hverdage kl. 8.30–14 201/207 kr.; LUKSUS alle dage 499/514 kr. (2026/2027)", "Pensionist/studerende LUKSUS hverdage kl. 8.30–14 måned 201/207 kr., år 1.196/1.233 kr. (2026/2027)", "Babyhold 2–6/6–12 mdr. 8 uger 1.064 kr.; 1–3 år 12 uger 1.596 kr.; drop-in 145 kr. i 2026, 150 kr. i 2027"],
      terms: ["Svømmebilletten gælder i to timer.", "Medmindre andet er angivet: 25 m og familieområdet/familiehallen. Onlinebilletter og abonnement kræver brugerprofil og armbånd (100 kr. depositum). Børneklip og årskort købes i receptionen; abonnementer fornyes automatisk og gælder max. én gang om dagen. De angivne lokale pensionist-/studerenderabatter kræver bopæl i Frederiksberg Kommune og dokumentation; efterløn giver ikke pensionistrabat. Ledsager med ledsagekort har gratis adgang uden reservation.", "Frederiksberg: billet kun 25 m kan bruges mandag–fredag uden for kommunens skoleferier. LUKSUS omfatter luksusomklædning i åbningstiden."],
    },
  },
  {
    sectionId: "dk-frederiksberg-svoemmehal-kurbad",
    facilityId: "dk-frederiksberg-svoemmehal",
    website: "https://frederiksbergbadene.frederiksberg.dk/wellness-og-saunagus-2",
    url: "https://frederiksbergbadene.frederiksberg.dk/priser",
    checkedAt: "2026-12-31T13:44:52.169Z",
    proofs: ["Se priser for Frederiksberg Svømmehal og Flintholm Svømmehal nedenfor.", "Kurbadsbilletten giver adgang til 1 time og 50 minutter i kurbadet", "Du skal være fyldt 16 år for at benytte kurbadet.", "Enkeltbillet uden saltvandsbassin/varmtvandsbassin 214 kr. Fra 1/1-27 221 kr. Enkeltbillet med saltvandsbassin/varmtvandsbassin 238 kr. Fra 1/1-27 245 kr.", "Klippekort uden saltvandsbassin/varmtvandsbassin (6 klip) 1.070 kr. Fra 1/1-27 1.105 kr.", "Som pensionist er det ikke muligt at bestille plads og købe billetter online. Dette skal ske ved fysisk fremmøde i receptionen.", "Voksne og pensionister Enkeltbillet 195 kr. Fra 1/1-27 201 kr.", "Voksne og pensionister Enkeltbillet 145 kr. Pr. 1/1-27 150 kr."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Frederiksberg Svømmehal","Frederiksberg Badene","147","Frederiksberg Kurbad","Helgesvej 29, 2000 Frederiksberg","indoor",false],
    digest: "503e1a9cd77f5a3260706f286a6868ce866752fe453ab2de9b9e96ee12ba1a9d",
    previous: {"url": "https://frederiksbergbadene.frederiksberg.dk/priser", "checkedAt": "2026-12-31T11:15:27.779Z", "title": "Entré", "scope": "Kurbad", "prices": ["Uden saltvands- eller varmtvandsbassin 214 kr. i 2026 og 221 kr. i 2027", "Med saltvands- eller varmtvandsbassin 238 kr. i 2026 og 245 kr. i 2027"], "terms": ["Kurbadet er for gæster fra 16 år. Billetten gælder i 1 time og 50 minutter i kurbadet."]},
    offer: {
      title: "Entré",
      scope: "Kurbad",
      prices: ["Uden saltvands- eller varmtvandsbassin 214 kr. i 2026 og 221 kr. i 2027", "Med saltvands- eller varmtvandsbassin 238 kr. i 2026 og 245 kr. i 2027", "6 klip uden/med saltvands- eller varmtvandsbassin 1.070/1.190 kr. i 2026; 1.105/1.225 kr. i 2027", "Pensionist enkeltbillet uden/med bassin 179/203 kr. i 2026; 185/209 kr. i 2027", "Pensionist 6 klip uden bassin / med saltvandsbassin 895/1.015 kr. i 2026; 925/1.045 kr. i 2027", "Gus-gus-gus (65 min., 3 gus) 195 kr. i 2026; 201 kr. i 2027", "Floating (25 min.) 145 kr. i 2026; 150 kr. i 2027"],
      terms: ["Kurbadet er for gæster fra 16 år. Billetten gælder i 1 time og 50 minutter i kurbadet.", "Adgang til 25 m-bassinet inden for dets åbningstid; ikke adgang til familieområdet/familiehallen. Pensionisttakst kun hverdage før kl. 15 uden for skoleferier; dokumentation og sundhedskort, køb i receptionen, ingen efterlønsrabat.", "Frederiksberg Kurbad: luksusomklædning inkluderet inden for dens åbningstid; gus-gus-gus er 16+ og kun online; floating er 16+."],
    },
  },
  {
    sectionId: "dk-frederikshavn-svoemmehal",
    website: "https://svommehal.frederikshavn.dk/",
    url: "https://svommehal.frederikshavn.dk/priser/",
    checkedAt: "2026-12-31T11:05:52.032Z",
    proofs: ["Voksen Enkeltbillet: 66,-","Barn (under 16 år) Enkeltbillet: 40,-","Børn under 1 år Enkeltbillet: Gratis",
      "Morgenbadning (ankomst før kl. 09:00) Enkeltbillet: 40,-",
      "Barn Billigbillet* Enkeltbillet: 25,-","Voksen Billigbillet* Enkeltbillet: 45,-",
      "Billigbilletten kan ikke benyttes i weekender, skoleferier eller på helligdage."],
    previous: {url:"https://svommehal.frederikshavn.dk/priser/",checkedAt:"2026-12-30T09:46:15.320Z",
      title:"Entré",scope:"Enkeltbillet",prices:["Voksen 64 kr.","Barn under 16 år 38 kr.","Børn under 1 år gratis"],terms:[]},
    destination: ["Frederikshavn Svømmehal","","813","Frederikshavn Svømmehal","Parallelvej 8, 9900 Frederikshavn","indoor",false],
    digest: "7b16b3f7f604f5b6a06944ee7a505c2be55c47f8ebe3c0290dc49d5333e14eef",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet – aktuelt offentliggjorte priser",
      prices: ["Voksen 66 kr.","Barn under 16 år 40 kr.","Børn under 1 år gratis",
        "Morgenbadning (ankomst før kl. 9) 40 kr.","Billigbillet voksen 45 kr., barn 25 kr.",
        "Tilskuerbillet (kun voksen i følge med børn) 40 kr."],
      terms: ["Billigbillet 1. september–31. maj: hverdage kl. 9–14 samt tirsdag og torsdag kl. 9–21.",
        "Billigbillet 1. juni–31. august: hverdage kl. 9–14; aldrig i weekender, skoleferier eller på helligdage.",
        "Entré inkluderer svømmehal, fitness, sauna og dampbad. Saunagus/vandaerobic er tilkøb 15 kr.; infrarød sauna 30 min. 25 kr.",
        "Tjek reservationer i bassinerne før besøg; nogle skabe kræver 20 kr. i pant."],
    },
  },
  {
    sectionId: "dk-frederikssund-svoemmehal",
    website: "https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider",
    url: "https://idraet.frederikssund.dk/Svoemmehaller/Koeb-Billet",
    checkedAt: "2026-12-30T04:57:57.450Z",
    proofs: ["Priser markeret med * er gældende fra 1/1-2027 Enkeltbillet Frederikssund Slangerup Voksen (16-64 år) 62,- / (64,-)* 45,- / (47,-)* Barn (0-15 år) 31,- / (32,-)* 23,- / (24,-)* Pensionist (+65 år)* 31,- / (32,-)* 23,- / (24,-)*"],
    until: "2026-12-31T23:00:00Z",
    destination: ["Frederikssund Svømmehal","Frederikssund Idrætsanlæg","250","Frederikssund Svømmehal","Kornvænget 2c, 3600 Frederikssund","indoor",false],
    digest: "ab1af4fdbe285dedb3c4040f910138b827c8c0c314aeaf10c97df0abaf388bd5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["16–64 år 62 kr. i 2026 og 64 kr. i 2027","Barn 0–15 år eller pensionist fra 65 år 31 kr. i 2026 og 32 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId: "dk-frederiksvaerk-svoemmehal",
    website: "https://halsnaes.dk/fritid/idraetshaller/svoemmehal",
    url: "https://svoemmehal.halsnaes.dk/aabningstider-og-priser",
    checkedAt: "2026-12-30T04:58:42.493Z",
    proofs: ["Voksen Barn 0-17 år pensionist/ Studerende Enkelbillet 55 kr. 20 kr. 30 kr."],
    destination: ["Frederiksværk Svømmehal","","260","Frederiksværk Svømmehal","Sportsvej 5C, 3300 Frederiksværk","indoor",false],
    digest: "d5783914d70b9fed702309cb6a071ebbeaad087f100bf73314669b814329f2ec",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 0–17 år 20 kr.","Pensionist eller studerende 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-fyrtaarn-tommerup-svoemmehal",
    url: "https://fyrtaarntommerup.dk/svoem-leg/",
    checkedAt: "2026-12-30T04:21:56.018Z",
    proofs: ["Barn (0 – 2 år) kr. 25,- Barn (til og med 15 år) kr. 35,- Voksen (fra 16 år) kr. 50,- Pensionist kr. 40,-"],
    destination: ["Fyrtårn Tommerup Svømmehal","Fyrtårn Tommerup","420","Fyrtårn Tommerup Svømmehal","Tallerupvej 85, 5690 Tommerup","indoor",false],
    digest: "a669b92c18c555718a53706a8c516845bac213a0e3954a76a0503dead2c69651",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 50 kr.","Barn 3–15 år 35 kr.","Barn 0–2 år 25 kr.","Pensionist 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-ganloese-friluftsbad",
    url: "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/ganloese-friluftsbad",
    checkedAt: "2026-12-30T04:21:38.964Z",
    proofs: ["Børn u/16 år 30.- 292.- Unge og voksne 46.- 467.- Pensionister 30.- 292.-"],
    destination: ["Ganløse Friluftsbad","Egedal Kommune","240","Ganløse Friluftsbad",null,"outdoor",false],
    digest: "86638fae100dfbe1b7d25c8e215640e8551edc9aa035921a059841f98ec00c46",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Unge og voksne 46 kr.","Barn under 16 år eller pensionist 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-gellerupbadet",
    website: "https://vigirbyenpuls.dk/svoemmehaller/gellerupbadet/",
    url: "https://vigirbyenpuls.dk/svoemmehaller/gellerupbadet/priser",
    checkedAt: "2026-12-31T09:42:00.000Z",
    until: "2026-12-31T23:00:00Z",
    destination: ["Gellerupbadet","Aarhus Kommune","751","Gellerupbadet","Dortesvej 43, 8220 Brabrand","indoor",false],
    digest: "c6a3a52c76c86079664b36b66ee2131420e3fabf81c9c30c518b943527c7ab61",
    proofs: ["Du kan vælge mellem forskellige billettyper, når du skal besøge Gellerupbadet.",
      "Priser (gældende fra 1. januar 2025) Fra 1. januar 2027 træder der nye priser i kraft.",
      "Børn til og med 2 år kommer gratis i svømmehallen ifølge en betalende voksen.",
      "Enkeltbillet Barn (3-14 år) 31 kr. Ung (15-25 år) 36 kr. Voksen (26-66 år) 57 kr. Senior (fra 67 år inkl. førtidspensionister) 36 kr.",
      "Vi tager imod kortbetaling og MobilePay.",
      "Børn fra 8-14 år skal have et svømmepas for at komme i Gellerupbadet uden en voksen."],
    offer: {
      title:"Entré",scope:"Enkeltbillet til og med 31. december 2026",
      prices:["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],
      terms:["Kortbetaling og MobilePay.","Børn under 8 år skal være sammen med en voksen, også i bassinerne.","8–14-årige skal have svømmepas for at besøge badet alene."],
    },
  },
  {
    sectionId: "dk-gellerupbadet",
    website: "https://vigirbyenpuls.dk/svoemmehaller/gellerupbadet/",
    previous: {url:"https://vigirbyenpuls.dk/svoemmehaller/gellerupbadet/priser",checkedAt:"2026-12-31T09:42:00.000Z",title:"Entré",scope:"Enkeltbillet til og med 31. december 2026",
      prices:["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],
      terms:["Kortbetaling og MobilePay.","Børn under 8 år skal være sammen med en voksen, også i bassinerne.","8–14-årige skal have svømmepas for at besøge badet alene."]},
    url: "https://vigirbyenpuls.dk/nyheder/2026/priser-pr-1-januar-2027",
    checkedAt: "2026-12-30T05:14:24.822Z",
    proofs: ["Fra 1. januar 2027 træder de nye priser i kraft.","Enkeltbillet Barn (3-14 år) 32 kr. Ung (15-25 år) 38 kr. Voksen (26-66 år) 60 kr. Senior (fra 67 år inkl. førtidspensionister) 38 kr."],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Gellerupbadet","Aarhus Kommune","751","Gellerupbadet","Dortesvej 43, 8220 Brabrand","indoor",false],
    digest: "3aa2c23de7c4639bced2a0fb20d5711c28858dada6c36496ea2e144997fa0513",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet fra 1. januar 2027",
      prices: ["Voksen 26–66 år 60 kr.","Ung 15–25 år 38 kr.","Barn 3–14 år 32 kr.","Senior fra 67 år eller førtidspensionist 38 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-gladsaxe-friluftsbad",
    facilityId: "dk-gladsaxe-svoemmehal",
    url: "https://idraet.gladsaxe.dk/aktiviteter/friluftsbadet",
    checkedAt: "2026-12-31T13:32:58.328Z",
    previous:{url:"https://idraet.gladsaxe.dk/aktiviteter/friluftsbadet",checkedAt:"2026-12-31T07:46:17.990Z",title:"Entré",scope:"Vinterbadning fra 1. oktober 2026 til 1. april 2027",
      prices:["Sæsonabonnement 250 kr.","Personlig adgangsbrik 150 kr. eller adgangsarmbånd 200 kr."],terms:["Til saunaen skal du både have abonnement og din egen adgangsbrik eller dit eget armbånd. Brik og armbånd betales én gang."]},
    proofs: ["Sæsonabonnement Vinterbadning 250 kr. (for sæsonen 1. oktober 2026 til 1. april 2027).","Alle, der benytter saunaen skal desuden have deres egen adgangsbrik eller -armbånd. En adgangsbrik koster 150 kroner (engangsbeløb). Køb adgangsbrik. Et adgangsarmbånd koster 200 kroner (engangsbeløb).","I vinterbadesæsonen tilbyder vi også saunagus udendørs i saunaen ved Gladsaxe Friluftsbad. Pris 100 kr. pr. person. 800 kr. for 10-turskort."],
    until: "2027-03-30T22:00:00Z",
    destination: ["Gladsaxe Svømmehal","Gladsaxe Idrætsanlæg","159","Gladsaxe Friluftsbad","Vandtårnsvej 55, 2860 Søborg","outdoor",false],
    digest: "86b05b4223669730673b942c65547486abde268f7a148db8deda44a196f5e19c",
    offer: {
      title: "Entré",
      scope: "Vinterbadning fra 1. oktober 2026 til 1. april 2027",
      prices: ["Sæsonabonnement 250 kr.","Personlig adgangsbrik 150 kr. eller adgangsarmbånd 200 kr.","Saunagus 100 kr.; 10-turskort 800 kr."],
      terms: ["Til saunaen skal du både have abonnement og din egen adgangsbrik eller dit eget armbånd. Brik og armbånd betales én gang.","Saunagus foregår på særskilte tider og kræver tilmelding."],
    },
  },
  {
    sectionId: "dk-gladsaxe-svoemmehal",
    website: "https://idraet.gladsaxe.dk/idraetsanlaeg/gladsaxe-svoemmehal/aabningstider-for-gladsaxe-svoemmehal",
    url: "https://idraet.gladsaxe.dk/idraetsanlaeg/gladsaxe-svoemmehal/priser-for-gladsaxe-svoemmehal",
    checkedAt: "2026-12-31T13:32:10.923Z",
    previous:{"url": "https://idraet.gladsaxe.dk/idraetsanlaeg/gladsaxe-svoemmehal/priser-for-gladsaxe-svoemmehal", "checkedAt": "2026-12-30T19:46:17.387Z", "title": "Entré", "scope": "Dagsbillet", "prices": ["Fra 16 år 52 kr.", "Barn under 16 år, pensionist eller studerende 26 kr."], "terms": []},
    proofs: ["Dagsbillet Barn (under 16 år)/ Pensionist / Studerende 26 kr. Dagsbillet Voksen (fra 16 år) 52 kr.","10-turskort Barn (under 16 år)/ Pensionist/ Studerende 180 kr. 10-turskort Voksen 360 kr.","1 månedsabonnement (løbende fornyelse) Barn (under 16 år)/ Pensionist/ Studerende 150 kr. 1 månedsabonnement (løbende fornyelse) Voksen 300 kr.","12 måneder Efterlønsmodtagere 1.775 kr. 12 måneder Voksen 2.250 kr. 12 måneder Familie (fire personer på samme adresse, to børn under 16 år og to voksne) 4.200 kr."],
    destination: ["Gladsaxe Svømmehal","Gladsaxe Idrætsanlæg","159","Gladsaxe Svømmehal","Vandtårnsvej 55, 2860 Søborg","indoor",false],
    digest: "54f0d2ea4c22d5b83f7604ec948653b4a5cbbd9ecd7986e5eaabbb221d3f6a55",
    offer: {
      title: "Entré",
      scope: "Dagsbillet",
      prices: ["Fra 16 år 52 kr.", "Barn under 16 år, pensionist eller studerende 26 kr.", "10 ture voksen/reduceret 360/180 kr.", "10 ture voksen+barn 540 kr.; voksen+to børn 720 kr.", "1 måned voksen 360 kr., barn/pensionist/studerende 180 kr.", "Løbende månedsabonnement voksen/reduceret 300/150 kr.", "12 måneder voksen/reduceret 2.250/1.325 kr.; efterlønsmodtager 1.775 kr.", "12 måneder familie 4.200 kr."],
      terms: ["Reduceret takst: barn under 16 år, pensionist eller studerende; 1-månedskortet angives særskilt som barn op til 16 år. Gyldigt ID og relevant dokumentation kræves.", "Dagsbillet kræver ikke køb af armbånd; øvrige kort kræver personligt armbånd til 50 kr. i engangsbetaling.", "Med ledsagerkort er ledsager gratis; egen entré betales.", "Årskort familie: to voksne og to børn under 16 år på samme adresse."],
    },
  },
  {
    sectionId: "dk-great-northern",
    url: "https://greatnorthern.dk/en/spa/aqua-spa/",
    checkedAt: "2026-12-31T11:22:44.269Z",
    proofs: ["From DKK 525per person Aqua Spa – 07:00–09:30","From DKK 525per person Aqua Spa – 10:00–12:30",
      "From DKK 575per person Aqua Spa – 13:00–16:00","From DKK 575per person Aqua Spa – 16:30–19:30",
      "From DKK 575per person Aqua Spa – 20:00–23:00","the age limit is min. 18 years"],
    destination: ["Great Northern Aqua Spa","Great Northern","440","Great Northern Aqua Spa","Great Northern Avenue 1, 5300 Kerteminde","indoor",false],
    digest: "f7dc6cd2720dde6beb71bbf96557be0c8f97aa627e7698284a56566d8cc8c68b",
    previous: {url:"https://greatnorthern.dk/en/spa/aqua-spa/",checkedAt:"2026-12-31T05:45:05.691Z",
      title:"Admission",scope:"Aqua Spa, 07:00–09:30",prices:["From DKK 525 per person"],terms:[]},
    offer: {
      title: "Entré",
      scope: "Aqua Spa – booket tid, pris fra",
      prices: ["07.00–09.30 fra 525 kr. pr. person","10.00–12.30 fra 525 kr. pr. person",
        "13.00–16.00 fra 575 kr. pr. person","16.30–19.30 fra 575 kr. pr. person","20.00–23.00 fra 575 kr. pr. person"],
      terms: ["Minimum 18 år, højst 30 gæster pr. tidsrum. Se ledige tider, datoer og aktuel pris ved booking.",
        "Badekåbe, håndklæde, slippers og personlig daybed er inkluderet. Tidsrummene er tilbud, ikke garanterede daglige åbningstider."],
    },
  },
  {
    sectionId: "dk-greve-svoemmehal",
    website: "https://gsh.dk/",
    url: "https://gsh.dk/gaester/priser",
    checkedAt: "2026-12-30T04:23:23.230Z",
    until:"2026-12-31T23:00:00Z",
    proofs: ["Priser gældende pr. 1. januar 2026 Weekend/ferie: Enkeltbillet voksen: 68 kr. Enkeltbillet senior: 34 kr. Enkeltbillet barn: 34 kr.","Voksne (fra 16 år) Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 78 kr.","Pensionister (fra 67 år) Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 39 kr.","Børn (op til 16 år) Svømmehal Enkeltbillet 39 kr.","Studerende Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 51 kr.","Studierabat opnås kun mod forevisning af gyldigt studiekort."],
    previous: {"title":"Offentlig svømning","scope":"2026-priser","url":"https://gsh.dk/gaester/priser","checkedAt":"2026-12-11T11:36:00.000Z","prices":["Voksen fra 16 år 78 DKK; 68 DKK i weekender og ferier.","Barn 39 DKK; 34 DKK i weekender og ferier."],"terms":["100 DKK i depositum ved de angivne periodekort og klippekort til motionscentret, ikke ved almindelig enkeltbillet til svømmehallen."]},
    destination: ["Greve Svømmehal","","253","Greve Svømmehal","Jørgen Bachs Plads 1, 2670 Greve","indoor",false],
    digest: "6c59dc1094798f8e8a63e9dbf7550b0b4c6de474ee007f50313fabae7a6998e2",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet til svømmehallen",
      prices: ["Voksen fra 16 år 78 kr.","Børn under 16 år og pensionister fra 67 år 39 kr.","Studerende med gyldigt studiekort 51 kr.","I weekender og ferier betaler voksne 68 kr. og børn og seniorer 34 kr."],
      terms: [],
    },
  },
  {
    sectionId:"dk-greve-svoemmehal",website:"https://gsh.dk/",url:"https://gsh.dk/gaester/priser",
    checkedAt:"2026-12-31T14:25:29.284Z",from:"2026-12-31T23:00:00Z",until:"2027-12-31T23:00:00Z",
    destination:["Greve Svømmehal","","253","Greve Svømmehal","Jørgen Bachs Plads 1, 2670 Greve","indoor",false],
    digest:"00792b2ba19662069d70a168e6f6ef3683e535ea51928f156ec34a54427e6b2c",
    previous:{url:"https://gsh.dk/gaester/priser",checkedAt:"2026-12-30T04:23:23.230Z",title:"Entré",scope:"Enkeltbillet til svømmehallen",
      prices:["Voksen fra 16 år 78 kr.","Børn under 16 år og pensionister fra 67 år 39 kr.","Studerende med gyldigt studiekort 51 kr.",
        "I weekender og ferier betaler voksne 68 kr. og børn og seniorer 34 kr."],terms:[]},
    proofs:["Priser gældende pr. 1. januar 2027 Weekend/ferie: Enkeltbillet voksen: 70 kr. Enkeltbillet senior: 35 kr. Enkeltbillet barn: 35 kr.",
      "Familiebillet: 1 voksen og 2 børn: 121 kr. 1 voksen og 3 børn: 152 kr. 2 voksne og 2 børn: 179 kr. 2 voksne og 3 børn: 210 kr.",
      "Voksne (fra 16 år) Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 80 kr.",
      "Pensionister (fra 67 år) Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 40 kr.",
      "Studerende Svømmehal Motionscenter (min. 15 år) Svømmehal inkl. motionscenter Enkeltbillet 52 kr.",
      "Børn (op til 16 år) Svømmehal Enkeltbillet 40 kr.","Ledsagere fra skoler og institutioner samt påkrævede hjælpere for handicappede har gratis adgang.",
      "5-turskort 298 kr. 298 kr. 450 kr. 10-turskort 595 kr. 595 kr. 900 kr.","Månedskort 595 kr. 595 kr. 900 kr. 3-månederskort 1.240 kr. 1.240 kr. 1.895 kr. ½ årskort 2.130 kr. 2.130 kr. 3.250 kr. Årskort 3.529 kr. 3.529 kr. 5.387 kr.",
      "5-turskort 143 kr. 10-turskort 285 kr. Månedskort 285 kr. 3-månederskort 605 kr. ½ årskort 1.035 kr. Årskort 1.770 kr.","Månedskort 425 kr. 425 kr. 650 kr.","Klippekort er gyldige i 2 år. Resterende klip refunderes ikke. Klippekort kan ikke deles. Adgang én gang dagligt på periodekort."],
    offer:{title:"Entré",scope:"Billetter og kort til svømmehallen fra 1. januar 2027",
      prices:["Voksen fra 16 år 80 kr.","Barn under 16 år eller pensionist fra 67 år 40 kr.",
        "Studerende med gyldigt studiekort 52 kr.","Weekend/ferie: voksen 70 kr., senior eller barn 35 kr.",
        "Weekend/ferie familiebillet 1 voksen + 2 børn 121 kr.","Weekend/ferie familiebillet 1 voksen + 3 børn 152 kr.",
        "Weekend/ferie familiebillet 2 voksne + 2 børn 179 kr.","Weekend/ferie familiebillet 2 voksne + 3 børn 210 kr.",
        "Voksen 5 ture 298 kr., 10 ture 595 kr., månedskort 595 kr.","Voksen 3 måneder 1.240 kr., halvår 2.130 kr., år 3.529 kr.",
        "Barn eller pensionist 5 ture 143 kr., 10 ture 285 kr., månedskort 285 kr.","Barn eller pensionist 3 måneder 605 kr., halvår 1.035 kr., år 1.770 kr.",
        "Studerende månedskort 425 kr.","Sauna og bad 40 kr."],
      terms:["Børn under 8 år skal følges af en badende voksen. Påkrævede hjælpere for handicappede har gratis adgang.",
        "Studierabat kræver gyldigt studiekort; der er ikke angivet en særskilt weekend/ferie-studiepris.",
        "Depositum 100 kr. på periodekort og klippekort til motionscenter – ikke almindelig svømmebillet.",
        "Klippekort gælder i 2 år, kan ikke deles, og restklip refunderes ikke. Periodekort giver én adgang dagligt og lukkedage refunderes ikke."]},
  },

  {
    sectionId: "dk-gribskov-svoemmehal",
    website: "https://xn--gribskovsvm-pgb.dk/",
    url: "https://xn--gribskovsvm-pgb.dk/billetter-and-priser",
    checkedAt: "2026-12-30T04:57:50.543Z",
    proofs: ["Billetprisen er inkl. opbevaringsskab med nøgle. Billetpriser Voksen: 57 kr. Barn til og med 15 år: 36 kr."],
    destination: ["Gribskov Svømmehal","","270","Gribskov Svømmehal","Boagervej 26, 3200 Helsinge","indoor",false],
    digest: "160e2f36de0b6ab21fc0f4758fdd8259aacb69f9a28331b0fd399d801130c2e5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 57 kr.","Barn til og med 15 år 36 kr."],
      terms: ["Et skab med nøgle er inkluderet."],
    },
  },
  {
    sectionId: "dk-griffen",
    url: "https://bornholmhotels.dk/griffen-spa-hotel/spa-wellness/priser/",
    checkedAt: "2026-12-30T04:21:56.359Z",
    proofs: ["Ikke-overnattende gæster 3 timer 350,-","Din spatid er gyldig i 3 timer fra ankomst","Du skal være fyldt 16 år for at kunne besøge spaen.","kan du booke en tid ved at kontakte os"],
    previous: {"title":"Griffen – dagsbesøg i spaen","scope":"Bestilt spaadgang uden overnatning","url":"https://bornholmhotels.dk/griffen-spa-hotel/spa-wellness/priser/","checkedAt":"2026-12-11T11:13:00.000Z","prices":["Ikke-overnattende gæster: 350 DKK pr. person for tre timer."],"terms":["16 år eller ældre. Bestil en spatid direkte hos hotellet. Tiden gælder fra ankomst; spaadgang og behandlinger bestilles separat."]},
    destination: ["Griffen Spa","Bornholm Hotels","400","Griffen Spa","Ndr. Kystvej 34, 3700 Rønne","indoor",true],
    digest: "b9d40ddaf2f81cad42dc7ed1539c1edda2fb08d69ae1ff97166cca924ce6b969",
    offer: {
      title: "Entré",
      scope: "Dagspa",
      prices: ["Spa uden overnatning 350 kr. pr. person"],
      terms: ["Bestil tid hos hotellet. Adgangen gælder i 3 timer fra ankomst.","Du skal være fyldt 16 år."],
    },
  },
  {
    sectionId: "dk-grindsted-svoemmehal",
    website: "https://www.magion.dk/svoemmehallen/",
    url: "https://www.magion.dk/svoemmehallen/priser-klippekort-og-medlemskaber/",
    checkedAt: "2027-01-01T04:20:13.468Z",
    proofs: ["svømmehallen købes i svømmehallen ved livredderen. Baby 0-1 år: Gratis Barn 2-15 år*: 30 kr. eller 1 klip Voksen fra 16 år: 60 kr.", "Børn under 8 år skal være ifølge med en voksen", "10 klip: 245 kr.* 30 klip: 600 kr. 50 klip: 775 kr. Klippekort er gyldige i 3 år fra købsdato.", "Til morgensvømmere har vi følgende medlemskaber: 1/2 år barn: 700,- 1/2 år voksen: 1400,-"],
    destination: ["Grindsted Svømmehal","","530","Grindsted Svømmehal","Tinghusgade 11A, 7200 Grindsted","indoor",false],
    digest: "576d2d60af60d2984c3ca1d354576b98a1cc17cdee7fb8e05ea0367bfb4b27ba",
    previous: {"url": "https://www.magion.dk/svoemmehallen/priser-klippekort-og-medlemskaber/", "checkedAt": "2026-12-31T02:16:40.949Z", "title": "Entré", "scope": "Enkeltbillet", "prices": ["Voksen fra 16 år 60 kr.", "Børn 2–15 år 30 kr.", "Børn 0–1 år gratis"], "terms": ["Køb billet hos livredderen. Børn under 8 år skal følges med en voksen."]},
    // The precise seed receipt repeats the same published single-ticket price.
    // Replace both only if the complete two-row legacy set matches exactly.
    exactPreviousSet: true,
    previousAlternatives: [{
      url: "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/",
      checkedAt: "2026-12-11T12:00:00.000Z",
      title: "Entré",
      scope: "Voksen fra 16år 60kr; barn 2-15 30kr; baby 0-1 gratis; tickets at lifeguard",
      prices: ["Voksen: 60 kr"],
      terms: [],
    }],
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen fra 16 år 60 kr.", "Børn 2–15 år 30 kr.", "Børn 0–1 år gratis", "MAGION ALL 10/30/50 klip 245/600/775 kr.", "Morgensvømning ½ år barn 700 kr., voksen 1.400 kr."],
      terms: ["Køb billet hos livredderen. Børn under 8 år skal følges med en voksen.", "Voksen fra 16 år bruger 2 klip; barn 2–15 år bruger 1 klip. Klippekort gælder i tre år fra køb og kan også bruges til babysvømning, holdtræning, fitness, sportsbooking og padel; klipforbrug afhænger af aktiviteten."],
    },
  },
  {
    sectionId: "dk-gudhjem-svoemmehal",
    website: "https://gudhjemsvoemmehal.dk/",
    url: "https://gudhjemsvoemmehal.dk/priser/",
    checkedAt: "2026-12-30T04:23:38.822Z",
    proofs: ["Priser pr. 1/1-2025 Voksen (fyldt 15 år) Børn (3-14 år) Pensionist (gælder kun i pensionist-timerne) Entré Kr. 50,- Kr. 35,- Kr. 40,-"],
    previous: {"url":"https://gudhjemsvoemmehal.dk/priser/","checkedAt":"2026-12-11T10:59:00.000Z","title":"Entré til svømmehallen","scope":"Offentlig svømning","prices":["Voksen fra 15 år 50 DKK.","Barn 3–14 år 35 DKK. Under 3 år gratis med en voksen."],"terms":["Børn skal være under opsyn. Pensionistprisen gælder kun i pensionisttimerne."]},
    destination: ["Gudhjem Svømmehal","","400","Gudhjem Svømmehal","Sportsvænget 16, 3760 Gudhjem","indoor",false],
    digest: "237d6c8bf30e19fff4aca7a4116c42ef72bf92a7c069f9ccd596d48ed669d9cb",
    offer: {
      title: "Entré",
      scope: "Priser fra 1. januar 2025",
      prices: ["Fra 15 år 50 kr.","Barn 3–14 år 35 kr.","Pensionist i pensionisttimerne 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-gudskov-svoemmehal-fyzfit",
    website: "https://fyzfit.dk/svoemning/",
    url: "https://fyzfit.dk/prisliste/",
    checkedAt: "2026-12-30T04:58:22.695Z",
    proofs: ["Svømning: Enkeltbillet 60,- 10-turskort 550,-"],
    destination: ["Gudskov Svømmehal · FyzFit","FyzFit Spa & Wellness","480","Gudskov Svømmehal · FyzFit","Grusgyden 66, 5450 Otterup","indoor",false],
    digest: "b76b19822d55ad1fa74b78199bab5ccdd923b4056ca324046c7bbaab22c489dc",
    offer: {
      title: "Entré",
      scope: "Svømning",
      prices: ["60 kr. pr. billet"],
      terms: [],
    },
  },
  {
    sectionId: "dk-haarby-svoemmehal",
    website: "https://haarby-hallerne.dk/",
    url: "https://haarby-hallerne.dk/svoemmehal.aspx",
    checkedAt: "2026-12-30T04:23:35.614Z",
    proofs: ["Priser (engangsbillet) Voksen 50,00 kr. Pensionist (fra 65 år) 36,00 kr. Børn (4-17 år) 36,00 kr."],
    destination: ["Haarby Svømmehal","","420","Haarby Svømmehal","Svinget 1, 5683 Haarby","indoor",false],
    digest: "d0b922ad868ec438da72a17f681de3bad7bfb10c6d8151adc0b27fdb2da38992",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Pensionist fra 65 år eller barn 4–17 år 36 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-haderslev-svoemmehal",
    url: "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",
    checkedAt: "2026-12-31T14:11:11.257Z",
    proofs: ["Priser Enkelt billet barn 20 kr. Enkelt billet voksen 30 kr. 10 turs kort barn 150 kr. 10 turs kort voksen 250 kr.", "I skolernes ferieperioder er der ikke offentlig svømning i Haderslev Svømmehal.", "Lejeprisen for Haderslev Svømmehal er 1133 kr. pr. time."],
    destination: ["Haderslev Svømmehal","Haderslev Idrætscenter","510","Haderslev Svømmehal","Clausensvej 1, 6100 Haderslev","indoor",false],
    digest: "ac8a48ce58ad9fdf20bbab41e4ebdc89e7b127ca9a87f27b06dc498a4e4b25af",
    previous: {url:"https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",checkedAt:"2026-12-30T18:16:03.404Z",title:"Entré",scope:"Enkeltbillet",prices:["Voksen 30 kr.","Barn 20 kr."],terms:[]},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 30 kr.","Barn 20 kr.","10 ture voksen 250 kr., barn 150 kr."],
      terms: ["Billetter købes ved indgangen i kælderen på sydsiden; ingen offentlig svømning i skolernes ferier. Privat virksomhed/institution kan efter aftale leje hallen ved overkapacitet (1.133 kr./time), særskilt fra offentlig svømning."],
    },
  },
  {
    // The operator's current price table changed. The time below is the
    // observed edition, not an asserted tariff effective date.
    sectionId: "dk-hammel-svoemmehal",
    url: "https://hichammel.dk/svoemmehal/",
    checkedAt: "2026-12-31T19:25:41.249Z",
    proofs: [
      "Priser Enkeltbillet Voksen 55 kr. Barn/Senior 45 kr. (Barn u/16)",
      "Klippekort Voksen, 12 klip – 550 kr. Barn/Senior, 12 klip – 450 kr. ( Barn u/16, Senior 65+)",
      "O.B.S. Papir klippekort udløber d. 01/03-2025, kan ombyttes til magnet klippekort i kiosken eller på kontoret.",
      "Årskort/Sæsonkort Sæsonkort ½ år, kr. 1.485,- , Senior kr. 1.190,- Sæsonkort 1/1 år, kr. 2.200,- , Senior kr. 1.815,-",
      "Kortet kan afhentes i svømmehallen, dagen efter dit køb!",
      "Børn under 11 år skal være ledsaget af en voksen.",
    ],
    previous: {url:"https://hichammel.dk/svoemmehal/",checkedAt:"2026-12-30T19:15:20.897Z",
      title:"Entré",scope:"Enkeltbillet",prices:["Voksen 50 kr.","Barn under 16 år eller senior 40 kr."],terms:[]},
    previousAlternatives: [{url:"https://hichammel.dk/svoemmehal/",checkedAt:"2026-12-11T12:00:00.000Z",
      title:"Entré",scope:"Enkeltbillet Voksen 50 kr.; Barn/Senior 40 kr.",prices:["Voksen: 50 kr"],terms:[]}],
    destination: ["Hammel Svømmehal","","710","Hammel Svømmehal","Thorsvej 4, 8450 Hammel","indoor",false],
    digest: "16d4086afa7b41cd8e8ed0b8d0625eb9ffa811aa3dd04be532e32a2b62d0f5b8",
    offer: {
      title: "Entré",
      scope: "Operatørens aktuelt viste svømmehalstakster",
      prices: ["Voksen 55 kr.","Barn under 16 år eller senior 45 kr.",
        "12 klip voksen 550 kr.; barn under 16 år eller senior fra 65 år 450 kr.",
        "Sæsonkort ½ år 1.485 kr.; senior 1.190 kr.","Sæsonkort 1 år 2.200 kr.; senior 1.815 kr."],
      terms: ["Børn under 11 år skal ledsages af en voksen. Operatøren angiver senior 65+ i klippekorttabellen.",
        "Sæsonkort kan købes online og afhentes i svømmehallen dagen efter køb.",
        "Operatøren angiver, at papirklippekort udløb 1. marts 2025 og kan ombyttes til magnetkort i kiosken eller på kontoret. Prissiden oplyser ikke en ny ikrafttrædelsesdato."],
    },
  },
  {
    sectionId: "dk-hammel-svoemmehal",
    url: "https://hichammel.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:21:56.619Z",
    // Superseded as evidence by the later directly observed price table.
    until: "2026-12-31T19:25:41.249Z",
    proofs: ["Priser Enkeltbillet Voksen 50 kr. Barn/Senior 40 kr. (Barn u/16)"],
    previous: {"url":"https://hichammel.dk/svoemmehal/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Enkeltbillet Voksen 50 kr.; Barn/Senior 40 kr.","prices":["Voksen: 50 kr"],"terms":[]},
    destination: ["Hammel Svømmehal","","710","Hammel Svømmehal","Thorsvej 4, 8450 Hammel","indoor",false],
    digest: "eaa19a41d4320536e078fd02e3aecb82c76bc8ef467da8633af023fb89f57056",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Barn under 16 år eller senior 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-haraldslund-vand-og-kulturhus",
    website: "https://haraldslund.com/",
    url: "https://haraldslund.com/priser",
    checkedAt: "2026-12-30T04:55:55.178Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Enkeltbilletter Svømning Svømning + Motion","Hele dagen Voksen 53,- Pensionist 40,- Barn 3-14 år 38,-"],
    destination: ["Haraldslund Vand- og Kulturhus","Aalborg Kommune","851","Haraldslund Vand- og Kulturhus","Kastetvej 83, 9000 Aalborg","indoor",false],
    digest: "8546aedfb51d4a5454760739b32eb73a4a1eb852db7184a0ef4303733c325404",
    offer: {
      title: "Entré",
      scope: "Svømning, hele dagen",
      prices: ["Voksen 53 kr.","Pensionist 40 kr.","Barn 3–14 år 38 kr."],
      terms: [],
    },
  },
  {
    // Current undated ordinary public price panel independently re-read
    // after the 2027 rollover; not a new tariff amount.
    sectionId: "dk-hedenstedcentret",
    url: "https://hedenstedcentret.dk/svoemmehal/",
    checkedAt: "2027-01-01T10:30:47.945Z",
    previous:{url:"https://hedenstedcentret.dk/svoemmehal/",checkedAt:"2026-12-31T10:45:07.980Z",
      title:"Entré",scope:"Dagsbillet i den offentlige åbningstid",prices:["Voksen 79 kr.","Barn 59 kr."],terms:[]},
    previousAlternatives:[{url:"https://hedenstedcentret.dk/svoemmehal/",checkedAt:"2026-12-30T04:21:56.719Z",
      title:"Entré",scope:"Dagsbillet i den offentlige åbningstid",prices:["Voksen 79 kr.","Barn 59 kr."],terms:[]}],
    proofs: ["Dagsbillet Entre til svømmehallen i offentlig åbningstid Voksen kr. 79,- Barn kr. 59,-"],
    destination: ["Hedenstedcentret","","766","Hedenstedcentret","Gesagervej 68, 8722 Hedensted","indoor",false],
    digest: "cae2ec9283fca7b34309702f1b0eb625d2eb28c8374921478754dcb417a87e46",
    offer: {
      title: "Entré",
      scope: "Dagsbillet i den offentlige åbningstid",
      prices: ["Voksen 79 kr.","Barn 59 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-helle-hallen",
    website: "https://hellehallen.dk/",
    url: "https://hellehallen.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:24:06.614Z",
    proofs: ["Priser på offentlig svømning Børn** 40 kr. Voksne 55 kr. Voksne “stilleaften” 80 kr.","Stilleaften er kun for personer over 14 år."],
    previous: {"url":"https://hellehallen.dk/svoemmehal/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne offentlig; stilleaften 80 kr; barn 40 kr","prices":["Voksen: 55 kr"],"terms":[]},
    destination: ["Helle Hallen","","573","Helle Hallen","Vrenderupvej 40C, 6818 Årre","indoor",false],
    digest: "a3080488085b8d544c444310952bc1fbdf3abf5abed0e230520cbe7643eba2c7",
    offer: {
      title: "Entré",
      scope: "Offentlig svømning",
      prices: ["Voksen 55 kr.","Barn 40 kr.","Stilleaften for voksne 80 kr."],
      terms: ["Stilleaften er for gæster over 14 år."],
    },
  },
  {
    sectionId: "dk-hilleroed-svoemmehal",
    website: "https://hillerodsvommehal.dk/",
    url: "https://hillerodsvommehal.dk/priser/",
    checkedAt: "2026-12-30T04:23:21.620Z",
    proofs: ["Voksne 1 tur 45 kr.","Børn og pensionister 1 tur 30 kr."],
    previous: {"title":"Offentlig svømning","scope":"Enkeltbillet","url":"https://hillerodsvommehal.dk/priser/","checkedAt":"2026-12-11T11:36:00.000Z","prices":["Voksen fra 16 år 45 DKK; barn og pensionist 30 DKK."],"terms":[]},
    destination: ["Hillerød Svømmehal","","219","Hillerød Svømmehal","Milnersvej 37B, 3400 Hillerød","indoor",false],
    digest: "28b5b91fc60d2dfa866d68009e0356ee8466cd93794e656d456db620cee3f6b7",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 45 kr.","Barn eller pensionist 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-hilleroedgade",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/hilleroedgade",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","I weekenderne gælder grøn tid i den første morgentime i Emdrup Bad, Frankrigsgade Svømmehal, Hillerødgade Bad, Vesterbro Bad og Sundby Bad.","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Hillerødgade Bad og Hal","Københavns Kommune","101","Hillerødgade Bad og Hal","Sandbjerggade 35, 2200 København N","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."],
    },
  },
  {
    sectionId: "dk-hinnerupbadet",
    website: "https://hinnerupbadet.dk/",
    url: "https://hinnerupbadet.dk/priser/",
    checkedAt: "2026-12-30T06:38:43.670Z",
    proofs: ["Voksenbillet (fra 16 år) kr. 54","Børnebillet (til 15 år) kr. 38","Pensionistbillet kr. 44","Der kan ikke benyttes ledsagerkort"],
    previous: {"url":"https://hinnerupbadet.dk/abningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksenbillet fra 16 år kr. 54; barn 38; pensionist 44","prices":["Voksen: 54 kr"],"terms":[]},
    destination: ["Hinnerupbadet","","710","Hinnerupbadet","Ådalsvej 88, 8382 Hinnerup","indoor",false],
    digest: "0f9c5e87cea6e368b39a2d15035697afd39507e9b568e0decb71f8140e98183b",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen fra 16 år 54 kr.","Barn til og med 15 år 38 kr.","Pensionist 44 kr."],
      terms: ["Der kan ikke bruges ledsagerkort."],
    },
  },
  {
    sectionId: "dk-hirtshals-svoemmehal",
    url: "https://hiric.dk/faciliteter/svoemmehallen/",
    checkedAt: "2026-12-30T04:21:57.265Z",
    proofs: ["Børn Kr. 25,- Voksen Kr. 35,- Voksen 16 år og op. SKAL DU I SVØMMEHALLEN BETALER DU I DØREN VED LIVREDDEN"],
    destination: ["Hirtshals Svømmehal","","860","Hirtshals Svømmehal","Halvejen 4, 9850 Hirtshals","indoor",false],
    digest: "c18376e3ab0f4ab2b8c14ee6f9815caac75d16f32e0cf6e0a94184d0bfaad134",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 35 kr.","Barn 25 kr."],
      terms: ["Betal hos livredderen ved indgangen."],
    },
  },
  {
    sectionId: "dk-hjallerup-svoemmehal",
    website: "https://www.hjallerup-ic.dk/",
    url: "https://www.hjallerup-ic.dk/sv-mmehal",
    checkedAt: "2026-12-30T04:23:39.396Z",
    proofs: ["Offentligt svømning Søndag kl. 10-12 Pris pr. barn kr. 40,- Pris pr. voksen kr. 50,-","Billetter købes v. indgang. Der kan betales med mobilepay og kontant."],
    destination: ["Hjallerup Svømmehal","","810","Hjallerup Svømmehal","Idræts Allé 1, 9320 Hjallerup","indoor",false],
    digest: "4fbda2784c12b71cc7ce325d10675b6c538a3a802fe0590ff5a8e991938fbe6c",
    offer: {
      title: "Entré",
      scope: "Offentlig svømning om søndagen",
      prices: ["Voksen 50 kr.","Barn 40 kr."],
      terms: ["Betal ved indgangen med MobilePay eller kontanter."],
    },
  },
  {
    sectionId: "dk-hoejme-svoemmehal",
    url: "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-hoejme",
    checkedAt: "2026-12-31T13:20:37.560Z",
    previous:{"url":"https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-hoejme","checkedAt":"2026-12-31T07:15:47.735Z","title":"Entré","scope":"Almindelig svømmebillet","prices":["Voksen 44 kr.","Barn under 14 år 22 kr.","Folke-, førtids- og seniorpensionist 29 kr."],"terms":[]},
    proofs: ["Barn* Voksen Pensionist** Entrébillet 22,- 44,- 29,- 12 turs rabatkort 220,- 440,- 290,- 30 turs rabatkort 450- 900,- 590,- Årskort 1650,- 3300,- 2175,-", "Dankort og MobilePay). Turkort og årskort skal købes via denne side.", "Ledsageren skal være fyldt 18 år, og altid være til stede ved den handicappede.", "Børn under 14 år **Folke- og førtids- og seniorpensionister", "Billetpris med adgang til: Varmtvandsbassin (max 1 time) Helsekabine Barn* Voksen Pensionist** 1 billet 32,- 64,- 44,-"],
    destination: ["Højme Svømmehal","Odense Idrætspark","461","Højme Svømmehal","Højmevænget 3B, 5250 Odense SV","indoor",false],
    digest: "baf48027787e58c02e80c4a6c20854d2f7b97e8088830b70fa53485d2d30baf6",
    offer: {
      title: "Entré",
      scope: "Almindelig svømmebillet",
      prices: ["Voksen 44 kr.", "Barn under 14 år 22 kr.", "Folke-, førtids- og seniorpensionist 29 kr.", "12 ture voksen/barn/pensionist 440/220/290 kr.", "30 ture voksen/barn/pensionist 900/450/590 kr.", "Årskort voksen/barn/pensionist 3.300/1.650/2.175 kr.", "Varmtvandsbassin (højst 1 time) og helsekabine – enkelt voksen/barn/pensionist 64/32/44 kr.", "Varmtvandsbassin (højst 1 time) og helsekabine – 12 ture 640/320/440 kr., 30 ture 1.350/675/920 kr., år 4.400/2.200/3.025 kr. (voksen/barn/pensionist)."],
      terms: ["Enkeltbillet i automat med Dankort eller MobilePay; tur- og årskort købes online.", "Gratis ledsager mindst 18 år med gyldigt ledsagerkort og den nødvendige NemBillet-profil; gæsten betaler egen entré.", "Børnerabat kræver evt. sygesikringsbevis; pensionist dokumenterer pension med meddelelse højst 1 år gammel."],
    },
  },
  {
    sectionId: "dk-hoersholm-svoemmehal",
    website: "https://idraetsparken.horsholm.dk/svoemmehallen",
    url: "https://idraetsparken.horsholm.dk/svoemmehallen/priser-i-hoersholm-svoemmehal",
    checkedAt: "2026-12-30T04:22:59.195Z",
    proofs: ["Børnebillet Hvis du køber en børnebillet, gælder denne for børn i alderen 0-15 år.","Entrépriser for børn Enkeltbillet 25 kr.","Hvis du køber en voksenbillet, gælder denne for alle over 15 år.","Entrépriser for voksne Enkeltbillet 50 kr.","Entrépriser for pensionister Enkeltbillet 25 kr."],
    destination: ["Hørsholm Svømmehal","Hørsholm Kommune","223","Hørsholm Svømmehal","Stadionalle 11, 2960 Rungsted Kyst","indoor",false],
    digest: "1cb2cbad52774cb6602b9d61479a3b173497e2755b112e49f3c9186891ee4026",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 50 kr.","Barn 0–15 år eller pensionist 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-holstebro-svoemmecenter",
    website: "https://holstebrosvoemmecenter.dk/",
    url: "https://holstebrosvoemmecenter.dk/aabningstider-og-priser",
    checkedAt: "2026-12-30T04:24:10.079Z",
    proofs: ["Barn 0-3 år: 25 kr. Barn og unge under 18 år: 40 kr. Voksen: 50 kr. Senior/folkepensionist +67 år /førtidspensionist: 40 kr. Senior/folkepensionist skal fremvise legitmation."],
    previous: {"url":"https://holstebrosvoemmecenter.dk/priser-og-aabningstider","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen, reception; 0-3 25, under18 40, senior67+/førtid 40; armbånd 50 first time only for turkort/abonnement","prices":["Voksen: 50 kr"],"terms":[]},
    destination: ["Holstebro Svømmecenter","Holstebro Svømmecenter","661","Holstebro Svømmecenter","Jeppe Schous Gade 14, 7500 Holstebro","indoor",false],
    digest: "b60e56cbc34ac4b77ca87a4ac451fb4b0142fe071a75a3f9eb0a52d19ba70e04",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Barn 0–3 år 25 kr.","Barn eller ung 4–17 år 40 kr.","Senior fra 67 år eller førtidspensionist 40 kr."],
      terms: ["Seniorer og folkepensionister skal vise legitimation."],
    },
  },
  {
    sectionId: "dk-hornslet-svoemmehal",
    url: "https://hornsletif.dk/svoemning/svoemning-offentlig-adgang/",
    checkedAt: "2026-12-31T13:51:13.950Z",
    proofs: ["Priser Alder enkeltbillet 10-turs klippekort 0-14 år 30 kr. 250 kr. Fra 15 år 35 kr. 300 kr.", "Alle der kommer i svømmehallen skal helst betale med MobilePay.", "Er der betalt hjemmefra, skal man henvende sig til livredderen ved kassen og oplyse navn på betaler.", "Bemærk at svømmehallens åbningstider følger skolens ferieplan og lukkedage."],
    destination: ["Hornslet Svømmehal","Hornslet IF","706","Hornslet Svømmehal","Ballesvej 6, 8543 Hornslet","indoor",false],
    digest: "6fd380679325edec03f735880652978018588d5bea7c56a5a6477ede37962d00",
    previous: {"url": "https://hornsletif.dk/svoemning/svoemning-offentlig-adgang/", "checkedAt": "2026-12-31T09:46:56.486Z", "title": "Entré", "scope": "Enkeltbillet", "prices": ["Fra 15 år 35 kr.", "Barn 0–14 år 30 kr."], "terms": []},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 35 kr.", "Barn 0–14 år 30 kr.", "10 ture fra 15 år 300 kr., barn 0–14 år 250 kr."],
      terms: ["Helst MobilePay; betaling hjemmefra er mulig. Oplys betalerens navn til livredderen. Angiv \"Offentlig åben\" ved billet eller \"Klippekort voksen\"/\"Klippekort barn\" ved klippekort. Offentlig åbning følger skolens ferieplan og lukkedage."],
    },
  },
  {
    sectionId: "dk-hornsyld-idraetscenter",
    website: "https://www.hicenter.dk/svoemmehal.aspx",
    url: "https://www.hicenter.dk/svoemmehal/priser.aspx",
    checkedAt: "2026-12-30T04:33:50.261Z",
    proofs: ["Priser - SVØMMEHALLEN Børn - 0 til 13 år Kr. 40.- Voksen fra 14 år - Kr. 60.-"],
    destination: ["Hornsyld Idrætscenter","","766","Hornsyld Idrætscenter","Nørremarksvej 3, 8783 Hornsyld","indoor",false],
    digest: "5e098988ec0a55f73c82f5ed9130cd8dc4ce8350f39dd354dd7a7c32d1dab310",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 14 år 60 kr.","Barn 0–13 år 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-humlehoej-svoemmehal",
    url: "https://sonderborg.dk/kultur/svoemmehal/",
    checkedAt: "2026-12-30T04:21:58.059Z",
    proofs: ["Billetpriser i Humlehøj Hallens svømmehal Børn op til 2 år: Gratis Børn (2-15 år) enkeltbillet: 25 kr. Voksen (16+ år): 50 kr."],
    destination: ["Humlehøj Svømmehal","Sønderborg Kommune","540","Humlehøj Svømmehal","Stråbjergvej 1, 6400 Sønderborg","indoor",false],
    digest: "0aaaba22ae2153c428d930a03424ab7e5a67cbf5cdd0c60e23e438517f4aaddf",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 50 kr.","Barn 2–15 år 25 kr.","Børn under 2 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-idraetscenter-midtfyn-svoemmehal",
    website: "https://www.icmidtfyn.dk/bningstider-1",
    url: "https://www.icmidtfyn.dk/priser-3",
    checkedAt: "2026-12-30T04:56:56.864Z",
    proofs: ["Dagsbilletter: Dagsbillet 3 år til 29 år.: 40 kr. Dagsbillet +30: 65 kr. (Svømning under 3 år - gratis)."],
    destination: ["Idrætscenter Midtfyn Svømmehal","Idrætscenter Midtfyn","430","Idrætscenter Midtfyn Svømmehal","Søvej 34, 5750 Ringe","indoor",false],
    digest: "340c02b0b1554280d4bab5efa62601f4a0229f0557efdeec47ba7882c84925be",
    offer: {
      title: "Entré",
      scope: "Dagsbillet",
      prices: ["Fra 30 år 65 kr.","Gæster 3–29 år 40 kr.","Børn under 3 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-ikast-svoemmecenter",
    website: "https://svommecenter.dk/",
    url: "https://svommecenter.dk/aabningstider-priser/",
    checkedAt: "2026-12-30T04:24:36.565Z",
    proofs: ["Voksne For personer fra og med 16 år Almindelig / Morgen Voksen enkelt tur 65,- kr. / 52,- kr.","Børn og pensionister For børn fra og med 3 år til og med 15 år, samt pensionister. Almindelig / Morgen Børn og pensionister enkelt 40,- kr. / 30,- kr.","Baby enkelt 20,- kr. Enkeltbillet til babyer under 3 år."],
    previous: {"url":"https://svommecenter.dk/aabningstider-priser/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen 16+ enkelt almindelig; morgen 52; børn3-15/pensionist 40 lead, under3 20 lead","prices":["Voksen: 65 kr"],"terms":[]},
    destination: ["Ikast Svømmecenter","","756","Ikast Svømmecenter","Frisenborgparken 24, 7430 Ikast","indoor",false],
    digest: "e46db48fc6af678baff97d5eb3d42dc9b1bb7d18e21e8e157fb863c22c44be68",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 16 år 65 kr. eller 52 kr. om morgenen","Barn 3–15 år eller pensionist 40 kr. eller 30 kr. om morgenen","Barn under 3 år 20 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-islands-brygge",
    website: "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/islands-brygge",
    url: "https://svoemkbh.kk.dk/billetter/priser",
    checkedAt: "2026-12-30T04:55:11.112Z",
    proofs: ["Havnebadene , Helgoland Badeanstalt , Bavnehøj Friluftsbad og badezonerne 0,-"],
    destination: ["Havnebadet Islands Brygge","Københavns Kommune","101","Havnebadet Islands Brygge","Islands Brygge 14, 2300 København S","outdoor",false],
    digest: "45dd86dad0678a01df1b38216b3d11096677a31b473a6cc8c5f53a42a82dc061",
    offer: {
      title: "Entré",
      scope: "Udendørsanlæg",
      prices: ["Gratis adgang"],
      terms: [],
    },
  },
  {
    sectionId: "dk-jesperhus",
    website: "https://www.jesperhus.dk/priser/entrepriser/",
    url: "https://www.jesperhus.dk/priser/entrepriser/badelands-entrepriser/",
    checkedAt: "2026-12-30T04:56:20.100Z",
    proofs: ["Hverdage (mandag-fredag) pr. person Voksne: DKK 90,- Børn under 12: DKK 70,- Børn under 3 år: DKK 0,- Weekender (lørdag-søndag) pr. person Voksne: DKK 110,- Børn under 12: DKK 90,- Børn under 3 år: DKK 0,-","I helligdags- og skoleferier fra påske til og med efterårsferien kun åbent for boende gæster. Børn under 12 år kun ifølge med en voksen."],
    destination: ["Hugos Badeland i Jesperhus","Jesperhus","773","Hugos Badeland i Jesperhus","Legindvej 30, 7900 Nykøbing Mors","mixed",false],
    digest: "5d66a68d32243370c0555f584f9001ae06b4aa3646209d9b8f2d2bf0fe57da17",
    offer: {
      title: "Entré",
      scope: "Dagsbillet uden for helligdage og skoleferier",
      prices: ["Hverdage 90 kr. for voksne og 70 kr. for børn under 12 år","Weekender 110 kr. for voksne og 90 kr. for børn under 12 år","Børn under 3 år gratis"],
      terms: ["Børn under 12 år skal følges med en voksen.","I helligdags- og skoleferier fra påske til og med efterårsferien er badelandet kun åbent for boende gæster."],
    },
  },
  {
    sectionId: "dk-jyderup-svoemmehal",
    website: "https://xn--jyderupsvmmehal-eub.dk/",
    url: "https://xn--jyderupsvmmehal-eub.dk/priser-og-aabningstider/",
    checkedAt: "2026-12-30T04:58:50.324Z",
    proofs: ["Voksen, (16 år og opefter) Enkeltbilet: 50,00 kr."],
    destination: ["Jyderup Svømmehal","","316","Jyderup Svømmehal","Ellebjergvej 35, 4450 Jyderup","indoor",false],
    digest: "c740a706921d157cd4484497c74a6f96107ad9369fde8a387bc515daa8376467",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet for voksne",
      prices: ["Fra 16 år 50 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-kai-vandkulturhuset-papiroeen",
    website: "https://kai.kk.dk/vand/bassiner-i-stueetagen",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Voksen – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 72 74","Barn – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 40 41","Tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 40 41","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","12 klip tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 395 406"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["KAI Vandkulturhuset på Papirøen","Københavns Kommune","101","Motion og læring","Papirøen 47, 1436 København K","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027"],
      terms: ["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027.","12 klip til varmtvandsbassin à 30 minutter: 395 kr. i 2026 og 406 kr. i 2027."],
    },
  },
  {
    sectionId: "dk-kai-vandkulturhuset-papiroeen-varmtvand",
    facilityId: "dk-kai-vandkulturhuset-papiroeen",
    website: "https://kai.kk.dk/vand/opvarmede-udendoersbassiner",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 40 41","12 klip tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 395 406"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Tillægsbillet","scope":"Varmtvandsbassin","prices":["30 minutter 40 kr. i 2026 og 41 kr. i 2027"],"terms":["Tillægget betales ud over entréen."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["KAI Vandkulturhuset på Papirøen","Københavns Kommune","101","Opvarmede bassiner","Papirøen 47, 1436 København K","mixed",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Tillægsbillet",
      scope: "Varmtvandsbassin",
      prices: ["30 minutter 40 kr. i 2026 og 41 kr. i 2027","12 klip à 30 minutter 395 kr. i 2026 og 406 kr. i 2027"],
      terms: ["Tillægget betales ud over entréen."],
    },
  },
  {
    sectionId: "dk-kastrup-sobad",
    website: "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/kastrup-sobad/",
    url: "https://www.oplevtaarnby.dk/brugbyen/kastrups%C3%B8bad/1350",
    checkedAt: "2026-12-30T04:58:42.430Z",
    proofs: ["Du kan bruge Kastrup Søbad året rundt, helt gratis."],
    destination: ["Kastrup Søbad","Tårnby Kommune","185","Kastrup Søbad","Amager Strandvej 301, 2770 Kastrup","outdoor",false],
    digest: "9583d096912f75ed870a295a0ca805562d18e8b17f1b228b0e68495ebc5935a4",
    offer: {
      title: "Entré",
      scope: "Søbad",
      prices: ["Gratis adgang hele året."],
      terms: [],
    },
  },
  {
    sectionId: "dk-klosterbakken-svoemmehal",
    url: "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-klosterbakken",
    checkedAt: "2026-12-31T13:20:37.752Z",
    previous:{"url":"https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-klosterbakken","checkedAt":"2026-12-30T19:15:20.897Z","title":"Entré","scope":"Almindelig svømmebillet","prices":["Voksen 44 kr.","Barn 22 kr.","Pensionist 29 kr."],"terms":[]},
    proofs: ["Barn* Voksen Pensionist** Entrébillet 22,- 44,- 29,- 12 turs rabatkort 220,- 440,- 290,- 30 turs rabatkort 450- 900,- 590,- Årskort 1650,- 3300,- 2175,-", "Dankort og MobilePay). Turkort og årskort skal købes via denne side.", "Ledsageren skal være fyldt 18 år, og altid være til stede ved den handicappede.", "Billetpris med adgang til: Relax balkon (wellness afdeling) Barn* Voksen Pensionist** 1 billet 32,- 64,- 44,-"],
    destination: ["Klosterbakken Svømmehal","Odense Idrætspark","461","Klosterbakken Svømmehal","Klosterbakken 5, 5000 Odense C","indoor",false],
    digest: "48aa0862a2b074068e1c1caf7588ac5a29db4c9e83dd186bcfbecb2f947ec49e",
    offer: {
      title: "Entré",
      scope: "Almindelig svømmebillet",
      prices: ["Voksen 44 kr.", "Barn 22 kr.", "Pensionist 29 kr.", "12 ture voksen/barn/pensionist 440/220/290 kr.", "30 ture voksen/barn/pensionist 900/450/590 kr.", "Årskort voksen/barn/pensionist 3.300/1.650/2.175 kr.", "Relaxbalkon – enkelt voksen/barn/pensionist 64/32/44 kr.", "Relaxbalkon – 12 ture 640/320/440 kr., 30 ture 1.350/675/920 kr., år 4.400/2.200/3.025 kr. (voksen/barn/pensionist)."],
      terms: ["Enkeltbillet i automat med Dankort eller MobilePay; tur- og årskort købes online.", "Gratis ledsager mindst 18 år med gyldigt ledsagerkort og den nødvendige NemBillet-profil; gæsten betaler egen entré."],
    },
  },
  {
    sectionId: "dk-kokkedal-slot-spa",
    url: "https://kokkedalslotcopenhagen.dk/wellness",
    checkedAt: "2026-12-30T04:21:58.672Z",
    proofs: ["Privat wellness · 2 personer","Mandag–fredagKl. 10–15 · 50 minutter995 kr.","Mandag–fredagKl. 15–21 · 50 minutter1.795 kr.","Lørdag–søndagKl. 10–15 · 50 minutter1.595 kr.","Lørdag–søndagKl. 15–21 · 50 minutter1.995 kr.","Ekstra gæster: 250 kr. pr. person. Maksimalt 8 personer. Reservationen skal bekræftes af Wellness."],
    destination: ["Kokkedal Slot Wellness","Kokkedal Slot Copenhagen","223","Kokkedal Slot Wellness","Kokkedal Allé 6, 2970 Hørsholm","indoor",true],
    digest: "da57542c5f79a80deedb71a5b5ebaa453a53ba821bdf37e66f4b978e4285c538",
    offer: {
      title: "Entré",
      scope: "Privat leje af poolområdet i 50 minutter for 2 personer",
      prices: ["Mandag–fredag kl. 10–15 koster 995 kr. og kl. 15–21 koster 1.795 kr.","Lørdag–søndag kl. 10–15 koster 1.595 kr. og kl. 15–21 koster 1.995 kr.","Ekstra gæster 250 kr. pr. person"],
      terms: ["Maks. 8 gæster. Reservationen skal bekræftes af Wellness."],
    },
  },
  {
    sectionId: "dk-kongeaabadet",
    url: "https://akturum.dk/kongeabadet/priser/",
    checkedAt: "2026-12-30T04:21:40.116Z",
    proofs: ["Priser gælder for Kongeåbadet i Vamdrup. Barn 3-14 år kr. 25,- Voksen fra 15 år kr. 52,-"],
    destination: ["Kongeåbadet","Akturum","621","Kongeåbadet","Idrætsvej 3, 6580 Vamdrup","indoor",false],
    digest: "11fc57a65ec2be7e0a7d514f7406ca90400db6beb68fa8bfb6824f7d830ddb8f",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 52 kr.","Barn 3–14 år 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-laeso",
    website: "https://saltkur.dk/booking/",
    url: "https://saltkur.dk/",
    checkedAt: "2026-12-31T11:27:07.457Z",
    proofs: ["Aldersgrænse: Minimum 16 år. Aldersgrænse ved FamilieKur: 5-15 år. Heldagsentré inkl. badekåbe og håndklæde 395,-"],
    destination: ["Læsø Kur","Læsø Kur","825","Læsø Kur","Vesterø Havnegade 28, 9940 Læsø","mixed",false],
    digest: "62e3afd026ca0ec3fed6f87e3e28c7e01603463e2429d19da1b9a8e07723b5a4",
    previous: {url:"https://saltkur.dk/",checkedAt:"2026-12-31T07:46:17.990Z",title:"Entré",scope:"Heldagsentré til kurbadet",prices:["Gæster fra 16 år 395 kr."],terms:["Badekåbe og håndklæde er inkluderet."]},
    offer: {
      title: "Entré",
      scope: "Heldagsentré til kurbadet",
      prices: ["Heldagsentré fra 16 år 395 kr.","Entré ved køb af behandling 295 kr.","Familiekur (udvalgte dage) voksen 295 kr., barn 5–15 år 175 kr."],
      terms: ["Badekåbe og håndklæde er inkluderet ved almindelig entré. Behandling inkluderer ikke entré til kurbadet.","Vinterlukket til 17. marts 2027. Priser ved sæsonstart 18. marts skal bekræftes hos operatøren."],
    },
  },
  {
    sectionId: "dk-loekken-klit-badeland",
    url: "https://loekkenklit.dk/aktiviteter/camping-med-badeland/",
    checkedAt: "2026-12-30T04:21:58.816Z",
    proofs: ["Vores opvarmede badeland er åbent for både overnattende gæster og dagsgæster","Prisen for en dagsbillet er DKK 70 pr. person."],
    destination: ["Løkken Klit Badeland","Løkken Klit Camping","849","Løkken Klit Badeland","Jørgen Jensensvej 2, 9480 Løkken","outdoor",false],
    digest: "6534d36a69343fbade4dd2689cba8a0080d0875db741d235d7ce637088bd4c14",
    offer: {
      title: "Entré",
      scope: "Dagsbillet til badelandet",
      prices: ["70 kr. pr. person"],
      terms: [],
    },
  },
  {
    sectionId: "dk-lubker",
    website: "https://www.lubker.com/spa-wellness/dagspa/",
    url: "https://www.lubker.com/spa-wellness/priser-tilbud/",
    checkedAt: "2026-12-30T04:56:45.584Z",
    proofs: ["Familie Spa finder sted første søndag i hver måned samt på udvalgte dage i skoleferier. Pris pr. barn/voksen 275,- (Denne pris gælder pr. person ifølge med min. ét barn i alderes 5-14 år)"],
    destination: ["Lübker Spa & Wellness","Lübker Golf & Spa Resort","706","Lübker Spa & Wellness","Lübker Allé 123, 8581 Nimtofte","mixed",true],
    digest: "c5373cad8c11ceea833e906500307e7a6b4637ee1277da6d3cec0518603b3fd9",
    offer: {
      title: "Entré",
      scope: "Familie Spa",
      prices: ["275 kr. pr. barn eller voksen"],
      terms: ["Prisen kræver, at der er mindst ét barn på 5–14 år i selskabet.","Familie Spa afholdes den første søndag i måneden og på udvalgte dage i skoleferierne."],
    },
  },
  {
    sectionId: "dk-lyngby-svoemmehal",
    website: "https://lyngbyidraetsby.ltk.dk/svoemmehal",
    url: "https://lyngbyidraetsby.ltk.dk/svoemmehal/billetter-priser",
    checkedAt: "2026-12-30T04:58:33.230Z",
    proofs: ["Køb af billetter foretages ved receptionen","Voksen/adult 1 billet/ticket - 53 kr.","Barn/children (u. 16 år/years) 1 billet / 1 ticket - 34 kr."],
    destination: ["Lyngby Svømmehal","","173","Lyngby Svømmehal","Lundtoftevej 53C, 2800 Kgs. Lyngby","indoor",false],
    digest: "83c35bed6ad0c15156558dcd25d540d0eff90831554b0adb8d89b5767604e9a5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 53 kr.","Barn under 16 år 34 kr."],
      terms: ["Køb billetten i receptionen."],
    },
  },
  {
    sectionId: "dk-lyseng-svoemmebad",
    website: "https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/",
    url: "https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/priser",
    checkedAt: "2026-12-31T09:44:00.000Z",
    until: "2026-12-31T23:00:00Z",
    destination: ["Lyseng Svømmebad","Aarhus Kommune","751","Lyseng Svømmebad","Lysengvej 4C, 8270 Højbjerg","indoor",false],
    digest: "db63937d6f88de53bfd980d5e690846b00703c194e3646c30e6cac86fe1b78c8",
    proofs: ["Du kan vælge mellem forskellige billettyper, når du skal besøge Lyseng Svømmebad.","Priser (gældende fra 1. januar 2026) Fra 1. januar 2027 træder der nye priser i kraft.","Børn til og med 2 år kommer gratis i svømmehallen ifølge en betalende voksen.","Enkeltbillet Barn (3-14 år) 31 kr. Ung (15-25 år) 36 kr. Voksen (26-66 år) 57 kr. Senior (fra 67 år inkl. førtidspensionister) 36 kr.","Vi tager imod kortbetaling og MobilePay.","Børn under 8 år altid skal være ifølge en voksen - også i bassinerne","Børn fra 8-14 år skal have et svømmepas for at komme i Lyseng Svømmebad uden en voksen."],
    offer: {"title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","Børn under 8 år skal være sammen med en voksen, også i bassinerne.","8–14-årige skal have svømmepas for at besøge badet alene."]},
  },
  {
    sectionId: "dk-lyseng-svoemmebad",
    website: "https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/",
    previous: {"url":"https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/priser","checkedAt":"2026-12-31T09:44:00.000Z","title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 26–66 år 57 kr.","Ung 15–25 år 36 kr.","Barn 3–14 år 31 kr.","Senior fra 67 år eller førtidspensionist 36 kr.","Barn til og med 2 år gratis med betalende voksen."],"terms":["Kortbetaling og MobilePay.","Børn under 8 år skal være sammen med en voksen, også i bassinerne.","8–14-årige skal have svømmepas for at besøge badet alene."]},
    url: "https://vigirbyenpuls.dk/nyheder/2026/priser-pr-1-januar-2027",
    checkedAt: "2026-12-30T05:14:24.822Z",
    proofs: ["Fra 1. januar 2027 træder de nye priser i kraft.","Enkeltbillet Barn (3-14 år) 32 kr. Ung (15-25 år) 38 kr. Voksen (26-66 år) 60 kr. Senior (fra 67 år inkl. førtidspensionister) 38 kr."],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Lyseng Svømmebad","Aarhus Kommune","751","Lyseng Svømmebad","Lysengvej 4C, 8270 Højbjerg","indoor",false],
    digest: "3aa2c23de7c4639bced2a0fb20d5711c28858dada6c36496ea2e144997fa0513",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet fra 1. januar 2027",
      prices: ["Voksen 26–66 år 60 kr.","Ung 15–25 år 38 kr.","Barn 3–14 år 32 kr.","Senior fra 67 år eller førtidspensionist 38 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-lystrup-svoemmehal",
    url: "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
    checkedAt: "2026-12-30T04:21:58.906Z",
    proofs: ["Enkeltbillet Skal købes online","Børn 1 - 15 år 65 kr. Senior (60+) & Førtidspensionister 75 kr. Voksne 16 år og opefter 80 kr. Familiebillet - 2 børn og 2 voksne 275"],
    previous: {"url":"https://www.lystrupsvoemning.dk/offentlig-svoemning/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne 16+ 80 kr.; børn 1-15 65; senior 60+ 75; familie 275","prices":["Voksen: 80 kr"],"terms":[]},
    destination: ["Lystrup Svømmehal","","751","Lystrup Svømmehal","Lystrup Centervej 256, 8520 Lystrup","indoor",false],
    digest: "7547e8b85257de684c80f90173eb70183d88f84646ebd0b66e6c84a12c734526",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen fra 16 år 80 kr.","Barn 1–15 år 65 kr.","Senior fra 60 år og førtidspensionist 75 kr.","Familie med 2 voksne og 2 børn 275 kr."],
      terms: ["Enkeltbilletter skal købes online."],
    },
  },
  {
    sectionId: "dk-manon",
    url: "https://guldsmedenhotels.com/spa-day-pass-at-manon-les-suites/",
    checkedAt: "2026-12-31T12:29:56.659Z",
    proofs: ["Spa Access + Voucher Includes a 200 DKK voucher to use in the restaurant or at the pool bar.","4-hour spa access Spa bag with kimono, slippers and towels 995 DKK per person Add access to our jungle gym for 100 DKK per person","Spa Day Pass & Breakfast"],
    destination: ["Manon Les Suites JungleFish Pool & Spa","Guldsmeden Hotels","101","Manon Les Suites JungleFish Pool & Spa","Gyldenløvesgade 19, 1600 København","indoor",false],
    digest: "b18c6d9f69f5945172ea52a058ed09d50acdd694d3af125ea278e5a2d333f337",
    previous:{url:"https://guldsmedenhotels.com/spa-day-pass-at-manon-les-suites/",checkedAt:"2026-12-30T04:21:58.964Z",title:"Entré",scope:"Fire timers adgang til spa",
      prices:["Dagspa 995 kr. pr. person","Adgang til Jungle Gym koster 100 kr. ekstra pr. person."],
      terms:["Vælg morgenmad eller et gavekort på 200 kr. til restauranten eller poolbaren.","Kimono, tøfler og håndklæder er inkluderet."]},
    offer: {
      title: "Entré",
      scope: "Fire timers adgang til spa",
      prices: ["Dagspa 995 kr. pr. person","Adgang til Jungle Gym koster 100 kr. ekstra pr. person."],
      terms: ["Vælg morgenmad eller et gavekort på 200 kr. til restauranten eller poolbaren.","Kimono, tøfler og håndklæder er inkluderet."],
    },
  },
  {
    sectionId: "dk-moens-svoemmehal",
    url: "https://www.moena.dk/svommehal",
    checkedAt: "2026-12-30T04:21:59.106Z",
    proofs: ["Priser fra 01.07.24 Junior 0-17 år Billet: 45,- kr.","Voksen 18-64 år Billet: 60,- kr.","Senior 65+ år Billet: 50,- kr."],
    destination: ["Møns Svømmehal","Moena Mønshallerne","390","Møns Svømmehal","Platanvej 40, 4780 Stege","indoor",false],
    digest: "b98fc07c31b6786881da674b15703c0b65b28faf1f09ea8269215641a1144a98",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet, priser fra 1. juli 2024",
      prices: ["Voksen 18–64 år 60 kr.","Junior 0–17 år 45 kr.","Senior fra 65 år 50 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-munkebo-idraetscenter",
    website: "https://www.kertemindesport.dk/",
    url: "https://www.kertemindesport.dk/aabningstider/",
    checkedAt: "2026-12-30T04:23:41.963Z",
    proofs: ["Priser svømmehal: Barn (0-14 år) per tur Kr. 30,-","Voksne (fra 15 år) per tur Kr. 45,-","Pensionist per tur Kr. 35,-"],
    destination: ["Munkebo Idrætscenter","","440","Munkebo Idrætscenter","Mosevangen 2, 5330 Munkebo","indoor",false],
    digest: "67b9f971d87c0784c03d8c9f678fe9ae2c7ed0191e50e6f6f55365c851c180d0",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 45 kr.","Barn 0–14 år 30 kr.","Pensionist 35 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-naeshoejskolens-svoemmehal",
    url: "https://harlev-ik.dk/forside/svomning/",
    checkedAt: "2026-12-30T04:22:02.605Z",
    proofs: ["Priser: kr. 25,- Børn kr. 35,- Over 16 år Medbring aftalte penge eller brug MobilePay. Vi har ikke byttepenge og kan desværre ikke modtage dankort i svømmehallen. OBS. Benyt indgang 14"],
    previous: {"title":"Adgang","url":"https://harlev-ik.dk/forside/svomning/","checkedAt":"2026-12-08T11:01:21.916Z","prices":["Børn: 25 DKK","Over 16 år: 35 DKK"],"terms":["Benyt indgang 14. Betaling med MobilePay eller aftalte kontanter."]},
    destination: ["Næshøjskolens Svømmehal","Harlev Idræts Klub","751","Næshøjskolens Svømmehal","Gl. Stillingvej 424, 8462 Harlev J","indoor",false],
    digest: "77592123e76687e8e8364e44f565a6f0f83401628b26825d5e244a2e000818e7",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Børn 25 kr.","Over 16 år 35 kr."],
      terms: ["Brug indgang 14. Betal med aftalte penge eller MobilePay. Der kan ikke betales med Dankort."],
    },
  },
  {
    sectionId: "dk-nakskov-svoemmecenter",
    url: "https://nic.lolland.dk/svoemmecenteret",
    checkedAt: "2026-12-30T23:56:00.000Z",
    proofs: ["Svømme-enkeltbillet Børn 4-15 år Kr. 45,- Voksne Kr. 55,- Pensionister Kr. 45,- Morgensvømmere Kr. 45,-",
      "For at få adgang til svømmecenteret skal du benytte et personligt armbånd. Armbåndet kan genbruges. Armbåndet kan købes i receptionen til 50,- kr.",
      "Familiebillet: 2 børn og 2 voksne eller 3 børn og 1 voksen Kr. 175,-",
      "Børn 0-3 år har gratis adgang (babybukser påkrævet)."],
    previous: {"url":"https://nic.lolland.dk/svoemmecenteret","checkedAt":"2026-12-30T15:45:03.126Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 55 kr.","Barn 4–15 år eller pensionist 45 kr.","Morgensvømning 45 kr."],"terms":[]},
    destination: ["Nakskov Svømmecenter","Lolland Kommune","360","Nakskov Svømmecenter","A. E. Hansensvej 1, 4900 Nakskov","indoor",false],
    digest: "447d8b64283b9c7dba27c492e29166dc132000d0ac8addd69cdd126322abb384",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet og påkrævet armbånd",
      prices: ["Voksen første besøg 105 kr. inkl. armbånd","Voksen med armbånd 55 kr.","Barn 4–15 år eller pensionist 45 kr. ekskl. armbånd","Morgensvømning 45 kr. ekskl. armbånd","Familiebillet 175 kr. ekskl. armbånd"],
      terms: ["Personligt armbånd er påkrævet og koster 50 kr. i receptionen; det kan genbruges.","Familiebillet: 2 børn og 2 voksne eller 3 børn og 1 voksen.","Børn 0–3 år har gratis entré; godkendte babybadebukser er påkrævet."],
    },
  },
  {
    sectionId: "dk-noerre-nebel-svoemmehal",
    website: "https://www.formogfritid.dk/",
    url: "https://www.formogfritid.dk/svoemmehal/priser",
    checkedAt: "2026-12-30T04:57:07.856Z",
    proofs: ["Priser: Børn 0-12 år 45 kr. Voksne fra 13 år 70 kr."],
    destination: ["Nørre Nebel Svømmehal","","573","Nørre Nebel Svømmehal","Klintingvej 21, 6830 Nørre Nebel","indoor",false],
    digest: "974c9f097ccc5b0850054bb866fe7114a08fbd93c8f034d60993b569993d715e",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 13 år 70 kr.","Barn 0–12 år 45 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-nord-als-idraetscenter",
    website: "https://www.n-i-c.dk/",
    url: "https://www.n-i-c.dk/svoemmehal.aspx",
    checkedAt: "2026-12-30T04:24:12.999Z",
    proofs: ["Priser gældende fra den 1.3.2024 Priser: Dagsbillet Barn (u/13 år) 30,- Voksen 45,-","Børn under 2 år har gratis adgang sammen med en voksen."],
    destination: ["Nord-Als Idrætscenter","","540","Nord-Als Idrætscenter","Stadionvej 1, 6430 Nordborg","indoor",false],
    digest: "1f1c5dd50398fc33a96aa4f6977722b27919b2068f08232bbd516bf4fb579d84",
    offer: {
      title: "Entré",
      scope: "Dagsbillet, priser fra 1. marts 2024",
      prices: ["Voksen 45 kr.","Barn under 13 år 30 kr.","Børn under 2 år sammen med en voksen gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-nyborg-svoemme-og-badeland",
    website: "https://ni-f.dk/",
    url: "https://ni-f.dk/svoemme-og-badeland/",
    checkedAt: "2026-12-30T04:23:40.669Z",
    proofs: ["Badeland Børn Børn (0 - 2 år) kr. 20,-","Børn (3-14 år) kr. 40,-","Badeland Voksen Enkelt voksen kr. 70,-"],
    destination: ["Nyborg Svømme- og Badeland","Nyborg Idræts- & Fritidscenter","450","Nyborg Svømme- og Badeland","Storebæltsvej 15, 5800 Nyborg","indoor",false],
    digest: "bca5d3a10f65b1fc1cdda2cbdb25237f8fc480bc351d92e26fba8b98c07585a2",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet til badelandet",
      prices: ["Voksen 70 kr.","Barn 3–14 år 40 kr.","Barn 0–2 år 20 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-nykoebing-sjaelland-svoemmehal",
    url: "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/nykoebing-sj/",
    checkedAt: "2026-12-30T04:21:26.406Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Voksne (fra fyldte 18 år) 50 kr. Voksne (fra fyldt 18 år) i skolernes ferieperioder 60 kr.","Børn (0-17 år) 30 kr."],
    destination: ["Nykøbing Sjælland Svømmehal","Odsherred Kommune","306","Nykøbing Sjælland Svømmehal","A Ladingsvej 1B, 4500 Nykøbing Sj","indoor",false],
    digest: "49635d4d08d1010493db673b2882b9733aa80834904f47fb5975714d9203fed1",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 18 år 50 kr. eller 60 kr. i skoleferierne","Barn 0–17 år 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-odense-havnebad",
    url: "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad",
    checkedAt: "2026-12-30T04:21:15.677Z",
    proofs: ["Der er fri adgang til Odense Havnebad i den offentlige åbningstid"],
    destination: ["Odense Havnebad","Odense Idrætspark","461","Odense Havnebad","Gamle Havnekaj 3, 5000 Odense C","outdoor",false],
    digest: "b04d43989181d344fb01a82da1754f2af13a2f6d20e15b7fff7f3ca36f37759f",
    offer: {
      title: "Entré",
      scope: "Havnebad",
      prices: ["Gratis adgang i den offentlige åbningstid."],
      terms: [],
    },
  },
  {
    sectionId: "dk-oebro-hallen",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/oebro-hallen",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Voksen – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 72 74","Barn – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 40 41","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Babybassin Øbro 92 95","Babybassin Øbro – 12 klip 919 945"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 6–15 har lavere priser."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Øbro-Hallen","Københavns Kommune","101","Øbro-Hallen","Gunnar Nu Hansens Plads 3, 2100 København Ø","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027"],
      terms: ["Grøn tid på hverdage kl. 6–15 har lavere priser.","Særskilt billet til babybassinet: 92 kr. i 2026 og 95 kr. i 2027; 12 klip 919 kr. i 2026 og 945 kr. i 2027."],
    },
  },
  {
    sectionId: "dk-oebro-hallen-kurbad",
    facilityId: "dk-oebro-hallen",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/oebro-hallen/spa",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Kurbad hverdag enkeltbillet 144 148","Kurbad weekend enkeltbillet 198 204","Kurbad pensionist hverdag enkeltbillet 67 69","Kurbad pensionist weekend enkeltbillet 79 81","Kurbad pensionist hverdag årskort 1.969 2.024","Kurbad pensionist weekend årskort 1.969 2.024"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Kurbad","prices":["2026 – hverdag 144 kr., weekend 198 kr.","2027 – hverdag 148 kr., weekend 204 kr.","Pensionist i 2026 – hverdag 67 kr., weekend 79 kr.","Pensionist i 2027 – hverdag 69 kr., weekend 81 kr."],"terms":[]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Øbro-Hallen","Københavns Kommune","101","Øbro-Hallens Kurbad","Gunnar Nu Hansens Plads 3, 2100 København Ø","indoor",true],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Kurbad",
      prices: ["2026 – hverdag 144 kr., weekend 198 kr.","2027 – hverdag 148 kr., weekend 204 kr.","Pensionist i 2026 – hverdag 67 kr., weekend 79 kr.","Pensionist i 2027 – hverdag 69 kr., weekend 81 kr.","Pensionistårskort hverdag 1.969 kr. i 2026 og 2.024 kr. i 2027","Pensionistårskort weekend 1.969 kr. i 2026 og 2.024 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId: "dk-oelgod-svoemmehal",
    website: "https://www.oelgod-hallerne.dk/",
    url: "https://www.oelgod-hallerne.dk/svm/priser1",
    checkedAt: "2026-12-30T06:38:17.527Z",
    proofs: ["Enkelt barn 25,- Enkelt voksen 50,-","Aldersgrænser: 0 - 2 år. Gratis adgang 3 - 15 år. Barn 16 - 66 år. Voksen 67 - Pensionist"],
    previous: {"url":"https://www.oelgod-hallerne.dk/svm/bningstider1","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Enkelt voksen 16-66; barn3-15 25; 0-2 gratis; pensionist67+ year card only listed; cash/MobilePay","prices":["Voksen: 50 kr"],"terms":[]},
    destination: ["Ølgod Svømmehal","","573","Ølgod Svømmehal","Skolegade 18, 6870 Ølgod","indoor",false],
    digest: "410c7fdf52c0127cc1fcef44bda55168846e2944d63433e5b91afb49e8385b43",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 16–66 år 50 kr.","Barn 3–15 år 25 kr.","Børn 0–2 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-oelstykke-svoemmehal",
    url: "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal",
    checkedAt: "2026-12-30T04:21:40.639Z",
    proofs: ["Enkeltbillet: 10-turs kort: Børn u/16 år Kr. 30 Kr. 245 Voksen 16-64 år Kr. 49 Kr. 368 Pensionist 65 år Kr. 30 Kr. 245"],
    destination: ["Ølstykke Svømmehal","Egedal Kommune","240","Ølstykke Svømmehal","Stadionvej 14, 3650 Ølstykke","indoor",false],
    digest: "5d4385e58eed89b5a83925520500023d8700ab4ff4be4f74d55feefa9143aed5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 16–64 år 49 kr.","Barn under 16 år eller pensionist fra 65 år 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-oerestad-svoemmehal",
    website: "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oerestad-svoemmehal",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Voksen – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 72 74","Barn – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 40 41","Tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 40 41","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","12 klip tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 395 406"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Ørestad Svømmehal","Københavns Kommune","101","Ørestad Svømmehal","Hannemanns Allé 30A, 2300 København","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027"],
      terms: ["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027.","12 klip til varmtvandsbassin à 30 minutter: 395 kr. i 2026 og 406 kr. i 2027."],
    },
  },
  {
    sectionId: "dk-oestervraa-svoemmehal",
    website: "https://www.oikc.dk/",
    url: "https://www.oikc.dk/svoemmehallen/abningstider-og-priser",
    checkedAt: "2026-12-30T04:24:37.386Z",
    proofs: ["Billetpriser Børn (0–3 år) : Gratis adgang Børn (4–15 år) : 20 kr.","Voksne (15+ år) : 30 kr."],
    destination: ["Østervrå Svømmehal","","813","Østervrå Svømmehal","Bredgade 6, 9750 Østervrå","indoor",false],
    digest: "86af754b7e582c767a42e31f76abeb82ed494efca2ab978d07b4ab29d9e15812",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 30 kr.","Barn 4–15 år 20 kr.","Barn 0–3 år gratis"],
      terms: ["Hallen angiver 15 år i begge priskategorier. Spørg livredderen om prisen for en 15-årig."],
    },
  },
  {
    sectionId: "dk-ribe-fritidscenter",
    website: "https://ribefritidscenter.dk/",
    url: "https://ribefritidscenter.dk/svoemmebad/priser/",
    checkedAt: "2026-12-30T06:38:34.701Z",
    proofs: ["Vores skabe kræver en 5,00 mønt.","3-15 år – Børn Enkeltbillet (Baby 0-2 år) Enkeltbillet 20 kr. 30 kr.","16+ Voksen Enkeltbillet 60, kr.","65-billet og studerende Enkeltbillet 50 kr."],
    previous: {"url":"https://ribefritidscenter.dk/svoemmebad/aabningstider-svoemmebad/","checkedAt":"2026-12-11T09:00:00.000Z","title":"Entré","scope":"16+ enkeltbillet 60kr from 1.9.2025; barn 3-15 30kr; baby 0-2 20kr","prices":["Voksen: 60 kr"],"terms":[]},
    destination: ["Ribe Fritidscenter","","561","Ribe Fritidscenter","Sportsvej 8, 6760 Ribe","indoor",false],
    digest: "c93ed71e7a61203909e05633dc84a0eb2c0865c565d772af8fec0b0da8aef2b2",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen fra 16 år 60 kr.","65-billet og studerende 50 kr.","Børn 3–15 år 30 kr.","Børn 0–2 år 20 kr."],
      terms: ["Tag en 5-krone med til skabet."],
    },
  },
  {
    sectionId: "dk-ringkoebing-svoemmehal",
    website: "https://www.ringkobingsvommehal.dk/",
    url: "https://www.ringkobingsvommehal.dk/priser",
    checkedAt: "2026-12-30T04:34:05.050Z",
    proofs: ["Enkelt 10-turskort Halvårskort Årskort Barn 0-4 år Gratis Gratis Gratis Gratis Barn 5-17 år kr. 35,00","Voksne kr. 55,00"],
    destination: ["Ringkøbing Svømmehal","","760","Ringkøbing Svømmehal","Kongevejen 52, 6950 Ringkøbing","indoor",false],
    digest: "9f01b5e8cbc9c5e9b397a365c1c1a8660a185110199edf3e38bc690d1c24f0db",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 5–17 år 35 kr.","Børn 0–4 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-ringsted-svoemmeland",
    website: "https://ringstedsportscenter.dk/",
    url: "https://ringstedsportscenter.dk/ringsted-svoemmeland/priser/",
    checkedAt: "2026-12-30T04:58:49.786Z",
    proofs: ["Hverdage efter klokken 14.00: 55 kr. (10 ture 495 kr.) Weekender, helligdage og udvidet åbningstid i ferier: 75 kr.","Morgensvømning : 30 kr. (10 ture 270 kr.) Pensionistsvømning på fredage: 25 kr. Børn under tre år er gratis.","Særligt på hverdage i skoleferier Entré før kl. 14.00: 75 kr. Entré efter kl. 14.00: 55 kr."],
    destination: ["Ringsted Svømmeland","","329","Ringsted Svømmeland","Teglovnsvej 46, 4100 Ringsted","indoor",false],
    digest: "71f4bf9ced1b5cc2af4445ef172950e24d7a2754986440533a351bafff0c4e18",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Hverdage efter kl. 14 koster 55 kr.","Weekender, helligdage og hverdage før kl. 14 i skoleferier koster 75 kr.","Morgensvømning 30 kr.","Pensionistsvømning fredag 25 kr.","Børn under 3 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-roedding-centret",
    website: "https://rcentret.dk/",
    url: "https://rcentret.dk/aktiviteter/svoemmehallen/priser/",
    checkedAt: "2026-12-30T06:03:42.245Z",
    proofs: ["BILLETPRISER 0-1 år kr. 15,- 2-12 år kr. 40,- (kun ifølge med ansvarlig voksen) Voksen kr. 60,- SAUNAGUS Tilkøb til stilleaftener kr. 60,- oveni alm. billettakst.","For at låse skabene kræver det en mønt på størrelse med en 20’er."],
    previous: {"url":"https://rcentret.dk/om-os/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen 60kr; 2-12år 40kr; 0-1år 15kr; saunagus +60kr","prices":["Voksen: 60 kr"],"terms":[]},
    destination: ["Rødding Centret","","575","Rødding Centret","Søndergyden 15, 6630 Rødding","indoor",false],
    digest: "036d1fefc263d3a4286fb97d4fd7e422a51056a3506694376e1862cc5f6cf091",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 60 kr.","Barn 2–12 år i følge med en ansvarlig voksen 40 kr.","Barn 0–1 år 15 kr.","Saunagus til stilleaftener 60 kr. ud over entréen"],
      terms: ["Tag en mønt på størrelse med en 20-krone med til skabet."],
    },
  },
  {
    sectionId: "dk-roedekro-svoemmehal",
    url: "https://aktivaabenraa.dk/svoemmehaller/priser-og-aabningstider",
    checkedAt: "2026-12-30T04:21:26.194Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Børn, pensionister* og studerende* Voksne Enkelt billet 35 kr. 55 kr.","Kun gældende for pensionister, førtidspensionister og studerende bosat i Aabenraa Kommune."],
    destination: ["Rødekro Svømmehal","Aabenraa Kommune","580","Rødekro Svømmehal","Østergade 61, 6230 Rødekro","indoor",false],
    digest: "062dee1bdc99b2eee835cbad08e565983014c428506fa462d4b07c4fb0623359",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 35 kr.","Pensionist, førtidspensionist eller studerende 35 kr."],
      terms: ["Pensionister og studerende skal bo i Aabenraa Kommune og kunne vise legitimation."],
    },
  },
  {
    sectionId: "dk-roenne-svoemmehal",
    website: "https://ronnesvommehal.dk/",
    url: "https://ronnesvommehal.dk/priser.html",
    checkedAt: "2026-12-30T04:24:13.422Z",
    proofs: ["VOKSNE 1 voksen kr. 75 1 voksen hverdag* kr. 60","PENSIONISTER og STUDERENDE under 25 år. 1 pensionist kr. 65 1 pensionist hverdag* kr. 50","BØRN til og med 15 år. 1 barn kr. 55 1 barn hverdag* kr. 40","Hverdag er gældende fra mandag til fredag i alle uger på nær skoleferier og helligdage."],
    previous: {"url":"https://ronnesvommehal.dk/priser.html","checkedAt":"2026-12-11T10:59:00.000Z","title":"Entré til svømmehallen","scope":"Offentlig svømning","prices":["Voksen 75 DKK; 60 DKK på hverdage uden for skoleferier og helligdage.","Barn til og med 15 år 55 DKK; 40 DKK på samme hverdage."],"terms":["Klippekort og årskort kan bruges alle dage. SaunaGus og hold har særskilte priser."]},
    destination: ["Rønne Svømmehal","","400","Rønne Svømmehal","Højvangen 1, 3700 Rønne","indoor",false],
    digest: "c606ceacc18dadf3a446b73542a5805e0fd5e796627da790f1fe833562a53b99",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 75 kr. eller 60 kr. på hverdage","Pensionister og studerende under 25 år 65 kr. eller 50 kr. på hverdage","Børn til og med 15 år 55 kr. eller 40 kr. på hverdage"],
      terms: ["Hverdagspris gælder mandag til fredag uden for skoleferier og helligdage."],
    },
  },
  {
    sectionId: "dk-romulus",
    url: "https://skallerup.dk/wellness",
    checkedAt: "2026-12-30T04:21:59.912Z",
    proofs: ["Dagsspa med frokost Fra DKK 325 pr. person"],
    destination: ["Romulus Spa & Wellness","Skallerup Seaside Resort","860","Romulus Spa & Wellness","Nordre Klitvej 21, 9800 Hjørring","mixed",false],
    digest: "0460b8320bf8d1fcdf6fb6d250b2d9da52198f4cef8395154aba1eac67d3dbbc",
    offer: {
      title: "Entré",
      scope: "Dagsspa med frokost",
      prices: ["Fra 325 kr. pr. person"],
      terms: [],
    },
  },
  {
    sectionId: "dk-ruds-vedby-friluftsbad",
    website: "https://rvfriluftsbad.soroe.dk/aabningstider",
    url: "https://rvfriluftsbad.soroe.dk/priser",
    checkedAt: "2026-12-30T04:35:29.091Z",
    proofs: ["Voksen over 16 år 30 kr. Barn under 16 år 25 kr."],
    destination: ["Ruds Vedby Friluftsbad","Sorø Kommune","340","Ruds Vedby Friluftsbad","Skolegade 15, 4291 Ruds Vedby","outdoor",false],
    digest: "249b1439be33ee8489d34d3a4cd53ac8d037274a9ce9140004117febee832138",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen over 16 år 30 kr.","Barn under 16 år 25 kr."],
      terms: ["Spørg i billetsalget om prisen for en 16-årig."],
    },
  },
  {
    sectionId: "dk-rundforbi-svoemmehal",
    url: "https://rudersdal.dk/kultur-og-fritid/svoemmehaller/rundforbi-svoemmehal",
    checkedAt: "2026-12-30T04:21:39.267Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Pr. bånd 10 klips bånd 20 klips bånd Månedsbånd Halvårsbånd Årsbånd Børn/pensionister 25 kr. 200 kr. 300 kr. 200 kr. 1000 kr. 1800 kr. Voksne 45 kr."],
    destination: ["Rundforbi Svømmehal","Rudersdal Kommune","230","Rundforbi Svømmehal","Egebækvej 118, 2850 Nærum","indoor",false],
    digest: "3513c84f298a3bc923daa36ea3e7afd9e43d08c433ca240213301fbbcc5ad41c",
    offer: {
      title: "Entré",
      scope: "Entré pr. armbånd",
      prices: ["Voksen 45 kr.","Barn eller pensionist 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-sakskoebing-svoemmehal",
    website: "https://saxsport.dk/svoemmehallens-aabningstider/",
    url: "https://saxsport.dk/priser/",
    checkedAt: "2026-12-30T04:56:24.295Z",
    proofs: ["Svømmehallen: Pris: Voksne 47,00 Børn (0-12 år) 40,00"],
    destination: ["Sakskøbing Svømmehal","Sakskøbing Sportcenter","376","Sakskøbing Svømmehal","P Hansens Vej 15, 4990 Sakskøbing","indoor",false],
    digest: "b87f7aa12bc6664688edb98cb927c03f2685b6ef841c8a299b4e1723ea970b9e",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 47 kr.","Barn 0–12 år 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-sandager-naes-badeland",
    url: "https://www.sandagernaes.dk/dagsgaest/",
    checkedAt: "2026-12-30T04:22:00.016Z",
    proofs: ["Badelandet er åbent fra den 5. maj til og med den 11. september.","Bemærk venligst, at i ugerne 29-31 er der som udgangspunkt kun adgang for campingpladsens overnattende gæster.","Adgang pr. person (for dagsgæster) DKK 65,-"],
    destination: ["Sandager Næs Badeland","Sandager Næs Camping","420","Sandager Næs Badeland","Strandgårdsvej 12, 5610 Assens","outdoor",false],
    digest: "58f8d49c756bbc868ed024f8b8762d4c5f4e3493b73b918626da0206f3fa4be5",
    offer: {
      title: "Entré",
      scope: "Badeland i sommersæsonen",
      prices: ["Dagsgæster 65 kr. pr. person"],
      terms: ["Badelandet har åbent 5. maj til 11. september.","I uge 29–31 er der normalt kun adgang for overnattende gæster. Ring og spørg om ledig plads."],
    },
  },
  {
    sectionId: "dk-sindal-svoemmehal",
    website: "https://sindalhallerne.dk/svoemmehallen/",
    url: "https://sindalhallerne.dk/svoemmehallen/priser",
    checkedAt: "2026-12-30T06:38:11.182Z",
    proofs: ["Morgensvømning 30 kr.","Offentlig Svømning 35 kr. - eller køb et kort 10 ture 300 kr. Børn 0-16 år 25 kr. - 10 turskort 200 kr. Saunagus 10 kr."],
    destination: ["Sindal Svømmehal","","860","Sindal Svømmehal","Islandsgade 22, 9870 Sindal","indoor",false],
    digest: "0b832d99b18d05609ebaa2e96dcf2998d1831db260c0b27c94e3dcd12af2a474",
    offer: {
      title: "Entré",
      scope: "Offentlig svømning",
      prices: ["Offentlig svømning 35 kr.","Børn 0–16 år 25 kr.","Morgensvømning 30 kr.","Saunagus 10 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-skaerbaekcentret-svoemmehal",
    url: "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
    checkedAt: "2026-12-30T04:22:00.094Z",
    proofs: ["Entrépriser: inkl. sauna, spabad og dampbad 1-turs billet","Baby (0-2 år) DKK 10,-","Børn (3-15 år) DKK 30,-","Voksne (16-64 år) DKK 60,-","65+ samt studerende DKK 45,-"],
    previous: {"url":"https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne 16-64: DKK 60,- incl. sauna, spabad og dampbad; children 3-15: 30; baby 0-2: 10; 65+/students: 45","prices":["Voksen: 60 kr"],"terms":[]},
    destination: ["Skærbækcentret Svømmehal","Skærbækcentret","550","Skærbækcentret Svømmehal","Storegade 46, 6780 Skærbæk","indoor",false],
    digest: "09d016055944d525dff99ddafd8cee12d0798d46d0b1a268bad970f40f5cf0e9",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 16–64 år 60 kr.","Gæster fra 65 år og studerende 45 kr.","Barn 3–15 år 30 kr.","Barn 0–2 år 10 kr."],
      terms: ["Sauna, spabad og dampbad er med i prisen."],
    },
  },
  {
    sectionId: "dk-skagen-kultur-og-fritidscenter",
    website: "https://skfc.dk/",
    url: "https://skfc.dk/priser-svoemmehal/",
    checkedAt: "2026-12-30T04:35:30.054Z",
    proofs: ["Priser Voksen 50 Kr. 10 turs kort 375 Kr. 20 turs kort 675 Kr. Børn (0-13 år) 35 Kr."],
    destination: ["Skagen Kultur- og Fritidscenter","","813","Skagen Kultur- og Fritidscenter","Kirkevej 19, 9990 Skagen","indoor",false],
    digest: "23b1b45d1fd589074367c4fef4a02902c9985c89a7b14c35bc79eb253c2910b5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Barn 0–13 år 35 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-skals-idraetscenter",
    website: "https://www.skalsidraetscenter.dk/",
    url: "https://www.skalsidraetscenter.dk/svommehal/abningstider",
    checkedAt: "2026-12-30T04:24:37.693Z",
    proofs: ["Enkelt tur Bemærk Voksne kr. 45,- Der kaldes op af vandet 15 minutter før lukketid. Børn under 15 år kr. 35,-"],
    previous: {"url":"https://www.skalsidraetscenter.dk/svommehal/abningstider","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen enkelt","prices":["Voksen: 45 kr"],"terms":[]},
    destination: ["Skals Idrætscenter","","791","Skals Idrætscenter","Kærvej 9, 8832 Skals","indoor",false],
    digest: "aa49895f8d0e9f54cf778ef7210e6513368da2a10609310cda3a4d14f2f9f41c",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 45 kr.","Barn under 15 år 35 kr."],
      terms: ["Du skal op af vandet 15 minutter før lukketid."],
    },
  },
  {
    sectionId: "dk-skansen-svoemmehal",
    website: "https://oplevskansen.dk/",
    url: "https://oplevskansen.dk/bad-wellness/priser.aspx",
    checkedAt: "2026-12-30T04:56:08.224Z",
    proofs: ["Svømmehal, hverdage til kl. 14 Kommer du kl. 13.00 eller senere, vælg en anden billet. Op af bassinet senest kl. 14.00.","Voksen 56 kr. 504 kr. 1.176 kr. Pensionist 38 kr. 342 kr. 798 kr. Barn 3-14 år 44 kr.","Svømmehal, efter kl. 14 og weekend Gælder også helligdage.","Voksen 64 kr. 576 kr. 1.344 kr. Pensionist 48 kr. 432 kr. 1.008 kr. Barn 3-14 år 44 kr."],
    destination: ["Skansen Svømmehal","Nørresundby Idrætscenter","851","Skansen Svømmehal","Lerumbakken 11, 9400 Nørresundby","indoor",false],
    digest: "850b30e4524abc58392207a028c56967313bcfda0362905cd4f9bfa4f9307c16",
    offer: {
      title: "Entré",
      scope: "Svømmehal",
      prices: ["Hverdage til kl. 14 koster 56 kr. for voksne og 38 kr. for pensionister","Efter kl. 14 samt i weekender og på helligdage koster det 64 kr. for voksne og 48 kr. for pensionister","Barn 3–14 år 44 kr."],
      terms: ["Den tidlige hverdagsbillet kræver ankomst før kl. 13. Du skal op af bassinet senest kl. 14."],
    },
  },
  {
    sectionId: "dk-skive-badeland",
    url: "https://kcskive.dk/badeland/",
    checkedAt: "2026-12-30T04:22:00.282Z",
    proofs: ["Børn under 2 år. 20 kr.","Enkeltbillet børn/stud./pens. 50 kr. Enkeltbillet voksen. 75 kr."],
    destination: ["KCS Badeland","KulturCenter Skive","779","KCS Badeland","Skyttevej 12, 7800 Skive","indoor",false],
    digest: "de327ea781856395f66ab52973a1165fd794844faddc76eaa606fa6cc2a83c8f",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 75 kr.","Barn, studerende eller pensionist 50 kr.","Børn under 2 år 20 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-slangerup-svoemmehal",
    website: "https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider",
    url: "https://idraet.frederikssund.dk/Svoemmehaller/Koeb-Billet",
    checkedAt: "2026-12-30T04:57:57.450Z",
    proofs: ["Priser markeret med * er gældende fra 1/1-2027 Enkeltbillet Frederikssund Slangerup Voksen (16-64 år) 62,- / (64,-)* 45,- / (47,-)* Barn (0-15 år) 31,- / (32,-)* 23,- / (24,-)* Pensionist (+65 år)* 31,- / (32,-)* 23,- / (24,-)*"],
    until: "2026-12-31T23:00:00Z",
    destination: ["Slangerup Svømmehal","Frederikssund Idrætsanlæg","250","Slangerup Svømmehal","Idrætsvej 5, 3550 Slangerup","indoor",false],
    digest: "ab1af4fdbe285dedb3c4040f910138b827c8c0c314aeaf10c97df0abaf388bd5",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["16–64 år 45 kr. i 2026 og 47 kr. i 2027","Barn 0–15 år eller pensionist fra 65 år 23 kr. i 2026 og 24 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId:"dk-slotsoebadet",website:"https://akturum.dk/slotssobadet/",url:"https://akturum.dk/slotssobadet/priser/",
    checkedAt:"2026-12-31T12:11:12.224Z",
    destination:["Slotsøbadet","","621","Slotsøbadet","Hospitalsgade 16, 6000 Kolding","indoor",false],
    digest:"e129e607c18558705066dc6623c741469a35f1c2402aab66ab08d0934115a500",
    previous:{url:"https://akturum.dk/slotssobadet/priser/",checkedAt:"2026-12-30T04:55:07.671Z",title:"Entré",scope:"Enkeltbillet",
      prices:["Fra 15 år 80 kr.","Barn 3–14 år 50 kr.","Barn 0–2 år 22 kr."],
      terms:["I weekender, på helligdage og i skoleferier koster billetten 87 kr. fra 15 år og 57 kr. for børn på 3–14 år."]},
    proofs:["Voksen 15+ kr. 80,- // (lørdag, søndag, helligdage samt skoleferie) kr. 87,-",
      "Førtids-* og folkepensionist 67+ kr. 50,- // (lørdag, søndag, helligdage samt skoleferie) kr. 57,- *medbring dokumentation",
      "Baby 0 – 2 år kr. 22,-","Børn 3-14 år kr. 50,- // (lørdag, søndag, helligdage samt skoleferie) kr. 57,-",
      "Tvillingerabat (0-2 år) – En ekstra voksen med gratis","Gruppe (min. 12 personer) kr. 75,- pr. voksen – kr. 45,- pr. barn"],
    offer:{title:"Entré",scope:"Enkeltbillet til svømmehallen",
      prices:["Fra 15 år 80 kr.","Barn 3–14 år 50 kr.","Baby 0–2 år 22 kr.","Førtids- og folkepensionist 67+ 50 kr.",
        "Weekend, helligdag, skoleferie: voksen 87 kr., barn 3–14 år eller pensionist 57 kr.",
        "Hverdagsgruppe mindst 12 personer: voksen 75 kr., barn 45 kr."],
      terms:["Pensionistrabat kræver dokumentation ved førtidspension. For tvillinger 0–2 år får en ekstra voksen gratis adgang.",
        "Ledsagerordning fra 10 år kræver gyldigt ledsagerkort og ID; ledsager skal være mindst 15 år. Børn alene skal være mindst 10 år og habile svømmere.",
        "Særskilt billet eller tillæg til infrarød sauna og saunagus. Ingen særlige 2027-årstakster oplyst."]},
  },
  {
    sectionId: "dk-sluseholmen",
    website: "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/sluseholmen",
    url: "https://svoemkbh.kk.dk/billetter/priser",
    checkedAt: "2026-12-30T04:55:11.112Z",
    proofs: ["Havnebadene , Helgoland Badeanstalt , Bavnehøj Friluftsbad og badezonerne 0,-"],
    destination: ["Havnebadet Sluseholmen","Københavns Kommune","101","Havnebadet Sluseholmen","Ben Websters Vej 69, 2450 København SV","outdoor",false],
    digest: "45dd86dad0678a01df1b38216b3d11096677a31b473a6cc8c5f53a42a82dc061",
    offer: {
      title: "Entré",
      scope: "Udendørsanlæg",
      prices: ["Gratis adgang"],
      terms: [],
    },
  },
  {
    sectionId: "dk-snedsted-hallen",
    website: "https://snedstedhallen.dk/",
    url: "https://www.snedstedhallen.dk/SV%c3%98MMEHAL",
    checkedAt: "2026-12-30T04:24:14.725Z",
    proofs: ["Børn: 20 kr. Voksne 35 kr.","PRISER Barn 20,00 Voksen 35,00","Hvis du har abonnement til fitnesscenteret kan du også benytte svømmehallen når der er offentlig svømning"],
    previous: {"url":"https://www.snedstedhallen.dk/SV%c3%98MMEHAL","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"10-turskort voksen 270 / barn 150 in price table; intro text says '10-turskort 300 kr' — conflict flagged","prices":["Voksen: 35 kr"],"terms":[]},
    destination: ["Snedsted Hallen","","787","Snedsted Hallen","Øster Alle 10, 7752 Snedsted","indoor",false],
    digest: "a7f58f8df50b3866dc17e235ef15ac209ccf42e3c7e97f9e15708ed7dba0b3ea",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 35 kr.","Barn 20 kr."],
      terms: ["Et abonnement til fitnesscentret giver også adgang til offentlig svømning."],
    },
  },
  {
    sectionId: "dk-solbjerg-svoemmehal",
    url: "https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",
    checkedAt: "2026-12-30T04:22:02.699Z",
    proofs: ["Priser: Familie: 60 kr. Enkeltperson: 30 kr. Betaling og adgang: Billetter købes direkte hos livredderen via MobilePay"],
    previous: {"title":"Adgang","url":"https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/","checkedAt":"2026-12-08T11:01:21.916Z","prices":["Enkeltbillet: 30 DKK","Familiebillet: 60 DKK"],"terms":["Åben svømmehal lørdag. Motionssvømning og familiesvømning kan desuden bookes pr. gang."]},
    destination: ["Solbjerg Svømmehal","Solbjerg IF Svømning","751","Solbjerg Svømmehal","Kærgårdsvej 4, 8355 Solbjerg","indoor",false],
    digest: "fb09b8039e4c5a09e54e074183e6f8bedbf9ddeb74c0cfa5ec24d7a1247608b8",
    offer: {
      title: "Entré",
      scope: "Åben svømmehal",
      prices: ["Enkeltperson 30 kr.","Familie 60 kr."],
      terms: ["Køb billet med MobilePay hos livredderen. Vis den godkendte betaling inden adgang."],
    },
  },
  {
    sectionId: "dk-spektrum-odder-svoemmehal",
    url: "https://spektrumodder.dk/svoemmehallen/",
    checkedAt: "2026-12-31T13:16:23.077Z",
    previous:{url:"https://spektrumodder.dk/svoemmehallen/",checkedAt:"2026-12-31T04:46:52.186Z",title:"Entré",scope:"Dagsbillet",prices:["Voksen 55 kr.","Barn 0–15 år 35 kr."],terms:[]},
    proofs: ["Priser Dagsbillet kr 35/55,- børn (0-15 år) 35,- voksne 55,-","Månedskort Gælder alle offenlige åbningstider kr 450,-","Månedskort Morgensvømning kr 325,- Man-ons-fre kl 06-09","Familiekort kr 500,- Voksne bruger to kryds på kortet og børn 1 kryds."],
    destination: ["Spektrum Odder Svømmehal","Spektrum Odder","727","Spektrum Odder Svømmehal","Nølevvej 6, 8300 Odder","indoor",false],
    digest: "b765d1d60583f4c839c4e978b4f0d4a3c3ca37d66f05d0bf255a4160c17cf2f1",
    offer: {
      title: "Entré",
      scope: "Dagsbillet",
      prices: ["Voksen 55 kr.","Barn 0–15 år 35 kr.","Voksen månedskort 450 kr.","Voksen månedskort morgensvømning 325 kr.","Familiekort 500 kr."],
      terms: ["Månedskort er personlige; morgensvømmekort gælder man/ons/fre 06–09, ikke juli og helligdage.","Familiekort: 20 klip; voksen bruger to, barn ét."],
    },
  },
  {
    sectionId: "dk-spjald-fritidscenter",
    url: "https://spjaldcenter.dk/faciliteter/svoemmehal-2/",
    checkedAt: "2026-12-31T13:51:14.373Z",
    proofs: ["Priser Voksne 30 kr. Børn (0-14 år) 15 kr. Man betaler inde i selve svømmehallen (hos livredderen)", "Hold børnefødselsdag i svømmehallen! Lej 1 time i svømmehallen inkl. livredder for 600 kr.", "der kan benyttes både kontanter og mobilepay."],
    destination: ["Spjald Fritidscenter","","760","Spjald Fritidscenter","Halvejen 4, 6971 Spjald","indoor",false],
    digest: "438db1cb2499299b1bbbed5493d717ee9b88e91c4b89506bcef7b593f9ce4edf",
    previous: {"url": "https://spjaldcenter.dk/faciliteter/svoemmehal-2/", "checkedAt": "2026-12-30T22:16:39.150Z", "title": "Entré", "scope": "Enkeltbillet", "prices": ["Voksen 30 kr.", "Barn 0–14 år 15 kr."], "terms": ["Betal hos livredderen i svømmehallen."]},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 30 kr.", "Barn 0–14 år 15 kr.", "Privat børnefødselsdag 1 time med livredder 600 kr."],
      terms: ["Betal hos livredderen i svømmehallen.", "Betaling med kontanter eller MobilePay. Privat leje er særskilt fra offentlig svømning."],
    },
  },
  {
    "sectionId": "dk-sportium-svoemmehal",
    "url": "https://sportium.dk/sport-og-fritid/svoemmehal-og-wellness-spa/",
    "checkedAt": "2026-12-31T13:47:20.352Z",
    "destination": [
      "Sportium Svømmehal",
      "Sportium",
      "573",
      "Sportium Svømmehal",
      "Lerpøtvej 55, 6800 Varde",
      "mixed",
      false
    ],
    "digest": "b74ad7a263c26902ccae0a59958d93d599aacc69733a02d062ad53f536a77c31",
    "proofs": [
      "Priser - Svømmehal & Wellness Alle priser er inkl. Wellness. Nyt fra 1. januar 2027",
      "Enkeltbillet - dag/aften svømning Barn, 0 til og med 2 år: 40,00 kr. Barn, 3 til og med 13 år: 60,00 kr. Pensionist: 65,00 kr. Voksen: 75,00 kr.",
      "Enkeltbillet - morgensvømning/søndag aften Alle aldersgrupper: 75,00 kr.",
      "Guldkort - alle åbningstider Årskort barn/pensionist: 2.500 kr. Årskort voksen: 3.100 kr."
    ],
    "previous": {
      "url": "https://sportium.dk/aabningstider/",
      "checkedAt": "2026-12-11T12:00:00.000Z",
      "title": "Entré",
      "scope": "Voksen enkelt dag/aften incl wellness; morning/Sun eve all ages 75; child0-2 40,3-13 60, pensionist65; new structure 1 Jan 2027 announced",
      "prices": [
        "Voksen: 75 kr"
      ],
      "terms": []
    },
    "until": "2026-12-31T23:00:00Z",
    "offer": {
      "title": "Entré",
      "scope": "Dag/aften og morgensvømning til og med 31. december 2026",
      "prices": [
        "Dag/aften voksen 75 kr.",
        "Dag/aften pensionist 65 kr.",
        "Dag/aften barn 3–13 år 60 kr.; barn 0–2 år 40 kr.",
        "Morgensvømning/søndag aften alle aldersgrupper 75 kr.",
        "Dag/aften 10 ture voksen/pensionist/barn 0–13 år 650/600/550 kr.",
        "Dag/aften 6 måneder voksen 1.750 kr., barn/pensionist 1.400 kr.",
        "Morgensvømning/søndag aften 6 måneder voksen 1.600 kr., barn/pensionist 1.400 kr.; 12 måneder 2.600/2.100 kr.",
        "Guldkort alle åbningstider år voksen 3.100 kr., barn/pensionist 2.500 kr."
      ],
      "terms": [
        "Wellness er med i prisen. Én gratis ledsager med ledsagerkort. Børn under 3 år skal anvende både badeble og neoprenbadebukser; børn skal være under opsyn af en voksen.",
        "10-turskort gyldige ét år. De gamle abonnementer kan ikke længere forlænges, men fortsætter til udløbsdatoen, også i 2027. Privat wellness 1.500 kr./time; gusmester 250 kr./time."
      ]
    }
  },
  {
    "sectionId": "dk-sportium-svoemmehal",
    "url": "https://sportium.dk/sport-og-fritid/svoemmehal-og-wellness-spa/",
    "checkedAt": "2026-12-31T13:47:20.352Z",
    "destination": [
      "Sportium Svømmehal",
      "Sportium",
      "573",
      "Sportium Svømmehal",
      "Lerpøtvej 55, 6800 Varde",
      "mixed",
      false
    ],
    "digest": "b74ad7a263c26902ccae0a59958d93d599aacc69733a02d062ad53f536a77c31",
    "proofs": [
      "Priser fra 1. januar 2027",
      "Alle billetter og kort gælder i alle vores offentlige åbningstider, og alle priser er fortsat inkl. Wellness. Enkeltbillet Barn, 0-2 år: 40,00 kr. Barn, 3-13 år: 60,00 kr. Pensionist: 65,00 kr. Voksen: 75,00 kr.",
      "20-turskort NYHED Barn, 0–13 år: 1.050 kr. Pensionist: 1.150 kr. Voksen: 1.200 kr.",
      "Årskort Barn/pensionist: 2.650 kr. Voksen: 3.100 kr."
    ],
    "previous": {
      "url": "https://sportium.dk/sport-og-fritid/svoemmehal-og-wellness-spa/",
      "checkedAt": "2026-12-31T13:47:20.352Z",
      "title": "Entré",
      "scope": "Dag/aften og morgensvømning til og med 31. december 2026",
      "prices": [
        "Dag/aften voksen 75 kr.",
        "Dag/aften pensionist 65 kr.",
        "Dag/aften barn 3–13 år 60 kr.; barn 0–2 år 40 kr.",
        "Morgensvømning/søndag aften alle aldersgrupper 75 kr.",
        "Dag/aften 10 ture voksen/pensionist/barn 0–13 år 650/600/550 kr.",
        "Dag/aften 6 måneder voksen 1.750 kr., barn/pensionist 1.400 kr.",
        "Morgensvømning/søndag aften 6 måneder voksen 1.600 kr., barn/pensionist 1.400 kr.; 12 måneder 2.600/2.100 kr.",
        "Guldkort alle åbningstider år voksen 3.100 kr., barn/pensionist 2.500 kr."
      ],
      "terms": [
        "Wellness er med i prisen. Én gratis ledsager med ledsagerkort. Børn under 3 år skal anvende både badeble og neoprenbadebukser; børn skal være under opsyn af en voksen.",
        "10-turskort gyldige ét år. De gamle abonnementer kan ikke længere forlænges, men fortsætter til udløbsdatoen, også i 2027. Privat wellness 1.500 kr./time; gusmester 250 kr./time."
      ]
    },
    "previousAlternatives": [
      {
        "url": "https://sportium.dk/aabningstider/",
        "checkedAt": "2026-12-11T12:00:00.000Z",
        "title": "Entré",
        "scope": "Voksen enkelt dag/aften incl wellness; morning/Sun eve all ages 75; child0-2 40,3-13 60, pensionist65; new structure 1 Jan 2027 announced",
        "prices": [
          "Voksen: 75 kr"
        ],
        "terms": []
      },
      {
        "url": "https://sportium.dk/sport-og-fritid/svoemmehal-og-wellness-spa/",
        "checkedAt": "2026-12-30T04:22:00.687Z",
        "title": "Entré",
        "scope": "Enkeltbillet fra 1. januar 2027",
        "prices": [
          "Voksen 75 kr.",
          "Pensionist 65 kr.",
          "Børn 3–13 år 60 kr.",
          "Børn 0–2 år 40 kr."
        ],
        "terms": [
          "Wellness er med i prisen. Billetterne gælder i alle offentlige åbningstider."
        ]
      }
    ],
    "until": "2027-12-30T23:00:00Z",
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet fra 1. januar 2027",
      "prices": [
        "Voksen 75 kr.",
        "Pensionist 65 kr.",
        "Børn 3–13 år 60 kr.",
        "Børn 0–2 år 40 kr.",
        "10 ture voksen/pensionist/barn 0–13 år 650/600/550 kr.",
        "20 ture voksen/pensionist/barn 0–13 år 1.200/1.150/1.050 kr.",
        "6 måneder voksen 1.750 kr., barn/pensionist 1.400 kr.",
        "Årskort voksen 3.100 kr., barn/pensionist 2.650 kr."
      ],
      "terms": [
        "Wellness er med i prisen. Én gratis ledsager med ledsagerkort. Børn under 3 år skal anvende både badeble og neoprenbadebukser; børn skal være under opsyn af en voksen.",
        "Alle billetter og kort gælder i alle offentlige åbningstider. 10- og 20-turskort gyldige ét år. Gamle abonnementer fortsætter til deres udløbsdato. Privat wellness 1.500 kr./time; gusmester 250 kr./time."
      ]
    },
    "from": "2026-12-31T23:00:00Z"
  },
  {
    sectionId: "dk-sportscenter-danmark",
    website: "https://sportscenterdk.com/",
    url: "https://sportscenterdk.com/billetter/",
    checkedAt: "2026-12-30T06:38:44.896Z",
    proofs: ["Svømmehal og spaområde 0-13 år Billet sælges i Sportsbooking / receptionen","Alle aktive gæster 3+ år skal benytte armbånd til check-in. Der opkræves dkk 40.- i depositum pr. armbånd pr. gæst. Depositum refunderes kun på besøgsdagen i Sportsbooking eller Sportskiosk. Weekend pris gælder lørdag og søndag samt alle danske helligdage. 40.- Hverdag 50.- Weekend Helligdag Svømmehal og spaområde 14+ år","70.- Hverdag 90.- Weekend Helligdag"],
    previous: {"url":"https://sportscenterdk.com/information/aabningstider/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Svømmehal+spaområde: voksen 14+ 70 kr hverdag / 90 kr weekend; barn 0-13 40/50 kr. Helligdag/ferie rate unknown (do not assume weekend rate).","prices":["Voksen 14+ hverdag: 70 kr","Voksen 14+ weekend: 90 kr"],"terms":["Depositum: 40 kr pr. armbånd pr. gæst (3+ år), refundable same day only in Sportsbooking/Sportskiosk - deposit, not admission."]},
    destination: ["Sportscenter Danmark","Sportscenter Danmark","575","Sportscenter Danmark","Petersmindevej 1, 6600 Vejen","indoor",false],
    digest: "e57d869e1178beac3c6fd8f60c2f838a1d6fc0016bebe0056fc39d00464709ac",
    offer: {
      title: "Entré",
      scope: "Svømmehal og spaområde",
      prices: ["Fra 14 år 70 kr. på hverdage og 90 kr. i weekender og på danske helligdage","Børn 0–13 år 40 kr. på hverdage og 50 kr. i weekender og på danske helligdage"],
      terms: ["Aktive gæster fra 3 år skal have armbånd. Depositum er 40 kr. pr. person og kan kun tilbagebetales på besøgsdagen i Sportsbooking eller Sportskiosk."],
    },
  },
  {
    sectionId: "dk-sportspark-blaavandshuk",
    url: "https://sportspark.dk/svoemmehal-badeland/",
    checkedAt: "2026-12-31T13:47:20.734Z",
    // Planned May reopening: recheck reduced prices before May, not an opening promise.
    until: "2027-04-30T22:00:00Z",
    proofs: ["Nedsat pris, mens badelandet er lukket — priser pr. person Voksne 50 kr.enkeltbillet Børn 3-12 år 30 kr.enkeltbillet Børn 0-2 år Gratisenkeltbillet", "Morgensvømning · Voksne 45 kr.Hverdage kl. 06:00–08:00 Morgensvømning · 0–12 år 35 kr.Hverdage kl. 06:00–08:00", "10-turskort voksne 640 kr.over 12 år 10-turskort børn 440 kr.0-12 år Årskort 2.100 kr.ubegrænset", "Kræver gusbillet — 25 kr. oveni indgangen", "Du får 10 kr. retur når du aflevere nøglen efter dit besøg."],
    previous: {"url": "https://sportspark.dk/svoemmehal-badeland/", "checkedAt": "2026-12-30T04:22:00.851Z", "title": "Entré", "scope": "Nedsat pris, mens badelandet er lukket", "prices": ["Voksen 50 kr.", "Barn 3–12 år 30 kr.", "Barn 0–2 år gratis", "Morgensvømning på hverdage kl. 06–08 koster 45 kr. for voksne og 35 kr. for børn 0–12 år"], "terms": []},
    previousAlternatives: [{"url": "https://sportspark.dk/svoemmehal-badeland/", "checkedAt": "2026-12-11T09:00:00.000Z", "title": "Entré", "scope": "Reduced while badeland closed; child3-12 30,0-2 free, morning adult45/child35 weekdays06-08; saunagus +25", "prices": ["Voksen: 50 kr"], "terms": []}],
    destination: ["Sportspark Blåvandshuk","","573","Sportspark Blåvandshuk","Strandvejen 2, 6840 Oksbøl","indoor",false],
    digest: "26d0bd149ea59c70b02ff3115e4a37855c57b4965b095abec62440e43902271e",
    offer: {
      title: "Entré",
      scope: "Nedsat pris, mens badelandet er lukket",
      prices: ["Voksen 50 kr.", "Barn 3–12 år 30 kr.", "Barn 0–2 år gratis", "Morgensvømning på hverdage kl. 06–08 koster 45 kr. for voksne og 35 kr. for børn 0–12 år", "10 ture voksen over 12 år 640 kr., barn 0–12 år 440 kr.", "Årskort 2.100 kr.", "Udvalgte saunagus kræver tillægsbillet 25 kr."],
      terms: ["Fri adgang med Fitness+Aqua-medlemskab. Ingen forhåndsbooking til offentligt bad; børn under 12 år med voksen. Nøgle til skab 20 kr., 10 kr. tilbage ved aflevering. Blebørn skal bruge badeble og blebadebukser. Nedsatte enkeltpriser mens badelandet er lukket; ved genåbning i maj 2027 skal taksterne bekræftes igen."],
    },
  },
  {
    sectionId: "dk-stevnsbadet",
    url: "https://www.stevns.dk/oplev-stevns/fritid-and-foreningsliv/stevnsbadet",
    checkedAt: "2026-12-30T04:22:00.858Z",
    proofs: ["Voksne - billetpriser Stevnsbadet Produkter Billetpriser Enkeltbillet svømmehal 50 kr.","Børn u. 17 år, studerende m. studiekort og pensionister Billetter Billetpriser Børn u. 3 år Gratis Enkeltbillet Svømmehal 35 kr."],
    destination: ["Stevnsbadet","Stevns Kommune","336","Stevnsbadet","Parkvej 2, 4660 Store Heddinge","indoor",false],
    digest: "e02a89045f7d4e6a9b203b94ea11a8f671af138d635fc804d8e6fe6474de9108",
    offer: {
      title: "Entré",
      scope: "Svømmehal",
      prices: ["Voksen 50 kr.","Barn under 17 år, studerende med studiekort eller pensionist 35 kr.","Børn under 3 år gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-strib-svoemme-og-motionscenter",
    website: "https://lsok.dk/",
    url: "https://lsok.dk/lsok-sport-kultur/sport/svoemmehal/svom-praktisk/",
    checkedAt: "2026-12-30T04:56:50.376Z",
    proofs: ["Babyer (under 2 år): 15 kr. pr. Børn (2 – 14 år): 35 kr.","Voksenbillet (15+ år): 55 kr.","Pensionistsvømning (kun i pensionist tiden): 40 kr."],
    destination: ["Strib Svømme- og Motionscenter","","410","Strib Svømme- og Motionscenter","Øster Alle 4, 5500 Middelfart","indoor",false],
    digest: "a17b04a76c9349f3f256dcaeef80d9448c24e66166ffa468601ea0221919a7cd",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 55 kr.","Barn 2–14 år 35 kr.","Børn under 2 år 15 kr.","Pensionistsvømning i pensionisttiden 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-struer-svoemmehal",
    url: "https://struerenergipark.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:22:00.967Z",
    proofs: ["Priser børn ( 3-15 år): Enkelt billet 30,- kroner","Priser voksne: Enkelt billet 48,- kroner","Priser pensionister: Enkelt billet 48,- kroner","Billetter til offentlig svømning købes i Sportscafeen."],
    previous: {"url":"https://struerenergipark.dk/svoemmehal/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Official Priser; pensionist 48 kr","prices":["Voksen: 48 kr"],"terms":[]},
    destination: ["Struer Svømmehal","","671","Struer Svømmehal","Park Alle 6, 7600 Struer","indoor",false],
    digest: "f6c262b42f1b4a15abdb6688762bb90d94dabe246b9f359d88d51b32a546fb98",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen og pensionist 48 kr.","Barn 3–15 år 30 kr."],
      terms: ["Køb billet til offentlig svømning i sportscaféen."],
    },
  },
  {
    sectionId: "dk-sundby-bad",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/sundby-bad",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-30T05:06:47.079Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","I weekenderne gælder grøn tid i den første morgentime i Emdrup Bad, Frankrigsgade Svømmehal, Hillerødgade Bad, Vesterbro Bad og Sundby Bad."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Sundby Bad","Københavns Kommune","101","Sundby Bad","Sundbyvestervej 50, 2300 København S","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Almindelig enkeltbillet",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],
      terms: ["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."],
    },
  },
  {
    sectionId: "dk-svoemmecenter-nordfalster",
    website: "https://www.svoemvelvaere.dk/%C3%A5bningstider/1155",
    url: "https://www.svoemvelvaere.dk/priser/980",
    checkedAt: "2026-12-30T04:35:02.984Z",
    proofs: ["Priser offentlig svømning Voksne kr. 65,- Børn kr. 45,- Pensionister kr. 50,- Morgensvømning kr. 50,- Unge (15-20 år) kr. 50,-"],
    destination: ["Svømmecenter Nordfalster","Svøm & Velvære","376","Svømmecenter Nordfalster","Stationspladsen 8, 4840 Nørre Alslev","indoor",false],
    digest: "5c1efc7a54679d8631aea9384194fcee3099f2b6804d11842d32b558b118b6b3",
    offer: {
      title: "Entré",
      scope: "Offentlig svømning",
      prices: ["Voksen 65 kr.","Barn 45 kr.","Ung 15–20 år eller pensionist 50 kr.","Morgensvømning 50 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-svoemmecenter-nordvest",
    website: "https://nordvestbadet.silkeborg.dk/",
    url: "https://nordvestbadet.silkeborg.dk/priser",
    checkedAt: "2026-12-30T04:35:47.009Z",
    proofs: ["Entre voksen 45,00 kr. Entre barn (0-14 år) 25,00 kr."],
    destination: ["Svømmecenter Nordvest","Silkeborg Kommune","740","Svømmecenter Nordvest","Nylandsvej 80, 8600 Silkeborg","indoor",false],
    digest: "97767d92640307a2c834276a4992d1e8b0a52a1c012b1ad7af43a131a75649cb",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 45 kr.","Barn 0–14 år 25 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-svoemmecenter-terndrup",
    website: "https://www.terndrupby.dk/tic/svoemmehallen/",
    url: "https://www.terndrupby.dk/tic/svoemmehallen/priser/",
    checkedAt: "2026-12-30T04:34:06.450Z",
    proofs: ["Billetter og kort svømmehal Ledsagere med ledsagerkort Gratis Baby (0 indtil 2 år) 20 Barn (Fra 2 indtil 14 år) 30 Voksen (Fra 14 år) 40"],
    destination: ["Svømmecenter Terndrup","","840","Svømmecenter Terndrup","Terndrup Halvej 5, 9575 Terndrup","indoor",false],
    digest: "def6feaab44e71c49b26376ea7ffefe9b3f0381d295f90a45fa634e5c6c78c5d",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 14 år 40 kr.","Barn 2–13 år 30 kr.","Barn under 2 år 20 kr.","Ledsager med ledsagerkort gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-svoemmehallen-i-gudenaacenteret",
    url: "https://gudenaacenteret.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:22:01.196Z",
    proofs: ["Enkeltbilletter: 10-turskort: Børn 0-15 år: 20,- kr. 150,- kr Voksen: 36,- kr. 330,- kr"],
    destination: ["Svømmehallen i Gudenåcenteret","","766","Svømmehallen i Gudenåcenteret","Kirkevej 10, 7160 Tørring","indoor",false],
    digest: "9ac397b958a59437a43521e2af615a8a627d0acb7c65fb41151ea5beb6e7a950",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 36 kr.","Barn 0–15 år 20 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-svoemmestadion-danmark",
    website: "https://svdk.dk/",
    url: "https://svdk.dk/priser-svdk/",
    checkedAt: "2026-12-30T04:55:31.322Z",
    proofs: ["Dagsbillet Førtids-, senior- og folkepensionister kr. 57,- Voksen kr. 92,- Studerende kr. 77,- Barn (3-15 år) kr. 57,- Baby (1-2 år) kr. 27,- Baby (0 år) kr. 0,-"],
    destination: ["Svømmestadion Danmark","","561","Svømmestadion Danmark","Gl Vardevej 60, 6700 Esbjerg","indoor",false],
    digest: "e8cc587fddf40d303b61c28c309ab1e0755a2bd701b0f338b7b62b597e7c05ae",
    offer: {
      title: "Entré",
      scope: "Dagsbillet til badelandet",
      prices: ["Voksen 92 kr.","Studerende 77 kr.","Barn 3–15 år eller førtids-, senior- eller folkepensionist 57 kr.","Barn 1–2 år 27 kr.","Børn under 1 år gratis"],
      terms: [],
    },
  },
  {
    "sectionId": "dk-sydthy",
    "website": "https://www.sydthykurbad.dk/aabningstider-sydthy-kurbad",
    "url": "https://www.sydthykurbad.dk/priser-info-sydthy-kurbad",
    "checkedAt": "2026-12-31T10:30:46.953Z",
    "destination": [
      "Sydthy Kurbad",
      "Sydthy Kurbad",
      "787",
      "Sydthy Kurbad",
      "Idrætsvej 5, 7760 Hurup Thy",
      "mixed",
      false
    ],
    "digest": "732405d0b5b563b67097029fd5f645047e3504099822c20733bd49ce43879960",
    "proofs": [
      "Priser fra 1. januar, 2027 Tirsdag og onsdag, torsdag, fredag, søndag: 245,- kr Lørdage: 295,- kr.",
      "Entrebilletten inkluderer Entre – inde og ude Badesko Frugt, te, kaffe og vand",
      "Du har også mulighed for at leje et håndklæde for 25 kr. og en badekåbe for 40 kr.",
      "Vi modtager officielle ledsagerkort, på alle hverdage i kurbadet. Kortet skal medbringes ved ankomst.",
      "Vi har en aldersgrænse på 18 år. Dog er der hver tirsdag og onsdag “Teendagdage”, hvor børn fra 13 år må komme ind ifølge med en voksen.",
      "Det er nødvendig at booke sit besøg i kurbadet."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Entré til kurbadet fra 1. januar 2027",
      "prices": [
        "Tirsdag til fredag og søndag 245 kr.",
        "Lørdag 295 kr."
      ],
      "terms": [
        "Inde og ude, badesko, frugt, te, kaffe og vand inkluderet; medbring badetøj. Håndklæde kan lejes for 25 kr.; badekåbe 40 kr.",
        "Book besøget. Aldersgrænse 18 år; tirsdag og onsdag teendage fra 13 år med voksen.",
        "Officielle ledsagerkort accepteres på hverdage; medbring kortet."
      ]
    },
    "from": "2026-12-31T23:00:00Z",
    "until": "2027-12-30T23:00:00Z",
    "previous": {
      "url": "https://www.sydthykurbad.dk/priser-info-sydthy-kurbad",
      "checkedAt": "2026-12-30T04:58:29.027Z",
      "title": "Entré",
      "scope": "Entré til kurbadet fra 1. januar 2027",
      "prices": [
        "Tirsdag til fredag og søndag 245 kr.",
        "Lørdag 295 kr."
      ],
      "terms": []
    }
  },
  {
    sectionId: "dk-sydthy-svoemmebad",
    website: "https://www.sydthy-svbad.dk/",
    url: "https://www.sydthy-svbad.dk/abningstider",
    checkedAt: "2026-12-30T04:24:16.564Z",
    proofs: ["Vi kalder op alle dage 30 minutter før lukketid. Priser Barn 1-13 år: 40 kr. Voksen: 55 kr."],
    previous: {"url":"https://www.sydthy-svbad.dk/abningstider","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen enkelt","prices":["Voksen: 55 kr"],"terms":[]},
    destination: ["Sydthy Svømmebad","Sydthy Svømmebad","787","Sydthy Svømmebad","Idrætsvej 5, 7760 Hurup","indoor",false],
    digest: "462427c70e2ed5a1924e73fdcd0467f46547ab609f19288b02dfc7c30a88251a",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 1–13 år 40 kr."],
      terms: ["Du skal op af vandet 30 minutter før lukketid."],
    },
  },
  {
    sectionId: "dk-taastrup-svoemmehal",
    website: "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
    url: "https://taastrupsv.dk/aabningstider-og-priser/priser",
    checkedAt: "2026-12-30T04:55:59.957Z",
    proofs: ["Priserne i Taastrup og Fløng Svømmehal stiger fra 1. januar 2027. Prisen for enkeltbilletter for børn og pensionister stiger 1 kr. – fra 25 til 26 kr. For voksne stiger prisen 2 kr. – fra 50 til 52 kr.","Børn (under 16 år)"],
    until: "2027-12-30T23:00:00Z",
    destination: ["Taastrup Svømmehal","Høje-Taastrup Kommune","169","Taastrup Svømmehal","Parkvej 78, 2630 Taastrup","indoor",false],
    digest: "518d8866177137a8a5774baf24878feccbac9a225abee412e535189b2d49d587",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr. i 2026 og 52 kr. i 2027","Barn under 16 år 25 kr. i 2026 og 26 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId: "dk-tangsoe-idraetscenter-svoemmehal",
    website: "https://tangsoecentret.dk/aabningstider/",
    url: "https://tangsoecentret.dk/svoemmehal/",
    checkedAt: "2026-12-30T04:35:32.284Z",
    proofs: ["Entre: Børn u/14 år 40 kr. Voksne 50 kr."],
    destination: ["Tangsø Idrætscenter Svømmehal","Tangsø Idrætscenter","665","Tangsø Idrætscenter Svømmehal","Solvangen 15, 7660 Bækmarksbro","indoor",false],
    digest: "995e9332971da5a2e2cb709794809c077444ca920f572480a6e09df2fd14db66",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 50 kr.","Barn under 14 år 40 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-thyhallens-svoemmecenter",
    website: "https://www.thyhallen.dk/aabningstider",
    url: "https://www.thyhallen.dk/faciliteter/svoemmecenter",
    checkedAt: "2026-12-30T06:38:22.531Z",
    proofs: ["Dagsbillet 10-turskort 20-turskort 100-turskort Voksen (14+) 55 kr. 470 kr. 850 kr. 3500 kr. Barn (1-13 år) * 40 kr.","Børn under 10 år har kun adgang ifølge med en voksen (14+). Børn skal være under opsyn af den voksne."],
    previous: {"url":"https://www.thyhallen.dk/aabningstider","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksen enkelt","prices":["Voksen: 55 kr"],"terms":[]},
    destination: ["Thyhallens Svømmecenter","Thyhallen","787","Thyhallens Svømmecenter","Lerpyttervej 50, 7700 Thisted","indoor",false],
    digest: "0f7bc9e9e0733c88de593c1f311f23e3eb4cc16d59d88682c9b734d56baf32be",
    offer: {
      title: "Entré",
      scope: "Dagsbillet til svømmecentret",
      prices: ["Fra 14 år 55 kr.","Barn 1–13 år 40 kr."],
      terms: ["Børn under 10 år skal være i følge med og under opsyn af en person på mindst 14 år."],
    },
  },
  {
    sectionId: "dk-tilst-skole-svoemmehal",
    website: "https://tstsvomning.klub-modul.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=1420",
    url: "https://tstsvomning.klub-modul.dk/",
    checkedAt: "2026-12-30T04:24:38.489Z",
    proofs: ["du møder blot op, køber din billet af livredderen i svømmehallen, så kan du svømme i 50 minutter.","hvis du er under 18 år, skal du have dine forældre med. Priserne er: Børn (under 18 år) & studerende 20 kr. og voksne 40 kr."],
    destination: ["Tilst Skole Svømmehal","TST Svømning","751","Tilst Skole Svømmehal","Tilst Skolevej 13A, 8381 Tilst","indoor",false],
    digest: "fe42a1a42ea426325db64588fe24173fb9039752c111438374ac7819b5665dbe",
    offer: {
      title: "Entré",
      scope: "Gæstesvømning i 50 minutter",
      prices: ["Voksen 40 kr.","Barn under 18 år eller studerende 20 kr."],
      terms: ["Køb billetten hos livredderen. Gæster under 18 år skal have deres forældre med."],
    },
  },
  {
    sectionId: "dk-tingbjerg",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/tingbjerg",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Alle børn under 7 år har gratis adgang.","Øvrige svømmehaller er ikke omfattet af grøn tid i weekenden.","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 6–15 har lavere priser."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Tingbjerg Svømmehal","Københavns Kommune","101","Tingbjerg Svømmehal","Skolesiden 2, 2700 Brønshøj","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Grøn tid gælder ikke i weekenden i Tingbjerg."],
    },
  },
  {
    sectionId: "dk-tinglev-svoemmehal",
    website: "https://aktivaabenraa.dk/svoemmehaller/tinglev-svoemmehal/",
    url: "https://aktivaabenraa.dk/svoemmehaller/tinglev-svoemmehal/priser",
    checkedAt: "2026-12-30T04:33:23.894Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Børn, pensionister* og studerende* Voksne Enkelt billet 35 kr. 55 kr.","Kun gældende for pensionister, førtidspensionister og studerende bosat i Aabenraa Kommune."],
    destination: ["Tinglev Svømmehal","","580","Tinglev Svømmehal","Nørreagervej 58, 6360 Tinglev","indoor",false],
    digest: "d56fb78de241aa24d8a95876bb77090e2bffc7029b181699be40755191c7c43d",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 55 kr.","Barn 35 kr.","Pensionist, førtidspensionist eller studerende 35 kr."],
      terms: ["Pensionister og studerende skal bo i Aabenraa Kommune og kunne vise legitimation."],
    },
  },
  {
    sectionId: "dk-toender-svoemmehal",
    website: "https://tonderhallerne.dk/",
    url: "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
    checkedAt: "2026-12-31T13:51:13.526Z",
    until: "2027-01-01T13:44:15.000Z",
    proofs: ["Entre billet: Voksen: 60kr Studerende/Pensionist: 45kr Barn 3-15 år: 30kr Baby/Tumling 0-2 år gratis* ifølge en voksen.", "børn under 3 år skal bære blebadebukser – også selvom barnet ikke længere bruger ble.", "Klippekort 10 turs (uden adgang til hold): Voksen: 520 kr Studerende/Pensionist: 390kr Barn 3-15 år: 270kr", "10 klip til Sauna Gus: 449kr", "Sæsonkort 3 mdr: Voksen: 1160kr Studerende/Pensionist: 720kr Barn 3-15 år: 640kr", "Sauna Gus: Entre billet til gus u. Svømmehal: 50kr", "Som handicappet betaler man normal takst, mens ledsageren har gratis adgang under opholdet."],
    destination: ["Tønder Svømmehal","","550","Tønder Svømmehal","Sønderlandevej 4, 6270 Tønder","indoor",false],
    digest: "c775d94d7160f5a1a1062fbae125d1652ef773b6671ca9778653fc231e0eb504",
    previous: {"url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/", "checkedAt": "2026-12-31T13:45:43.116Z", "title": "Entré", "scope": "Enkeltbillet", "prices": ["Voksen 60 kr.", "Studerende og pensionister 45 kr.", "Barn 3–15 år 30 kr.", "Børn 0–2 år i følge med en voksen gratis"], "terms": ["Alle børn under 3 år skal have blebadebukser på."]},
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 60 kr.", "Studerende og pensionister 45 kr.", "Barn 3–15 år 30 kr.", "Børn 0–2 år i følge med en voksen gratis", "10 ture voksen 520 kr., studerende/pensionist 390 kr., barn 3–15 år 270 kr.", "3 måneder voksen 1.160 kr., studerende/pensionist 720 kr., barn 3–15 år 640 kr.", "Holdkort 10 ture aqua fitness eller varmtvandstræning 520 kr.; saunagus 449 kr.", "Saunagus uden svømmehal 50 kr."],
      terms: ["Alle børn under 3 år skal have blebadebukser på.", "10-turskort til svømmehal omfatter ikke hold. Med ledsager betaler gæsten med handicap normal takst, ledsageren har gratis adgang. Børn under 12 år skal være under opsyn af en ledsager over 18 år. Skab kræver 10-krone."],
    },
  },
  {
    sectionId: "dk-ulfborg-svoemmehal",
    website: "https://sportogfritidholstebro.dk/svoemmehallen/",
    url: "https://sportogfritidholstebro.dk/svoemmehallen/praktisk/priser/",
    checkedAt: "2026-12-30T06:38:35.021Z",
    proofs: ["Enkeltbilletter Voksne 41 kr. Børn (0-18 år) 26 kr.","Billetter og månedskort købes i kiosken.","Husk en 10’er til skabet i omklædningen"],
    previous: {"url":"https://sportogfritidholstebro.dk/vestjydskfritidscenter/om-os/%C3%A5bningstider-i-svoemmehallen/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne enkelt; børn 0-18 25; 10kr coin locker refundable; tickets in kiosk","prices":["Voksen: 40 kr"],"terms":[]},
    destination: ["Ulfborg Svømmehal","","661","Ulfborg Svømmehal","Sportsvej 1, 6990 Ulfborg","indoor",false],
    digest: "0c0470e4ffa3089d5d8ba79296ee73fdf667010855f1a9b2ffe9f8a496839029",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 41 kr.","Barn 0–18 år 26 kr."],
      terms: ["Køb billet i kiosken, og tag en 10-krone med til skabet."],
    },
  },
  {
    sectionId: "dk-universitetet-svoemmehal",
    url: "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-universitetet",
    checkedAt: "2026-12-31T13:20:37.904Z",
    previous:{"url":"https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-universitetet","checkedAt":"2026-12-31T06:15:08.260Z","title":"Entré","scope":"Almindelig svømmebillet","prices":["Voksen 44 kr.","Barn 22 kr.","Pensionist 29 kr."],"terms":[]},
    proofs: ["Barn* Voksen Pensionist** Entrébillet 22,- 44,- 29,- 12 turs rabatkort 220,- 440,- 290,- 30 turs rabatkort 450- 900,- 590,- Årskort 1650,- 3300,- 2175,-", "Dankort og MobilePay). Turkort og årskort skal købes via denne side.", "Ledsageren skal være fyldt 18 år, og altid være til stede ved den handicappede."],
    destination: ["Universitetets Svømmehal","Odense Idrætspark","461","Universitetets Svømmehal","Campusvej 55, 5230 Odense M","indoor",false],
    digest: "4b9434f5915627f4edf0d078bdedfbd4133ec3920b1d150799c7a401a23cc22b",
    offer: {
      title: "Entré",
      scope: "Almindelig svømmebillet",
      prices: ["Voksen 44 kr.", "Barn 22 kr.", "Pensionist 29 kr.", "12 ture voksen/barn/pensionist 440/220/290 kr.", "30 ture voksen/barn/pensionist 900/450/590 kr.", "Årskort voksen/barn/pensionist 3.300/1.650/2.175 kr."],
      terms: ["Enkeltbillet i automat med Dankort eller MobilePay; tur- og årskort købes online.", "Gratis ledsager mindst 18 år med gyldigt ledsagerkort og den nødvendige NemBillet-profil; gæsten betaler egen entré."],
    },
  },
  {
    sectionId: "dk-vadum-svoemmehal",
    website: "https://www.vadumsvoemmehal.dk/",
    url: "https://www.vadumsvoemmehal.dk/klippekort-og-billetter",
    checkedAt: "2026-12-30T04:57:49.014Z",
    proofs: ["Børnebillet 16 kr. I år 2027 17 kr. Pensionistbillet 17 kr. I år 2027 18 kr. Voksenbillet 26 kr. I år 2027 28 kr."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Vadum Svømmehal","","851","Vadum Svømmehal","Søndermarken 20, 9430 Vadum","indoor",false],
    digest: "0215ccc50f4945d375169589259f0c0f6ff42b825f25bdb05ee4dce1b1d52cf1",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 26 kr. i 2026 og 28 kr. i 2027","Barn 16 kr. i 2026 og 17 kr. i 2027","Pensionist 17 kr. i 2026 og 18 kr. i 2027"],
      terms: [],
    },
  },
  {
    sectionId: "dk-vaerloese-svoemmehal",
    website: "https://www.furesoe.dk/oplevelser/idraets-og-motionsanlaeg/svoemmehaller-i-furesoe-kommune",
    url: "https://vaerlosesvommehal.furesoe.dk/aabningstider-og-priser",
    checkedAt: "2026-12-31T10:05:00.000Z",
    previous: {url:"https://vaerlosesvommehal.furesoe.dk/aabningstider-og-priser",checkedAt:"2026-12-30T04:58:41.793Z",
      title:"Entré",scope:"Enkeltbillet",
      prices:["Voksen 52 kr. i 2026 og 53 kr. i 2027","Pensionist eller barn 3–15 år 26 kr. i 2026 og 27 kr. i 2027","Studerende 30 kr.","Barn 0–2 år 16 kr."],
      terms:["Gå ind senest en halv time efter købet."]},
    proofs: ["Indgang skal ske senest en ½ time fra købstidspunkt og gælder for 1 adgang Svømmehal Billettype Pris 2026 Pris 2027 Voksen 52 kr. 53 kr. Pensionist / Barn 3-15 år 26 kr. 27 kr. Studerende 30 kr. 30 kr. Baby 0-2år 16 kr. 16 kr.","Enkeltbillet og Månedskort giver adgang til svømmehallen 1 gang dagligt og IKKE til wellnessafdelingen - dermed heller ikke varmtvandsbassinet på 34 grader."],
    until: "2027-12-30T23:00:00Z",
    destination: ["Værløse Svømmehal","Furesø Kommune","190","Værløse Svømmehal","Kirke Værløsevej 60, 3500 Værløse","indoor",false],
    digest: "8be4233bd70930417127346be71432a69c6da8509cc13e104c7a80a433d1ad09",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 52 kr. i 2026 og 53 kr. i 2027","Pensionist eller barn 3–15 år 26 kr. i 2026 og 27 kr. i 2027","Studerende 30 kr.","Barn 0–2 år 16 kr."],
      terms: ["Gå ind senest en halv time efter købet.","Wellnessafdelingen og dens varmtvandsbassin på 34 grader kræver særskilt billet."],
    },
  },
  {
    sectionId: "dk-valby",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/valby",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Voksen – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 72 74","Barn – Weekendbillet (Valby Vandkulturhus, Øbro-Hallen, KAI, Ørestad Svømmehal) 40 41","Tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 40 41","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","12 klip tillæg til varmtvandsbassin 30 min. pr. gang (Valby Vandkulturhus, KAI, Ørestad Svømmehal) 395 406"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis"],"terms":["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Valby Vandkulturhus","Københavns Kommune","101","Valby Vandkulturhus","Julius Andersens Vej 1A, 2450 København SV","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Weekend 2026 – voksen 72 kr., barn 40 kr.","Weekend 2027 – voksen 74 kr., barn 41 kr.","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027"],
      terms: ["Grøn tid på hverdage kl. 6–15 har lavere priser.","Tillæg for 30 minutter i varmtvandsbassinet er 40 kr. i 2026 og 41 kr. i 2027.","12 klip til varmtvandsbassin à 30 minutter: 395 kr. i 2026 og 406 kr. i 2027."],
    },
  },
  {
    "sectionId": "dk-vallensbaek-vand-og-idraetsby",
    "url": "https://vandogidraetsby.vallensbaek.dk/svoemmehallen/aabningstider-og-priser",
    "checkedAt": "2026-12-31T10:02:00.000Z",
    "until": "2026-12-31T23:00:00Z",
    "destination": [
      "Vallensbæk Vand- og Idrætsby",
      "Vallensbæk Kommune",
      "187",
      "Vallensbæk Vand- og Idrætsby",
      "Idræts Alle 2, 2625 Vallensbæk",
      "indoor",
      false
    ],
    "digest": "4c480e6d70bf2b9289a7ea7868d3f85fae6898aa1168dc2ce2619eb2e0a23aad",
    "proofs": [
      "Priser Billettype Børn (0-15 år) Voksne (16-64 år) Pensionist pris Enkel Enkeltbillet 30,- 50,- 30,-",
      "Priser 2027 Billettype Børn (0-15 år) Voksne (16-64 år) Pensionist pris Enkel Enkeltbillet 32,- 53,- 32,-"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet til og med 31. december 2026",
      "prices": [
        "Voksen 16–64 år 50 kr.",
        "Barn 0–15 år eller pensionist 30 kr."
      ],
      "terms": []
    }
  },
  {
    sectionId: "dk-vallensbaek-vand-og-idraetsby",
    url: "https://vandogidraetsby.vallensbaek.dk/svoemmehallen/aabningstider-og-priser",
    previous: {"url":"https://vandogidraetsby.vallensbaek.dk/svoemmehallen/aabningstider-og-priser","checkedAt":"2026-12-31T10:02:00.000Z","title":"Entré","scope":"Enkeltbillet til og med 31. december 2026","prices":["Voksen 16–64 år 50 kr.","Barn 0–15 år eller pensionist 30 kr."],"terms":[]},
    checkedAt: "2026-12-30T04:21:41.198Z",
    proofs: ["Priser 2027 Billettype Børn (0-15 år) Voksne (16-64 år) Pensionist pris Enkel Enkeltbillet 32,- 53,- 32,-"],
    from: "2026-12-31T23:00:00Z",
    until: "2027-12-30T23:00:00Z",
    destination: ["Vallensbæk Vand- og Idrætsby","Vallensbæk Kommune","187","Vallensbæk Vand- og Idrætsby","Idræts Alle 2, 2625 Vallensbæk","indoor",false],
    digest: "4c480e6d70bf2b9289a7ea7868d3f85fae6898aa1168dc2ce2619eb2e0a23aad",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet i 2027",
      prices: ["Voksen 16–64 år 53 kr.","Barn 0–15 år eller pensionist 32 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-vandhuset-hjoerring",
    website: "https://hjoerringhallerne.hjoerring.dk/vandhuset/vandhusets-bassiner-and-wellness",
    url: "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser",
    checkedAt: "2026-12-30T04:24:38.520Z",
    proofs: ["Børn under 16 år: Entrébillet kr. 40,-","Voksne: Entrébillet kr. 67,-","Morgensvømning: Entrébillet kr. 43,-"],
    destination: ["Vandhuset Hjørring","Hjørring Hallerne","860","Vandhuset Hjørring","Børge Christensens Vej 4, 9800 Hjørring","indoor",false],
    digest: "8280273fb0f16f1f4ef73cd00783b82ad8932309d4bb366198c72b2d1c73ffbc",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 67 kr.","Barn under 16 år 40 kr.","Morgensvømning 43 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-vesterbro",
    website: "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/vesterbro",
    url: "https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027",
    checkedAt: "2026-12-31T14:17:40.201Z",
    proofs: ["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","I weekenderne gælder grøn tid i den første morgentime i Emdrup Bad, Frankrigsgade Svømmehal, Hillerødgade Bad, Vesterbro Bad og Sundby Bad.","Voksen – Grøn tid (1) 31 32","Barn (7-14 år) – Grøn tid (1+2) 19 20","Voksen – Årskort grøn tid (1) 1.202 1.236","Pensionist/studerende/barn – Årskort grøn tid (2) 598 615","Voksen – Rabatkort 12 klip 592 609","Barn (7-14 år) – Rabatkort 12 klip 329 338"],
    previous: {"url":"https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027","checkedAt":"2026-12-31T13:15:06.521Z","title":"Entré","scope":"Almindelig enkeltbillet","prices":["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis"],"terms":["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."]},
    until: "2027-12-30T23:00:00Z",
    destination: ["Vesterbro Svømmehal","Københavns Kommune","101","Vesterbro Svømmehal","Angelgade 4, 1765 København V","indoor",false],
    digest: "b7216f97c29530d2971dd81a3d8b8135f717ed1487ec01d7affe31ae3793ee42",
    offer: {
      title: "Entré",
      scope: "Billetter og årskort 2026–2027",
      prices: ["Voksen 58 kr. i 2026 og 60 kr. i 2027","Barn 7–14 år 31 kr. i 2026 og 32 kr. i 2027","Børn under 7 år gratis","Grøn tid voksen 31 kr. i 2026 og 32 kr. i 2027","Grøn tid barn 7–14 år 19 kr. i 2026 og 20 kr. i 2027","Årskort grøn tid voksen 1.202 kr. i 2026 og 1.236 kr. i 2027","Årskort grøn tid pensionist/studerende/barn 598 kr. i 2026 og 615 kr. i 2027","12 klip voksen 592 kr. i 2026 og 609 kr. i 2027","12 klip barn 7–14 år 329 kr. i 2026 og 338 kr. i 2027"],
      terms: ["Der er lavere priser i Grøn tid på hverdage kl. 6–15 og i den første morgentime i weekenden."],
    },
  },
  {
    sectionId: "dk-viborg-svoemmehal",
    website: "https://viborgsvoemmehal.viborg.dk/",
    url: "https://viborgsvoemmehal.viborg.dk/priser/",
    checkedAt: "2026-12-30T04:57:24.867Z",
    proofs: ["Dagsbillet Enkelt","Baby, 0-2 år* 20,- kr. - Barn, 3-15 år 45,- kr. 405,- kr. Studerende** 50,- kr. 450,- kr. Voksen 65,- kr. 550,- kr. Pensionist** 50,- kr. 450,- kr. Veteran** 50,- kr.","Studerende, pensionister og veteraner skal medbringe gyldigt legitimation Ved pensionist menes førtids- og folkepensionist."],
    destination: ["Viborg Svømmehal","","791","Viborg Svømmehal","Banegårdspladsen 1, 8800 Viborg","indoor",false],
    digest: "740d71b8ccd793c94069e2d502d9160f9ecba9689013988894d76b165e6b04af",
    offer: {
      title: "Entré",
      scope: "Dagsbillet",
      prices: ["Voksen 65 kr.","Barn 3–15 år 45 kr.","Barn 0–2 år 20 kr.","Studerende, førtids- eller folkepensionist og veteran 50 kr."],
      terms: ["Medbring gyldig legitimation for at få studie-, pensionist- eller veteranprisen."],
    },
  },
  {
    sectionId: "dk-vig-svoemmehal",
    url: "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/vig/",
    checkedAt: "2026-12-30T04:21:28.736Z",
    until: "2026-12-31T23:00:00Z",
    proofs: ["Voksne (fra fyldte 18 år) 50 kr. Voksne (fra fyldt 18 år) i skolernes ferieperioder 60 kr.","Børn (0-17 år) 30 kr."],
    destination: ["Vig Svømmehal","Odsherred Kommune","306","Vig Svømmehal","Ravnsbjergvej 25, 4560 Vig","indoor",false],
    digest: "01cee65fd42b49d5fa915a8d72bd5a0c98af7463b0e0c8282a7760eaeaae47dd",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 18 år 50 kr. eller 60 kr. i skoleferierne","Barn 0–17 år 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-vildbjerg-sports-og-kulturcenter",
    website: "https://www.sportscenter.dk/svoemmehal/svoemmehallen",
    url: "https://www.sportscenter.dk/svoemmehal/priser",
    checkedAt: "2026-12-30T06:03:54.843Z",
    proofs: ["Billetter til svømmehallen kan købes i receptionen på Vildbjerg Sports- & Kulturcenter.","alle under 12 år skal være ifølge med voksne","Babybillet inkl. badeble (0 - 2 år) - 20 kr. - Børnebillet (3 - 11 år) - 35 kr. - Voksenbillet - 45 kr. - Pensionistbillet - 35 kr."],
    previous: {"url":"https://www.sportscenter.dk/svoemmehal/svoemmehallen","checkedAt":"2026-12-11T09:00:00.000Z","title":"Entré","scope":"Voksenbillet, 25m+varmtvand/spa, buy reception; baby 0-2 20 incl swim nappy, child 3-11 35, pensionist 35","prices":["Voksen: 45 kr"],"terms":[]},
    destination: ["Vildbjerg Sports- og Kulturcenter","","657","Vildbjerg Sports- og Kulturcenter","Stadionvej 3, 7480 Vildbjerg","indoor",false],
    digest: "0ca890244d5b9a7886edfb82cfdef0fb81001cdf52b7c2d4a20ab9ab96170157",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 45 kr.","Pensionist 35 kr.","Barn 3–11 år 35 kr.","Barn 0–2 år med badeble 20 kr."],
      terms: ["Køb billet i receptionen. Børn under 12 år skal følges med voksne."],
    },
  },
  {
    sectionId: "dk-vinderup-svoemmehal",
    website: "https://www.vinderup-hallerne.dk/",
    url: "https://www.vinderup-hallerne.dk/svoemmehallen/",
    checkedAt: "2026-12-30T04:24:38.673Z",
    proofs: ["Børn 2 – 17 år og pensionister 65+: Enkelt billet: 25,00 kr.","Voksne 18 – 64 år Enkelt billet: 40,00 kr.","Børn 0 – 1 år Gratis – Ifølge med voksen"],
    previous: {"url":"https://www.vinderup-hallerne.dk/svoemmehallen/","checkedAt":"2026-12-11T12:00:00.000Z","title":"Entré","scope":"Voksne 18-64 enkelt; børn2-17/pensionist65+ 25; 0-1 free with adult","prices":["Voksen: 40 kr"],"terms":[]},
    destination: ["Vinderup Svømmehal","","661","Vinderup Svømmehal","Halvej 2B, 7830 Vinderup","indoor",false],
    digest: "bfe58888594324b2707bd6ef0793c9ed94cbab45a68c151122263ac1e6024508",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Voksen 18–64 år 40 kr.","Børn 2–17 år og pensionister fra 65 år 25 kr.","Børn 0–1 år i følge med en voksen gratis"],
      terms: [],
    },
  },
  {
    sectionId: "dk-vojens-svoemmehal",
    website: "https://vojenshallerne.dk/svommehal/",
    url: "https://vojenshallerne.dk/svommehal/priser/",
    checkedAt: "2026-12-30T04:34:16.062Z",
    proofs: ["Enkeltbillet Børn under 15 år og folkepensionister (67 år) 30 kr. Voksne fra 15 år 50 kr."],
    destination: ["Vojens Svømmehal","","510","Vojens Svømmehal","Stadionparken 8, 6500 Vojens","indoor",false],
    digest: "f0107f7a9f6062afa0ab6a40411d1f540def17328121d1a294e31f782f37ce48",
    offer: {
      title: "Entré",
      scope: "Enkeltbillet",
      prices: ["Fra 15 år 50 kr.","Barn under 15 år eller folkepensionist fra 67 år 30 kr."],
      terms: [],
    },
  },
  {
    sectionId: "dk-water-wellness-randers",
    website: "https://www.waterwellness.dk/",
    url: "https://www.waterwellness.dk/priser-og-abningstider/priser",
    checkedAt: "2026-12-30T04:34:18.202Z",
    proofs: ["Hverdage (Grønne dage) Mandag - Fredag Børn (0-14 år) Voksen 60+** Familiebillet* Adgang til badeland og 50 meter bassin Kr. 69,- Kr. 89,-","Weekend, Ferier & Helligdage (Orange dage) Børn (0-14 år) Voksen 60+** Familiebillet* Adgang til badeland og 50 meter bassin Kr. 76,- Kr. 96 ,-"],
    destination: ["Water&Wellness Randers","","730","Water&Wellness Randers","Viborgvej 80, 8920 Randers NV","indoor",false],
    digest: "29080c1397cccd941016f0d5e6c8ca04812d9f04955354156b6175a409f46631",
    offer: {
      title: "Entré",
      scope: "Badeland og 50-meterbassin",
      prices: ["Hverdage 89 kr. for voksne og 69 kr. for børn 0–14 år","Weekender, ferier og helligdage 96 kr. for voksne og 76 kr. for børn 0–14 år"],
      terms: [],
    },
  },
  {
    "sectionId": "dk-roskildebadet",
    "website": "https://www.roskildebadene.dk/da-dk/",
    "url": "https://www.roskildebadene.dk/da-dk/priser/",
    "checkedAt": "2026-12-31T09:50:00.000Z",
    "destination": [
      "Roskildebadet",
      "Roskilde Badene",
      "265",
      "Roskildebadet",
      "Bymarken 37, 4000 Roskilde",
      "indoor",
      false
    ],
    "digest": "6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17",
    "proofs": [
      "2026 pris Voksen 18-66 Type Pris Køb Enkeltbillet (Hverdag) 65 kr. I reception Enkeltbillet (Weekend, skoleferie og helligdag) 82 kr.",
      "2026 pris Barn 0-14 år Type Pris Køb Enkeltbillet (Hverdag) 43 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 54 kr.",
      "2026 pris Ung 15-17 år Type Pris Køb Enkeltbillet (Hverdag) 48 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 59 kr.",
      "2026 pris Familiebilletter Type Pris Køb 2 voksne 2 børn (Hverdag) 170 kr. I receptionen 1 voksen 3 børn (Hverdag) 170 kr. I receptionen 2 voksne 2 børn (Weekend, skoleferie og helligdag) 225 kr.",
      "2026 pris Pensionist, førtidspensionist, over 67 år, studerende eller veteran Type Pris Køb Enkeltbillet (Hverdag) 48 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 59 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 18–66 år: 65 kr. hverdag / 82 kr. weekend, skoleferie og helligdag.",
        "Barn 0–14 år: 43 kr. / 54 kr.",
        "Ung 15–17 år: 48 kr. / 59 kr.",
        "Pensionist, førtidspensionist, over 67 år, studerende eller veteran: 48 kr. / 59 kr.",
        "Familie 2 voksne + 2 børn eller 1 voksen + 3 børn: 170 kr. / 225 kr."
      ],
      "terms": [
        "Enkeltbillet købes i receptionen.",
        "Weekend, skoleferie og helligdag har særskilte takster."
      ]
    },
    "until": "2026-12-31T23:00:00Z"
  },
  {
    "sectionId": "dk-roskildebadet",
    "website": "https://www.roskildebadene.dk/da-dk/",
    "url": "https://www.roskildebadene.dk/da-dk/priser/",
    "checkedAt": "2026-12-31T09:50:00.000Z",
    "destination": [
      "Roskildebadet",
      "Roskilde Badene",
      "265",
      "Roskildebadet",
      "Bymarken 37, 4000 Roskilde",
      "indoor",
      false
    ],
    "digest": "6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17",
    "proofs": [
      "2027 pris Voksen 18-66 Type Pris Køb Enkeltbillet (Hverdag) 67 kr. I reception Enkeltbillet (Weekend, skoleferie og helligdag) 85 kr.",
      "2027 pris Barn 0-14 år Type Pris Køb Enkeltbillet (Hverdag) 44 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 56 kr.",
      "2027 pris Ung 15-17 år Type Pris Køb Enkeltbillet (Hverdag) 50 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 61 kr.",
      "2027 pris Familiebilletter Type Pris Køb 2 voksne 2 børn (Hverdag) 175 kr. I receptionen 1 voksen 3 børn (Hverdag) 175 kr. I receptionen 2 voksne 2 børn (Weekend, skoleferie og helligdag) 230 kr.",
      "2027 pris Pensionist, førtidspensionist, over 67 år, studerende eller veteran Type Pris Køb Enkeltbillet (Hverdag) 50 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 61 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2027",
      "prices": [
        "Voksen 18–66 år: 67 kr. hverdag / 85 kr. weekend, skoleferie og helligdag.",
        "Barn 0–14 år: 44 kr. / 56 kr.",
        "Ung 15–17 år: 50 kr. / 61 kr.",
        "Pensionist, førtidspensionist, over 67 år, studerende eller veteran: 50 kr. / 61 kr.",
        "Familie 2 voksne + 2 børn eller 1 voksen + 3 børn: 175 kr. / 230 kr."
      ],
      "terms": [
        "Enkeltbillet købes i receptionen.",
        "Weekend, skoleferie og helligdag har særskilte takster."
      ]
    },
    "until": "2027-12-31T23:00:00Z",
    "from": "2026-12-31T23:00:00Z",
    "previous": {
      "url": "https://www.roskildebadene.dk/da-dk/priser/",
      "checkedAt": "2026-12-31T09:50:00.000Z",
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 18–66 år: 65 kr. hverdag / 82 kr. weekend, skoleferie og helligdag.",
        "Barn 0–14 år: 43 kr. / 54 kr.",
        "Ung 15–17 år: 48 kr. / 59 kr.",
        "Pensionist, førtidspensionist, over 67 år, studerende eller veteran: 48 kr. / 59 kr.",
        "Familie 2 voksne + 2 børn eller 1 voksen + 3 børn: 170 kr. / 225 kr."
      ],
      "terms": [
        "Enkeltbillet købes i receptionen.",
        "Weekend, skoleferie og helligdag har særskilte takster."
      ]
    }
  },
  {
    "sectionId": "dk-maglegaardsbadet",
    "website": "https://www.roskildebadene.dk/da-dk/vores-svommehaller/maglegardsbadet/",
    "url": "https://www.roskildebadene.dk/da-dk/priser/",
    "checkedAt": "2026-12-31T09:50:00.000Z",
    "destination": [
      "Maglegårdsbadet",
      "Roskilde Badene",
      "265",
      "Maglegårdsbadet",
      "Bakkesvinget 67, 4000 Roskilde",
      "indoor",
      false
    ],
    "digest": "6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17",
    "proofs": [
      "2026 pris Voksen 18-66 Type Pris Køb Enkeltbillet (Hverdag) 65 kr. I reception Enkeltbillet (Weekend, skoleferie og helligdag) 82 kr. I reception 10-turskort 555 kr.",
      "2026 pris Barn 0-14 år Type Pris Køb Enkeltbillet (Hverdag) 43 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 54 kr. I receptionen 10-turskort 375 kr.",
      "2026 pris Ung 15-17 år Type Pris Køb Enkeltbillet (Hverdag) 48 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 59 kr. I receptionen 10-turskort 415 kr.",
      "2026 pris Pensionist, førtidspensionist, over 67 år, studerende eller veteran Type Pris Køb Enkeltbillet (Hverdag) 48 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 59 kr. I receptionen 10-turskort 415 kr.",
      "Månedsabonnement 500 kr. Køb online Månedsabonnement (Hverdage morgen 6-10) (Hverdage i skoleferier 8.00 - 12.00) 400 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Klippekort eller månedsabonnement 2026 – ingen enkeltbillet",
      "prices": [
        "10-turskort voksen 18–66 år 555 kr.",
        "10-turskort barn 0–14 år 375 kr.",
        "10-turskort ung 15–17 år 415 kr.",
        "10-turskort pensionist/førtidspensionist/over 67 år/studerende/veteran 415 kr.",
        "Månedsabonnement voksen 500 kr.",
        "Morgenabonnement voksen 400 kr."
      ],
      "terms": [
        "Maglegårdsbadet kræver klippekort eller månedsabonnement; ingen enkeltbillet.",
        "Ved første køb skal chiparmbånd hentes i Roskilde Badet, Bymarken 37, og benyttes til ankomstregistrering.",
        "Kort/abonnement gælder Roskilde Badenes bade; Maglegårdsbadet har kun egne offentlige morgensvømmetider uden for skoleferier."
      ]
    },
    "until": "2026-12-31T23:00:00Z"
  },
  {
    "sectionId": "dk-maglegaardsbadet",
    "website": "https://www.roskildebadene.dk/da-dk/vores-svommehaller/maglegardsbadet/",
    "url": "https://www.roskildebadene.dk/da-dk/priser/",
    "checkedAt": "2026-12-31T09:50:00.000Z",
    "destination": [
      "Maglegårdsbadet",
      "Roskilde Badene",
      "265",
      "Maglegårdsbadet",
      "Bakkesvinget 67, 4000 Roskilde",
      "indoor",
      false
    ],
    "digest": "6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17",
    "proofs": [
      "2027 pris Voksen 18-66 Type Pris Køb Enkeltbillet (Hverdag) 67 kr. I reception Enkeltbillet (Weekend, skoleferie og helligdag) 85 kr. I reception 10-turskort 575 kr.",
      "2027 pris Barn 0-14 år Type Pris Køb Enkeltbillet (Hverdag) 44 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 56 kr. I receptionen 10-turskort 385 kr.",
      "2027 pris Ung 15-17 år Type Pris Køb Enkeltbillet (Hverdag) 50 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 61 kr. I receptionen 10-turskort 430 kr.",
      "2027 pris Pensionist, førtidspensionist, over 67 år, studerende eller veteran Type Pris Køb Enkeltbillet (Hverdag) 50 kr. I receptionen Enkeltbillet (Weekend, skoleferie og helligdag) 61 kr. I receptionen 10-turskort 430 kr.",
      "Månedsabonnement 515 kr. Køb online Månedsabonnement (Hverdage morgen 6-10) (Hverdage i skoleferier 8.00 - 12.00) 415 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Klippekort eller månedsabonnement 2027 – ingen enkeltbillet",
      "prices": [
        "10-turskort voksen 18–66 år 575 kr.",
        "10-turskort barn 0–14 år 385 kr.",
        "10-turskort ung 15–17 år 430 kr.",
        "10-turskort pensionist/førtidspensionist/over 67 år/studerende/veteran 430 kr.",
        "Månedsabonnement voksen 515 kr.",
        "Morgenabonnement voksen 415 kr."
      ],
      "terms": [
        "Maglegårdsbadet kræver klippekort eller månedsabonnement; ingen enkeltbillet.",
        "Ved første køb skal chiparmbånd hentes i Roskilde Badet, Bymarken 37, og benyttes til ankomstregistrering.",
        "Kort/abonnement gælder Roskilde Badenes bade; Maglegårdsbadet har kun egne offentlige morgensvømmetider uden for skoleferier."
      ]
    },
    "until": "2027-12-31T23:00:00Z",
    "from": "2026-12-31T23:00:00Z",
    "previous": {
      "url": "https://www.roskildebadene.dk/da-dk/priser/",
      "checkedAt": "2026-12-31T09:50:00.000Z",
      "title": "Entré",
      "scope": "Klippekort eller månedsabonnement 2026 – ingen enkeltbillet",
      "prices": [
        "10-turskort voksen 18–66 år 555 kr.",
        "10-turskort barn 0–14 år 375 kr.",
        "10-turskort ung 15–17 år 415 kr.",
        "10-turskort pensionist/førtidspensionist/over 67 år/studerende/veteran 415 kr.",
        "Månedsabonnement voksen 500 kr.",
        "Morgenabonnement voksen 400 kr."
      ],
      "terms": [
        "Maglegårdsbadet kræver klippekort eller månedsabonnement; ingen enkeltbillet.",
        "Ved første køb skal chiparmbånd hentes i Roskilde Badet, Bymarken 37, og benyttes til ankomstregistrering.",
        "Kort/abonnement gælder Roskilde Badenes bade; Maglegårdsbadet har kun egne offentlige morgensvømmetider uden for skoleferier."
      ]
    }
  },
  {
    "sectionId": "dk-bagsvaerd-svoemmehal",
    "website": "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/aabningstider-for-bagsvaerd-svoemmehal",
    "url": "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/priser-for-bagsvaerd-svoemmehal",
    "checkedAt": "2026-12-31T13:32:11.586Z",
    "destination": [
      "Bagsværd Svømmehal",
      "Gladsaxe Idrætsanlæg",
      "159",
      "Bagsværd Svømmehal",
      "Værebrovej 158, 2880 Bagsværd",
      "indoor",
      false
    ],
    "digest": "76726f3da144547847ad77206c2ffc9363c62b923fa769ebf771a9ad82777d00",
    "proofs": [
      "Her kan du se priserne for billetter til Bagsværd Svømmehal.",
      "Dagsbillet Barn (under 16 år)/ Pensionist / Studerende 26 kr. Dagsbillet Voksen (fra 16 år) 52 kr.",
      "Ved alle typer af billetter, undtagen Dagsbilletter, skal du betale et engangsbeløb på 50 kroner",
      "Med et ledsagerkort har du mulighed for gratis at medbringe en ledsager i svømmehallen.",
      "Studerende kan få studierabat. Vær opmærksom på, at du skal vise et gyldigt ID og studiekort.",
      "10-turskort Barn (under 16 år)/ Pensionist/ Studerende 180 kr. 10-turskort Voksen 360 kr.",
      "1 månedsabonnement (løbende fornyelse) Barn (under 16 år)/ Pensionist/ Studerende 150 kr. 1 månedsabonnement (løbende fornyelse) Voksen 300 kr.",
      "12 måneder Efterlønsmodtagere 1.775 kr. 12 måneder Voksen 2.250 kr. 12 måneder Familie (fire personer på samme adresse, to børn under 16 år og to voksne) 4.200 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Dagsbillet",
      "prices": [
        "Voksen fra 16 år 52 kr.",
        "Barn under 16 år 26 kr.",
        "Pensionist eller studerende 26 kr.",
        "10 ture voksen/reduceret 360/180 kr.",
        "10 ture voksen+barn 540 kr.; voksen+to børn 720 kr.",
        "1 måned voksen 360 kr., barn/pensionist/studerende 180 kr.",
        "Løbende månedsabonnement voksen/reduceret 300/150 kr.",
        "12 måneder voksen/reduceret 2.250/1.325 kr.; efterlønsmodtager 1.775 kr.",
        "12 måneder familie 4.200 kr."
      ],
      "terms": [
        "Reduceret takst: barn under 16 år, pensionist eller studerende; 1-månedskortet angives særskilt som barn op til 16 år. Gyldigt ID og relevant dokumentation kræves.",
        "Dagsbillet kræver ikke køb af armbånd; øvrige kort kræver personligt armbånd til 50 kr. i engangsbetaling.",
        "Med ledsagerkort er ledsager gratis; egen entré betales.",
        "Årskort familie: to voksne og to børn under 16 år på samme adresse."
      ]
    },
    "previous": {
      "url": "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/priser-for-bagsvaerd-svoemmehal",
      "checkedAt": "2026-12-31T09:50:00.000Z",
      "title": "Entré",
      "scope": "Dagsbillet",
      "prices": [
        "Voksen fra 16 år 52 kr.",
        "Barn under 16 år 26 kr.",
        "Pensionist eller studerende 26 kr."
      ],
      "terms": [
        "Pensionist- og studierabat kræver gyldigt ID og relevant dokumentation.",
        "Med ledsagerkort er ledsager gratis; egen entré betales.",
        "Dagsbillet kræver ikke køb af armbånd til 50 kr."
      ]
    }
  },
  {
    "sectionId": "dk-boerkop-svoemmehal",
    "website": "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/boerkop-svoemmehal/",
    "url": "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/boerkop-svoemmehal/",
    "checkedAt": "2026-12-31T09:50:00.000Z",
    "until": "2026-12-31T23:00:00Z",
    "destination": [
      "Børkop Svømmehal",
      "Vejle Kommune",
      "630",
      "Børkop Svømmehal",
      "Skolebakken 1, 7080 Børkop",
      "indoor",
      false
    ],
    "digest": "1178dac83a6bfa12ff4cb6da6900a71fb4562e7906493074908aa664cb790ede",
    "proofs": [
      "Dagsbillet og 10-turskort Børn under 3 år Gratis (se særligt for blebørn)",
      "Børn fra 3 - 14 år + pensionister Dagsbillet: 40 kr.",
      "Voksne (fra 15 år): Dagsbillet: 50 kr.",
      "Ledsager til folk med handicap (ledsagekort): gratis",
      "Betaling foregår fysisk ved billetautomaten i Børkop Svømmehal.",
      "Blebørn skal have både engangs-badeble og en særlig tætsluttende badebuks på."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Dagsbillet",
      "prices": [
        "Voksen fra 15 år 50 kr.",
        "Barn 3–14 år eller pensionist 40 kr.",
        "Barn under 3 år gratis."
      ],
      "terms": [
        "Betaling fysisk ved billetautomat.",
        "Gratis ledsager til person med handicap med ledsagekort.",
        "Blebørn skal bruge både engangsbadeble og tætsluttende badebukser."
      ]
    }
  },
  {
    sectionId:"dk-egtved-svoemmehal",
    website:"https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/",
    url:"https://egtvedimc.dk/faciliteter/svoemmehal",
    checkedAt:"2026-12-31T09:57:00.000Z",
    destination:["Egtved Svømmehal","Vejle Kommune","630","Egtved Svømmehal","Hjelmdrupvej 13, 6040 Egtved","indoor",false],
    digest:"9d090eafb8cdfbc1f55e8f179a63961077bce507c3aedaf855859240d4a8d578",
    proofs:["Dagsbillet 50 kr. 10 turskort 450 kr. 6 måneder 1200 kr. 12 måneder 2000 kr. incl. morgensvømning",
      "Dagsbillet 30 kr. 10 turskort 250 kr. 6 måneder 700 kr. 12 måneder 1200 kr.","Dagsbillet 50 kr. 10 turskort 325 kr. 12 måneder 1500 kr.",
      "Børn 0-1 år Gratis Børn 2-15 år Unge over 16 år og voksne Morgensvømning","Dagsbilletter og 10 turs kort kan kun købes i caféen",
      "Børn under 3 år skal bruge både svømmeble og Happy Nappy."],
    offer:{title:"Entré",scope:"Dagsbillet",
      prices:["Unge over 16 år og voksne 50 kr.","Barn 2–15 år 30 kr.","Barn 0–1 år gratis.","Morgensvømning 50 kr."],
      terms:["Dagsbillet og 10-turskort kan kun købes i caféen.","Børn under 3 år skal bruge både svømmeble og Happy Nappy.","Operatørens offentliggjorte aldersgrupper angiver ikke særskilt pris for 16-årige."]},
  },
  {
    "sectionId": "dk-naestved-svoemmehal",
    "url": "https://www.naestvedsvoemmehal.dk/planlaeg-dit-besoeg",
    "checkedAt": "2026-12-31T10:02:00.000Z",
    "until": "2026-12-31T23:00:00Z",
    "destination": [
      "Næstved Svømmehal",
      "Næstved Kommune",
      "370",
      "Næstved Svømmehal",
      "Vandets Kvarter 1, 4700 Næstved",
      "indoor",
      false
    ],
    "digest": "f01a9b558f59bbbdc4b40004a7be656db254fed10821977d4b33d02a6a8534d3",
    "proofs": [
      "Billetter og priser gældende til 31. december 2026",
      "Lige nu kører vi en kampagne for børn i alderen 0–3 år, som kan komme ind i svømmehallen for kun 30 kr.",
      "Billettype Børn (0-17 år) Voksne (18-64 år) Reduceret pris* Enkel Enkeltbillet 40,- 75,- 55,-",
      "Gruppe 2 voksne og 2 børn, 2 voksne og 1 barn eller 1 voksen og 3 børn 180,-",
      "Reduceret pris gælder for mennesker med handicap med ledsagerkort, +65 år, pensionister, studerende og veteraner.",
      "Hvis du har ledsagerkort, skal du kun betale for din egen billet.",
      "Børn under 10 år skal have en badende voksen med i svømmehallen."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet til og med 31. december 2026",
      "prices": [
        "Voksen 18–64 år 75 kr.",
        "Barn 0–17 år 40 kr.",
        "Kampagne: barn 0–3 år 30 kr.",
        "Reduceret pris 55 kr.",
        "Gruppebillet 180 kr. (2 voksne + 1–2 børn eller 1 voksen + 3 børn)."
      ],
      "terms": [
        "Reduceret pris for personer med handicap med ledsagerkort, +65 år, pensionister, studerende og veteraner; dokumentation kræves for pensionist/studerende/veteran.",
        "Gratis ledsager med ledsagerkort; egen billet betales.",
        "Børn under 10 år skal have en badende voksen med.",
        "Børn til og med 3 år skal benytte badeble og neoprenbadebukser."
      ]
    }
  },
  {
    "sectionId": "dk-naestved-svoemmehal",
    "url": "https://www.naestvedsvoemmehal.dk/planlaeg-dit-besoeg",
    "checkedAt": "2026-12-31T10:02:00.000Z",
    "from": "2026-12-31T23:00:00Z",
    "until": "2027-12-31T23:00:00Z",
    "destination": [
      "Næstved Svømmehal",
      "Næstved Kommune",
      "370",
      "Næstved Svømmehal",
      "Vandets Kvarter 1, 4700 Næstved",
      "indoor",
      false
    ],
    "digest": "f01a9b558f59bbbdc4b40004a7be656db254fed10821977d4b33d02a6a8534d3",
    "proofs": [
      "Billetter og priser pr. 1. januar 2027",
      "Enkeltbilletter Hverdage Weekend / Ferie Bemærkning Senior 65+ 50,- 65,- Voksen 18-64 år 65,- 80,- Ung 11-17 år 40,- 50,- Barn 4-10 år 35,- 40,- Mini 0-3 år 30,- 30,- Skal bruge badeble og neoprenbuks SvømFamilie 180,- 220,- Op til 4 personer - mindst én barn/ung og én voksen",
      "Hvis du har ledsagerkort, skal du kun betale for din egen billet.",
      "Børn under 10 år skal have en badende voksen med i svømmehallen."
    ],
    "previous": {
      "url": "https://www.naestvedsvoemmehal.dk/planlaeg-dit-besoeg",
      "checkedAt": "2026-12-31T10:02:00.000Z",
      "title": "Entré",
      "scope": "Enkeltbillet til og med 31. december 2026",
      "prices": [
        "Voksen 18–64 år 75 kr.",
        "Barn 0–17 år 40 kr.",
        "Kampagne: barn 0–3 år 30 kr.",
        "Reduceret pris 55 kr.",
        "Gruppebillet 180 kr. (2 voksne + 1–2 børn eller 1 voksen + 3 børn)."
      ],
      "terms": [
        "Reduceret pris for personer med handicap med ledsagerkort, +65 år, pensionister, studerende og veteraner; dokumentation kræves for pensionist/studerende/veteran.",
        "Gratis ledsager med ledsagerkort; egen billet betales.",
        "Børn under 10 år skal have en badende voksen med.",
        "Børn til og med 3 år skal benytte badeble og neoprenbadebukser."
      ]
    },
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2027 – hverdag / weekend og ferie",
      "prices": [
        "Voksen 18–64 år 65 / 80 kr.",
        "Senior 65+ 50 / 65 kr.",
        "Ung 11–17 år 40 / 50 kr.",
        "Barn 4–10 år 35 / 40 kr.",
        "Mini 0–3 år 30 kr.",
        "SvømFamilie 180 / 220 kr. (op til 4 personer, mindst én barn/ung og én voksen)."
      ],
      "terms": [
        "Billetten er et armbånd; købes i reception eller selvbetjeningsautomat.",
        "Gratis ledsager med ledsagerkort; egen billet betales.",
        "Børn under 10 år skal have en badende voksen med.",
        "Mini skal bruge badeble og neoprenbuks."
      ]
    }
  },
  {
    "sectionId": "dk-blovstroed-svoemmehal",
    "website": "https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",
    "url": "https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Blovstrød Svømmehal",
      "Allerød Kommune",
      "201",
      "Blovstrød Svømmehal",
      "Byagervej 12, 3450 Allerød",
      "indoor",
      false
    ],
    "digest": "1f33f004d31c298b1a5c9991ebf495af96201f63bb5ae643b585cb61b13236cf",
    "proofs": [
      "Blovstrød Svømmehal på Byagervej 12 i Allerød tilbyder offentlig svømning",
      "Entréen er 20 kr. og 30 kr. for drop-in.",
      "Husk at vente med at betale, til du er sikker på, at der er adgang.",
      "Allerød Kommune refunderer ikke beløb"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Drop-in",
      "prices": [
        "Drop-in 30 kr."
      ],
      "terms": [
        "Betal med MobilePay ved ankomst, og vent til du er sikker på, at der er adgang.",
        "Ingen refusion ved lukning eller uforudsete hændelser.",
        "Kommunen angiver også en entré på 20 kr., men betingelsen for denne pris fremgår ikke."
      ]
    }
  },
  {
    "sectionId": "dk-engholm-svoemmehal",
    "website": "https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",
    "url": "https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Engholm Svømmehal",
      "Allerød Kommune",
      "201",
      "Engholm Svømmehal",
      "Rådhusvej 5, 3450 Allerød",
      "indoor",
      false
    ],
    "digest": "1f33f004d31c298b1a5c9991ebf495af96201f63bb5ae643b585cb61b13236cf",
    "proofs": [
      "Engholm Svømmehal på Rådhusvej 5 i Allerød tilbyder offentlig svømning",
      "Entréen er 20 kr. og 30 kr. for drop-in.",
      "Husk at vente med at betale, til du er sikker på, at der er adgang.",
      "Allerød Kommune refunderer ikke beløb"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Drop-in",
      "prices": [
        "Drop-in 30 kr."
      ],
      "terms": [
        "Betal med MobilePay ved ankomst, og vent til du er sikker på, at der er adgang.",
        "Ingen refusion ved lukning eller uforudsete hændelser.",
        "Kommunen angiver også en entré på 20 kr., men betingelsen for denne pris fremgår ikke."
      ]
    }
  },
  {
    "sectionId": "dk-farum-svoemmehal",
    "website": "https://www.furesoe.dk/oplevelser/idraets-og-motionsanlaeg/svoemmehaller-i-furesoe-kommune",
    "url": "https://farumsvommehal.furesoe.dk/billetter-og-aarskort",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Farum Svømmehal",
      "Furesø Kommune",
      "190",
      "Farum Svømmehal",
      "Farum Park 20, 3520 Farum",
      "indoor",
      false
    ],
    "digest": "6b36f1881efbd1ca932f9bf24fd243e3df7d481cf6d8e79b3a94630a0602636e",
    "proofs": [
      "Enkeltbilletten gælder for adgang til både 50 meter-bassin, soppebassin og varmtvandsbassin.",
      "Du kan anvende følgende betalingsmidler: Kontanter Visa/Dankort",
      "Enkeltbillet Billettype Pris 2026 Pris 2027 Voksen 47 kr. 48 kr. Pensionist/Børn 24 kr. 25 kr. Baby 0-3 år 14 kr. 16 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 47 kr.",
        "Pensionist/barn 24 kr.",
        "Baby 0–3 år 14 kr."
      ],
      "terms": [
        "Enkeltbillet giver adgang til 50-meterbassin, soppebassin og varmtvandsbassin i deres offentlige åbningstider.",
        "Køb billet i automaten i foyeren; kontanter eller Visa/Dankort."
      ]
    },
    "until": "2026-12-31T23:00:00Z"
  },
  {
    "sectionId": "dk-farum-svoemmehal",
    "website": "https://www.furesoe.dk/oplevelser/idraets-og-motionsanlaeg/svoemmehaller-i-furesoe-kommune",
    "url": "https://farumsvommehal.furesoe.dk/billetter-og-aarskort",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Farum Svømmehal",
      "Furesø Kommune",
      "190",
      "Farum Svømmehal",
      "Farum Park 20, 3520 Farum",
      "indoor",
      false
    ],
    "digest": "6b36f1881efbd1ca932f9bf24fd243e3df7d481cf6d8e79b3a94630a0602636e",
    "proofs": [
      "Enkeltbilletten gælder for adgang til både 50 meter-bassin, soppebassin og varmtvandsbassin.",
      "Du kan anvende følgende betalingsmidler: Kontanter Visa/Dankort",
      "Enkeltbillet Billettype Pris 2026 Pris 2027 Voksen 47 kr. 48 kr. Pensionist/Børn 24 kr. 25 kr. Baby 0-3 år 14 kr. 16 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2027",
      "prices": [
        "Voksen 48 kr.",
        "Pensionist/barn 25 kr.",
        "Baby 0–3 år 16 kr."
      ],
      "terms": [
        "Enkeltbillet giver adgang til 50-meterbassin, soppebassin og varmtvandsbassin i deres offentlige åbningstider.",
        "Køb billet i automaten i foyeren; kontanter eller Visa/Dankort."
      ]
    },
    "until": "2027-12-31T23:00:00Z",
    "from": "2026-12-31T23:00:00Z",
    "previous": {
      "url": "https://farumsvommehal.furesoe.dk/billetter-og-aarskort",
      "checkedAt": "2026-12-31T10:05:00.000Z",
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 47 kr.",
        "Pensionist/barn 24 kr.",
        "Baby 0–3 år 14 kr."
      ],
      "terms": [
        "Enkeltbillet giver adgang til 50-meterbassin, soppebassin og varmtvandsbassin i deres offentlige åbningstider.",
        "Køb billet i automaten i foyeren; kontanter eller Visa/Dankort."
      ]
    }
  },
  {
    "sectionId": "dk-glostrup-svoemmehal",
    "website": "https://fritid-glostrup.glostrup.dk/aabningstider/normale-aabningstider-for-glostrup-fritidscenter-svoemmehal-and-motion",
    "url": "https://fritid-glostrup.glostrup.dk/priser/priser-for-svoemmehal-og-motionen",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Glostrup Fritidscenter Svømmehal",
      "Glostrup Kommune",
      "161",
      "Glostrup Fritidscenter Svømmehal",
      "Christiansvej 2, 2600 Glostrup",
      "indoor",
      false
    ],
    "digest": "c70a005541f76855441f59ccdd907f56460f08a96faf64973a94bcf02b858d22",
    "proofs": [
      "Priser pr. 1. januar 2026. Fold alle ud Svømmehal - Voksne og familier Entré (voksen svøm) 54 kr.",
      "Entré voksen svøm + barn på arm 81 kr.",
      "Familie billet – (2V+2B / 1V+3B) 135 kr.",
      "Svømmehal - Børn (under 16 år) Entré (barn svøm) 27 kr.",
      "Handicappet bosat i Glostrup Kommune + hjælper** 0 kr.",
      "**Når der er udstedt ledsagerkort af Danske Handicaporganisationer",
      "Adgang til svømmehal og motionscenter. Gælder hverdage fra kl. 6.30-12.00. Pensionister skal fremvise pensionistbevis udstedes i borgerservice. Efterlønsmodtagere skal kunne fremvise udbetalingsmeddelelse fra det offentlige."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 54 kr.",
        "Barn under 16 år 27 kr.",
        "Voksen + barn på arm 81 kr.",
        "Familie (2 voksne + 2 børn / 1 voksen + 3 børn) 135 kr.",
        "Pensionist/efterlønsmodtager bosat i Glostrup: gratis på hverdage 06.30–12.00.",
        "Person med handicap bosat i Glostrup + hjælper: gratis med ledsagerkort."
      ],
      "terms": [
        "Pensionist skal fremvise pensionistbevis; efterlønsmodtager udbetalingsmeddelelse.",
        "Rabatordninger kræver dokumentation og sundhedskort.",
        "Måneds-, års- og klippekort kræver adgangsarmbånd til 59 kr.; ikke refunderbart."
      ]
    },
    "until": "2026-12-31T23:00:00Z"
  },
  {
    "sectionId": "dk-glostrup-svoemmehal",
    "website": "https://fritid-glostrup.glostrup.dk/aabningstider/normale-aabningstider-for-glostrup-fritidscenter-svoemmehal-and-motion",
    "url": "https://fritid-glostrup.glostrup.dk/priser/priser-for-svoemmehal-og-motionen",
    "checkedAt": "2026-12-31T10:05:00.000Z",
    "destination": [
      "Glostrup Fritidscenter Svømmehal",
      "Glostrup Kommune",
      "161",
      "Glostrup Fritidscenter Svømmehal",
      "Christiansvej 2, 2600 Glostrup",
      "indoor",
      false
    ],
    "digest": "c70a005541f76855441f59ccdd907f56460f08a96faf64973a94bcf02b858d22",
    "proofs": [
      "Priser pr. 1. januar 2027. Fold alle ud Svømmehal - Voksne og familier Entré (voksen svøm) 56 kr.",
      "Entré voksen svøm + barn på arm 84 kr.",
      "Familie billet – (2V+2B / 1V+3B) 140 kr.",
      "Svømmehal - Børn (under 16 år) Entré (barn svøm) 28 kr.",
      "Handicappet bosat i Glostrup Kommune + hjælper** 0 kr.",
      "**Når der er udstedt ledsagerkort af Danske Handicaporganisationer",
      "Adgang til svømmehal og motionscenter. Gælder hverdage fra kl. 6.30-12.00. Pensionister skal fremvise pensionistbevis udstedes i borgerservice. Efterlønsmodtagere skal kunne fremvise udbetalingsmeddelelse fra det offentlige."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet 2027",
      "prices": [
        "Voksen 56 kr.",
        "Barn under 16 år 28 kr.",
        "Voksen + barn på arm 84 kr.",
        "Familie (2 voksne + 2 børn / 1 voksen + 3 børn) 140 kr.",
        "Pensionist/efterlønsmodtager bosat i Glostrup: gratis på hverdage 06.30–12.00.",
        "Person med handicap bosat i Glostrup + hjælper: gratis med ledsagerkort."
      ],
      "terms": [
        "Pensionist skal fremvise pensionistbevis; efterlønsmodtager udbetalingsmeddelelse.",
        "Rabatordninger kræver dokumentation og sundhedskort.",
        "Måneds-, års- og klippekort kræver adgangsarmbånd til 59 kr.; ikke refunderbart."
      ]
    },
    "until": "2027-12-31T23:00:00Z",
    "from": "2026-12-31T23:00:00Z",
    "previous": {
      "url": "https://fritid-glostrup.glostrup.dk/priser/priser-for-svoemmehal-og-motionen",
      "checkedAt": "2026-12-31T10:05:00.000Z",
      "title": "Entré",
      "scope": "Enkeltbillet 2026",
      "prices": [
        "Voksen 54 kr.",
        "Barn under 16 år 27 kr.",
        "Voksen + barn på arm 81 kr.",
        "Familie (2 voksne + 2 børn / 1 voksen + 3 børn) 135 kr.",
        "Pensionist/efterlønsmodtager bosat i Glostrup: gratis på hverdage 06.30–12.00.",
        "Person med handicap bosat i Glostrup + hjælper: gratis med ledsagerkort."
      ],
      "terms": [
        "Pensionist skal fremvise pensionistbevis; efterlønsmodtager udbetalingsmeddelelse.",
        "Rabatordninger kræver dokumentation og sundhedskort.",
        "Måneds-, års- og klippekort kræver adgangsarmbånd til 59 kr.; ikke refunderbart."
      ]
    }
  },
  {
    sectionId:"dk-virum-svoemmehal",
    website:"https://www.virumsvoemmehal.ltk.dk/",
    url:"https://virumsvoemmehal.ltk.dk/abonnement/abonnement",
    checkedAt:"2026-12-31T10:09:00.000Z",
    until:"2027-06-26T22:00:00Z",
    destination:["Virum Svømmehal","","173","Virum Svømmehal","Askevænget 10, 2830 Virum","indoor",false],
    digest:"99a5efaec69fea58c0ecc395c52ac588753c6d38658aafbde4c448d3ffee8acf",
    proofs:["Et ½ års abonnement gælder for perioden: 4. januar 2027 - 26. juni 2027.",
      "Voksne over 16 år kr. 2.391,- for 1/2 års abonnement til morgensvømning kr. 750,- for 1/2 års 1-timesabonnement",
      "Folkepensionister og unge/børn under 16 år kr. 1.311,- for 1/2 års abonnement til morgensvømning kr. 412,- for 1/2 års 1-timesabonnement",
      "Abonnementet gælder til en bestemt ugentlig time:","Nye medlemmer kan tilmelde sig fra mandag den 14. dec. 2026"],
    offer:{title:"Entré",scope:"Halvårsabonnement 4. januar – 26. juni 2027 (ingen drop-in)",
      prices:["Voksen over 16 år, fast ugentlig svømmetid 750 kr.","Voksen over 16 år, morgensvømning 2.391 kr.",
        "Folkepensionist eller barn/ung under 16 år, fast ugentlig svømmetid 412 kr.",
        "Folkepensionist eller barn/ung under 16 år, morgensvømning 1.311 kr."],
      terms:["Kræver abonnement og aftalt ugentlig tid; morgensvømning har særskilt abonnement.",
        "Den faste svømmetid er 50 minutter i vandet.","Operatøren kan aflyse eller flytte hold med for få deltagere.",
        "Der er ikke angivet særskilt takst for nøjagtigt 16-årige."]},
  },
  {
    "sectionId": "dk-landal-ronbjerg",
    "website": "https://www.landal.dk/park/ronbjerg/dagsgaester",
    "url": "https://www.landal.dk/park/ronbjerg/dagsgaester",
    "checkedAt": "2026-12-31T10:19:00.000Z",
    "destination": [
      "Landal Rønbjerg Badeland",
      "Landal",
      "820",
      "Landal Rønbjerg Badeland",
      "Livøvej 80, 9681 Ranum",
      "indoor",
      false
    ],
    "digest": "4fe8c89cf3830b3da33804f480f41be2179174741be06389bbf4827c0eaa97ca",
    "proofs": [
      "Billetter mandag til torsdag koster DKK. 75,-*. Fredag, weekend, helligdage og skolernes ferie koster en billet DKK. 110,-*.",
      "Et 10- turs kort koster dkr. 500,- Børn fra 0 og til og med 2 år har gratis adgang.",
      "Der vil være et depositum på DKK. 40,- pr. armbånd",
      "Vi forbeholder os retten til at lukke for dagsgæster på dage med høj belægning"
    ],
    "retiredPriceNote": "Dagsbillet til badelandet: 75 DKK mandag til torsdag uden helligdage eller skoleferier; 110 DKK fredag, i weekender, på helligdage og i skoleferier. Depositum: 40 DKK pr. armbånd. Børn til og med 2 år har gratis adgang.",
    "offer": {
      "title": "Entré",
      "scope": "Dagsbillet til badeland",
      "prices": [
        "Mandag–torsdag uden ferie/helligdage 75 kr.",
        "Fredag, weekend, helligdage og skoleferie 110 kr.",
        "Børn 0–2 år gratis",
        "10-turskort 500 kr."
      ],
      "terms": [
        "Depositum 40 kr. pr. armbånd.",
        "Køb i receptionen; tjek dagsgæsters adgang og aktuelle badetider i Landal-appen. Høj belægning kan medføre lukning for dagsgæster."
      ]
    }
  },
  {
    "sectionId": "dk-landal-seawest",
    "website": "https://www.landal.dk/park/seawest/dagsgaester",
    "url": "https://www.landal.dk/park/seawest/dagsgaester",
    "checkedAt": "2026-12-31T10:19:00.000Z",
    "destination": [
      "Landal Seawest Badeland",
      "Landal",
      "573",
      "Landal Seawest Badeland",
      "Vesterhavsvej 81, 6830 Nørre Nebel",
      "indoor",
      false
    ],
    "digest": "2bd94e0f51ee794ad3f33cd1e9b7439da234f07d85c2ff900e2ef10702924e5a",
    "proofs": [
      "Dagsbillet til badeland: 130 DKK. pr. person* + depositum på 40 DKK. pr. person",
      "Billetterne koster 130,- pr. person + depositum på 40,- pr. armbånd.",
      "10-turskort til badeland: 1100 DKK",
      "Børn 0-2 år har gratis adgang i selskab med betalende voksen",
      "alle faciliteter er lukket for dagsgæster i højsæson og i weekender",
      "Fra søndag til torsdag (gælder ikke højsæson/helligdage samt skolernes ferier)"
    ],
    "retiredPriceNote": "Dagsbillet til badelandet: 130 DKK pr. person. Børn på 0–2 år har gratis adgang sammen med en betalende voksen. Landal angiver 40 DKK i depositum; spørg receptionen, om det beregnes pr. gæst eller pr. armbånd.",
    "offer": {
      "title": "Entré",
      "scope": "Dagsbillet til badeland",
      "prices": [
        "Dagsbillet 130 kr. pr. person",
        "Børn 0–2 år gratis med betalende voksen",
        "10-turskort til badeland 1100 kr."
      ],
      "terms": [
        "Depositum 40 kr.; kilden angiver både pr. gæst og pr. armbånd, spørg receptionen.",
        "Køb i receptionen; tjek adgang og åbningstider i Landal-appen. Adgang er begrænset i højsæson, på helligdage og i skoleferier; søndagsoplysningerne er modstridende. Ved høj belægning kan dagsgæster afvises."
      ]
    }
  },
  {
    "sectionId": "dk-landal-sohojlandet",
    "website": "https://www.landal.dk/park/sohojlandet/dagsgaester",
    "url": "https://www.landal.dk/park/sohojlandet/dagsgaester",
    "checkedAt": "2026-12-31T10:19:00.000Z",
    "destination": [
      "Landal Søhøjlandet Badeland",
      "Landal",
      "740",
      "Landal Søhøjlandet Badeland",
      "Lille Amerika 10, 8883 Gjern",
      "indoor",
      false
    ],
    "digest": "2860ed781f833fcfbff1bdde65dc328fca160914eba329db457b2358904420bc",
    "proofs": [
      "Pris pr. person alle dage 75 DKK (Børn fra 0 og til og med 2 år har gratis adgang).",
      "På hverdage byder vi dagsgæster velkommen fra kl. 09.00, mens vi åbner dørene kl. 12.00 i weekender og skoleferier.",
      "Vi anbefaler altid at tjekke de aktuelle åbningstider for dagsgæster i vores app."
    ],
    "retiredPriceNote": "Dagsbillet til badelandet: 75 DKK pr. person. Børn til og med 2 år har gratis adgang.",
    "offer": {
      "title": "Entré",
      "scope": "Dagsbillet til badeland",
      "prices": [
        "Dagsbillet 75 kr. pr. person",
        "Børn 0–2 år gratis"
      ],
      "terms": [
        "Tjek aktuelle dagsgæstetider i Landal-appen: normalt tidligst kl. 09 på hverdage og kl. 12 i weekender og skoleferier. Adgang kan begrænses ved høj belægning."
      ]
    }
  },
  {
    "sectionId": "dk-borupgaard",
    "website": "https://www.comwell.com/en/hotels/comwell-hotel-borupgaard/spa",
    "url": "https://www.comwell.com/hoteller/comwell-hotel-borupgaard/spa/dagspa",
    "checkedAt": "2026-12-31T10:23:00.000Z",
    "destination": [
      "Borupgaard Spa",
      "Comwell",
      "217",
      "Borupgaard Spa",
      "Nørrevej 80, 3070 Snekkersten",
      "mixed",
      false
    ],
    "digest": "9a1ac1d695bf72318daaaad418b0b0aaf16a54217ba1a23ee9a150fde7935e9e",
    "proofs": [
      "Med DagSpa får du: Adgang til AquaSpa Adgang til fitnessrum Lån af badekåbe og håndklæder (Husk at medbringe egne slippers) Pris pr. person: 395 kr.",
      "benyt dig af alle faciliteter i vores spa og fitnessrum i 3 timer.",
      "Mandag-fredag: kl. 10.00-13.00, 13.30-16.30 og 17.00-20.00. Lørdag: kl. 10.00-13.00. Søndag: kl. 12.00-15.00 og 15.00-18.00."
    ],
    "offer": {
      "title": "DagSpa",
      "scope": "Booket 3-timers dagsspa",
      "prices": [
        "395 kr. pr. person"
      ],
      "terms": [
        "AquaSpa, fitnessrum og lån af badekåbe/håndklæder inkluderet. Medbring egne slippers.",
        "Book ét ledigt 3-timers tidsrum: mandag–fredag 10–13, 13.30–16.30 eller 17–20; lørdag 10–13; søndag 12–15 eller 15–18.",
        "Denne pris gælder den specifikke 3-timers DagSpa-pakke; se den aktuelle booking."
      ]
    }
  },
  {
    "sectionId": "dk-kellers-park",
    "website": "https://www.comwell.com/hoteller/comwell-hotel-kellers-park/spa/dagspa",
    "url": "https://www.comwell.com/hoteller/comwell-hotel-kellers-park/spa/dagspa",
    "checkedAt": "2026-12-31T10:23:00.000Z",
    "destination": [
      "Kellers Park Spa",
      "Comwell",
      "630",
      "Kellers Park Spa",
      "H. O. Wildenskovsvej 28, 7080 Børkop",
      "mixed",
      false
    ],
    "digest": "c9bd096a9a00f5fd380475afd5f05d21991210fe9ff094d187172cfa2478f024",
    "proofs": [
      "Mandag-fredag: kl. 10.00-18.00 Søndag: kl. 12.00-18.00 OBS: Udvalgte dage kan der ikke bookes DagSpa.",
      "Pris pr. person: 495 kr. Fra den 3. januar er prisen 595 kr.",
      "Mens vi bygger, kan du i perioder opleve aktivitet og lyd fra arbejdet."
    ],
    "offer": {
      "title": "DagSpa",
      "scope": "Booket dagsspa",
      "prices": [
        "495 kr. pr. person til og med 2. januar",
        "595 kr. pr. person fra 3. januar"
      ],
      "terms": [
        "Book et ledigt besøg: mandag–fredag kl. 10–18 eller søndag kl. 12–18; enkelte dage kan ikke bookes.",
        "Der bygges nyt udendørs spaområde, så der kan forekomme støj og aktivitet under besøget."
      ]
    }
  },
  {
    "sectionId": "dk-dgi-huset-aabybro",
    "website": "https://dgihusetaabybro.dk/dgi-badet/",
    "url": "https://dgihusetaabybro.dk/dgi-badet/",
    "checkedAt": "2026-12-31T10:23:00.000Z",
    "destination": [
      "DGI Huset Aabybro",
      "",
      "849",
      "DGI Huset Aabybro",
      "Jens Møllersvej 3, 9440 Aabybro",
      "indoor",
      false
    ],
    "digest": "aaff9f6a38631736549962bde07527a1227002b9954ecd745a23e5106f3f483d",
    "proofs": [
      "Priser Voksne Kr. 65,- Senior (65 år) Kr. 55,- Ung 13-17 år Kr. 45,- Børn 2-14 år Kr. 30,- Børn 0-2 år Gratis Infrarød Sauna Kr. 35,-",
      "Mød op i receptionen for betaling af billetter."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Voksne 65 kr.",
        "Senior (65 år) 55 kr.",
        "Ung 13–17 år 45 kr.",
        "Børn 2–14 år 30 kr.",
        "Børn 0–2 år gratis"
      ],
      "terms": [
        "Betal i receptionen. De offentliggjorte aldersgrupper overlapper ved 2 år og 13–14 år; bekræft korrekt billet i receptionen.",
        "Infrarød sauna har særskilt pris 35 kr."
      ]
    }
  },
  {
    "sectionId": "dk-jetsmark-svoemmehal",
    "website": "https://jic.dk/aabningstid/",
    "url": "https://jic.dk/svoemmehal.html",
    "checkedAt": "2026-12-31T10:23:00.000Z",
    "destination": [
      "Jetsmark Svømmehal",
      "Jetsmark Idrætscenter",
      "849",
      "Jetsmark Svømmehal",
      "Bredgade 140, 9490 Pandrup",
      "indoor",
      false
    ],
    "digest": "d5835a0a0948f64790cbc01b9b5384be60db5ff0eaba9e00a50b562bb12c2fa6",
    "proofs": [
      "40 kr.børn t.o.m. 15 år 50 kr.voksen entré Gratisbørn under 3 år 119 kr.JIC-abonnement pr. måned fra 1/1",
      "Fra 1. januar 2027 giver JIC-abonnementet adgang til svømning i alle offentlige åbningstider, også i ferier, rabat på saunagus og gratis onlinebooking af badminton eller basket. Springcenter er ikke inkluderet."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Voksen 50 kr.",
        "Barn 3–15 år 40 kr.",
        "Barn under 3 år gratis",
        "JIC-abonnement fra 1. januar 2027: 119 kr. pr. måned"
      ],
      "terms": [
        "Fra 1. januar 2027 inkluderer abonnementet svømning i alle offentlige åbningstider, også ferie; rabat på saunagus og gratis onlinebooking af badminton/basket. Springcenter ikke inkluderet."
      ]
    }
  },
  {
    "sectionId": "dk-dgi-huset-vordingborg",
    "website": "https://dgihusetvordingborg.dk/",
    "url": "https://dgihusetvordingborg.dk/wp-content/uploads/Prisoversigt-til-receptionen-fra-1.-januar-2027.pdf",
    "checkedAt": "2026-12-31T10:23:00.000Z",
    "destination": [
      "DGI Huset Vordingborg",
      "",
      "390",
      "DGI Huset Vordingborg",
      "Solbakkevej 42-56, 4760 Vordingborg",
      "indoor",
      false
    ],
    "digest": "4e35c1cd60f71fdf3d847b2376cf9fd075e70d5af07c5c7fb7064ccfc3c8d525",
    "proofs": [
      "Voksen 25-66 år | Ung 15-24 år, 67+ år eller førtidspen. | Barn 4-14 år, 0-3 år gratis",
      "ENKELTBILLET (kan kun købes i receptionens åbningstid)",
      "Vandhuset og alle AquaHold | 70,- | 60,- | 40,-",
      "Grupperabat: 3+ voksne og 3+ børn: 60,- / 30,- pr. person",
      "Familiebillet: 2 voksne og 2 børn: 175,-"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Vandhuset og alle AquaHold fra 1. januar 2027",
      "prices": [
        "Voksen 25–66 år 70 kr.",
        "Ung 15–24 år, 67+ år eller førtidspensionist 60 kr.",
        "Barn 4–14 år 40 kr.",
        "Barn 0–3 år gratis",
        "Familiebillet 2 voksne og 2 børn 175 kr.",
        "Grupperabat 3+ voksne og 3+ børn: 60 kr. pr. voksen / 30 kr. pr. barn"
      ],
      "terms": [
        "Enkeltbilletter købes kun i receptionens åbningstid. Fitnessbillet og saunagus er separate billetter."
      ]
    },
    "pdfPage": 1,
    "from": "2026-12-31T23:00:00Z",
    "until": "2027-12-31T23:00:00Z"
  },
  {
    "sectionId": "dk-skodsborg",
    "website": "https://skodsborg.dk/spaoplevelser-spa-day/",
    "url": "https://skodsborg.dk/spaoplevelser-spa-day/",
    "checkedAt": "2026-12-31T10:30:46.998Z",
    "destination": [
      "Kurhotel Skodsborg Spa",
      "Kurhotel Skodsborg",
      "230",
      "Kurhotel Skodsborg Spa",
      "Skodsborg Strandvej 139, 2942 Skodsborg",
      "mixed",
      false
    ],
    "digest": "f1cc24126685389ca7c77c45a571573f2931e236f3f5bed274214086cf0bc995",
    "proofs": [
      "Pakken inkluderer: Spa Minimum 15 år Badekåbe m.m. Badekåbe, håndklæde og slippers Privat strand",
      "Spa Day Pris pr. dag 895 kr. Spa Day 10 x klippekort Pris for 10 klip 7.200 kr."
    ],
    "offer": {
      "title": "Spa Day",
      "scope": "Dagsspa",
      "prices": [
        "895 kr. pr. dag",
        "10-klippekort 7.200 kr."
      ],
      "terms": [
        "Spa Day er fra 15 år. Badekåbe, håndklæde, slippers og adgang til privat strand er inkluderet.",
        "Tjek ledighed og book Spa Day hos hotellet."
      ]
    }
  },
  {
    "sectionId": "dk-kurbad-limfjorden",
    "website": "https://kurbadlimfjorden.dk/dagspa/dagspa-entre/",
    "url": "https://kurbadlimfjorden.dk/dagspa/dagspa-entre/",
    "checkedAt": "2026-12-31T10:30:46.838Z",
    "destination": [
      "Kurbad Limfjorden",
      "Kurbad Limfjorden",
      "671",
      "Kurbad Limfjorden",
      "Ved Fjorden 6A, 7600 Struer",
      "mixed",
      false
    ],
    "digest": "ea76d739c24e0be5b4473e2047d81df6526ee3da5605da39159c0f3b5d6dd4ad",
    "proofs": [
      "Pris pr. person Søndag: 249 kr. Tirsdag–torsdag: 299 kr. Fredag: 349 kr. Lørdag: 399 kr.",
      "Alder Fra 18 år. Unge på 16–17 år er velkomne sammen med en voksen. Søndag er der familieåbent for alle aldre.",
      "Medbring Badetøj og egne badesko eller slippers, gerne skridsikre.",
      "Adgang til hele kurbadet: bassiner, udespa, saunaer og dampbad Badekåbe og håndklæde Kaffe, te, kakao og frugt i wellness lounge"
    ],
    "offer": {
      "title": "Dagspa Entré",
      "scope": "Dagsspa på booket tidspunkt",
      "prices": [
        "Tirsdag–torsdag 299 kr.",
        "Fredag 349 kr.",
        "Lørdag 399 kr.",
        "Søndag 249 kr."
      ],
      "terms": [
        "Almindelig adgang fra 18 år; 16–17-årige sammen med en voksen. Søndag familieåbent for alle aldre med et voksent familiemedlem.",
        "Hele kurbadet, badekåbe, håndklæde og kaffe/te/kakao/frugt inkluderet; saunagus på udvalgte dage. Medbring badetøj og egne badesko/slippers.",
        "Book et ledigt tidsrum; tjek særåbning og feriedage."
      ]
    }
  },
  {
    "sectionId": "dk-himmerland",
    "website": "https://himmerlandresort.dk/aktiviteter/spa/",
    "url": "https://himmerlandresort.dk/aktiviteter/spa/",
    "checkedAt": "2026-12-31T10:30:47.425Z",
    "destination": [
      "HimmerLand Spa & Wellness",
      "HimmerLand",
      "820",
      "HimmerLand Spa & Wellness",
      "Lars Larsens Vej 1, 9640 Farsø",
      "mixed",
      false
    ],
    "digest": "067e0d60f59b3888ffe593ed02dca14d7e2a6cba366b1d71e0bc2985784c9a1a",
    "proofs": [
      "Mandag – torsdag 445,- pr. person. Som overnattende gæst er prisen 400,- pr. person. Fredag, lørdag, søndag og helligdage 595,- pr. person.",
      "Når I bestiller en spadag, får I 3 timers adgang til vores stemningsfulde spa- og wellnessområde samt lån af badekåbe, håndklæde og futter.",
      "Aldersgrænse: 16 år – der findes på udvalgte datoer familiespadage – hvor der vil være adgang for børn fra 6 år.",
      "Vi anbefaler, at du booker ønskede behandlinger og spaentré på forhånd, da vi ikke kan garantere ledige tider ved kort varsel."
    ],
    "offer": {
      "title": "Spadag",
      "scope": "3 timers dagsspa",
      "prices": [
        "Mandag–torsdag 445 kr. pr. person",
        "Fredag, lørdag, søndag og helligdage 595 kr. pr. person"
      ],
      "terms": [
        "3 timers adgang, lån af badekåbe, håndklæde og futter. Medbring badetøj.",
        "Aldersgrænse 16 år; på udvalgte familiespadage adgang fra 6 år.",
        "Forudbestilling anbefales – ledighed garanteres ikke ved kort varsel."
      ]
    }
  },
  {
    "sectionId": "dk-vejlefjord",
    "website": "https://www.hotelvejlefjord.dk/en/spa-and-treatments/spa-entrance",
    "url": "https://www.hotelvejlefjord.dk/spa-behandlinger/spaentre",
    "checkedAt": "2026-12-31T10:30:47.586Z",
    "destination": [
      "Hotel Vejlefjord Spa",
      "Hotel Vejlefjord",
      "766",
      "Hotel Vejlefjord Spa",
      "Sanatorievej 26, 7140 Stouby",
      "mixed",
      false
    ],
    "digest": "691a85815c482c275dfb9357b8cacaac2d7096afd4809fd9d7b5f8012d9dcc36",
    "proofs": [
      "Entré til De Termiske Bade - 4 timers varighed",
      "Lån af badekåbe og håndklæder Medbring egne slippers",
      "Priser og booking Mandag, tirsdag, onsdag, torsdag og fredag Fra 630 kr Lørdag, søndag + helligdage Fra 770 kr Udvalgte søndag aftener Fra 520 kr"
    ],
    "offer": {
      "title": "Spaentré",
      "scope": "4 timers adgang til De Termiske Bade",
      "prices": [
        "Mandag–fredag fra 630 kr.",
        "Lørdag, søndag og helligdage fra 770 kr.",
        "Udvalgte søndag aftener fra 520 kr."
      ],
      "terms": [
        "Frisk frugt, vand, kaffe/te og lån af badekåbe og håndklæder inkluderet. Medbring egne slippers.",
        "Priser er de annoncerede fra-priser; tjek den valgte dato og år i onlinebookingen."
      ]
    }
  },
  {
    "sectionId": "dk-loekken-idraetscenter",
    "website": "https://lic.dk/svoemmehal",
    "url": "https://lic.dk/svoemmehal",
    "checkedAt": "2026-12-31T10:37:19.282Z",
    "destination": [
      "Løkken Idrætscenter",
      "",
      "860",
      "Løkken Idrætscenter",
      "Søndergade 42, 9480 Løkken",
      "indoor",
      false
    ],
    "digest": "cc31af48ade9ae032dd92f86fe18bb20b4c86ece300deb13924e7fb82a16ce4e",
    "proofs": [
      "Entré for alle: 60 kr. Baby (0-2 år): 25 kr.",
      "12 klip til svømmehallen for 600 kr. ekskl. depositum for medlemskort.",
      "Morgensvømning for medlemmer: Mandag, onsdag og fredag kl. 06:30-08:00"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Entré for alle 60 kr.",
        "Baby 0–2 år 25 kr.",
        "12 klip 600 kr."
      ],
      "terms": [
        "Klippekort ekskl. depositum for medlemskort. Morgensvømning mandag, onsdag og fredag 06.30–08.00 er kun for medlemmer."
      ]
    }
  },
  {
    "sectionId": "dk-haslev-svoemmehal",
    "website": "https://svoemmehal.faxekommune.dk/da",
    "url": "https://svoemmehal.faxekommune.dk/da/generel-information",
    "checkedAt": "2026-12-31T10:37:19.232Z",
    "destination": [
      "Haslev Svømmehal",
      "",
      "320",
      "Haslev Svømmehal",
      "Sofiendalsvej 42, 4690 Haslev",
      "indoor",
      false
    ],
    "digest": "e4e4559bfadd3eb5fb5f3bf02a22d086520062005bd3b772a1a4f3516d2b401e",
    "proofs": [
      "Børn fra 0 - til og med 3 år er gratis og skal ledsages af en voksen (voksen er fra 15 år)",
      "Ledsagere i følgeskab med borgere med gyldigt ledsagekort fra Danske Handicaporganisationer - har gratis adgang. Indehaver af ledsagekortet betaler almindelig entre.",
      "Børn - til og med 14 år Kr. 25,00 Voksne - fra 15 år Kr. 40,00 10-turskort børn Kr. 175,00 10-turskort voksne Kr. 350,00",
      "Ingen adgang uden indgangsbillet: Kr. 25,00 for barn og kr. 40,00 for voksen - hvis man opholder sig i glasgangen eller hallen.",
      "hvis man svømmer om morgenen - kan man kun betale med kontanter eller med rabatbilletter"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Voksen fra 15 år 40 kr.",
        "Barn 4–14 år 25 kr.",
        "Barn 0–3 år gratis",
        "10-turskort børn 175 kr.",
        "10-turskort voksne 350 kr."
      ],
      "terms": [
        "Børn 0–3 år skal ledsages af en voksen fra 15 år. Gyldigt ledsagekort giver ledsager gratis adgang; kortholder betaler egen entré.",
        "Ophold i glasgangen eller hallen kræver indgangsbillet. Ved morgensvømning betales kun med kontanter eller rabatbilletter."
      ]
    }
  },
  {
    "sectionId": "dk-maribo-svoemmehal",
    "website": "https://maribohallerne.dk/svoemmehallen/",
    "url": "https://maribohallerne.dk/priser/",
    "checkedAt": "2026-12-31T10:37:19.526Z",
    "destination": [
      "Maribo Svømmehal",
      "",
      "360",
      "Maribo Svømmehal",
      "Ved Stadion 4, 4930 Maribo",
      "indoor",
      false
    ],
    "digest": "4698a47f28036e09cc79791cdcddae825a8454af62daf527fce02b70493fd34a",
    "proofs": [
      "Priser pr. 1. januar 2024: Svømmehal Pris Enkelt billet – barn (0-4 år) 0,- Enkelt billet – barn (5-15 år) 35,- Enkelt billet – voksen (fra 16 år) 40,- Enkelt billet – pensionist (fra 65 år) 35,-",
      "Ledsager for handicappede * 0,- * Ledsager skal fremvise gyldigt ledsagerkort",
      "Svømmehallen modtager følgende betalingstyper: Kontant Kreditkort MobilePay"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet – senest offentliggjorte liste fra 1. januar 2024",
      "prices": [
        "Voksen fra 16 år 40 kr.",
        "Barn 5–15 år 35 kr.",
        "Barn 0–4 år gratis",
        "Pensionist fra 65 år 35 kr."
      ],
      "terms": [
        "Ledsager gratis mod gyldigt ledsagerkort. Kontant, kreditkort eller MobilePay.",
        "Operatørens aktuelt linkede prisliste er dateret 1. januar 2024; bekræft eventuelle nyere priser før besøg. Ikke en særskilt bekræftet 2027-takst."
      ]
    }
  },
  {
    "sectionId": "dk-stoevring-svoemmehal",
    "website": "https://www.xn--stvringmultihus-6tb.dk/",
    "url": "https://www.xn--stvringmultihus-6tb.dk/hallen/priser/",
    "checkedAt": "2026-12-31T10:37:38.136Z",
    "destination": [
      "Støvring Svømmehal",
      "",
      "840",
      "Støvring Svømmehal",
      "Kr. Østergårdsvej 4, 9530 Støvring",
      "indoor",
      false
    ],
    "digest": "454a68575a8c1741f665c8c707de5ddea6687f98d8c71e20956a00666d95249e",
    "proofs": [
      "Svømmehallens priser pr. 1. maj 2022 Voksen Barn (1-14 år) + saunabillet Enkeltbillet 40 kr. 30 kr. Ti-turs-kort 350 kr. 250 kr.",
      "Der kan betales med kort, MobilePay eller kontanter"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet – senest offentliggjorte prisliste fra 1. maj 2022",
      "prices": [
        "Voksen 40 kr.",
        "Barn 1–14 år 30 kr.",
        "10-turskort voksen 350 kr.",
        "10-turskort barn/sauna 250 kr."
      ],
      "terms": [
        "Saunabillet 30 kr. (ikke almindelig svømmebillet for voksne). Betaling med kort, MobilePay eller kontanter.",
        "Priserne er de aktuelt viste takster fra 1. maj 2022; operatørens december 2026-nyhed bekræfter almindelig entré 40 kr. Bekræft evt. ændringer."
      ]
    }
  },
  {
    "sectionId": "dk-tarm-svoemmehal",
    "website": "https://icit.dk/svoemmehallen-50-aar/",
    "url": "https://icit.dk/en/",
    "checkedAt": "2026-12-31T10:37:38.144Z",
    "destination": [
      "Tarm Svømmehal",
      "",
      "760",
      "Tarm Svømmehal",
      "Skovvej 25, 6880 Tarm",
      "indoor",
      false
    ],
    "digest": "7993abace249abd8ca00ed70b671c5c5840597fcf11a10f2042e186cd6460c89",
    "proofs": [
      "Admission ticket Fitness: adult DKK 57 Swimming bath: 0-3 years free Swimming bath: 4-17 years DKK 36 Swimming bath: adult DKK 57"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Voksen 57 kr.",
        "Barn/ung 4–17 år 36 kr.",
        "Barn 0–3 år gratis"
      ],
      "terms": [
        "Priser gælder svømmehallen; fitness har egen billet."
      ]
    }
  },
  {
    "sectionId": "dk-roedby-svoemmehal",
    "website": "https://www.xn--rdbysvmmehal-vjbf.dk/",
    "url": "https://www.xn--rdbysvmmehal-vjbf.dk/images/Fastsideindhold/Aabningstider_Openinghours/2026.12.10%20Roedby%20Svoemmehal%20aabningstider%20og%20priser.pdf",
    "checkedAt": "2026-12-31T10:38:45.289Z",
    "destination": [
      "Rødby Svømmehal",
      "",
      "360",
      "Rødby Svømmehal",
      "Byskolevej 6, 4970 Rødby",
      "indoor",
      false
    ],
    "digest": "337e36bd5e08c051e4686329b2024bb559191d230c71e66fb4a5669666bbc2f0",
    "proofs": [
      "Priser – enkeltbillet: Barn 0–4 år (i følge med en voksen) 0,00 kr.",
      "Pensionist/barn 5–15 år / pensionist 67 år+ 35,00 kr. Voksen 40,00 kr.",
      "12-turs kort – barn 5–15 år / pensionist 67 år+ 300,00 kr. 12-turs kort – voksen 350,00 kr.",
      "Vigtigt: Børn under 10 år skal være ledsaget af en voksen. Pensioniststatus skal på forlangende dokumenteres. Ledsagere gratis mod forevisning af ledsagerkort. Alle priser er inkl. IR-sauna, alm. sauna samt varmtvandsbassin."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet",
      "prices": [
        "Voksen 40 kr.",
        "Barn 5–15 år eller pensionist 67+ 35 kr.",
        "Barn 0–4 år gratis med voksen",
        "12-turskort voksen 350 kr.",
        "12-turskort barn 5–15 år/pensionist 67+ 300 kr."
      ],
      "terms": [
        "Børn under 10 år skal ledsages af en voksen. Pensioniststatus dokumenteres på forlangende. Ledsager gratis med ledsagerkort.",
        "Priser inkluderer infrarød sauna, almindelig sauna og varmtvandsbassin."
      ]
    },
    "pdfPage": 1
  },
  {
    "sectionId": "dk-east-kilbride-badet",
    "website": "https://www.eastkilbride.dk/",
    "url": "https://www.eastkilbride.dk/pris-og-aabent/priser-2027/",
    "checkedAt": "2026-12-31T10:44:46.069Z",
    "destination": [
      "East Kilbride Badet",
      "",
      "151",
      "East Kilbride Badet",
      "Ballerup Idrætsby 32, 2750 Ballerup",
      "indoor",
      false
    ],
    "digest": "1926107622247e141444a8f1aab4d5f8e363609fc9ebd9cc6f6c50e31a6f8a8a",
    "from": "2026-12-31T23:00:00Z",
    "until": "2027-12-30T23:00:00Z",
    "proofs": [
      "Priser 2027 Enkeltbilletter Voksne 49 kr. Pensionister, efterlønsmodtagere, arbejdsledige, borgere på ledighedsydelse, dagpengemodtagere og studerende (dokumentation påkrævet) 25 kr. Børn (0-15 år) 12 kr.",
      "Bemærk: Børn under 7 år skal ledsages af en voksen. Børn under 3 år skal bære badeble og blebukser.",
      "10-turskort Voksne 394 kr. Pensionister, efterlønsmodtagere, arbejdsledige, borgere på ledighedsydelse, dagpengemodtagere og studerende (dokumentation påkrævet) 197 kr. Børn (0-15 år) 99 kr. Depositum for armbånd 80 kr. (fås retur ved aflevering af armbånd)"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Enkeltbillet fra 1. januar 2027",
      "prices": [
        "Voksen 49 kr.",
        "Barn 0–15 år 12 kr.",
        "Reduceret pris 25 kr.",
        "10-turskort voksen 394 kr.",
        "10-turskort barn 99 kr.",
        "10-turskort reduceret 197 kr."
      ],
      "terms": [
        "Reducerede priser for pensionister, efterlønsmodtagere, arbejdsledige, borgere på ledighedsydelse/dagpengemodtagere og studerende; dokumentation kræves.",
        "Børn under 7 år skal ledsages af en voksen; børn under 3 år skal bruge badeble og blebukser.",
        "For 10-turskort: depositum 80 kr. for armbånd refunderes ved aflevering."
      ]
    }
  },
  {
    "sectionId": "dk-dgi-huset-vejle",
    "website": "https://dgihusetvejle.dk/om-os/aabningstider/aabningstider-svoemmehallen",
    "url": "https://dgihusetvejle.dk/vand-og-motion/medlemskaber-og-priser/svoemmehal-og-vandhold/",
    "checkedAt": "2026-12-31T10:49:43.750Z",
    "destination": [
      "DGI Huset Vejle Svømmehal",
      "Vejle Kommune",
      "630",
      "DGI Huset Vejle Svømmehal",
      "Willy Sørensens Plads 5, 7100 Vejle",
      "indoor",
      false
    ],
    "digest": "52b345ffab12006b30d5241c7b4a00d95e5dc95045e432601aeadb7ef6dc230d",
    "proofs": [
      "Svømmehal og vandhold Din adgang til svømmehal Køb medlemskab Priser Voksne Enkeltbillet weekend 110,00 kr. Enkeltbillet hverdag 100,00 kr.",
      "Studerende Enkeltbillet hverdage 85,00 kr. Enkeltbillet weekend 100,00 kr.",
      "15-29 Enkeltbillet hverdag 90,00 kr. Enkeltbillet weekend 105,00 kr.",
      "Børn 1-2 år Enkeltbillet hverdag 20,00 kr. Enkeltbillet weekend 25,00 kr.",
      "Børn 3-14 år Enkeltbillet hverdag 50,00 kr. Enkeltbillet weekend 60,00 kr."
    ],
    "offer": {
      "title": "Entré",
      "scope": "Svømmehal og vandhold – hverdag / weekend",
      "prices": [
        "Voksen 100 / 110 kr.",
        "Studerende 85 / 100 kr.",
        "15–29 år 90 / 105 kr.",
        "Barn 1–2 år 20 / 25 kr.",
        "Barn 3–14 år 50 / 60 kr."
      ],
      "terms": [
        "Priser for kategorien svømmehal og vandhold; fitness har egne produkter. Billetpris for børn under 1 år er ikke angivet i prisoversigten. Tjek særlige åbningstider og tider til vandhold."
      ]
    }
  },
  {
    "sectionId": "dk-alsik",
    "website": "https://alsik.dk/en/alsik-spa/spa-day-prices/",
    "url": "https://alsik.dk/alsik-spa/spadag-priser/",
    "checkedAt": "2026-12-31T10:54:19.325Z",
    "destination": [
      "Alsik Spa",
      "Alsik Hotel & Spa",
      "540",
      "Alsik Spa",
      "Nørre Havnegade 21–25, 6400 Sønderborg",
      "mixed",
      false
    ],
    "digest": "d664eae572b1369a83c10b757bea5acf2c8e25249b0fd8ece132327085226f50",
    "proofs": [
      "MANDAG-TORSDAG Alsik Morning Spa 7.30-10.00 / kr. 295",
      "FREDAG-SØNDAG & HELLIGDAGE Alsik Morning Spa 7.30-10.00 / kr. 345",
      "Alsik Evening Spa 17.30-20.30 / kr. 525",
      "Alsik Nordisk Spa (som tilkøb til Alsik Pool) 07.30-10.00 / kr. 195"
    ],
    "offer": {
      "title": "Entré",
      "scope": "Alsik Spa Dag – pr. person",
      "prices": [
        "Mandag–torsdag morgenspa 7.30–10.00: 295 kr.",
        "Mandag–torsdag øvrige dagspasessioner: 425 kr.",
        "Fredag–søndag og helligdage morgenspa 7.30–10.00: 345 kr.",
        "Fredag–søndag og helligdage øvrige dagspasessioner: 525 kr.",
        "Nordisk Spa som tilkøb til Alsik Pool: 195 kr."
      ],
      "terms": [
        "Minimum 16 år. Forhåndsbooking anbefales; se ledige tider.",
        "Øvrige ordinære Pool-sessioner: 10.30–13.30, 14.00–17.00 og 17.30–20.30; Nordisk Spa sidste session slutter 20.00. Helligdagsåbning og tilgængelighed kan afvige."
      ]
    }
  },
  {
    "sectionId": "dk-sofiebadet",
    "website": "https://www.sofiebadet.dk/spaoplevelser/kurbad",
    "url": "https://www.sofiebadet.dk/spaoplevelser/kurbad",
    "checkedAt": "2026-12-31T10:54:19.960Z",
    "destination": [
      "Sofiebadet",
      "Sofiebadet",
      "101",
      "Sofiebadet",
      "Sofiegade 15B, 1418 København K",
      "indoor",
      false
    ],
    "digest": "524ff37fea32dfdd3060947f90cb82a27a7164b4c759ae4067daf78631c04a58",
    "proofs": [
      "SOFIES KURBAD",
      "Pris: 300 kr.",
      "SOFIES LUKSUS",
      "Pris: 400 kr.",
      "SOFIES DETOX",
      "Pris: 450 kr.",
      "Oplevelsen varer 2 timer inkl. omklædning."
    ],
    "offer": {
      "title": "Entré",
      "scope": "2 timers kurbadsoplevelse inkl. omklædning",
      "prices": [
        "Sofies Kurbad 300 kr.",
        "Sofies Luksus 400 kr.",
        "Sofies Detox 450 kr."
      ],
      "terms": [
        "Kurbad med sauna, dampbad, koldt kar og koldtvandsspand. Luksus og Detox har særskilt indhold.",
        "Se ledige tider før besøg."
      ]
    }
  },
  {
    "sectionId": "dk-viking",
    "website": "https://hotelviking.dk/vare/dagsoplevelse-vaelg-selv/",
    "url": "https://hotelviking.dk/vare/dagsoplevelse-vaelg-selv/",
    "checkedAt": "2026-12-31T10:54:53.476Z",
    "destination": [
      "Hotel Viking Spa & Wellness",
      "Hotel Viking",
      "813",
      "Hotel Viking Spa & Wellness",
      "Vikingvej 2, 9300 Sæby",
      "mixed",
      false
    ],
    "digest": "26b51683ce33f6c787e6cf91f6f291324b023dd8359b1c419068fa7332201c66",
    "proofs": [
      "Pris pr. person Lige nu kun DKK 645*",
      "Tillæg weekend, helligdag & højsæson er DKK 200 pr. person",
      "Du skal være fyldt 16 år for at have adgang til spa-området",
      "Alle oplevelser skal bookes på forhånd."
    ],
    "offer": {
      "title": "Dagsoplevelse – vælg selv",
      "scope": "Gavebevis pr. person med dagspa, måltid og fitness",
      "prices": [
        "Gavebevis 645 kr. pr. person",
        "Weekend-, helligdags- og højsæsontillæg: 200 kr. pr. person"
      ],
      "terms": [
        "Vælg mellem morgenbuffet 7.30–14.00, brunch eller burger 10.00–15.00, eller tapas 15.30–21.00 (ikke lørdag).",
        "Tillæg lørdag, søndag, helligdage og uge 29–31; tapas har i stedet tillæg fredag, søndag og helligdage. Se konkret oplevelse.",
        "Minimum 16 år; skal bookes på forhånd. Produktsiden og den generelle oversigt angiver forskellige gyldighedsperioder; bekræft gavebevisets vilkår ved køb."
      ]
    }
  },
  {
    "sectionId": "dk-arndal-spa",
    "website": "https://arndalspa.dk/",
    "url": "https://arndalspa.dk/spa/produkter/",
    "checkedAt": "2026-12-31T10:58:10.997Z",
    "destination": [
      "Arndal Spa",
      "Arndal",
      "101",
      "Arndal Spa",
      "Store Kongensgade 21, 1264 København K",
      "indoor",
      true
    ],
    "digest": "ee4523a4b00c8e8ed9a10c2d4a4dc034b322d2872e694a856e8d4ea5291faaee",
    "proofs": [
      "Spaen kan bookes i maks. 2 timer.",
      "Uden bookning af behandling koster et dagskort til spaen 500 kr.",
      "Vores spa kan frit benyttes, når du har booket en behandling.",
      "Lørdag og søndag tager vi kun imod bookninger af minimum 55 minutters varighed."
    ],
    "offer": {
      "title": "Spaadgang",
      "scope": "Dagskort uden behandling",
      "prices": [
        "Spa dagskort uden behandling 500 kr."
      ],
      "terms": [
        "Ved booket behandling er spaadgang inkluderet. Spaen kan bookes i højst 2 timer; reservér via receptionen.",
        "Lørdag og søndag accepteres kun bookinger med mindst 55 minutters varighed."
      ]
    }
  },
  {
    "sectionId": "dk-kjellerup-svoemmehal",
    "website": "https://kjellerupsvommeklub.dk/motionssvoemning",
    "url": "https://kjellerupsvommeklub.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=610",
    "checkedAt": "2026-12-31T11:17:56.257Z",
    "until": "2027-04-26T22:00:00Z",
    "destination": [
      "Kjellerup Svømmehal",
      "Kjellerup Svømmeklub",
      "740",
      "Kjellerup Svømmehal",
      "Skolevangen 8, 8620 Kjellerup",
      "indoor",
      false
    ],
    "digest": "71a814ebdd8c9a780820917a08b3c63a5cdd410b80c121318194625eaccef642",
    "proofs": [
      "Du kan frit benytte motionssvømning, og ønsker du at være med på hold skal du blot ind og booke dig en plads de datoer du ønsker at være med.",
      "Holdnummer: 050 Periode: 14.09.2026 - 26.04.2027",
      "Pris: 499,00 kr."
    ],
    "offer": {
      "title": "MULTIKORT",
      "scope": "Sæsonmedlemskab 2026/27 for voksne",
      "prices": [
        "MULTIKORT 499 kr. for hele sæsonen"
      ],
      "terms": [
        "Sæson 14. september 2026–26. april 2027. Fri motionssvømning med MULTIKORT; kun holdtræning kræver pladsbooking.",
        "Ingen almindelig enkeltbillet. Se særskilt medlemskab til familiesvømning."
      ]
    }
  },
  {
    "sectionId": "dk-glamsbjerg-svoemmehal",
    "website": "https://www.vestfynssvoemmeklub.dk/priser-info/",
    "url": "https://www.vestfynssvoemmeklub.dk/priser-info/",
    "checkedAt": "2026-12-31T11:15:52.720Z",
    "until": "2027-02-28T23:00:00Z",
    "destination": [
      "Glamsbjerg Svømmehal",
      "Vestfyns Svømmeklub",
      "420",
      "Glamsbjerg Svømmehal",
      "Langbygårdsvej 10, 5620 Glamsbjerg",
      "indoor",
      false
    ],
    "digest": "971cf2bdf6d0b6bca7eb66271553544fe79f1c64f6922dc028dfa46a0b937993",
    "proofs": [
      "Priser pr. 2026/27 Kr. Betaling ved tilmelding for HELE sæsonen!",
      "K-hold & Voksne Motion 900 1 times svømning 2 x pr. uge",
      "Baby 0-1 år og 1-3 år, 30 min 425 1 barn 425 + 1 voksen 425 = 850 kr.",
      "OBS! Ved tilmelding binder man sig for hele sæsonen fra september til marts."
    ],
    "offer": {
      "title": "Sæsonkontingent",
      "scope": "Medlemskab 2026/27, ikke enkeltbillet",
      "prices": [
        "Voksenmotion (1 time, 2 gange pr. uge) 900 kr.",
        "Børnehold 0–15 år: 700 kr.",
        "Babyhold 0–1/1–3 år, 30 min: barn og voksen 850 kr. i alt",
        "Babyhold 0–3 år, 40 min eller Leg/Plask: barn og voksen 950 kr. i alt",
        "Familiehold 475 kr. pr. person"
      ],
      "terms": [
        "Tilmelding og betaling for hele sæsonen fra september til marts. Børn og voksne på baby- og leg/plask-hold tilmeldes særskilt.",
        "Børn på familiehold ledsages af en voksen; tilbud, pladser og holddage skal bekræftes hos klubben."
      ]
    }
  },
  {
    "sectionId": "dk-kastrup-lystbadehavns-sauna",
    "website": "https://www.taarnby.dk/oplevelser-havnen/",
    "url": "https://www.taarnby.dk/oplevelser-havnen/",
    "checkedAt": "2026-12-31T11:30:18.944Z",
    "until": "2027-04-30T22:00:00Z",
    "destination": [
      "Kastrup Lystbådehavns Sauna",
      "Tårnby Kommune",
      "185",
      "Kastrup Lystbådehavns Sauna",
      "Kastrup Lystbådehavn, 2770 Kastrup",
      "mixed",
      true
    ],
    "digest": "96ebc6cf147e266ea4dfae1f7faaba7738654d07455b345b895e2347c9ab452f",
    "proofs": [
      "Saunaen åbner den 3. november 2026, og lukker for sæsonen den 30. april 2027.",
      "Dagsbillet: 75 kr.",
      "Sæsonkort for borgere i Tårnby Kommune: 650 kr.",
      "Sæsonkort for borgere uden for Tårnby Kommune: 850 kr.",
      "Du vil få en kode tilsendt til din mail"
    ],
    "offer": {
      "title": "Saunaadgang",
      "scope": "Vintersæson 3. november 2026 – 30. april 2027",
      "prices": [
        "Dagsbillet 75 kr.",
        "Sæsonkort for Tårnby-borgere 650 kr.",
        "Sæsonkort for andre 850 kr."
      ],
      "terms": [
        "Køb billet eller sæsonkort online. Adgangskoden sendes til din mail.",
        "Begrænset antal sæsonkort; der er plads til 20 personer i saunaen. Se ordensregler og vilkår ved køb."
      ]
    }
  },
  {
    "sectionId": "dk-la-banchina",
    "website": "https://www.labanchina.dk/sauna",
    "url": "https://www.labanchina.dk/drop-in-sauna-copenhagen",
    "checkedAt": "2026-12-31T11:27:06.586Z",
    "until": "2027-03-31T22:00:00Z",
    "destination": [
      "La Banchina Sauna",
      "La Banchina",
      "101",
      "La Banchina Sauna",
      "Refshalevej 141, 1432 København K",
      "mixed",
      false
    ],
    "digest": "303caa6636b9c4fa45a1db34904558aa5fe22242fbd4204eca71eb7f3367e8c6",
    "proofs": [
      "Every Sunday from October until April.",
      "Price: 125 DKK per person.",
      "One-hour sessions starting on the hour from 8.",
      "Booking: Drop-in only. First come, first served."
    ],
    "offer": {
      "title": "Fællessauna",
      "scope": "Søndags-drop-in i vintersæsonen",
      "prices": [
        "1 time 125 kr. pr. person"
      ],
      "terms": [
        "Kun drop-in søndag, pladser sælges i baren efter først til mølle. Maks. 8 personer; ingen garanti for en ledig plads.",
        "Sidste hold starter kl. 15 eller 16 afhængigt af dagen. Mad og drikke er ikke inkluderet. Privat sauna mandag–lørdag bookes særskilt."
      ]
    }
  },
  {
    "sectionId": "dk-copenhot-lille-sibirien",
    "website": "https://copenhot.com/da/lille-sibirien",
    "url": "https://copenhot.com/da/lille-sibirien",
    "checkedAt": "2026-12-31T11:27:23.879Z",
    "destination": [
      "CopenHot Lille Sibirien",
      "CopenHot",
      "101",
      "CopenHot Lille Sibirien",
      "Refshalevej 195, 1432 København K",
      "mixed",
      true
    ],
    "digest": "6fb1a7a0a1f73b94ce044553b12894b0748a60737ea2fdfbe3373dcfc8a90326",
    "proofs": [
      "Pris (pr hot tub): 1.300 DKK",
      "Pris (pr person): 350 DKK",
      "Pris (pr panorama sauna): 1.300 DKK",
      "Pris (pr drage sauna): 1.100 DKK",
      "Pris (pr gudinde sauna): 700 DKK",
      "Pris (pr timber sauna): 3.000 DKK",
      "Pris (pr person): 195 DKK",
      "Pris (pr Garm sauna): 1.000 DKK",
      "Pris (pr barrel sauna): 800 DKK",
      "Pris (pr sauna hytte): 700 DKK"
    ],
    "offer": {
      "title": "Sauna og vildmarksbad",
      "scope": "Navngivne bookbare oplevelser",
      "prices": [
        "Fælles SaunaGus 195 kr. pr. person (1 time)",
        "Fælles HotDays 350 kr. pr. person (1,5 time)",
        "Privat vildmarksbad 1.300 kr. pr. bad (1,5 time)",
        "Privat Panorama sauna 1.300 kr.",
        "Privat Drage sauna 1.100 kr.",
        "Privat Freyja, Frigg eller Sif sauna 700 kr. pr. sauna",
        "Privat Timber sauna 3.000 kr.",
        "Privat Garm sauna 1.000 kr.",
        "Privat Barrel sauna 800 kr.",
        "Privat saunahytte 700 kr."
      ],
      "terms": [
        "Privat booking: pris pr. bad eller sauna, ikke pr. gæst. Se den konkrete saunas kapacitet og ledige tider.",
        "Fælles HotDays kræver mindst 5 deltagere, SaunaGus mindst 7. Reservation kan afvises, hvis der ikke er tilstrækkelig deltagelse.",
        "Håndklæde, omklædning, brusefaciliteter og kolde kar er inkluderet."
      ]
    }
  },
  // Denmark Jan 1 ninth cohort.
  {"sectionId":"dk-brolokke","website":"https://brolokke.dk/ophold/dagsspa/","destination":["Broløkke Spa & Wellness","Broløkke Herregård","482","Broløkke Spa & Wellness","Hedevejen 33, 5932 Humble","indoor",false],"url":"https://brolokke.dk/tilbud/onsdagsyoga-og-spa/","checkedAt":"2027-01-01T03:24:46.702Z","digest":"d2f52e82ca7e9cbd839becf9b121ba23b66c14afdd870da080f9e3be006776a2","proofs":["Hver onsdag fra kl. 17.00–18.00 Efter yoga har du adgang til spaen frem til kl. 19.00.","Pris: 250 kr. pr. gang Adgang inkluderer frisk frugt og isvand, badehåndklæde og lille saunahåndklæde."],"offer":{"title":"Onsdagsyoga & Spa","scope":"Kun onsdagsyoga med efterfølgende spa – ikke almindelig spaentré","prices":["250 kr. pr. gang – yoga og efterfølgende spa"],"terms":["Onsdage yoga kl. 17–18, adgang til spa indtil kl. 19. Se booking hos operatøren.","Frisk frugt, isvand og håndklæder inkluderet. Medbring egne tøfler eller køb i spaen."]}},
  // End Denmark Jan 1 ninth cohort.
  // Denmark Jan 1 tenth cohort: independently fetched after the effective date.
  {"sectionId":"dk-gigantium-svoemmehal","website":"https://gigantium.dk/svoemmehal/","destination":["Gigantium Svømmehal","Aalborg Kommune","851","Gigantium Svømmehal","Willy Brandts Vej 31, 9220 Aalborg Ø","indoor",false],"url":"https://gigantium.dk/priser/","checkedAt":"2027-01-01T04:04:41.855Z","until":"2027-12-30T23:00:00Z","digest":"52f2a1337c3c3c177029968d5349be4290ffafcd02fcaf9b3d97d46479a777d0","proofs":["Enkeltbilletter Svømmehal Svømmehal + Wellness >18 år","Hverdage før kl. 14:00 Voksen 55,- Pensionist 39,- Barn 3-14 år 37,-","Hverdage efter kl. 14:00 + weekend/helligdage Voksen 63,- Pensionist 49,- Barn 3-14 år 47,-","Hverdage før kl. 14:00 Voksen 89,- Pensionist 71,-","Hverdage efter kl. 14:00 + weekend/helligdage Voksen 121,- Pensionist 106,-"],"offer":{"title":"Entré","scope":"Operatørens aktuelle 2027 enkeltbilletter","prices":["Svømmehal, hverdage før kl. 14: voksen 55 kr., pensionist 39 kr., barn 3–14 år 37 kr.","Svømmehal, hverdage efter kl. 14 samt weekend og helligdage: voksen 63 kr., pensionist 49 kr., barn 3–14 år 47 kr.","Svømmehal + wellness, hverdage før kl. 14: voksen 89 kr., pensionist 71 kr.","Svømmehal + wellness, hverdage efter kl. 14 samt weekend og helligdage: voksen 121 kr., pensionist 106 kr."],"terms":["Wellness for gæster over 18 år. Gyldigt pensionistbevis kræves. Rabatter kan ikke kombineres. Se aktuelle billetvilkår hos operatøren."]}},
  {"sectionId":"dk-haraldslund-vand-og-kulturhus","website":"https://haraldslund.com/","destination":["Haraldslund Vand- og Kulturhus","Aalborg Kommune","851","Haraldslund Vand- og Kulturhus","Kastetvej 83, 9000 Aalborg","indoor",false],"url":"https://haraldslund.com/wp-content/uploads/2026/12/Prisliste-2027-2.pdf","pdfPage":2,"checkedAt":"2027-01-01T04:11:20.324Z","until":"2027-12-30T23:00:00Z","digest":"32e1bcd3ead5dc8c454d8e4960560ddafbdca91a9ef6a15c9fd9a3da4d760d10","proofs":["Barn 1 billet 10 klip 20 klip 40 klip *37 333 592 888 40 360 640 960","1 billet 10 klip 20 klip 40 klip *50 450 800 1200 56 504 896 1344","Pensionist 1 billet 10 klip 20 klip 40 klip *39 351 624 936 42 378 672 1008","Inden kl. 14 betyder, at du skal passere indgangsmøllen inden kl. 14.00","Børnebillet gælder børn i alderen 3-14 år. Voksenbillet indløses fra 15 år."],"offer":{"title":"Entré","scope":"Svømning – operatørens prisliste 2027","prices":["Hverdage før kl. 14: voksen 50 kr., pensionist 39 kr., barn 3–14 år 37 kr.","Hele dagen: voksen 56 kr., pensionist 42 kr., barn 3–14 år 40 kr."],"terms":["Den billige billet gælder ikke weekend og helligdage; indgangsmøllen skal passeres inden kl. 14. Voksenbillet fra 15 år. Gyldigt pensionistbevis kræves.","Se operatørens aktuelle prisliste og åbningstider."]}},
  // End Denmark Jan 1 tenth cohort.
  // Hvidovre Municipality published the adopted 2027 tariff for both venues.
  {"sectionId":"dk-hvidovre-friluftsbad","website":"https://friluftsbadet.hvidovre.dk/","destination":["Hvidovre Friluftsbad","Hvidovre Kommune","167","Hvidovre Friluftsbad","Præstemosen 209B, 2650 Hvidovre","outdoor",false],"url":"https://cdn.hvidovre.dk/hvidovrekommune/Media/639322455994024591/alle-takster_2027_tilg.pdf","checkedAt":"2027-01-01T04:33:39.657Z","until":"2027-12-31T23:00:00Z","pdfPage":9,"digest":"0478f993e3f4e72d5ec12beaf82076a4ccd2bc305f74920c4f892d774a7be5c5","proofs":["Budget 2027 9","FRIHEDENS IDRÆTSCENTER OG AVEDØRE IDRÆTSCENTER Svømmeanlæg Børn (under 16 år) 20 22 Voksne 45 46 Barn/Voksen 65 68","Rabatbilletter, 10 stk. Børn 170 175 Voksne 355 366 Barn/voksen 525 540","Månedskort Voksen 390 400 Barn/voksen 570 585 Årskort Børn (under 16 år) 470 485 Voksne 2.510 2.580","Hvidovre Friluftsbad: Billetpriser: Se ovenfor under svømmeanlæg. Ikke-badende betaler samme pris som badende.","Rabatbilletter og kort gælder til samtlige svømmeanlæg i kommunen.","Der er gratis adgang for sko - lebørn bosiddende i Hvidovre Kommune i sommerferier. Mod forevisning af sundhedskort udstedes adgangskort, der gælder i sommerferien."],"offer":{"title":"Entré","scope":"Kommunens 2027-takster for friluftsbadet, når det er åbent","prices":["Voksen 46 kr.","Barn under 16 år 22 kr.","Barn/voksen 68 kr.","10 ture: voksen 366 kr.; barn 175 kr.; barn/voksen 540 kr.","Månedskort: voksen 400 kr.; barn/voksen 585 kr.","Årskort: voksen 2.580 kr.; barn under 16 år 485 kr."],"terms":["Ikke-badende betaler samme pris som badende.","Rabatbilletter og kort gælder i kommunens svømmeanlæg. Skolebørn bosat i Hvidovre får gratis adgang i sommerferien efter udstedelse af feriekort mod sundhedskort.","Taksterne gælder, når friluftsbadet er åbent. Se operatørens sæsondatoer."]}},
  {"sectionId":"dk-avedoere-svoemmehal","website":"https://aic.hvidovre.dk/aabningstider","destination":["Avedøre Idrætscenter Svømmehal","Hvidovre Kommune","167","Avedøre Idrætscenter Svømmehal","Trædrejerporten 1, 2650 Hvidovre","indoor",false],"url":"https://cdn.hvidovre.dk/hvidovrekommune/Media/639322455994024591/alle-takster_2027_tilg.pdf","checkedAt":"2027-01-01T04:33:39.657Z","until":"2027-12-31T23:00:00Z","pdfPage":9,"digest":"0478f993e3f4e72d5ec12beaf82076a4ccd2bc305f74920c4f892d774a7be5c5","proofs":["Budget 2027 9","FRIHEDENS IDRÆTSCENTER OG AVEDØRE IDRÆTSCENTER Svømmeanlæg Børn (under 16 år) 20 22 Voksne 45 46 Barn/Voksen 65 68","Rabatbilletter, 10 stk. Børn 170 175 Voksne 355 366 Barn/voksen 525 540","Månedskort Voksen 390 400 Barn/voksen 570 585 Årskort Børn (under 16 år) 470 485 Voksne 2.510 2.580","Hvidovre Friluftsbad: Billetpriser: Se ovenfor under svømmeanlæg. Ikke-badende betaler samme pris som badende.","Rabatbilletter og kort gælder til samtlige svømmeanlæg i kommunen.","Der er gratis adgang for sko - lebørn bosiddende i Hvidovre Kommune i sommerferier. Mod forevisning af sundhedskort udstedes adgangskort, der gælder i sommerferien.","Morgenkort pr. måned 280 290 Efterlønsmodtagere bosat i Hvidovre Kommune pr. måned 140 145 Efterlønsmodtagere bosat i Hvidovre Kommune pr. år 1.135 1.166","Pensionister bosat i Hvidovre Kommune, har gratis adgang til svømmeanlæg og motionslokaler i Frihedens og Avedøre Idrætscentre."],"previous":{"url":"https://aic.hvidovre.dk/svoemmehallen","checkedAt":"2026-12-31T17:45:47.663Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 45 kr.","Barn 20 kr.","Barn og voksen 65 kr.","Tilskuer 45 kr."],"terms":[]},"previousAlternatives":[{"url":"https://aic.hvidovre.dk/svoemmehallen","checkedAt":"2026-12-30T04:35:17.903Z","title":"Entré","scope":"Enkeltbillet","prices":["Voksen 45 kr.","Barn 20 kr.","Barn og voksen 65 kr.","Tilskuer 45 kr."],"terms":[]}],"offer":{"title":"Entré","scope":"Hvidovre Kommunes 2027 svømmehalstakster","prices":["Voksen 46 kr.","Barn under 16 år 22 kr.","Barn/voksen 68 kr.","10 ture: voksen 366 kr.; barn 175 kr.; barn/voksen 540 kr.","Månedskort: voksen 400 kr.; barn/voksen 585 kr.","Årskort: voksen 2.580 kr.; barn under 16 år 485 kr.","Morgenkort pr. måned 290 kr.","Efterlønsmodtager bosat i Hvidovre 145 kr./måned eller 1.166 kr./år."],"terms":["Rabatbilletter og kort gælder i kommunens svømmeanlæg. Skolebørn bosat i Hvidovre får gratis adgang i sommerferien efter udstedelse af feriekort mod sundhedskort.","Pensionister bosat i kommunen har gratis adgang til svømmeanlæg og motionslokaler i Avedøre og Frihedens Idrætscentre. Morgenkort gælder hverdage 6.30–9.00 og lørdag 8.00–10.30, under de konkrete adgangstider.","2027-takstlisten angiver ikke særskilt tilskuerpris; spørg operatøren."]}},
  // Denmark Jan 1 thirteenth cohort: current scoped public purchase offers.
  {
    sectionId:"dk-skanderborg-svoemmehal",website:"https://vandvirke.dk/information/reglement/",
    destination:["Vandvirke Skanderborg Svømmehal","Vandvirke","746","Vandvirke Skanderborg Svømmehal","Højvangens Torv 14, 8660 Skanderborg","indoor",false],
    url:"https://vandvirke.halbooking.dk/newlook/proc_varer.asp",checkedAt:"2027-01-01T05:37:44.809Z",
    digest:"1fd7775cee3b89e2f9eaf862be3684be1adb3db19ef111d0cb90726844a262a2",
    proofs:["Medlemskaber Du skal være logget ind for at kunne købe online.",
      "Klippekort voksen Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 3 år fra købsdato fra købsdato 10 klip 600,00",
      "Klippekort barn Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 3 år fra købsdato fra købsdato 10 klip 400,00",
      "Klippekort pensionist Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 3 år fra købsdato fra købsdato 10 klip 400,00",
      "Månedskort voksen 1 md. 399,00","Månedskort barn 1 md. 299,00","Månedskort pensionist 1 md. 299,00",
      "Årskort barn 12 mdr. 2.900,00","Årskort voksen 12 mdr. 3.900,00","Årskort pensionist 12 mdr. 2.900,00"],
    offer:{title:"Klippekort og medlemskaber",scope:"Kun priser i operatørens onlinebutik – ikke 2027 enkeltbilletter",
      prices:["10 klip: voksen 600 kr.; barn eller pensionist 400 kr.",
        "Månedskort: voksen 399 kr.; barn eller pensionist 299 kr.",
        "Årskort: voksen 3.900 kr.; barn eller pensionist 2.900 kr."],
      terms:["Klippekort gyldigt 3 år fra købsdato. Onlinekøb kræver oprettet konto; voksnes månedskort findes også med automatisk fornyelse.",
        "Se gældende alder, adgangsregler og betingelser hos operatøren. Enkeltbillet for 2027 er ikke bekræftet."]},
  },
  {
    sectionId:"dk-amazing-space-angleterre",website:"https://amazing-space.dk/hotel-dangleterre/",
    destination:["Amazing Space Hotel d’Angleterre","Amazing Space","101","Amazing Space Hotel d’Angleterre","Hovedvagtsgade 3, 1103 København K","indoor",true],
    url:"https://amazing-space.dk/behandlinger/massage/",checkedAt:"2027-01-01T05:33:29.012Z",
    digest:"be60fd2fa2e2866c424d9e4e3c6c315c0a4e48d85df1bcf78fa199ba7d069abd",
    proofs:["Aromatherapy Aromatherapy Hot Oil Massage",
      "895 DKK (25 min.) 1.250 DKK (55 min.) 1.495 DKK (70 min.) Deep Touch",
      "Adgang til spaområdet er inkluderet i alle krops- og massagebehandlinger.",
      "Vi anbefaler derfor altid vores gæster at ankomme ca. 1 time forud for selve behandlingen"],
    // The operator's dedicated venue article independently confirms spa
    // inclusion with all body and massage treatments. Its mobile/desktop
    // copy disagrees on the facial add-on (250 vs 350 DKK), so omit it.
    offer:{title:"Aromatherapy Hot Oil Massage med spa",scope:"Kun navngiven behandling inklusive spaadgang – ikke almindelig poolentré",
      prices:["25 min. massage 895 kr.","55 min. massage 1.250 kr.","70 min. massage 1.495 kr."],
      terms:["Book behandling på Hotel d’Angleterre; krops- og massagebehandlinger inkluderer adgang til spaområdet. Se ledige tider.",
        "Operatøren anbefaler ankomst ca. 1 time før behandling. Badetøj påkrævet.",
        "Der er ikke bekræftet en selvstændig spa-entrépris."]},
  },
  {
    sectionId:"dk-marienlyst",website:"https://www.marienlyst.dk/pool-club/dagsspa/",
    destination:["Marienlyst Pool Club & Spa","Marienlyst Strandhotel","217","Marienlyst Pool Club & Spa","Ndr. Strandvej 2, 3000 Helsingør","mixed",false],
    url:"https://www.marienlyst.dk/medlem/",checkedAt:"2027-01-01T05:22:20.437Z",
    digest:"13bb87be294753fd44fb75d6b2ee16b1ac70365185907eb51b4757e56e884f08",
    proofs:["Pool Club, sauna, saunagus og fitness Tidsrum Hverdage kl. 7-15 og kl. 19-23 PRIS Fra 995 kr. om måneden",
      "Medlemskabet træder i kraft 1. januar 2027.","Du vælger, om du vil binde dig i 1 eller 6 måneder",
      "Man søger om optagelse, og ansøgningerne behandles i den rækkefølge, de kommer ind."],
    offer:{title:"Medlemskab med Pool Club",scope:"Fra 1. januar 2027 – medlemskab, ikke dagspas",
      prices:["Fra 995 kr. pr. måned."],
      terms:["Personligt medlemskab kræver ansøgning og godkendelse; begrænsede pladser, binding 1 eller 6 måneder.",
        "Pool Club, sauna, saunagus og fitness: hverdage 7–15 og 19–23. Enkelte lukkedage; se medlemsvilkår og priser hos operatøren.",
        "Prisen for almindeligt dagspas er ikke oplyst i dette tilbud."]},
  },
  {
    sectionId:"dk-ishoej-svoemmehal",website:"https://ishojsvommehal.dk/",
    destination:["Ishøj Svømmehal","","183","Ishøj Svømmehal","Ishøj Store Torv 14, 2635 Ishøj","indoor",false],
    url:"https://ishojsvom.halbooking.dk/newlook/proc_varer.asp",checkedAt:"2027-01-01T05:22:20.502Z",
    digest:"01a3fd1b851244edceeb5f05b44ca3ec3696461ae6cd41e48b17f1d64bac72f7",
    proofs:["ENTRE BILLETTER (QR) Du skal være logget ind for at kunne købe online.",
      "Barn Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 1 md. fra købsdato fra købsdato 1 klip 45,00",
      "Ungdom Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 1 md. fra købsdato fra købsdato 1 klip 55,00",
      "Voksen Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 1 md. fra købsdato fra købsdato 1 klip 68,00",
      "Pensionist Gyldighedsperiode: Gyldig: Gyldighedsperiode: Gyldig: 1 md. fra købsdato fra købsdato 1 klip 45,00"],
    offer:{title:"QR-entrébilletter",scope:"Priser vist i operatørens onlinebutik (ikke kommunens eventuelle rabatpriser)",
      prices:["Voksen 68 kr.","Ungdom 55 kr.","Barn 45 kr.","Pensionist 45 kr."],
      terms:["Onlinebilletter med QR-kode kræver oprettet konto. Gyldighed 1 måned fra købsdato; ikke refunderbare.",
        "Onlinebutikken oplyser ikke eventuelle rabatter for kommunens borgere. Årets kommunale takstliste er ikke bekræftet."]},
  },
  ...[
    ["dk-vestbad","Vestbad","https://vestbad.dk/newlook/","indoor"],
    ["dk-vestbad-friluftsbad","Vestbad Friluftsbad","https://vestbad.halbooking.dk/newlook/proc_info.asp?side=25","outdoor"],
  ].map(([sectionId,name,website,environment])=>({
    sectionId,facilityId:"dk-vestbad",website,
    destination:["Vestbad","Vestbad","153",name,"Nykær 26, 2605 Brøndby",environment,false],
    url:"https://vestbad.halbooking.dk/newlook/proc_varer.asp",checkedAt:"2027-01-01T05:22:20.817Z",
    digest:"993ab8a359278767194e7a0e4ecc7532b9b67504f69fd3126e13d0f8d4a4b04a",
    proofs:["Abonnement Du skal være logget ind for at kunne købe online.",
      "Svøm+Hold+Friluft Senior 1 md. 350,00 Køb 2 mdr. 700,00 Køb",
      "Svøm+Fitness+Friluft Senior 1 md. 350,00 Køb",
      "Svøm+Fitness+Hold+Friluft Senior 1 md. 450,00 Køb",
      "Svøm Barn + Friluft 1 md. 200,00 Køb"],
    offer:{title:"Onlineabonnementer med friluftsbad",scope:"Kun viste kombinationsabonnementer – ikke almindelig enkeltbillet",
      prices:["Barn: Svøm + Friluft 200 kr./md.",
        "Senior: Svøm + Hold + Friluft 350 kr./md.",
        "Senior: Svøm + Fitness + Friluft 350 kr./md.",
        "Senior: Svøm + Fitness + Hold + Friluft 450 kr./md."],
      terms:["Oprettet konto kræves til køb. Se aldersgrænser, øvrige adgangsbetingelser og sæsonåbning hos Vestbad.",
        "Abonnementet giver ikke adgang til friluftsbadet uden for den aktuelle åbningssæson. 2027-enkeltbillet er ikke bekræftet."]},
  })),
  {
    sectionId:"dk-holbaek-svoemmecenter",website:"https://holbaeksportsby.dk/faciliteter/svoemmecenter/",
    destination:["Holbæk Svømmecenter","Holbæk Sportsby","316","Holbæk Svømmecenter","Sports Alle 1, 4300 Holbæk","indoor",false],
    url:"https://holbaeksportsby.halbooking.dk/newlook/proc_varer.asp?gruppe=2",checkedAt:"2027-01-01T05:17:32.016Z",
    digest:"8e88297a8a2d198318700c81d4095a24f76dd23ee006a21b3cbda198491b57b6",
    previous:{title:"Entré til svømmecentret",scope:"Offentlig svømning",url:"https://holbaeksportsby.dk/wp-content/uploads/2025/12/Priser_2026-til-www.jpg",checkedAt:"2026-12-11T11:13:00.000Z",
      prices:["Voksen 18–64 år: 57 DKK på hverdage; 72 DKK i weekender og på helligdage.","Barn 3–17 år: 47 DKK på hverdage; 57 DKK i weekender og på helligdage."],
      terms:["Armbånd kræver 50 DKK i depositum pr. person; beløbet refunderes ved returnering af armbåndet."]},
    proofs:["Svømmecenteret Svømmecenteret Du skal være logget ind for at kunne købe online.",
      "Månedskort Voksne Fornyes automatisk 1 md. 494,00 Køb 6 mdr. 1.927,00 Køb 12 mdr. 3.177,00",
      "Månedskort Børn og unge Fornyes automatisk 1 md. 364,00 Køb 6 mdr. 1.198,00 Køb 12 mdr. 1.875,00",
      "Månedskort Pensionist +65 og førtidspensionist Fornyes automatisk 1 md. 338,00 Køb 6 mdr. 1.041,00 Køb 12 mdr. 1.667,00",
      "Morgensvømning (hverdage minus skoleferier) Fornyes automatisk 1 md. 312,00",
      "Morgensvømning Pensionist (hverdage) Fornyes automatisk 1 md. 187,00",
      "Månedskort Svøm - Studiekort Fornyes automatisk 1 md. 395,00 Køb 6 mdr. 1.562,00 Køb 12 mdr. 2.552,00"],
    offer:{title:"Periodekort til svømmecentret",scope:"Operatørens aktuelle online periodekort – ikke enkeltbillet",
      prices:["Voksen 1/6/12 mdr.: 494 / 1.927 / 3.177 kr.","Barn eller ung 1/6/12 mdr.: 364 / 1.198 / 1.875 kr.",
        "Pensionist +65 eller førtidspensionist 1/6/12 mdr.: 338 / 1.041 / 1.667 kr.","Studiekort 1/6/12 mdr.: 395 / 1.562 / 2.552 kr.",
        "Morgensvømning 312 kr./md.; pensionist 187 kr./md."],
      terms:["Periodetilbuddet er vist i operatørens onlinebutik; oprettet konto kræves til køb. Månedskort er mærket med automatisk fornyelse. Tjek alle medlems- og adgangsvilkår før køb.",
        "Morgensvømning er hverdage, og det almindelige morgenkort gælder ikke i skoleferier. 2027-prisen for enkeltbillet fremgår ikke af denne onlinebutik."]},
  },
  // Denmark Jan 1 fourteenth cohort: exact venue's current public shop.
  {
    sectionId:"dk-hvide-sande-svoemmehal",website:"https://hvidesandehallen.dk/svommehal/",
    destination:["Hvide Sande Svømmehal","Hvide Sande Hallen","760","Hvide Sande Svømmehal","Parallelvej 2, 6960 Hvide Sande","indoor",false],
    url:"https://hvidesande.halbooking.dk/newlook/proc_varer.asp",checkedAt:"2027-01-01T05:42:29.304Z",
    digest:"10478659ef1b8e9f0eb37fc7bae731636a42bacbe39d20cfb14e1de1c3ad8efd",
    proofs:["Svømmehal Svømmehal Du skal være logget ind for at kunne købe online.",
      "Svømmehal barn 12 mdr. 200,00 Køb","Svømmehal voksen 12 mdr. 900,00 Køb"],
    offer:{title:"Årskort til svømmehal",scope:"Kun to navngivne periodetilbud i den aktuelle onlinebutik – ikke enkeltbillet",
      prices:["Barn 12 måneder 200 kr.","Voksen 12 måneder 900 kr."],
      terms:["Onlinekøb kræver oprettet konto. Bekræft alder, eventuelle medlems- eller bopælsvilkår og adgangstider hos Hvide Sande Hallen.",
        "Priserne gælder de viste 12-måneders kort, ikke almindelig 2027 enkeltbillet."]},
  },
  {
    sectionId:"dk-rox",website:"https://roxresort.com/spa/",
    destination:["Rox Resort Pool Club & Wellness","Rox Resort","259","Rox Resort Pool Club & Wellness","Nordstranden 10, 4600 Køge","mixed",true],
    url:"https://booking.roxresort.com/en/extras/d14f754b-4807-4b72-912c-6fb4963a0f99",checkedAt:"2027-01-01T06:06:23.013Z",
    until:"2027-01-04T23:00:00Z",roxDaypassCalendar:true,
    digest:"0ff00b94fe945c68284850998d7dc6d7fd83c6f0d7dcb5d3d6b2e02ebb598d19",
    proofs:["Pool Club & Spa 9:00-13:00","Pool Club & Spa 12:00-15:00","Pool Club & Spa 18:00-22:00",
      "Loan of bathrobe, slippers and towels","The age limit is 16.","2027-01-05: 395 DKK","2027-01-07: 395 DKK","2027-01-08: 595 DKK","2027-01-12: 395 DKK",
      "2027-01-05 kl. 9–13: fra 395 DKK","2027-01-05 kl. 18–22: fra 495 DKK","the admission is for adults from the age of 20+"],
    offer:{title:"Daypass til Pool Club & Spa",scope:"Daterede priseksempler fra operatørens offentlige bookingkalender",
      prices:["5. januar 2027: kl. 9–13 fra 395 kr.; kl. 18–22 fra 495 kr.","7. og 12. januar 2027: kalenderpris 395 kr.","8. januar 2027: kalenderpris 595 kr."],
      terms:["Bookingproduktet angiver 16 år; hotellets familieside angiver 20+ for dagspas. Er du under 20, bør alderen bekræftes direkte med hotellet før køb. Lån af badekåbe, tøfler og håndklæder er inkluderet.",
        "Operatøren annoncerer sessioner kl. 9–13, 12–15 og 18–22. Det konkrete ledige tidsrum og endelige pris bekræftes i booking.",
        "Kalenderpriser er dynamiske og er ikke en reservation eller prisgaranti. Eksemplerne er kun de angivne datoer."]},
  },
];

// These two published 2027 tariffs were first reviewed in 2026, but the
// normal collection still had no current offer. Recheck exact unchanged
// source/proofs after the effective date; static import can now use that
// dated observation without weakening the earlier future-date rules.
// The current operator editions likewise succeed the earlier approved
// municipal proposal-era observation; the effective-date rule is historical
// after the directly verified operator tariff becomes applicable.
for (const [sectionId,checkedAt] of [
  ["dk-gigantium-svoemmehal","2027-01-01T04:04:41.855Z"],
  ["dk-haraldslund-vand-og-kulturhus","2027-01-01T04:11:20.324Z"],
]) {
  const prior = danishTicketReviews.find(rule=>rule.sectionId===sectionId&&
    rule.from==="2026-12-31T23:00:00Z"&&rule.url==="https://www.aalborg.dk/media/4a1on1wk/budget-2027-30_bind-1.pdf");
  if(!prior||Date.parse(checkedAt)<=Date.parse(prior.from)||Date.parse(checkedAt)>=Date.parse(prior.until))throw Error("Missing exact superseded Aalborg annual tariff");
  prior.until=checkedAt;
}
const januaryPostRollover = [
  ["dk-fladsaa-svoemmehal", "b6375bcc2e87244baf814df3f0ba9977648ffb02c10b9007baed2c5e4db39da2", "2027-01-01T05:03:16.506Z"],
  ["dk-farum-svoemmehal", "6b36f1881efbd1ca932f9bf24fd243e3df7d481cf6d8e79b3a94630a0602636e", "2027-01-01T05:02:20.609Z"],
  ["dk-greve-svoemmehal", "00792b2ba19662069d70a168e6f6ef3683e535ea51928f156ec34a54427e6b2c", "2027-01-01T04:07:37.987Z"],
  ["dk-saeby-svoemmebad", "1cbeca2d2def52ee1734b254ceaf4c361018cfb690610ea85ed4f60e2927b1c9", "2027-01-01T04:08:32.262Z"],
  ["dk-boerkop-svoemmehal", "171a6ada4739d909179cccdcf450d43b6cb022a8c39108ec68812961b30c651e", "2027-01-01T04:20:11.705Z"],
  ["dk-give-friluftsbad", "171a6ada4739d909179cccdcf450d43b6cb022a8c39108ec68812961b30c651e", "2027-01-01T04:20:11.705Z"],
  ["dk-jelling-friluftsbad", "171a6ada4739d909179cccdcf450d43b6cb022a8c39108ec68812961b30c651e", "2027-01-01T04:20:11.705Z"],
];
for (const [sectionId,digest,checkedAt] of januaryPostRollover) {
  const prior = danishTicketReviews.find(rule => rule.sectionId === sectionId &&
    rule.digest === digest && rule.from === "2026-12-31T23:00:00Z");
  if (!prior) throw new Error("Missing exact previously reviewed Danish annual tariff");
  const { from: start, ...rule } = prior;
  if (Date.parse(checkedAt) < Date.parse(start) || (prior.until && Date.parse(checkedAt) >= Date.parse(prior.until))) throw new Error("Annual tariff recheck outside edition");
  // The recurring pre-effective edition is succeeded at the exact live
  // recheck. Keep its original annual expiry only in the new rule.
  prior.until=checkedAt;
  danishTicketReviews.push({...rule,checkedAt});
}

// Current adopted 2027 tariff table is linked by Tønder Kommune from
// https://www.toender.dk/din-kommune/oekonomi/takster-og-priser/.
// The municipal 15 Dec 2026 public facility accordion names the three
// indoor pools Arrild, Skærbæk and Tønder, and the municipal revised budget
// p28 explicitly names that same group (including Tønder):
// https://www.toender.dk/media/cgscdzzv/260226_budgetinformation-2026-revideret-26022026.pdf#page=28.
// Exact current Tønder operator practical page independently confirms the
// adult and 3–15 child single prices, digest c775d94d7160f5a1a1062fbae125d1652ef773b6671ca9778653fc231e0eb504.
// The 0–2 rate differs (old operator free with adult vs municipal 10 DKK).
// Do not publish either as the Tønder current price or extend other products.
danishTicketReviews.push({
  sectionId:"dk-toender-svoemmehal",website:"https://tonderhallerne.dk/",
  destination:["Tønder Svømmehal","","550","Tønder Svømmehal","Sønderlandevej 4, 6270 Tønder","indoor",false],
  url:"https://www.toender.dk/media/meslncpr/takstblad-2027-hjemmeside.pdf",pdfPage:9,
  checkedAt:"2027-01-01T13:44:15.000Z",until:"2027-12-31T23:00:00Z",digest:"be864ef3c5d764ebc905333303efecbf3896b81cde31300f566a729bd6869388",
  proofs:["Kr. inkl. evt. moms 2026 2027","Kommunale svømmehaller (fælles takster) Enkeltbillet Børn (0-2 år) 10,00 10,00 Børn (3-15 år) 30,00 30,00 Voksen (16-64 år) 60,00 60,00"],
  // Both archived rows are duplicate descriptions of the same single
  // ticket, not separate products. Any differently owned offer is kept.
  exactPreviousSet:true,
  previous:{url:"https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",checkedAt:"2026-12-31T13:45:43.116Z",title:"Entré",scope:"Enkeltbillet",prices:["Voksen 60 kr.","Studerende og pensionister 45 kr.","Barn 3–15 år 30 kr.","Børn 0–2 år i følge med en voksen gratis"],terms:["Alle børn under 3 år skal have blebadebukser på."]},
  previousAlternatives:[{url:"https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",checkedAt:"2026-12-11T12:00:00.000Z",title:"Entré",scope:"Voksen 60 kr, prices valid from 15/10/2025; student/pensioner 45 kr; child 3-15: 30 kr; baby 0-2 free with adult",prices:["Voksen: 60 kr"],terms:[]}],
  offer:{title:"Entré",scope:"Kommunens 2027-takst, bekræftet af Tønder Svømmehals prisside",prices:["Voksen 16–64 år 60 kr.","Barn 3–15 år 30 kr."],terms:["Kommunens 2027-takst og hallens ældre prisside er ikke enige om prisen for børn 0–2 år. Tjek den aktuelle pris for denne aldersgruppe og øvrige billettyper hos operatøren.","Alle børn under 3 år skal have blebadebukser på."]},
});

// The two separately pinned municipal price articles changed on Jan 1.
// Each public venue model was checked independently; the Kastrup article
// still names its warm-pool ticket, while Vestamager does not name one.
for (const [sectionId,digest,priorReceiptAt,warm] of [
  ["dk-kastrup-svoemmehal","1ba5d065b920e55b3fffb1ed36515c7e4108ae869ad37e06e4205800bc7d713b","2026-12-31T13:45:43.116Z",true],
  ["dk-vestamager-svoemmehal","ed6f6aaf48be04262c3898481bf7a86a13c7adf03a9da50cc5f4890e951435ab","2026-12-31T20:46:34.193Z",false],
]) {
  const old=danishTicketReviews.find(r=>r.sectionId===sectionId&&r.checkedAt.startsWith("2026-12-31T11:59:15"));
  if(!old)throw Error("Missing exact preceding Tårnby tariff");
  const checkedAt="2027-01-01T13:46:05.000Z";
  old.until=checkedAt;
  const receiptAt=stamp=>({url:old.url,checkedAt:stamp,...structuredClone(old.offer)});
  danishTicketReviews.push({sectionId,website:old.website,url:old.url,destination:old.destination,
    checkedAt,digest,previous:receiptAt(priorReceiptAt),previousAlternatives:[receiptAt(old.checkedAt)],
    proofs:["Svømmehallen er gratis for børn under 2 år. Børn 2-17 år.","Du betaler samme pris som børn, når du modtager offentlig pension.",
      "En enkeltbillet giver adgang til en af Tårnbys Kommunes svømmehaller og kan kun bruges én gang.",
      warm?"Børn Enkeltbillet: 32 kroner. Varmtvandsbassin: 32 kroner. 10-turskort: 230 kroner.":"Børn Enkeltbillet: 32 kroner. 10-turskort: 230 kroner.",
      warm?"Voksne Enkeltbillet: 55 kroner. Varmtvandsbassin: 55 kroner. 10-turskort: 450 kroner.":"Voksne Enkeltbillet: 55 kroner. 10-turskort: 450 kroner.",
      "Årskort: 890 kroner. (Har du ikke bopæl i Tårnby Kommune er prisen 1.350 kroner).","Årskort: 2.075 kroner. (Har du ikke bopæl i Tårnby Kommune er prisen 3.000 kroner)."],
    offer:{title:"Entré",scope:"Kommunens offentliggjorte billetpriser",
      prices:["Voksen 55 kr.","Barn 2–17 år eller offentlig pensionist 32 kr.","Barn under 2 år gratis",...(warm?["Varmtvandsbassin: voksen 55 kr., barn 32 kr."]:[]),
        "10-turskort: voksen 450 kr., barn 230 kr.","Årskort, voksen: Tårnby-borger 2.075 kr., udenbys 3.000 kr.","Årskort, barn: Tårnby-borger 890 kr., udenbys 1.350 kr."],
      terms:["Online-enkeltbillet gyldig i 90 dage fra køb; ved udskrift i billetautomaten skal den bruges straks.",
        "Årskort er personligt og gælder én adgang dagligt; klippekort er gyldigt ét år og kan deles.",
        warm?"Køb billet senest én time før lukketid. Den navngivne varmtvandsbillet er ikke oplyst som et tillæg.":"Køb billet senest én time før lukketid.",
        "Betalingskort og MobilePay; begrænset kontantbetaling. Priserne er ikke mærket med et særskilt år."]},
  });
}

// The current owner holiday poster is for the dated 2026/27 programme.
// A future Jan 2–3 price cannot be activated by the Jan 1 observation;
// require a direct exact recheck inside the event window. No annual price.
danishTicketReviews.push({
  sectionId:"dk-alhede-hallernes-svoemmehal",website:"https://alhede-hallerne.dk/svoemmehal/",
  destination:["Alhede-Hallernes Svømmehal","","791","Alhede-Hallernes Svømmehal","Trehusevej 7, 7470 Karup J","indoor",false],
  url:alhedeHolidayPoster,imagePoster:true,checkedAt:"2027-01-01T13:48:00.000Z",from:alhedeHolidayFrom,until:alhedeHolidayUntil,digest:alhedeHolidayDigest,
  proofs:["LØRDAG D. 2/1 KL. 09.00 - 13.00","SØNDAG D. 3/1 KL. 09.00 - 13.00","VOKSEN KR. 45,00","BARN KR. 40,00"],
  offer:{title:"Entré",scope:"Juleferiens svømning 2.–3. januar 2027",prices:["Voksen 45 kr.","Barn 40 kr."],terms:["Taksterne er fra hallens juleplakat for 2.–3. januar 2027. Plakaten angiver ikke aldersgrænsen for børnebillet; bekræft den og aktuel adgang hos operatøren. Almindelige takster efter juleferien er ikke bekræftet."]},
});

// January 1 direct native rechecks of two previously reviewed venue tariffs.
// Arden retains its stated effective-since date (not a new 2027 edition),
// while Sportspark has the identical article and temporary reduced tariff.
// Supersede only the exact old owned receipts; no new access or reopening.
{
  const old=danishTicketReviews.find(r=>r.sectionId==="dk-arden-svoemmehal"&&r.digest==="308acc20466874b21b1dc61b177b904dfe3b886d0f5d2047dc23e02d46c7e63d");
  if(!old)throw Error("Missing exact previous Arden tariff");
  const checkedAt="2027-01-01T13:57:50.000Z";old.until=checkedAt;
  danishTicketReviews.push({...old,until:undefined,checkedAt,digest:"a68a28a287d6d1b69ecfaf5da6541fdc8933a7aa15adf7b5a4e0a2e07854c657",
    previous:{url:old.url,checkedAt:"2026-12-31T13:15:06.521Z",...structuredClone(old.offer)},
    previousAlternatives:[{url:old.url,checkedAt:old.checkedAt,...structuredClone(old.offer)}],
    proofs:["Priser på svømmebilletter pr. 1. august 2025: Voksen (15+): 45 kr. Barn (2-14 år): 35 kr.* Baby (0-1 år): 15 kr.*","10-turskort (Voksen): 405 kr. 10-turskort (Barn): 315 kr. Årsmedlemsskab: 2.200 kr. Sauna: 25 kr. (hvis du kun ønsker at benytte saunaen og ikke svømme)","*Hvis du har et almindeligt medlemsskab i Arden Fitness er det gratis for dig at svømme indenfor svømmehallens offentlige åbningstider."],
    offer:{title:"Entré",scope:"Operatørens gældende prisliste fra 1. august 2025",
      prices:["Fra 15 år 45 kr.","Barn 2–14 år 35 kr.","Baby 0–1 år 15 kr.","10 ture voksen 405 kr., barn 315 kr.","Årsmedlemskab 2.200 kr.","Kun sauna uden svømning 25 kr."],
      terms:["Almindeligt medlemskab af Arden Fitness giver gratis adgang i den offentlige åbningstid.","Prissiden har datoen 1. august 2025, ikke en ny 2027-takst; bekræft aktuelle vilkår hos operatøren.","Børn under 12 år skal ledsages af en voksen eller person over 15 år."]},
  });
}
{
  const old=danishTicketReviews.find(r=>r.sectionId==="dk-sportspark-blaavandshuk"&&r.digest==="26d0bd149ea59c70b02ff3115e4a37855c57b4965b095abec62440e43902271e");
  if(!old)throw Error("Missing exact previous Sportspark tariff");
  const checkedAt="2027-01-01T13:57:50.000Z",until=old.until;old.until=checkedAt;
  danishTicketReviews.push({...old,checkedAt,until,exactPreviousSet:true,
    previous:{...structuredClone(old.previous),checkedAt:"2026-12-31T14:15:19.566Z"},
    previousAlternatives:structuredClone(old.previousAlternatives),
  });
}

// Romulus publishes a complete ordinary guest tariff on its current Danish
// spa page, independently distinct from lunch bundles and overnight stays.
// The exact former receipt was just a "from" amount for lunch, and the specific
// current meal page has changed (native exact reviewed digest
// f88a05b3b1d77aee53cab603b4a81ab25a13a4c59ae6a7503500c017eba73794).
// Do not label meal prices as ordinary entrance or extend an undated tariff.
{
 const old=danishTicketReviews.find(r=>r.sectionId==="dk-romulus"&&r.digest==="0460b8320bf8d1fcdf6fb6d250b2d9da52198f4cef8395154aba1eac67d3dbbc");
 if(!old)throw Error("Missing exact prior Romulus lunch teaser");
 const checkedAt="2027-01-02T02:34:30Z";
 old.until=checkedAt;
 danishTicketReviews.push({
  sectionId:old.sectionId,url:old.url,destination:old.destination,checkedAt,
  until:"2027-04-30T22:00:00Z",digest:"cf1991f89bf95ba67806fe3e0dd7ad3a247380f4a0b0b102233f6c0a84341fe6",
  proofs:["Pris for entré til Romulus Boende gæster: Alle dage DKK 200 Øvrige gæster: Mandag - torsdag DKK 400 (Helligdage DKK 500) Fredag - søndag DKK 500","Aldersgrænse minimum 16 år. Entré til Romulus kan ikke forudbestilles. I sjældne tilfælde kan der forekomme ventetid."],
  previous:{url:old.url,checkedAt:"2027-01-01T05:15:56.714Z",...structuredClone(old.offer)},
  previousAlternatives:[{url:old.url,checkedAt:old.checkedAt,...structuredClone(old.offer)}],
  offer:{title:"Entré til Romulus",scope:"Operatørens aktuelt viste almindelige spaentré, uden frokost",
   prices:["Boende gæster: 200 kr. alle dage.","Øvrige gæster: 400 kr. mandag–torsdag; 500 kr. på helligdage og fredag–søndag."],
   terms:["Minimum 16 år for denne entré. Købes ved ankomst; kan ikke forudbestilles, og ventetid kan forekomme. Behandlinger aftales særskilt.","Den viste almindelige prisliste er udateret. Kontrollér aktuelle priser og adgang hos Romulus. Særlige familieaftener, frokostpakker og overnatningspriser følger særskilte vilkår."]
  },
 });
}

// A fresh anonymous public shop observation of the exact holiday/weekend
// products. Preserve the historical dated receipt; no 2027 year-wide tariff.
{
 const old=danishTicketReviews.find(r=>r.sectionId==="dk-koege-svoemmeland"&&r.digest==="359773ed08b06a10e423205fd0c85769929df742fc600ce018ca5100ffcc32ca");
 if(!old)throw Error("Missing exact prior Køge web ticket receipt");
 const checkedAt="2027-01-02T03:16:00Z";
 old.until=checkedAt;
 danishTicketReviews.push({...old,checkedAt,until:"2027-04-30T22:00:00Z",
  digest:"a591c7ec2df619de5a208a27c66df8427439550233f9da14bbab15be2e4dba6e",
  previous:{url:old.url,checkedAt:old.checkedAt,...structuredClone(old.offer)}
 });
}
