// Each city tariff applies only to the listed pool buildings. The source digest
// covers the complete visible edition, or the full bytes of a reviewed PDF.
// An unchanged single ticket can retain its original wording. Changes in dates,
// conditions and audience replace only the exact prior offer below.
const tariffs = [
  {
    url: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",
    checkedAt: "2026-12-30T09:22:17.414Z",
    digest: "c90b6ff7e9c2840b6798c5232ce4dc59ba43242dc7da2993892f80855b02293a",
    proofs: ["GJALDSKRÁ FYRIR SUNDLAUGAR Í FJARÐABYGGÐ Kort gilda í allar sundlaugar Fjarðabyggðar Gildir frá 1. maí 2026","Ungmenni (16–17 ára) Tegund Verð Stakt gjald 325 kr.","Fullorðnir (18 ára og eldri) Tegund Verð Stakt gjald 1.145 kr.","Börn undir 16 ára aldri fá frítt í sund. 50% afsláttur fyrir eldri borgara og öryrkja gegn framvísun örorkukorts frá TR."],
    previous: {"url":"https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar","checkedAt":"2026-12-11T11:21:13.447Z","title":"Gjaldskrá sundlauga í Fjarðabyggð","scope":"Stakt sund frá 1. maí 2026","prices":["Fullorðnir 18+ 1.145 ISK","Ungmenni 16–17 ára 325 ISK","Börn yngri en 16 ára ókeypis"],"terms":["50% afsláttur fyrir eldri borgara og öryrkja samkvæmt skilmálum sveitarfélagsins.","Sundkort gilda í allar sundlaugar Fjarðabyggðar."]},
    venues: [
      {
        sectionId: "is-stefanslaug",
        destination: ["Stefánslaug Norfirði","","7300","Stefánslaug Norfirði","Miðstræti 15, 740 Neskaupstaður","outdoor",false],
      },
      {
        sectionId: "is-sundlaug-eskifjardar",
        destination: ["Sundlaug Eskifjarðar","","7300","Sundlaug Eskifjarðar","Dalbraut 3a, 735 Eskifjörður","outdoor",false],
      },
      {
        sectionId: "is-sundlaug-stodvarfjardar",
        destination: ["Sundlaug Stöðvarfjarðar","","7300","Sundlaug Stöðvarfjarðar","Skólabraut 20, 755 Stöðvarfjörður","outdoor",false],
      },
      {
        sectionId: "is-sundlaugin-breiddalsvik",
        destination: ["Sundlaugin í Breiðdal","","7300","Sundlaugin í Breiðdal","Selnes 25, 760 Breiðdalsvík","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-faskrudsfirdi",
        website: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar#accordion-sundlaug-faskrudsfjardar",
        destination: ["Sundlaugin Fáskrúðsfirði","","7300","Sundlaugin Fáskrúðsfirði","Skólavegur 41, 750 Fáskrúðsfjörður","indoor",false],
      },
    ],
  },
  {
    url: "https://www.isafjardarbaer.is/is/stjornsysla/fjarmal/allar-gjaldskrar",
    checkedAt: "2026-12-30T09:22:18.224Z",
    digest: "191eb6d4b18ea028a200d26aa1f6002ae1feaa7c4d1d09e74c8fdca945ed88a9",
    proofs: ["Sundlaugarnar eru fjórar, Sundhöll Ísafjarðar á Austurvegi, Íþróttamiðstöð Flateyri, Íþróttamiðstöð Þingeyri og Íþróttamiðstöð Suðureyri.","Gjaldskrár gilda frá 1. ágúst 2026. Sundlaugar Eitt skipti 1.420 kr.","Gjaldfrjálst er fyrir börn yngri en 18 ára í sundlaugar Ísafjarðarbæjar. Gjaldfrjálst er fyrir fylgdarfólk fólks með fötlun.","Leiga á handklæði 1.140 kr. Leiga á sundfötum 1.140 kr."],
    previous: {"url":"https://www.isafjardarbaer.is/is/stjornsysla/fjarmal/allar-gjaldskrar","title":"Gjaldskrá sundlauga Ísafjarðarbæjar frá 1. ágúst 2026","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.420 ISK","Yngri en 18 ára frítt","Fylgdarfólk fólks með fötlun fær frítt"],"terms":["Valfrjáls handklæða- eða sundfataleiga 1.140 ISK hvort."]},
    venues: [
      {
        sectionId: "is-sundholl-isafjardar",
        website: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar",
        destination: ["Sundhöll Ísafjarðar","","4200","Sundhöll Ísafjarðar","Austurvegi 9, 400 Ísafirði","indoor",false],
      },
      {
        sectionId: "is-sundlaugin-flateyri",
        website: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar/flateyrarlaug",
        destination: ["Sundlaugin Flateyri","","4200","Sundlaugin Flateyri","Tjarnargötu 1, 425 Flateyri","indoor",false],
      },
      {
        sectionId: "is-sundlaugin-sudureyri",
        website: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar",
        destination: ["Sundlaugin Suðureyri","","4200","Sundlaugin Suðureyri","Suðureyrartúni, 430 Suðureyri","outdoor",false],
      },
      {
        sectionId: "is-sundlaugin-thingeyri",
        website: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar/thingeyrarlaug",
        destination: ["Sundlaugin Þingeyri","","4200","Sundlaugin Þingeyri","Þingeyrarodda, 470 Þingeyri","mixed",false],
      },
    ],
  },
  {
    url: "https://www.akureyri.is/ithrottir/sundlaugar/gjaldskra-sundlauga",
    checkedAt: "2026-12-30T09:22:17.037Z",
    digest: "27d3415beb2f461d54bc4cd2971cbe9f2306b6cf70aab70597a5da0a05dd9fbe",
    proofs: ["Gjaldskráin gildir fyrir allar laugar á Akureyri, í Hrísey og í Grímsey","Fullorðnir (18 ára og eldri) Adults (aged 18 and older) 1.400 kr. Börn (6-17 ára) Children (6-17 years) 310 kr."],
    previous: {"url":"https://www.akureyri.is/ithrottir/sundlaugar/gjaldskra-sundlauga","checkedAt":"2026-12-11T11:21:13.447Z","title":"Gjaldskrá sundlauga Akureyrarbæjar","scope":"Stakt sund 2026","prices":["Fullorðnir 18+ 1.400 ISK","Börn 6–17 ára 310 ISK"],"terms":[]},
    offer: {"title":"Gjaldskrá sundlauga Akureyrarbæjar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 18+ 1.400 ISK","Börn 6–17 ára 310 ISK"],"terms":[]},
    venues: [
      {
        sectionId: "is-glerarlaug",
        website: "https://www.akureyri.is/ithrottir/sundlaugar/glerarlaug",
        destination: ["Glerárlaug","","6000","Glerárlaug","Höfðahlíð, 600 Akureyri","mixed",false],
      },
      {
        sectionId: "is-sundlaug-akureyrar",
        website: "https://www.visitakureyri.is/is/moya/extras/allt-sem-thu-oskar-ther/swimming-in-thermal-pools",
        destination: ["Sundlaug Akureyrar","","6000","Sundlaug Akureyrar","Skólastígur 4, 600 Akureyri","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-hrisey",
        website: "https://laug.is/laug/sundlaugin-hrisey",
        destination: ["Sundlaugin Hrísey","","6000","Sundlaugin Hrísey","Austurvegi 5, 630 Hrísey","outdoor",false],
      },
      {
        sectionId: "is-sundlaugin-i-grimsey",
        website: "https://www.akureyri.is/grimsey/afthreying/sundlaug",
        destination: ["Sundlaugin í Grímsey","","6000","Sundlaugin í Grímsey","Vallargötu, 611 Grímsey","indoor",false],
      },
    ],
  },
  {
    url: "https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
    checkedAt: "2026-12-30T09:22:18.725Z",
    digest: "a98d78ebf47213281bb836b3553ba833c40af2886f3337d7f4131b8fb4813e38",
    // The official 2027 tariff PDF supersedes the still-displayed 1,500
    // ISK amount on the ordinary public pools page from January.
    until: "2026-12-31T00:00:00Z",
    proofs: ["Sundlaugar eru á Hellu og að Laugalandi. Aðgangur 16 ára og eldri 1500 kr Aðgangur 10 til 15 ára 500 kr Aldraðir og öryrkjar 750 kr","Börn og ungmenni yngri en 18 ára með lögheimili í Rangárþingi ytra og Ásahreppi fá gefins árskort í sund.","Aldraðir og öryrkjar með lögheimili í Rangárþingi ytra og Ásahrepp fá gefins árskort í sund."],
    previous: {"url":"https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar","checkedAt":"2026-12-11T11:33:38.825Z","title":"Gjaldskrá sundlaugar","scope":"Stakur sundmiði","prices":["16 ára og eldri 1.500 ISK","10–15 ára 500 ISK","Eldri borgarar og öryrkjar 750 ISK"],"terms":["Ókeypis árskort fyrir gjaldgenga íbúa Rangárþings ytra og Ásahrepps samkvæmt reglum sveitarfélagsins."]},
    venues: [
      {
        sectionId: "is-sundlaugin-hellu",
        destination: ["Sundlaugin Hellu","","8614","Sundlaugin Hellu","Útskálum 4, 850 Hellu","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-laugalandi",
        destination: ["Sundlaugin Laugalandi","","8614","Sundlaugin Laugalandi","Laugalandi, 851 Hellu (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.ry.is/static/files/2027/Gjaldskrar_2027/gjaldskra-ithrottamannvirkja-2027.pdf",
    checkedAt: "2026-12-31T10:06:08.552Z",
    digest: "0cfb92a9035a11cbd053d529c4660fa63cdac6e79e8ca878619635c68fc6a074",
    proofs: ["Sundlaug - Íþróttahús 2027 Aðgangur 16 ára og eldri 1.550 Aðgangur 10 til 15 ára 500 Aðgangur aldraðir og öryrkjar 750",
      "Börn og ungmenni yngri en 18 ára með lögheimili í Rangárþingi ytra og Ásahreppi fá gefins árskort í sund. Aldraðir og öryrkjar með lögheimili í Rangárþingi ytra og Ásahrepp fá gefins árskort í sund.",
      "Íþróttamiðstöð Rangárþingi ytra Hella - Laugaland - Þykkvibær Gjaldskrá 2027"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar","checkedAt":"2026-12-11T11:33:38.825Z","title":"Gjaldskrá sundlaugar","scope":"Stakur sundmiði","prices":["16 ára og eldri 1.500 ISK","10–15 ára 500 ISK","Eldri borgarar og öryrkjar 750 ISK"],"terms":["Ókeypis árskort fyrir gjaldgenga íbúa Rangárþings ytra og Ásahrepps samkvæmt reglum sveitarfélagsins."]},
    offer: {"title":"Gjaldskrá íþróttamannvirkja Rangárþings ytra 2027","scope":"Stakur sundmiði 2027","prices":["16 ára og eldri 1.550 ISK","10–15 ára 500 ISK","Eldri borgarar og öryrkjar 750 ISK"],"terms":["Ókeypis árskort fyrir börn og ungmenni yngri en 18 ára, eldri borgara og öryrkja með lögheimili í Rangárþingi ytra eða Ásahreppi."]},
    venues: [
      {
        sectionId: "is-sundlaugin-hellu",
        website: "https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
        destination: ["Sundlaugin Hellu","","8614","Sundlaugin Hellu","Útskálum 4, 850 Hellu","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-laugalandi",
        website: "https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
        destination: ["Sundlaugin Laugalandi","","8614","Sundlaugin Laugalandi","Laugalandi, 851 Hellu (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-ithrottamannvirkja",
    checkedAt: "2026-12-30T09:22:16.733Z",
    // Council approved 2027 sports facility tariff increases (8 December).
    // Do not renew a 2026 price into 2027 while the replacement is unpublished.
    until: "2026-12-31T00:00:00Z",
    digest: "dd74d1fe2b04a969f0e6cd5a520eb17a42c9a3146da1352c68d7aaee94e5c26d",
    proofs: ["tók gildi þann 1. janúar 2026. Gjaldskrá í sund","Stakur miði í sund 0-9 ára Ókeypis Stakur miði í sund, 10-15 ára Ókeypis","Stakur miði í sund, 16-18 ára (50% afsláttur til 1. júní árið sem þau verða 18 ára) kr. 595","Stakur miði, sund fullorðnir - 18 ára og eldri kr. 1.190","Stakur miði í sund fyrir örykja gegn framvísun örorkuskírteinis frá Tryggingastofnun ríkisins Ókeypis"],
    offer: {"title":"Gjaldskrá íþróttamannvirkja","scope":"Stakt sund samkvæmt gjaldskrá frá 1. janúar 2026","prices":["Fullorðnir 18 ára og eldri 1.190 ISK","Börn 0–15 ára ókeypis","Ungmenni 595 ISK frá 16 ára til 1. júní árið sem þau verða 18 ára"],"terms":["Öryrkjar fá frítt gegn framvísun örorkuskírteinis frá TR."]},
    venues: [
      {
        sectionId: "is-bjarnalaug",
        website: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
        destination: ["Bjarnalaug Akranesi","","3000","Bjarnalaug Akranesi","Laugarbraut 6, 300 Akranesi","mixed",false],
        previous: {"url":"https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-ithrottamannvirkja","checkedAt":"2026-12-11T10:43:03.490Z","title":"Gjaldskrá íþróttamannvirkja","scope":"Stakt sund 2026","prices":["Fullorðnir 1.190 ISK","Börn 0–15 ára ókeypis","595 ISK með ungmennaafslætti til 1. júní árið sem viðkomandi verður 18 ára"],"terms":[]},
      },
      {
        sectionId: "is-jadarsbakkalaug",
        website: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
        destination: ["Jaðarsbakkalaug","","3000","Jaðarsbakkalaug","Jaðarsbökkum, 300 Akranesi","outdoor",false],
        previous: {"url":"https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-ithrottamannvirkja","checkedAt":"2026-12-11T13:03:00.000Z","title":"Gjaldskrá sundlauga Akraness 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.190 ISK","Ungmenni 595 ISK samkvæmt aldursreglu","0–15 ára frítt","Öryrkjar frítt með örorkuskírteini"],"terms":["Bæjarsíða miðar frían aðgang barna við 1. júní árið sem þau verða 16 ára. Gjaldskrá miðar ungmennaafslátt við 1. júní árið sem þau verða 18 ára."]},
      },
    ],
  },
  {
    url: "https://www.mulathing.is/is/stjornsysla/fjarmal/gjaldskrar",
    checkedAt: "2026-12-31T05:04:00.000Z",
    digest: "4872fcff23269a76f649b19133fb8a6423994c9af8b60f0bc8513f6443d898e9",
    proofs: ["Gjaldskrá fyrir sundlaugar í Múlaþingi","Kort ganga jafnt í allar sundlaugar Múlaþings","Sund Fullorðnir Stakur miði 1.400 kr.","50% afsláttur fyrir eldri borgara og öryrkja sem framvísa örorkukorti frá TR. Börn 0-18 ára fá frítt í sund.","Leiga Sundföt 680 kr. Handklæði 680 kr. Samþykkt í sveitarstjórn Múlaþings 11. nóvember 2026."],
    // The municipal council confirmed the new sports-facility tariffs for 2027 on 11 November:
    // https://www.mulathing.is/is/stjornsysla/sveitarstjorn-rad-og-stjornir/fundargerdir/sveitarstjorn-mulathings/4577
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.mulathing.is/is/stjornsysla/fjarmal/gjaldskrar","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Múlaþings 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 18 ára og eldri 1.220 ISK","Börn utan Múlaþings 420 ISK"],"terms":["50% afsláttur fyrir eldri borgara og öryrkja gegn viðeigandi skilríkjum. Sveitarfélagið tilgreinir frítt í sund fyrir börn 0–18 ára með lögheimili í Múlaþingi."]},
    offer: {"title":"Gjaldskrá sundlauga Múlaþings 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Fullorðnir 1.400 ISK","Börn 0–18 ára frítt"],"terms":["50% afsláttur fyrir eldri borgara og öryrkja sem framvísa örorkukorti frá TR.","Valfrjáls handklæða- eða sundfataleiga 680 ISK hvort."]},
    venues: [
      {
        sectionId: "is-sundholl-seydisfjardar",
        website: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod/crc32",
        destination: ["Sundhöll Seyðisfjarðar","","7400","Sundhöll Seyðisfjarðar","Suðurgötu 5, 710 Seyðisfjörður","mixed",false],
      },
      {
        sectionId: "is-sundlaug-egilsstada",
        website: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod",
        destination: ["Sundlaug Egilsstaða","","7400","Sundlaug Egilsstaða","Tjarnarbraut 26, 700 Egilsstöðum","outdoor",false],
      },
      {
        sectionId: "is-sundlaugin-djupavogi",
        website: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod",
        destination: ["Sundlaugin Djúpavogi","","7400","Sundlaugin Djúpavogi","Vörðu 4, 765 Djúpivogur","indoor",false],
      },
    ],
  },
  {
    url: "https://www.nordurthing.is/is/stjornsysla/skjol-og-utgefid-efni/gjaldskra",
    checkedAt: "2026-12-30T09:22:18.505Z",
    // Council approved 2027 sports tariffs (10 December). The swimming
    // price table still shows 2026; it is not evidence of the 2027 amounts.
    until: "2026-12-31T00:00:00Z",
    digest: "fa91214131d082d08e277515ff4ffe9a1eb2fd11b7867a44fd174827f9ea4e2f",
    proofs: ["Gjaldskrá Sundlauga Norðurþings","Gjaldskrá þessi tekur gildi 1. janúar 2026. FULLORÐNIR Stakir miðar 1.300 kr.","ELDRI BORGARAR ( 67 ÁRA OG ELDRI) Stakir miðar 780 kr.","Frítt fyrir 75% öryrkja 0 kr. BÖRN 6-17 ÁRA Stakur miði 520 kr.","Sé þess krafist í afgreiðslu gætu gestir þurft að framvísa viðeigandi skírteinum"],
    previous: {"url":"https://www.nordurthing.is/is/stjornsysla/skjol-og-utgefid-efni/gjaldskra","checkedAt":"2026-12-11T11:33:38.825Z","title":"Gjaldskrá sundlaugar","scope":"Stakur sundmiði, gjaldskrá 2026","prices":["Fullorðnir 1.300 ISK","Börn 6–17 ára 520 ISK","Eldri borgarar 67 ára og eldri 780 ISK"],"terms":["Frítt samkvæmt gjaldskrá fyrir 75% öryrkja. Skírteini kann að vera krafist. Sundföt og handklæði bera sérgjald."]},
    offer: {"title":"Gjaldskrá sundlaugar","scope":"Stakur sundmiði frá 1. janúar 2026","prices":["Fullorðnir 1.300 ISK","Börn 6–17 ára 520 ISK","Eldri borgarar 67 ára og eldri 780 ISK"],"terms":["Frítt samkvæmt gjaldskrá fyrir 75% öryrkja. Skírteini kann að vera krafist. Sundföt og handklæði bera sérgjald."]},
    venues: [
      {
        sectionId: "is-sundlaug-husavikur",
        website: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur",
        destination: ["Sundlaug Húsavíkur","","6100","Sundlaug Húsavíkur","Laugarbrekku 2, 640 Húsavík","outdoor",false],
      },
      {
        sectionId: "is-sundlaug-raufarhafnar",
        website: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki",
        destination: ["Sundlaug Raufarhafnar","","6100","Sundlaug Raufarhafnar","Skólabraut, 675 Raufarhöfn","mixed",false],
      },
    ],
  },
  {
    url: "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/",
    checkedAt: "2026-12-30T09:22:16.338Z",
    digest: "f924440e8b4470c010901e8b03369f22ded688749013d97d17b393fba18ebb7f",
    proofs: ["Eitt skipti fullorðinna 1.330","Börn og unglingar 0 - 17 ára Frítt Öryrkjar Frítt Ellilífeyrisþegar Frítt","Fullorðnir 67 ára og eldri og öryrkjar fá frítt í sund gegn framvísun viðeigandi skilríkja/skírteinis","Gildir frá 1. janúar 2027."],
    from: "2027-01-01T00:00:00Z",
    previous: {"url":"https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Mosfellsbæjar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Börn 0–17 ára ókeypis","Gestir 67 ára og eldri og öryrkjar ókeypis"],"terms":["Viðeigandi skilríki/skírteini fyrir 67 ára og eldri og öryrkja. Leiga á handklæði eða sundfötum 1.100 ISK hvort."]},
    offer: {"title":"Gjaldskrá sundlauga Mosfellsbæjar","scope":"Stakur aðgangur frá 1. janúar 2027","prices":["Fullorðnir 1.330 ISK","Börn 0–17 ára ókeypis","Gestir 67 ára og eldri og öryrkjar ókeypis"],"terms":["Gestir 67 ára og eldri og öryrkjar sýna viðeigandi skilríki eða skírteini og nýta rafræna innskráningu þar sem hægt er."]},
    venues: [
      {
        sectionId: "is-lagafellslaug",
        destination: ["Lágafellslaug","","1604","Lágafellslaug","Lækjarhlíð 1a, 270 Mosfellsbæ","mixed",false],
      },
      {
        sectionId: "is-varmarlaug",
        destination: ["Varmárlaug","","1604","Varmárlaug","Mosfellsbæ, 270 Mosfellsbæ","mixed",false],
      },
    ],
  },
  {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug",
    checkedAt: "2026-12-31T19:32:00.467Z",
    digest: "f951390d149b162094eea99414dd014f22c3b7f716866c231c96e2a90c04ad9d",
    gardabaerTariff2027: true,
    proofs: ["Þjónusta 2026 Gjald (kr.) 2027 Gjald (kr.) Stakt gjald í sundlaug 1.350 1.380","Garðakort (plastkort) 1.250 1.280","Börn 0–17 ára, 67 ára og eldri og öryrkjar (gegn framvísun örorkuskírteinis) fá gjaldfrían aðgang","Allir sem fá ,,ókeypis\" aðgang þurfa Garðakort."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug","checkedAt":"2026-12-11T10:50:00.993Z","title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.350 ISK","Áfyllingarkort úr plasti 1.250 ISK"],"terms":["Frítt fyrir börn 0–17 ára, 67 ára og eldri og öryrkja gegn Garðakorti þar sem við á. Stafrænt Garðakort er í boði."]},
    offer: {"title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur 2027","prices":["Stakur aðgangur 1.380 ISK","Garðakort úr plasti 1.280 ISK"],"terms":["Börn 0–17 ára, 67 ára og eldri og öryrkjar fá frítt með Garðakorti. Öryrkjar sýna einnig örorkuskírteini."]},
    venues: [
      {
        sectionId: "is-alftaneslaug",
        destination: ["Álftaneslaug","","1300","Álftaneslaug","Breiðumýri, 225 Garðabæ","mixed",false],
        retiredPriceNote: "Stakur aðgangur kostar 1.350 ISK samkvæmt Garðabæ. Nýtt stafrænt Garðakort verður tekið í notkun 15. desember. Plastkort eru áfram í boði í afgreiðslu.",
        remainingNote: "Plastkort eru áfram í boði í afgreiðslu.",
      },
    ],
  },
  {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
    checkedAt: "2026-12-31T19:32:00.757Z",
    digest: "4dfd3ceb2a951cb974173c26b7dd1a781659c924df8e9b75e815fa2c946e9bf2",
    gardabaerTariff2027: true,
    proofs: ["Þjónusta 2026 Gjald (kr.) 2027 Gjald (kr.) Stakt gjald í sundlaug 1.350 1.380","Garðakort (plastkort) 1.250 1.280","Börn 0–17 ára, 67 ára og eldri og öryrkjar (gegn framvísun örorkuskírteinis) fá gjaldfrían aðgang","Allir sem fá ,,ókeypis\" aðgang þurfa Garðakort."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug","checkedAt":"2026-12-11T10:50:00.993Z","title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.350 ISK","Áfyllingarkort úr plasti 1.250 ISK"],"terms":["Frítt fyrir börn 0–17 ára, 67 ára og eldri og öryrkja gegn Garðakorti þar sem við á. Stafrænt Garðakort er í boði."]},
    offer: {"title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur 2027","prices":["Stakur aðgangur 1.380 ISK","Garðakort úr plasti 1.280 ISK"],"terms":["Börn 0–17 ára, 67 ára og eldri og öryrkjar fá frítt með Garðakorti. Öryrkjar sýna einnig örorkuskírteini."]},
    venues: [
      {
        sectionId: "is-asgardslaug",
        destination: ["Ásgarðslaug Garðabæ","","1300","Ásgarðslaug Garðabæ","Ásgarði, 210 Garðabæ","outdoor",false],
        retiredPriceNote: "Stakur aðgangur kostar 1.350 ISK samkvæmt Garðabæ. Nýtt stafrænt Garðakort verður tekið í notkun 15. desember. Plastkort eru áfram í boði í afgreiðslu.",
        remainingNote: "Plastkort eru áfram í boði í afgreiðslu.",
      },
    ],
  },
  {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/urridaholtslaug",
    checkedAt: "2026-12-31T19:32:01.113Z",
    digest: "6528873d6488db994f428f442bcce5de2816caeb4e80e3fb72f61563ca16552f",
    gardabaerTariff2027: true,
    proofs: ["Þjónusta 2026 Gjald (kr.) 2027 Gjald (kr.) Stakt gjald í sundlaug 1.350 1.380","Garðakort (plastkort) 1.250 1.280","Börn 0–17 ára, 67 ára og eldri og öryrkjar (gegn framvísun örorkuskírteinis) fá gjaldfrían aðgang","Allir sem fá ,,ókeypis\" aðgang þurfa Garðakort."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/urridaholtslaug","checkedAt":"2026-12-11T10:50:00.993Z","title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.350 ISK","Áfyllingarkort úr plasti 1.250 ISK"],"terms":["Frítt fyrir börn 0–17 ára, 67 ára og eldri og öryrkja gegn Garðakorti þar sem við á. Stafrænt Garðakort er í boði."]},
    offer: {"title":"Gjaldskrá sundlauga Garðabæjar","scope":"Stakur aðgangur 2027","prices":["Stakur aðgangur 1.380 ISK","Garðakort úr plasti 1.280 ISK"],"terms":["Börn 0–17 ára, 67 ára og eldri og öryrkjar fá frítt með Garðakorti. Öryrkjar sýna einnig örorkuskírteini."]},
    venues: [
      {
        sectionId: "is-urridaholtslaug",
        destination: ["Urriðaholtslaug","Garðabær","1300","Urriðaholtslaug","Vinastræti 1–3, 210 Garðabær","indoor",false],
      },
    ],
  },
  {
    url: "https://www.sudurnesjabaer.is/static/files/gjaldskra-2027-f.-baejarstjorn-9.12.26-loka2.pdf",
    checkedAt: "2026-12-30T09:23:56.353Z",
    digest: "42b984943e362951fd78f3db8d5c4eefd4b35afcff73583f9b99f4bcb7a280fd",
    proofs: ["Sundlaug 2027","1 skipti fyrir fullorðna 1.281 kr","1 skipti fyrir börn 0 til 18 ára - Frítt í sundlaug","Ellilífeyrisþegar og öryrkjar - Frítt í sundlaug"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.sudurnesjabaer.is/is/stjornsysla/fjarmal/gjaldskra","title":"Gjaldskrá sundlauga Suðurnesjabæjar","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.250 ISK","0–18 ára frítt","Ellilífeyrisþegar og öryrkjar frítt"],"terms":["Kortagjald á aðeins við útgefin aðgangskort. Valfrjáls handklæða- eða sundfataleiga 750 ISK hvort."]},
    offer: {"title":"Gjaldskrá sundlauga Suðurnesjabæjar","scope":"Stakur aðgangur 2027","prices":["Fullorðnir 1.281 ISK","0–18 ára frítt","Ellilífeyrisþegar og öryrkjar frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundlaug-sandgerdis",
        website: "https://www.sudurnesjabaer.is/is/thjonusta/fristundir/ithrottamidstodin-sandgerdi",
        destination: ["Sundlaug Sandgerðis","","2510","Sundlaug Sandgerðis","Skólastræti 2, 245 Sandgerði","outdoor",false],
      },
      {
        sectionId: "is-sundlaugin-gardi",
        website: "https://laug.is/laug/sundlaugin-gardi",
        destination: ["Sundlaugin Garði","","2510","Sundlaugin Garði","Garðbraut 94, 250 Suðurnesjabæ","outdoor",false],
      },
    ],
  },
  {
    url: "https://dev.borgarbyggd.is/wp-content/uploads/2026/11/Gjaldskra-ithrottamidstodva-i-Borgarbyggd-2027.pdf",
    checkedAt: "2026-12-30T09:24:48.243Z",
    digest: "86e3f2b03d5bb993d5e6f2263f957e33a96bca042d86253f1ab29013748f42f7",
    proofs: ["Gjaldskrá íþróttamiðstöðva í Borgarbyggð 2027 Sund Fullorðnir Stakt skipti 1.640 kr.","Börn yngri en 10 ára, miðað við 1. júní: 0 kr. Stakt skipti – börn 410 kr.","Öryrkjar fá frían aðgang gegn framvísun korts.","Börn og ungmenni til 18 ára aldurs með lögheimili í sveitarfélaginu fá heilsukort án endurgjalds"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    offer: {"title":"Gjaldskrá íþróttamiðstöðva í Borgarbyggð","scope":"Stakur aðgangur 2027","prices":["Fullorðnir 1.640 ISK","Börn 410 ISK","Börn yngri en 10 ára miðað við 1. júní frítt","Öryrkjar með kort frítt"],"terms":["Börn og ungmenni til 18 ára með lögheimili í Borgarbyggð fá árlegt heilsukort án endurgjalds."]},
    venues: [
      {
        sectionId: "is-sundlaugin-borgarnesi",
        website: "https://www.borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar",
        destination: ["Sundlaugin Borgarnesi","","3609","Sundlaugin Borgarnesi","Þorsteinsgötu 1, 310 Borgarnesi","mixed",false],
        previous: {"url":"https://sundlaugar.is/en/sundlaugasafn/ithrottamidstodin-borgarnesi-2-2/","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá sundlaugar 2026 samkvæmt Sundlaugar.is","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.600 ISK","Eldri borgarar og öryrkjar 1.600 ISK","11–15 ára 400 ISK"],"terms":["Börn greiða frá 1. júní árið sem þau verða 11 ára samkvæmt Sundlaugar.is."]},
      },
      {
        sectionId: "is-sundlaugin-kleppjarnsreykjum",
        website: "https://laug.is/laug/sundlaugin-kleppjarnsreykjum",
        destination: ["Sundlaugin Kleppjárnsreykjum","","3609","Sundlaugin Kleppjárnsreykjum","Kleppjárnsreykjum, 320 Reykholti","outdoor",false],
        previous: {"url":"https://sundlaugar.is/sundlaugasafn/ithrottamidstodin-kleppjarnsreykjum/","checkedAt":"2026-12-11T13:03:00.000Z","title":"Gjaldskrá 2026 samkvæmt Sundlaugar.is","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.600 ISK","11–15 ára 400 ISK","Eldri borgarar og öryrkjar 1.600 ISK"],"terms":["Börn greiða frá 10. júní árið sem þau verða 11 ára samkvæmt Sundlaugar.is."]},
      },
      {
        sectionId: "is-sundlaugin-varmalandi",
        website: "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar",
        destination: ["Sundlaugin Varmalandi","","3609","Sundlaugin Varmalandi","Varmalandsvegi, 311 Varmaland","outdoor",false],
        previous: {"url":"https://sundlaugar.is/sundlaugasafn/ithrottamidstodin-varmalandi/","title":"Gjaldskrá sumarsins 2026 samkvæmt Sundlaugar.is","checkedAt":"2026-12-11T13:14:32.105Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.600 ISK","11–15 ára 400 ISK","Eldri borgarar og öryrkjar 1.600 ISK"],"terms":["Börn greiða frá 1. júní árið sem þau verða 11 ára samkvæmt Sundlaugar.is. Gjaldskrá 2027 hefur ekki verið birt."]},
      },
    ],
  },
  {
    url: "https://www.ffa.is/skalar/upplysingar/gjaldskra",
    checkedAt: "2026-12-31T17:28:00.000Z",
    digest: "dbd4b84311d7145751aec866ee5e451b4e5d4bb21a13aa5654249caf33b1ffcf",
    proofs: ["Gjaldskráin tekur gildi 1. janúar 2027 og gildir til 31. desember 2027","Sund Laugafell** 1.000 kr. 1.000 kr.","Sturtugjöld eða sund eru hvorki innifalin í gistingu né aðstöðugjaldi.","Börn yngri en 10 ára greiða ekki aðstöðugjald og ekki í sund í Laugafelli."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.ffa.is/en-gb/gjaldskra","checkedAt":"2026-12-11T11:13:40.157Z","title":"Gjaldskrá Ferðafélags Akureyrar 2025–2026","scope":"Sund í Laugafelli 2025–2026","prices":["Sund 1.000 ISK"],"terms":["Skálaaðstaða ber sérstakt þjónustugjald. Núverandi gjaldskrá gildir til 31. desember 2026."]},
    previousAlternatives: [{"url":"https://www.ffa.is/en-gb/gjaldskra","checkedAt":"2027-01-01T00:00:00Z","title":"Gjaldskrá Ferðafélags Akureyrar","scope":"Sund í Laugafelli 2027","prices":["Sund 1.000 ISK"],"terms":["Aðgangur að lauginni er ekki innifalinn í þjónustugjaldi skálans."]}],
    offer: {"title":"Gjaldskrá Ferðafélags Akureyrar","scope":"Sund í Laugafelli 2027","prices":["Sund 1.000 ISK","Börn yngri en 10 ára frítt"],"terms":["Sund er hvorki innifalið í gistingu né þjónustugjaldi skálans. Börn yngri en 10 ára greiða heldur ekki þjónustugjald."]},
    venues: [
      {
        sectionId: "is-laugafell",
        website: "https://www.ffa.is/skalar/allir-skalar/laugafell",
        destination: ["Laugin í Laugafelli","Ferðafélag Akureyrar","6513","Laugin í Laugafelli","Laugafell, Eyjafjarðarsveit","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
    checkedAt: "2026-12-30T09:22:09.952Z",
    digest: "f87172587b855427c92aa18b60f89adc75631a5e08dadede1413e126520f4a19",
    proofs: ["Aðgangseyrir fyrir fullorðna í laugina er 1500 kr.","Aðgangseyrir fyrir 11 - 18 ára er 500 kr.","Aðgangseyrir fyrir 67+: 500 kr Aðgangseyrir fyrir öryrkja: 500 kr Öll börn, 10 ára og yngri, fá frían aðgang að Neslaug."],
    previous: {"url":"https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi","checkedAt":"2026-12-11T13:57:43.142Z","title":"Verðskrá Neslaugar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.500 ISK","11–18 ára 500 ISK","0–10 ára frítt","67 ára og eldri og öryrkjar 500 ISK"],"terms":[]},
    venues: [
      {
        sectionId: "is-neslaug",
        destination: ["Neslaug","","8720","Neslaug","Árnesi, 804 Selfossi (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://imb.is/verdskra/",
    checkedAt: "2026-12-31T05:06:00.000Z",
    digest: "f49a8fddf900f844af54384dea0d190543b96ba54186a9af68494bc170533933",
    proofs: ["Verðskrá 2027 SUNDLAUG Stakt gjald fullorðnir (18 ára og eldri) 1.600 kr","Stakt gjald börn/eldri borgarar/öryrkjar (börn 8-18 ára) 800 kr"],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://imb.is/verdskra/","checkedAt":"2026-12-11T11:33:38.825Z","title":"Gjaldskrá sundlaugar","scope":"Stakur sundmiði","prices":["Fullorðnir 18 ára og eldri 1.560 ISK","Eldri borgarar og öryrkjar 780 ISK"],"terms":["Verð fyrir sund, ekki þrek eða brautarleigu."]},
    offer: {"title":"Gjaldskrá sundlaugar 2027","scope":"Stakur sundmiði 2027","prices":["Fullorðnir 1.600 ISK","Börn 8–17 ára 800 ISK","Eldri borgarar og öryrkjar 800 ISK"],"terms":["Gjaldskráin nefnir 800 ISK fyrir börn 8–18 ára en einnig 1.600 ISK fyrir 18 ára og eldri. Spyrjið í afgreiðslu um 18 ára." ,"Verð fyrir sund, ekki þrek eða brautarleigu."]},
    venues: [
      {
        sectionId: "is-sundlaugin-blonduosi",
        website: "https://imb.is/",
        destination: ["Sundlaugin Blönduósi","","5613","Sundlaugin Blönduósi","Melabraut 2, 540 Blönduósi","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar",
    checkedAt: "2026-12-30T09:22:17.102Z",
    // Approved 2027 municipal budget introduces free swimming for children/youth.
    // Stop refreshing the 2026 child rate before the new year (24 h price freshness).
    until: "2026-12-31T00:00:00Z",
    digest: "7f324b7ed0b49279fd6c7e8a4b71e6098b66152f1e4790aa22df908a593c8655",
    proofs: ["Börn yngri en 6 ára 0 Börn 7 til 16 ára, stakur miði 360","Fullorðnir, stakur miði 1,390 Ellilífeyrisþegar, stakur miði 695 Öryrkjar, stakur miði 695","Þreksalur og sund, stakur miði 1,650"],
    previous: {"url":"https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar","title":"Gjaldskrá Musteris vatns og vellíðunar","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.390 ISK","7–16 ára 360 ISK","Yngri en 6 ára frítt","Ellilífeyrisþegar og öryrkjar 695 ISK"],"terms":["Tækjasalur og sund kosta 1.650 ISK saman. Gjaldskrá tilgreinir ekki verð fyrir 6 ára börn."]},
    venues: [
      {
        sectionId: "is-sundlaug-bolungarvikur",
        destination: ["Sundlaug Bolungarvíkur","","4100","Sundlaug Bolungarvíkur","Höfðastíg 1, 415 Bolungarvík","mixed",false],
      },
    ],
  },
  {
    url: "https://www.grenivik.is/is/stjornsysla/gjaldskrar/gjaldskra-sundlaugar-grytubakkahrepps",
    checkedAt: "2026-12-30T09:22:17.644Z",
    digest: "b95e89b1e9331cfdcd87ccf894b1e495468fc380362d521946124e23b235ee3f",
    proofs: ["Aðgangseyrir í sundlaug: Fullorðnir kr. 1.250.-","Börn kr. 400.-","Ellilífeyrisþegar og öryrkjar fá 50% afslátt frá gjaldi fullorðinna. Börn undir skólaaldri fá frítt í sund. Fullorðnir teljast 16 ára og eldri. Gjaldskrá gildir frá 1. janúar 2026."],
    previous: {"url":"https://www.grenivik.is/is/stjornsysla/gjaldskrar/gjaldskra-sundlaugar-grytubakkahrepps","checkedAt":"2026-12-11T11:39:46.037Z","title":"Gjaldskrá sundlaugar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 16 ára og eldri 1.250 ISK","Börn 400 ISK","Ellilífeyrisþegar og öryrkjar 625 ISK"],"terms":["Frítt fyrir börn undir skólaaldri. Líkamsrækt hefur sérgjald."]},
    offer: {"title":"Gjaldskrá sundlaugar frá 1. janúar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 16 ára og eldri 1.250 ISK","Börn 400 ISK","Ellilífeyrisþegar og öryrkjar 50% afsláttur"],"terms":["Frítt fyrir börn undir skólaaldri. Líkamsrækt hefur sérgjald."]},
    venues: [
      {
        sectionId: "is-sundlaugin-grenivik",
        website: "https://www.grenivik.is/is/thjonusta/ithrottir-tomstundir/sundlaug",
        destination: ["Sundlaugin Grenivík","","6602","Sundlaugin Grenivík","Grenivík, 610 Grenivík","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.hvolsvollur.is/is/moya/page/gjaldskrar-1",
    checkedAt: "2026-12-30T09:22:17.968Z",
    digest: "bdda3eb940a40e1d92b61ed72595ba3bb5ec38a164e42b15909c12057c3e612d",
    proofs: ["Fullorðnir (16 ára og eldri) 1 500 kr.","Börn (12-16 ára) 600 kr.","Börn yngri en 12 ára Frítt","Eldri borgarar 600 kr.","Öryrkjar 600 kr."],
    previous: {"url":"https://www.hvolsvollur.is/is/moya/page/gjaldskrar-1","title":"Gjaldskrá Íþróttamiðstöðvarinnar á Hvolsvelli","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.500 ISK","Barnagjald 600 ISK","Yngri en 12 ára frítt","Eldri borgarar og öryrkjar 600 ISK"],"terms":["Aldursflokkar fullorðinna og barna skarast við 16 ára aldur í birtu gjaldskránni."]},
    venues: [
      {
        sectionId: "is-sundlaugin-hvolsvelli",
        website: "https://www.hvolsvollur.is/is/ibuar/ithrottamidstodin/sundlaug",
        destination: ["Sundlaugin Hvolsvelli","","8613","Sundlaugin Hvolsvelli","Vallarbraut 18, 860 Hvolsvelli","mixed",false],
      },
    ],
  },
  {
    url: "https://www.storutjarnaskoli.is/is/foreldrafelag/sundlaug",
    checkedAt: "2026-12-30T09:22:19.022Z",
    digest: "9f14186025c4a15c2277802050317a61189650cec14d0e9c9d5e100b6084436b",
    proofs: ["Aðgangseyrir í sundlaugina er kr 500- frítt fyrir börn á grunnskólaaldri og yngri, einnig er frítt fyrir 60 ára og eldri."],
    previous: {"url":"https://www.storutjarnaskoli.is/is/foreldrafelag/sundlaug","checkedAt":"2026-12-11T12:52:06.646Z","title":"Aðgangseyrir samkvæmt Stórutjarnaskóla","scope":"Stakur aðgangur í sundlaug","prices":["Stakur miði 500 ISK","Börn á grunnskólaaldri og yngri fá frítt","60 ára og eldri fá frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundlaugin-storutjornum",
        destination: ["Sundlaugin á Stórutjörnum","","6613","Sundlaugin á Stórutjörnum","Stórutjörnum, 641 Húsavík (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.strandabyggd.is/gjaldskrar",
    checkedAt: "2026-12-30T09:22:19.013Z",
    digest: "22d1eb1f46d2e2d91eba2794f1ea0b2aaf7e3ffdd1a810ff57118351556638ba",
    proofs: ["Íþróttamiðstöð Strandabyggðar Sundlaug Prenta gjaldskrá Fullorðnir Verð Börn Verð Stakur tími 1.325 Stakur tími 495","Fullorðnir - samsettur tími þrek og sund Verð Börn, örorku- og ellilífeyrisþegar Verð Stakur tími 2.070"],
    previous: {"url":"https://www.strandabyggd.is/gjaldskrar","title":"Gjaldskrá sundlaugar Strandabyggðar","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.325 ISK","Börn 495 ISK"],"terms":["Stakur miði í þrek og sund saman kostar 2.070 ISK fyrir fullorðna."]},
    venues: [
      {
        sectionId: "is-sundlaugin-holmavik",
        website: "https://www.strandabyggd.is/thjonusta/ithrottamidstodin-a-holmavik",
        destination: ["Sundlaugin Hólmavík","","4911","Sundlaugin Hólmavík","Jakobinutúni 3, 510 Hólmavík","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.vestmannaeyjar.is/cdn/documents/Reglur-Gjaldskrar/Gjaldskra-IM-sundlaug-2027.pdf?v=1798628753",
    checkedAt: "2026-12-31T05:06:00.000Z",
    digest: "8e63a82ef326ab1c76c76cfa3d04f09c37962664e5cc4b04929d39b385fe8f29",
    proofs: ["Gjaldskrá Íþróttamannvirkja Vestmannaeyja Gjaldskrá - gildir frá 1. jan 2027","Stakur miði, fullorðnir í sund. (18 ára á árinu og eldri) 1.250 kr","Stakur miði, barn sund. (10 ára - 17 ára - Gildir frá 1. júní fyrir öll 10 ára börn.) 300 kr","Börn yngri en 10 ára sem þurfa fylgd með syndum einstaklingum 15 ára eða eldri fá frítt í sund.","Börn búsett í Vestmannaeyjum fá frítt í sund að 18 ára aldri.","Einstaklingar búsettir í Vestmannaeyjum sem eru 67 ára og eldri og öryrkjar gegn framvísun korts frá TR fá frítt í sund."],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.vestmannaeyjar.is/stjornsysla/fjarmal/gjaldskrar","title":"Gjaldskrá Sundlaugar Vestmannaeyja","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.200 ISK","10–17 ára 300 ISK"],"terms":["Barnagjald frá 1. júní árið sem barnið verður 10 ára. Fullorðinsgjald miðast við almanaksárið sem gestur verður 18 ára."]},
    offer: {"title":"Gjaldskrá Sundlaugar Vestmannaeyja 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Fullorðnir 1.250 ISK","Börn 10–17 ára 300 ISK","Yngri börn í fylgd frítt"],"terms":["Barnagjald frá 1. júní árið sem barnið verður 10 ára. Fullorðinsgjald miðast við almanaksárið sem gestur verður 18 ára.","Börn búsett í Vestmannaeyjum fá frítt til 1. janúar árið sem þau verða 18 ára. Íbúar 67 ára og eldri og öryrkjar með kort frá TR fá frítt.","Leiga á sundfötum eða handklæði kostar 900 ISK."]},
    venues: [
      {
        sectionId: "is-sundlaug-vestmannaeyja",
        website: "https://laug.is/laug/sundlaug-vestmannaeyja",
        destination: ["Sundlaug Vestmannaeyja","","8000","Sundlaug Vestmannaeyja","Brimhólalaut, 900 Vestmannaeyjum","mixed",false],
      },
    ],
  },
  {
    url: "https://hafnarfjordur.is/sundlaug/asvallalaug/",
    checkedAt: "2026-12-30T09:22:09.910Z",
    digest: "3875108166012a630b36ac92b9d7115f0cfad1028de1c2579e4cdbb4fff1c4b7",
    proofs: ["Eitt skipti barna (0–17 ára) Frítt Eitt skipti eldra fólks (67 ára og eldri) 1.300 kr. Eitt skipti fullorðinna (18–66 ára) 1.300 kr.","Frítt er í sund í Hafnarfirði fyrir öryrkja sem framvísa örorkuskírteini."],
    from: "2027-01-01T00:00:00Z",
    previous: {"url":"https://hafnarfjordur.is/sundlaug/asvallalaug/","checkedAt":"2026-12-11T10:55:40.296Z","title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.250 ISK","Börn 0–17 ára og 67 ára og eldri fá frítt"],"terms":["Öryrkjar fá frítt gegn framvísun örorkuskírteinis."]},
    offer: {"title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.300 ISK","67 ára og eldri 1.300 ISK","Börn 0–17 ára frítt"],"terms":["Öryrkjar fá frítt gegn framvísun örorkuskírteinis."]},
    venues: [
      {
        sectionId: "is-asvallalaug",
        destination: ["Ásvallalaug","","1400","Ásvallalaug","Ásvöllum 2, 221 Hafnarfirði","indoor",false],
        retiredPriceNote: "Börn 0-17 ára og 67 ára og eldri fá frítt í sund.",
      },
    ],
  },
  {
    url: "https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/",
    checkedAt: "2026-12-30T09:22:11.171Z",
    digest: "b26d1c470057d7c6e5b5eae54ee191e419a386216901b70e9d2d980d5eba2e78",
    proofs: ["Eitt skipti barna (0–17 ára) Frítt Eitt skipti eldra fólks (67 ára og eldri) 1.300 kr. Eitt skipti fullorðinna (18–66 ára) 1.300 kr."],
    from: "2027-01-01T00:00:00Z",
    previous: {"url":"https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/","checkedAt":"2026-12-11T10:55:40.296Z","title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.250 ISK","Börn 0–17 ára og 67 ára og eldri fá frítt"],"terms":[]},
    offer: {"title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.300 ISK","67 ára og eldri 1.300 ISK","Börn 0–17 ára frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sudurbaejarlaug",
        destination: ["Suðurbæjarlaug","","1400","Suðurbæjarlaug","Hringbraut 77, 220 Hafnarfirði","mixed",false],
        retiredPriceNote: "Skólasund, ungbarnasund, meðgöngusund (Faðmur), vatnsleikfimi. Börn 0-17 ára og 67 ára og eldri fá frítt í sund.",
        remainingNote: "Skólasund, ungbarnasund, meðgöngusund (Faðmur), vatnsleikfimi.",
      },
    ],
  },
  {
    url: "https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/",
    checkedAt: "2026-12-30T09:22:12.438Z",
    digest: "12bb17274d7494e52c919bc190c9c024dd654caf673449011c245ba50a7567cd",
    proofs: ["Eitt skipti barna (0–17 ára) Frítt Eitt skipti eldra fólks (67 ára og eldri) 1.300 kr. Eitt skipti fullorðinna (18–66 ára) 1.300 kr."],
    from: "2027-01-01T00:00:00Z",
    previous: {"url":"https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/","checkedAt":"2026-12-11T10:55:40.296Z","title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.250 ISK","Börn 0–17 ára og 67 ára og eldri fá frítt"],"terms":[]},
    offer: {"title":"Gjaldskrá sundlauga Hafnarfjarðar","scope":"Stakt sund","prices":["Fullorðnir 18–66 ára 1.300 ISK","67 ára og eldri 1.300 ISK","Börn 0–17 ára frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundholl-hafnarfjardar",
        destination: ["Sundhöll Hafnarfjarðar","","1400","Sundhöll Hafnarfjarðar","Herjólfsgötu 10b, 220 Hafnarfirði","indoor",false],
        retiredPriceNote: "Sundfélag Hafnarfjarðar og skólasund (Víðistaða- og Engidalsskóli) nota laugina. Börn 0-17 ára og 67 ára og eldri fá frítt í sund.",
        remainingNote: "Sundfélag Hafnarfjarðar og skólasund (Víðistaða- og Engidalsskóli) nota laugina.",
      },
    ],
  },
  {
    url: "https://www.skagastrond.is/static/files/gjaldskrar/2027/gjaldskra_skagastrandar_2027_uppfaerd.pdf",
    checkedAt: "2026-12-30T09:27:45.948Z",
    digest: "0b0a84e1fa22e2e2b319991d79d0fc9310eec84d25736688f720733ceba518d6",
    proofs: ["Sundlaug Aðgangseyrir fullorðina 950 kr Börn yngri en 16 ára 0 kr gjaldfrjálst Börn að 18 ára aldri með lögheimili í sveitarfélaginu 0 kr gjaldfrjálst","Öryrkjar (75%) og eldri borgarar (67 ára og eldri) 0 kr gjaldfrjálst"],
    pdfPage: 4,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.skagastrond.is/static/files/gjaldskrar/ithrottahus.pdf","title":"Gjaldskrá sundlaugar Skagastrandar 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 900 ISK","Yngri en 16 ára frítt","67 ára og eldri frítt","75% öryrkjar frítt"],"terms":["Gjaldfrjálst fyrir börn að 18 ára aldri með lögheimili í sveitarfélaginu."]},
    offer: {"title":"Gjaldskrá Sundlaugar Skagastrandar","scope":"Stakur aðgangur 2027","prices":["Fullorðnir 950 ISK","Yngri en 16 ára frítt","Börn yngri en 18 ára með lögheimili í sveitarfélaginu frítt","67 ára og eldri og 75% öryrkjar frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundlaugin-skagastrond",
        website: "https://www.skagastrond.is/is/thjonusta/sundlaug",
        destination: ["Sundlaugin Skagaströnd","","5609","Sundlaugin Skagaströnd","Einbúastíg 2, 545 Skagaströnd","outdoor",false],
        retiredPriceNote: "Stakt sund fyrir fullorðna kostar 900 kr. samkvæmt gjaldskrá 2026. Börn yngri en 16 ára, börn undir 18 ára með lögheimili í sveitarfélaginu, gestir 67 ára og eldri og fólk með skráða 75% örorku fá gjaldfrjálst sund.",
      },
    ],
  },
  {
    url: "https://dalir.is/wp-content/uploads/2026/12/Gjaldskra-Ithrottamidstod-i-Budardal-2027.pdf",
    checkedAt: "2026-12-30T09:29:07.717Z",
    digest: "0b85d59dad970e2a07b5266f96b4c8a20defa32bf79a14809c2a2380221ee7f1",
    proofs: ["Gjaldskrá íþróttamiðstöðvar í Búðardal frá 1. janúar 2027","Börn byrja á að greiða 1. júní árið sem þau verða 10 ára","Sund Börn 10-18 Fullorðnir 67 ára og eldri Stakt gjald 400 kr. 1.600 750"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://dalir.is/wp-content/uploads/2026/03/Gjaldskra-ithrottamidstodvar-i-Budardal-2026.pdf","checkedAt":"2026-12-11T11:00:54.992Z","title":"Gjaldskrá íþróttamiðstöðvar í Búðardal 2026","scope":"Stakt sund 2026","prices":["Fullorðnir 1.400 ISK","Börn 10–18 ára 400 ISK","67 ára og eldri 700 ISK"],"terms":["Greiðsluskylda barna hefst 1. júní árið sem þau verða 10 ára. Sér gjaldskrá gildir um líkamsrækt og sund."]},
    offer: {"title":"Gjaldskrá íþróttamiðstöðvar í Búðardal","scope":"Stakt sund 2027","prices":["Fullorðnir 1.600 ISK","Börn 10–18 ára 400 ISK","67 ára og eldri 750 ISK"],"terms":["Greiðsluskylda barna hefst 1. júní árið sem þau verða 10 ára."]},
    venues: [
      {
        sectionId: "is-sundlaug-budardals",
        website: "https://dalir.is/ithrottamidstodin-i-budardal/",
        destination: ["Sundlaugin í Búðardal","Dalabyggð","3811","Sundlaugin í Búðardal","Miðbraut 8b, 370 Búðardalur","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.grundarfjordur.is/static/files/Gjaldskrar/2027/gjaldskra-fyrir-sundlaug-og-ithrottahus-2027.pdf",
    checkedAt: "2026-12-30T09:29:06.273Z",
    digest: "56097af3c7d325c8e550684ac8450661c6967888842edd9341cf0d1cf0ac8234",
    proofs: ["Gildir frá 1. janúar 2027 Sundlaug Grundarfjarðar Stakar sundferðir:","Börn, 9 ára og yngri … Frítt Börn, 10-17 ára … 400 kr. Fullorðnir … 1.300 kr. Ellilífeyrisþegar … 400 kr. Öryrkjar … 400 kr.","Börnum yngri en 10 ára er óheimill aðgangur að sundlauginni nema í fylgd með syndum einstaklingi, 15 ára eða eldri."],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.grundarfjordur.is/static/files/Gjaldskrar/2026/gjaldskra-fyrir-sundlaug-og-ithrottahus-2026.pdf","title":"Gjaldskrá Sundlaugar Grundarfjarðar 2026","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.200 ISK","10–17 ára 400 ISK","9 ára og yngri frítt","Ellilífeyrisþegar og öryrkjar 400 ISK"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings 15 ára eða eldri. Að hámarki tvö börn nema í fylgd foreldris eða forráðamanns."]},
    offer: {"title":"Gjaldskrá Sundlaugar Grundarfjarðar 2027","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","10–17 ára 400 ISK","9 ára og yngri frítt","Ellilífeyrisþegar og öryrkjar 400 ISK"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings 15 ára eða eldri. Að hámarki tvö börn nema í fylgd foreldris eða forráðamanns."]},
    venues: [
      {
        sectionId: "is-sundlaug-grundarfjardar",
        website: "https://www.grundarfjordur.is/is/eng/sports-leisure-activities/grundarfjordur-sports-center",
        destination: ["Sundlaug Grundarfjarðar","","3709","Sundlaug Grundarfjarðar","Borgarbraut 19, 350 Grundarfirði","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.thingeyjarsveit.is/static/files/gjaldskrar/2027/ithrottamidstodin-reykjahlid-og-sundlaug-laugum.pdf",
    checkedAt: "2026-12-30T09:29:06.179Z",
    digest: "5d62181290a7a25ad2762361b2920ae376ab96d436547857f0f7e52c119074f7",
    proofs: ["Íþróttamiðstöðin Reykjahlíð Gjaldskrá 2027","Börn 15-18 ára","Stakt gjald Single entry 1.230 kr. 610 kr.","Með kaupum á aðgangi að líkamsrækt fylgir aðgangur að pottum","Ungmenni 15-18 ára fá frítt í tækjasal séu þau í fylgd forráðamanna"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.thingeyjarsveit.is/static/files/gjaldskrar/2026/ithrottamidstodin-reykjahlid-gjaldskra-2026.pdf","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá Íþróttamiðstöðvarinnar í Reykjahlíð 2026","scope":"Stakur aðgangur að tækjasal","prices":["Fullorðnir 1.200 ISK","6–18 ára hálft gjald"],"terms":["Gjaldskrá tilgreinir frían aðgang að potti og sal fyrir börn yngri en 6 ára. Verð á stökum aðgangi að pottunum kemur ekki fram.","14–18 ára í fylgd forráðamanns fá frítt í tækjasal."]},
    offer: {"title":"Gjaldskrá Íþróttamiðstöðvarinnar í Reykjahlíð 2027","scope":"Stakur aðgangur að tækjasal","prices":["Fullorðnir 1.230 ISK","Ungmenni 15–18 ára 610 ISK"],"terms":["Aðgangur að pottum fylgir greiddum aðgangi að líkamsrækt. Ungmenni 15–18 ára í fylgd forráðamanna fá frítt í tækjasal."]},
    venues: [
      {
        sectionId: "is-ithrottamidstod-reykjahlid",
        website: "https://www.thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus",
        destination: ["Íþróttamiðstöðin í Reykjahlíð","Þingeyjarsveit","6613","Íþróttamiðstöðin í Reykjahlíð","Reykjahlíð, 660 Mývatn","indoor",false],
      },
    ],
  },
  {
    url: "https://www.thingeyjarsveit.is/static/files/gjaldskrar/2027/ithrottamidstodin-reykjahlid-og-sundlaug-laugum.pdf",
    checkedAt: "2026-12-30T09:29:06.179Z",
    digest: "5d62181290a7a25ad2762361b2920ae376ab96d436547857f0f7e52c119074f7",
    proofs: ["Sundlaugin Laugum Gjaldskrá 2027","Börn 6-18 ára","Stakt gjald Single entry 1.230 kr. 610 kr.","Börn yngri en 6 ára fá frítt í sund"],
    pdfPage: 2,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.thingeyjarsveit.is/static/files/gjaldskrar/2026/ithrottamidstodin-sundlaugin-laugum-gjaldskra-2026.pdf","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá Sundlaugarinnar á Laugum 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.200 ISK","6–18 ára 600 ISK","Yngri en 6 ára frítt"],"terms":["Gjaldskrá tilgreinir frían aðgang fyrir öryrkja og íbúa sveitarfélagsins 67 ára og eldri."]},
    offer: {"title":"Gjaldskrá Sundlaugarinnar á Laugum 2027","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.230 ISK","6–18 ára 610 ISK","Yngri en 6 ára frítt"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundlaugin-laugum",
        website: "https://sundlaugar.is/sundlaugasafn/sundlaugin-laugum/",
        destination: ["Sundlaugin á Laugum","","6613","Sundlaugin á Laugum","Laugum, 650 Laugum","outdoor",false],
      },
    ],
  },
  {
    url: "https://bakkaflot.is/gisting/",
    checkedAt: "2026-12-30T09:22:14.637Z",
    digest: "a6199f5a25e0c92322d04b78eba11e60d844e6e32191dba1e8a6f7563afc3997",
    proofs: ["Við opnum aftur 15. mars 2027","800 kr. Heitir pottar og lítil sundlaug","afnot af þeirri aðstöðu innifalin fyrir okkar gesti sem gista inni."],
    from: "2027-03-15T00:00:00Z",
    previous: {"url":"https://bakkaflot.is/gisting/","checkedAt":"2026-12-11T13:50:14.239Z","title":"Verð samkvæmt Bakkaflöt","scope":"Tjaldgestir – heitir pottar og sundlaug","prices":["800 ISK"],"terms":["Afnot innifalin fyrir gesti sem gista inni."]},
    venues: [
      {
        sectionId: "is-bakkaflot",
        destination: ["Sundlaugin á Bakkaflöt","Ferðaþjónustan Bakkaflöt","5716","Sundlaugin á Bakkaflöt","Bakkaflöt, 560 Varmahlíð","outdoor",false],
      },
    ],
  },
  {
    url: "https://hveravellir.is/pricelist/",
    checkedAt: "2026-12-30T09:22:15.399Z",
    digest: "282ed23692c5bae8aa58d5662c00852fa39147ddd8b013643bc87e09372a238c",
    proofs: ["Price list 2026","Service Fee (short stop) ISK 500 per pax includes toilets pool and showers"],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://hveravellir.is/pricelist/","checkedAt":"2026-12-11T12:57:48.394Z","title":"Verðskrá Hveravalla 2026","scope":"Aðstöðugjald dagsgesta","prices":["500 ISK á mann"],"terms":["Aðgangur að laug, sturtum og salernum er innifalinn."]},
    venues: [
      {
        sectionId: "is-hveravellir",
        destination: ["Hveravellir","Hveravellir","5613","Hveravellir","Kjölur, vegur 35","outdoor",false],
      },
    ],
  },
  {
    url: "https://laugarfell.is/hot-springs/",
    checkedAt: "2026-12-30T09:22:15.555Z",
    digest: "2341b901caef56a9c6652bc781c9ec4b6a6941fcb7311efec191c364bbf9c4ae",
    proofs: ["KIDS ISK1.900 12 years and younger","ADULTS ISK2.700 13 years and older","SENIORS ISK1.900","Entrance is included for overnight guests"],
    previous: {"url":"https://laugarfell.is/hot-springs/","checkedAt":"2026-12-11T12:57:48.394Z","title":"Verðskrá Laugarfells","scope":"Aðgangur dagsgesta að laugunum","prices":["13 ára og eldri 2.700 ISK","12 ára og yngri 1.900 ISK","Eldri borgarar 1.900 ISK"],"terms":["Gistigestir fá aðgang innifalinn."]},
    venues: [
      {
        sectionId: "is-laugarfell",
        destination: ["Laugarfell","","7505","Laugarfell","Laugarfell, 701 Egilsstöðum (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://laugarspa.is/en/badstofa",
    checkedAt: "2026-12-30T09:22:15.694Z",
    digest: "80ed403d0b6d15d5b2517b256b35a74360741f09e285352e6f1c7dc4d3bd19fb",
    proofs: ["Recovery Book a visit 12,900 ISK per person","The spa is for guests 18 and over. Booking Book online in advance","Towels and robes are provided."],
    previous: {"url":"https://laugarspa.is/en/badstofa","checkedAt":"2026-12-11T12:57:48.394Z","title":"Verð hjá Laugar Spa","scope":"Recovery – stök heimsókn","prices":["Aðgangur 12.900 ISK"],"terms":["18 ára aldurstakmark. Bókað fyrirfram. Handklæði og sloppur fylgja."]},
    venues: [
      {
        sectionId: "is-laugar-spa",
        destination: ["Laugar Spa","Laugar Spa","0000","Laugar Spa","Sundlaugavegur 30a, 105 Reykjavík","indoor",true],
      },
    ],
  },
  {
    url: "https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",
    checkedAt: "2026-12-30T09:22:10.017Z",
    digest: "c44bb2242cfe1c92fec02d37159e1a7e2068b1f42293e08a909e22fbf46ba18b",
    proofs: ["Aðgangur að heilsulindinni er 4.500 kr.","Lágmarksaldur í heilsulindina er 18 ára. Frá 08:00 - 11:00 eru börn 12 ára og eldri velkomin í fylgd með fullorðnum."],
    previous: {"url":"https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa","checkedAt":"2026-12-11T12:57:48.394Z","title":"Verð hjá Þingholti spa","scope":"Stök heimsókn","prices":["Aðgangur 4.500 ISK"],"terms":["18 ára aldurstakmark. Börn 12–17 ára í fylgd fullorðins geta komið 08:00–11:00."]},
    venues: [
      {
        sectionId: "is-thingholt-spa",
        destination: ["Þingholt Spa","Center Hotels","0000","Þingholt Spa","Þingholtsstræti 3–5, 101 Reykjavík","indoor",false],
      },
    ],
  },
  {
    url: "https://en.kef.is/kefspa",
    checkedAt: "2026-12-30T09:22:17.311Z",
    digest: "79db3298fa6b84aea03c52fe8bfc3b5f5e56723dee2114e863f09888c66503ac",
    proofs: ["Access to health and fitness. 6800 ISK Book KEF SPA & Fitness Access to health spa and health and fitness. 8800 ISK","With full access to the spa, the use of a robe, towel and indoor shoes is included"],
    previous: {"url":"https://en.kef.is/kefspa","checkedAt":"2026-12-11T12:10:22.568Z","title":"Aðgangur í KEF SPA","scope":"Stakur dagsaðgangur í heilsulind og líkamsrækt","prices":["Heilsulind og líkamsrækt 8.800 ISK"],"terms":["Innifalið eru sloppur, handklæði og inniskór. Líkamsrækt eingöngu er sérstakur 6.800 ISK miði."]},
    venues: [
      {
        sectionId: "is-kef-spa",
        destination: ["KEF SPA & Fitness","Hotel Keflavík","2000","KEF SPA & Fitness","Vatnsnesvegur 12–14, 230 Keflavík","indoor",false],
      },
    ],
  },
  {
    url: "https://hvammsvik.com/hot-springs/",
    // Native current Natural range/age/inclusions still match; a changed
    // article requires the next real scheduled download of this exact edition.
    checkedAt: "2027-01-01T20:11:57.876Z",
    digest: "ada9630feec52f265b01050fa167e91f5e3c000019425441379157b192121ad2",
    previousAlternatives: [{"url":"https://hvammsvik.com/hot-springs/","checkedAt":"2026-12-31T18:16:08.102Z","title":"Aðgangur í sjóböðin","scope":"Natural – stakur almennur aðgangur","prices":["Natural 5.900–9.900 ISK"],"terms":["Lágmarksaldur er 10 ár. Aðgangur að náttúrulaugunum og jarðhitasánu fylgir."]}],
    proofs: ["Guests must be 10 or older to use the hot springs.","Natural Price Range:5.900 - 9.900 ISK","Unlimited access to all our natural hot springs and geothermal sauna"],
    previous: {"url":"https://hvammsvik.com/hot-springs/","checkedAt":"2026-12-11T12:10:22.568Z","title":"Aðgangur í sjóböðin","scope":"Natural – stakur almennur aðgangur","prices":["Natural 5.900–9.900 ISK"],"terms":["Verð fer eftir komu. Aðgangur að átta sjóböðum og jarðhitasánu fylgir. Classic og Comfort eru aðrir pakkar."]},
    offer: {"title":"Aðgangur í sjóböðin","scope":"Natural – stakur almennur aðgangur","prices":["Natural 5.900–9.900 ISK"],"terms":["Lágmarksaldur er 10 ár. Aðgangur að náttúrulaugunum og jarðhitasánu fylgir."]},
    venues: [
      {
        sectionId: "is-hvammsvik",
        website: "https://hvammsvik.com/",
        destination: ["Sjóböðin í Hvammsvík","","1606","Sjóböðin í Hvammsvík","Hvammsvík, 276 Mosfellsbæ","outdoor",false],
      },
    ],
  },
  {
    url: "https://reykjabod.is/",
    checkedAt: "2026-12-30T09:22:10.475Z",
    digest: "6ef11f5c5d7e20530a9dc9a280f5db3d7ea29533a0bd1e2eed79c16f0a9e8355",
    until: "2027-01-02T03:43:10.892Z", // Exact current operator package prices supersede this edition.
    proofs: ["Classic admission Hot Springs Pass","Price from 8,900 ISK Find out more Signature admission Hot Springs & Bathhouse Pass","Price from 16,900 ISK"],
    previous: {"url":"https://reykjabod.is/","checkedAt":"2026-12-11T12:10:22.568Z","title":"Aðgangur í Reykjaböð","scope":"Stakur almennur Hot Springs Pass","prices":["Classic frá 8.900 ISK"],"terms":["Signature með Bathhouse er sérpakki frá 16.900 ISK, bundinn við 18 ára og eldri."]},
    offer: {"title":"Aðgangur í Reykjaböð","scope":"Stakur almennur Hot Springs Pass","prices":["Classic frá 8.900 ISK"],"terms":["Signature með Bathhouse er sérpakki frá 16.900 ISK."]},
    venues: [
      {
        sectionId: "is-reykjabod",
        destination: ["Reykjaböð","Reykjaböð","8717","Reykjaböð","Reykjadalur, 810 Hveragerði","mixed",false],
      },
    ],
  },
  {
    url: "https://reykjabod.is/is/journal/article1",
    checkedAt: "2026-12-30T09:22:16.298Z",
    digest: "2aceb5fe280d6d20db44b0f0ed9f351ed1615c9350f63044bde0c8556e644b6a",
    proofs: ["Cost: free to bathe; you pay for parking at the trailhead"],
    previous: {"url":"https://reykjabod.is/is/journal/article1","checkedAt":"2026-12-11T11:13:40.157Z","title":"Aðgangur að baðsvæði í Reykjadal","prices":["Ókeypis aðgangur að ánni"],"terms":["Greitt er sérstaklega fyrir bílastæði við gönguleiðina."]},
    offer: {"title":"Aðgangur að baðsvæði í Reykjadal","scope":"Böð í ánni","prices":["Ókeypis aðgangur að ánni"],"terms":["Greitt er sérstaklega fyrir bílastæði við gönguleiðina."]},
    venues: [
      {
        sectionId: "is-reykjadalslaug",
        website: "https://www.olfus.is/is/mannlif/gestir-og-gangandi/ahugaverdir-stadir/reykjadalur",
        destination: ["Reykjadalur – baðsvæðið í Reykjadalsá","","8717","Reykjadalur – baðsvæðið í Reykjadalsá","Klambragil, Reykjadalur, Ölfus","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa",
    checkedAt: "2026-12-30T09:22:11.614Z",
    digest: "8ee76bc4c86be7f57a3b211ed325c92d595a0f660618ae0c48e662dea01be153",
    until: "2027-01-01T18:01:06.605Z", // Exact current operator receipt supersedes this article edition.
    proofs: ["Aðgangur kostar 5.900 kr. á mann.","Bóka þarf aðgang að heilsulindinni með a.m.k. 24 klst. fyrirvara.","Aðgangur er innifalið með aðgangi að heilsulindinni."],
    previous: {"url":"https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa","checkedAt":"2026-12-11T12:57:48.394Z","title":"Verð hjá Granda spa","scope":"Stök heimsókn","prices":["Aðgangur 5.900 ISK"],"terms":["Aðgangur að tækjasal er innifalinn. Bóka þarf með að minnsta kosti 24 klst. fyrirvara."]},
    venues: [
      {
        sectionId: "is-grandi-spa",
        website: "https://www.centerhotels.com/is/spa",
        destination: ["Grandi Spa","Center Hotels","0000","Grandi Spa","Seljavegur 2, 101 Reykjavík","indoor",true],
      },
    ],
  },
  {
    url: "https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa",
    checkedAt: "2026-12-30T09:22:13.180Z",
    digest: "b92fe2be3bb91c0109a147e160a10375d1feaea3b4ae4849a7604835f106b2df",
    until: "2027-01-02T03:36:17.878Z", // Exact current operator receipt supersedes this article edition.
    proofs: ["Við komu fá gestir afhent handklæði, baðsloppa og inniskó.","það kostar 4.700 kr. á mann.","Bóka þarf aðgang að spainu með a.m.k. 24 tíma fyrirvara.","5 manna hóp eða fleiri er á 4.000 kr. á mann."],
    previous: {"url":"https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa","checkedAt":"2026-12-11T11:00:54.992Z","title":"Miðgarður Spa","scope":"Stakur aðgangur að heilsulind","prices":["Stakur aðgangur 4.700 ISK","Hópar 5+ 4.000 ISK á mann"],"terms":["Handklæði, baðsloppur og inniskór innifalin. Bóka þarf með að minnsta kosti 24 tíma fyrirvara."]},
    venues: [
      {
        sectionId: "is-midgardur-spa",
        website: "https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
        destination: ["Miðgarður Spa","Center Hotels","0000","Miðgarður Spa","Laugavegur 120, 105 Reykjavík","mixed",true],
      },
    ],
  },
  {
    url: "https://www.forestlagoon.is/is",
    checkedAt: "2026-12-30T09:22:17.477Z",
    digest: "c12244b3e89dbd69d21dc53bfd4ccbf72b90ea70713b126765d75409135a4a76",
    proofs: ["Handklæði eru ekki innifalin í verði en hægt að leigja þau fyrir 1.400 kr. Hlýja 7,490 ISK","Börn á aldrinum 13 - 15 ára 3,790 ISK Börn á aldrinum 6 - 12 ára (Síðasti bókunartími 18:30) 3,790 ISK Börn 5 ára og yngri (Síðasti bókunartími 18:30) Free"],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.forestlagoon.is/is","checkedAt":"2026-12-11T11:56:00.575Z","title":"Aðgangur í Skógarböðin","scope":"Warm – stakur almennur aðgangur","prices":["Warm 7.490 ISK","Handklæðaleiga 1.400 ISK","Börn 6–15 ára 3.790 ISK","Börn 5 ára og yngri ókeypis"],"terms":["Calm og Delight eru aðrir pakkar. Tímabókaður miði tryggir aðeins aðgang á tilteknum tíma.","Síðasti bókunartími 18:30 fyrir börn 12 ára og yngri samkvæmt verðskrá."]},
    offer: {"title":"Aðgangur í Skógarböðin","scope":"Hlýja – stakur almennur aðgangur 2026","prices":["Hlýja 7.490 ISK","Handklæðaleiga 1.400 ISK","Börn 6–15 ára 3.790 ISK","Börn 5 ára og yngri ókeypis"],"terms":["Síðasti bókunartími er 18:30 fyrir börn 12 ára og yngri."]},
    venues: [
      {
        sectionId: "is-skogarbod",
        website: "https://www.forestlagoon.is/",
        destination: ["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false],
      },
    ],
  },
  {
    url: "https://www.krauma.is/en",
    checkedAt: "2026-12-30T09:22:18.655Z",
    digest: "37b42e7517edf4233d30ee4bc422a5bccafaa01704c7c3700f9d2e5b514bf8c4",
    proofs: ["CHILDREN 0-12 years 500 kr. TEENS 13-16 years 4.160 kr. ADULTS 17 years and older 7.900 kr. Seniors (67+) (67+) 5.790 kr. Disabled 5.790 kr."],
    previous: {"url":"https://www.krauma.is/en","checkedAt":"2026-12-11T10:43:03.490Z","title":"Gjaldskrá Krauma","scope":"Stakur aðgangur að náttúrulaugum","prices":["Fullorðnir 17+ 7.900 ISK","Unglingar 13–16 ára 4.160 ISK","Börn 0–12 ára 500 ISK","Eldri 67+ og fatlaðir 5.790 ISK"],"terms":[]},
    venues: [
      {
        sectionId: "is-krauma",
        website: "https://www.krauma.is/",
        destination: ["Krauma","","3609","Krauma","Deildartungu 3, 320 Reykholti","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.west.is/en/moya/news/the-full-guide-to-west-icelands-pools",
    checkedAt: "2026-12-30T09:22:19.269Z",
    digest: "e8c4a330fbeab0105c411b9e4f39f885cc142ad67e9b4aa5b50f7a46c8ca1dfe",
    proofs: ["Guðrúnarlaug – Dalir Region","Today visitors can dip into this natural pool free of charge"],
    previous: {"url":"https://www.west.is/en/moya/news/the-full-guide-to-west-icelands-pools","checkedAt":"2026-12-11T11:13:40.157Z","title":"Aðgangur að Guðrúnarlaug","prices":["Ókeypis aðgangur"],"terms":[]},
    offer: {"title":"Aðgangur að Guðrúnarlaug","scope":"Aðgangur að lauginni","prices":["Ókeypis aðgangur"],"terms":[]},
    venues: [
      {
        sectionId: "is-gudrunarlaug",
        website: "https://www.west.is/en/place/gudrunarlaug",
        destination: ["Guðrúnarlaug","","3811","Guðrúnarlaug","Laugar í Sælingsdal, 371 Búðardalur","outdoor",false],
      },
    ],
  },
  {
    url: "https://glacierworld.is/",
    checkedAt: "2026-12-30T09:27:48.073Z",
    digest: "3bb21eb69ca3fbbaf356df08eafc7e320ed665bd766207ba76294abae5c50c0f",
    proofs: ["staying at our accommodation) can use it free of charge. The hot tubs are also open for public and the price is 4900 ISK pr. person."],
    previous: {"url":"https://glacierworld.is/#baths","checkedAt":"2026-12-11T11:07:39.867Z","title":"Glacier World Hoffellsböð","scope":"Stakur aðgangur að böðunum","prices":["Dagsgestir 4.900 ISK á mann"],"terms":["Frítt fyrir næturgesti Glacier World."]},
    venues: [
      {
        sectionId: "is-hoffellsbod",
        website: "https://glacierworld.is/#baths",
        destination: ["Hoffellsböð","Glacier World","8401","Hoffellsböð","Hoffelli II b, 781 Hornafjörður","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.hraunsnef.is/nature-baths",
    checkedAt: "2026-12-30T09:30:19.549Z",
    digest: "e9c62b2a839bc0a84549de07b8c2adaafbd9bb3603c6daa74dee1c6bcec2d527",
    proofs: ["Fullorðnir 4.900 kr Börn (3–12 ára) 3.500 kr Ungbörn (0–2 ára) FRÍTT Gestir hótelsins fá 20% afslátt af aðgangseyri."],
    from: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.hraunsnef.is/nature-baths","title":"Aðgangsverð","scope":"Náttúruböð","prices":["Fullorðnir 4.900 ISK","Börn 3–12 ára 3.500 ISK","Börn 0–2 ára ókeypis"],"terms":["Hótelgestir fá 20% afslátt."],"checkedAt":"2026-12-30T03:46:41.806Z"},
    venues: [
      {
        sectionId: "is-hraunsnef-natturubod",
        destination: ["Hraunsnef Náttúruböð","Hraunsnef Sveitahótel","3609","Hraunsnef Náttúruböð","Hraunsnef, 311 Borgarnes","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.fjorubodin.is/hauganes-beach",
    checkedAt: "2026-12-30T09:30:19.392Z",
    digest: "66b2bfa6d8b637906d9525932d91faa6e20dd4bb6c7b24222a9f45a619304ee2",
    proofs: ["Your access is valid for the day of your visit. Adults 13 years and older, day pass. 2.800 ISK","Kids 6-12 years, under 6 get free access. 1000 ISK"],
    from: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.fjorubodin.is/hauganes-beach","title":"Day pass","scope":"Hauganes Beach Baths","prices":["Ages 13 and older 2,800 ISK","Ages 6–12 1,000 ISK","Under 6 free"],"terms":["Valid on the day of your visit."],"checkedAt":"2026-12-30T03:46:41.806Z"},
    venues: [
      {
        sectionId: "is-fjorubodin",
        destination: ["Fjöruböðin á Hauganesi","Ektaböð","6400","Fjöruböðin á Hauganesi","Hauganes, 621 Dalvík","outdoor",false],
      },
    ],
  },
  {
    url: "https://hraunborgircamping.is/sundlaug/",
    checkedAt: "2026-12-30T09:30:22.382Z",
    digest: "a92edc1145d1e9a36466d83af3768a2f7efc751695cf2dfb5d9287565cefe067",
    proofs: ["Miðinn gildir allan valinn dag innan opnunartíma. Fullorðnir 1.800 kr. · Börn 7–14 ára 900 kr. · Börn 6 ára og yngri ókeypis."],
    from: "2026-12-31T00:00:00Z",
    previous: {"url":"https://hraunborgircamping.is/sundlaug/","title":"Dagsmiði","scope":"Sundlaug","prices":["Fullorðnir 1.800 ISK","Börn 7–14 ára 900 ISK","Börn 6 ára og yngri ókeypis"],"terms":["Miðinn gildir á völdum degi innan opnunartíma."],"checkedAt":"2026-12-30T03:46:41.806Z"},
    venues: [
      {
        sectionId: "is-hraunborgir",
        destination: ["Hraunborgir","","8719","Hraunborgir","Hraunborgum, 805 Selfossi (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://hrunalaug.is/",
    checkedAt: "2026-12-30T09:22:13.948Z",
    digest: "0e3fea8ce160b26262c593c5292c30dcc40bcab2b329edf8befa0921bbfaf157",
    proofs: ["Every visit has a time limit of 1 hour and 30 minutes.","Price List Before 14:00 After 14:00 Adult 3.000.- 3.500.- Age 11–15 2.000.- 2.500.- Seniors and guests with disabilities 2.500.- 3.000.- Age 10 and under Free Free","We do not have a booking system yet."],
    from: "2026-12-31T00:00:00Z",
    previous: {"url":"https://hrunalaug.is/","title":"Admission","scope":"90 minutes maximum","prices":["Adult 3,000 ISK before 14:00, 3,500 ISK after 14:00","Ages 11–15 2,000 ISK before 14:00, 2,500 ISK after 14:00","Seniors and guests with disabilities 2,500 ISK before 14:00, 3,000 ISK after 14:00","Ages 10 and under free with an adult"],"terms":["No advance booking. There may be a wait when the baths are full."],"checkedAt":"2026-12-27T01:46:05.288Z"},
    venues: [
      {
        sectionId: "is-hrunalaug",
        destination: ["Hrunalaug","Hrunalaug","8710","Hrunalaug","Ás, Hrunamannahreppur, 845 Flúðir","outdoor",false],
      },
    ],
  },
  {
    url: "https://secretlagoon.is/",
    checkedAt: "2027-01-01T05:55:50.282Z",
    digest: "2d14ebe5c67e102ce0f583211c3acc9de728474dce379d319e164ab3aab40fe8",
    proofs: ["Adults 15 years old or older kr. 4750", "Children 14 years old or younger kr. 280 Book *max 3 children per 1 parent Seniors 67+ and people with disabilities kr. 3470 Book *discount valid ONLY with current ID"],
    from: "2027-01-01T05:55:50.282Z",
    previous: {"url":"https://secretlagoon.is/","title":"Admission","scope":"Secret Lagoon","prices":["Ages 15 and older 4,500 ISK","Ages 14 and younger 260 ISK","Seniors 67+ and people with disabilities 3,300 ISK with current ID"],"terms":["Maximum three children per parent. Advance booking recommended."],"checkedAt":"2026-12-23T11:16:34.552Z"},
    offer: {"title":"Admission","scope":"Secret Lagoon","prices":["Ages 15 and older 4,750 ISK","Ages 14 and younger 280 ISK","Seniors 67+ and people with disabilities 3,470 ISK with current ID"],"terms":["Maximum three children per parent. Advance booking recommended."]},
    venues: [{
      sectionId: "is-secret-lagoon",
      destination: ["Secret Lagoon","","8710","Secret Lagoon","Hvammsvegi, 845 Flúðum","outdoor",false],
    }],
  },
  {
    url: "https://secretlagoon.is/",
    checkedAt: "2026-12-30T09:22:15.382Z",
    until: "2027-01-01T05:55:50.282Z",
    digest: "e87e9aaeaf7fe4cf2cc0dab09f4b88b866c8458f537c5a9e04cdf74ccc229b13",
    proofs: ["Adults 15 years old or older kr. 4500","Children 14 years old or younger kr. 260 Book *max 3 children per 1 parent Seniors 67+ and people with disabilities kr. 3300 Book *discount valid ONLY with current ID"],
    from: "2026-12-31T00:00:00Z",
    previous: {"url":"https://secretlagoon.is/","title":"Admission","scope":"Secret Lagoon","prices":["Ages 15 and older 4,500 ISK","Ages 14 and younger 260 ISK","Seniors 67+ and people with disabilities 3,300 ISK with current ID"],"terms":["Maximum three children per parent. Advance booking recommended."],"checkedAt":"2026-12-23T11:16:34.552Z"},
    venues: [
      {
        sectionId: "is-secret-lagoon",
        destination: ["Secret Lagoon","","8710","Secret Lagoon","Hvammsvegi, 845 Flúðum","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti",
    checkedAt: "2026-12-30T09:23:56.124Z",
    digest: "87ee961241b61f44182910a8ffbe83d95edf1def2d188b3718234bd4a7688d96",
    proofs: ["Skeiðalaug var tekin í notkun 1975 og er staðsett í Brautarholti","Aðgangseyrir í laugina er 3000 kr. Aðgangseyrir fyrir 11 - 18 ára er 500 kr. Aðgangseyrir fyrir 67+: 1500 kr Aðgangseyrir fyrir öryrkja: 1500 kr","Öll börn, 10 ára og yngri fá frían aðgang að Skeiðalaug."],
    from: "2027-01-01T00:00:00Z",
    previous: {"url":"https://www.skeidgnup.is/static/one/attachments/02_skeidalaug-verdskra-2026.pdf","checkedAt":"2026-12-11T13:57:43.280Z","title":"Gjaldskrá Skeiðalaugar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 3.000 ISK","11–18 ára 500 ISK","0–10 ára frítt","67 ára og eldri og öryrkjar 1.500 ISK"],"terms":["Sturta án sundferðar kostar 500 ISK. Aðgangur að líkamsrækt fylgir árskorti."]},
    offer: {"title":"Gjaldskrá Skeiðalaugar","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 3.000 ISK","11–18 ára 500 ISK","0–10 ára frítt","67 ára og eldri og öryrkjar 1.500 ISK"],"terms":["Sturta án sundferðar kostar 500 ISK. Aðgangur að líkamsrækt fylgir árskorti."]},
    venues: [
      {
        sectionId: "is-skeidalaug",
        website: "https://laug.is/laug/skeidalaug",
        destination: ["Skeiðalaug Brautarholti","","8720","Skeiðalaug Brautarholti","Brautarholti, 804 Selfossi (dreifbýli)","mixed",false],
      },
    ],
  },
  {
    url: "https://www.grindavik.is/gjaldskra",
    checkedAt: "2026-12-30T09:39:00.576Z",
    digest: "7f3fd7aae5b6d1a4712d95640068549a25fd506e1e8a0362c1ad34f5a1164dce",
    proofs: ["Sundlaug Stakt gjald barna 10 - 18 ára 400 kr. Stakt gjald fullorðinna 1.500 kr.","Aldraðir og öryrkjar 270 kr.","Leiga á handklæðum 900 kr. Leiga á sundfatnaði 900 kr."],
    previous: {"url":"https://www.grindavik.is/gjaldskra","title":"Gjaldskrá sundlaugar Grindavíkur","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.500 ISK","10–18 ára 400 ISK","Eldri borgarar og öryrkjar 270 ISK"],"terms":["Valfrjáls handklæða- eða sundfataleiga 900 ISK hvort."]},
    venues: [
      {
        sectionId: "is-sundlaug-grindavikur",
        website: "https://www.grindavik.is/sundlaug",
        destination: ["Sundlaug Grindavíkur","","2300","Sundlaug Grindavíkur","Austurvegi 1, 240 Grindavík","outdoor",false],
      },
    ],
  },
  {
    // Approved by Árborg municipal council on 2 December 2026; the
    // attached official tariff is explicitly effective on 1 January 2027.
    url: "https://ibuagatt.arborg.is/meetingsearch/displaydocument.aspx?filename=Gjaldskr%C3%A1+Sundlauga+%C3%81rborgar+fr%C3%A1+1.jan+2027.pdf&itemid=4v9uP7Sz4USxyaiNrLLKbw&meetingid=2LcvdXW2WUufGSZFKXcZTg1",
    checkedAt: "2026-12-31T05:42:00.000Z",
    digest: "59735755866a62e15b417bafbacc052cdf667885d30967766196cfd25153adad",
    proofs: ["Gjaldskrá Sundlauga Árborgar 2027 Gildir frá 1. janúar 2027","Fullorðnir (18-66 ára) Stakt skipti 1.940 kr.","Börn (yngri en 10 ára, miðast við 1. júní) 0 kr. Stakt skipti - börn (10-17 ára) 365 kr.","67 ára og eldri Stakt skipti 500 kr.","Öryrkjar fá frían aðgang gegn framvísun skírteinis"],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss","checkedAt":"2026-12-11T10:55:40.296Z","title":"Gjaldskrá sundlauga Árborgar 2026","scope":"Stakt sund 2026","prices":["Fullorðnir 1.900 ISK","Börn 10–17 ára 360 ISK","67 ára og eldri 490 ISK","Börn yngri en 10 ára ókeypis"],"terms":["Aldursmörk yngri barna miðast við 1. júní. Öryrkjar fá frítt gegn framvísun korts."]},
    offer: {"title":"Gjaldskrá sundlauga Árborgar 2027","scope":"Stakt sund 2027","prices":["Fullorðnir 18–66 ára 1.940 ISK","Börn 10–17 ára 365 ISK","67 ára og eldri 500 ISK","Börn yngri en 10 ára ókeypis"],"terms":["Aldursmörk yngri barna miðast við 1. júní. Öryrkjar fá frían aðgang gegn framvísun skírteinis."]},
    venues: [
      {
        sectionId: "is-sundholl-selfoss",
        website: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss",
        destination: ["Sundhöll Selfoss","","8200","Sundhöll Selfoss","Tryggvagötu 15, 800 Selfossi","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-stokkseyri",
        website: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
        destination: ["Sundlaugin Stokkseyri","","8200","Sundlaugin Stokkseyri","Stjörnusteinum 1a, 825 Stokkseyri","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss",
    checkedAt: "2026-12-30T09:22:17.240Z",
    digest: "c1894bad9b0a63150e8d3a76789da22d8e4f3df41799385ffebba1f98bed6d03",
    proofs: ["Gjaldskrá sundlauga Árborgar 2026 Fullorðnir 2026 Stakt skipti 1.900 kr.","Börn (yngri en 10 ára, miðast við 1. júní) 0 kr. Stakt skipti - börn (10 - 17 ára) 360 kr.","67 ára og eldri 490 kr.","Öryrkjar fá frían aðgang gegn framvísun korts"],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss","checkedAt":"2026-12-11T10:55:40.296Z","title":"Gjaldskrá sundlauga Árborgar 2026","scope":"Stakt sund 2026","prices":["Fullorðnir 1.900 ISK","Börn 10–17 ára 360 ISK","67 ára og eldri 490 ISK","Börn yngri en 10 ára ókeypis"],"terms":["Aldursmörk yngri barna miðast við 1. júní. Öryrkjar fá frítt gegn framvísun korts."]},
    venues: [
      {
        sectionId: "is-sundholl-selfoss",
        destination: ["Sundhöll Selfoss","","8200","Sundhöll Selfoss","Tryggvagötu 15, 800 Selfossi","mixed",false],
      },
      {
        sectionId: "is-sundlaugin-stokkseyri",
        website: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
        destination: ["Sundlaugin Stokkseyri","","8200","Sundlaugin Stokkseyri","Stjörnusteinum 1a, 825 Stokkseyri","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.blaskogabyggd.is/static/files/pdf/2025/12/gjaldskra-ithrottamidstodva-2026.pdf",
    checkedAt: "2026-12-30T09:22:16.958Z",
    digest: "5d5c0034cbd4bc32f7ef7a200b3173c4db68b75e6e1d3e3a569b56d1e42374d7",
    proofs: ["Gjaldskrár fyrir íþróttamannvirki í Bláskógabyggð: 2026 Sund: Fullorðnir sund 1.250 Börn sund 600","Eldriborgarar og öryrkjar fá frítt, svo og börn til 1. júní á því ári sem þau verða 10 ára.","Börn eru 10-16 ára, frítt er fyrir yngri börn."],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.blaskogabyggd.is/static/files/pdf/2025/12/gjaldskra-ithrottamidstodva-2026.pdf","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá íþróttamannvirkja Bláskógabyggðar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.250 ISK","Börn 600 ISK","Eldri borgarar og öryrkjar fá frítt"],"terms":["Frítt fyrir börn til 1. júní árið sem þau verða 10 ára. Gjaldskrá miðar barnagjald við 10–16 ára."]},
    venues: [
      {
        sectionId: "is-sundlaugin-laugarvatni",
        website: "https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1",
        destination: ["Sundlaugin Laugarvatni","","8721","Sundlaugin Laugarvatni","Hverabraut 2, 840 Laugarvatni","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur",
    checkedAt: "2026-12-30T09:22:17.078Z",
    digest: "216d511ee637e379c48b2bfb91910cf937f9b7e01c7a80b4512ad1fc8b443c51",
    proofs: ["Sundlaug 2025 2026 Fullorðnir stök skipti 1200 1400 Öryrkjar og ellilífeyrisþegar stök skipti 500 500","Börn 6-18 ára stök skipti 500 500","Leiga á sundfatnaði eða handklæði 1000 1000","Börn að 18 ára aldri fá frían aðgang að sundi gegn framvísun þjónustukorts."],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur","checkedAt":"2026-12-11T11:56:00.575Z","title":"Gjaldskrá sundlaugar Dalvíkur 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.400 ISK","Börn 6–18 ára 500 ISK","Örorku- og ellilífeyrisþegar 500 ISK","Leiga á sundfötum eða handklæði 1.000 ISK"],"terms":["Börn undir 18 ára með þjónustukort sveitarfélagsins fá frítt í sund."]},
    venues: [
      {
        sectionId: "is-sundlaug-dalvikur",
        destination: ["Sundlaug Dalvíkur","","6400","Sundlaug Dalvíkur","Svarfaðarbraut 34, 620 Dalvík","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.esveit.is/eyjafjardarsveit/mannlif/ithrottir-og-utivist/sundlaug-eyjafjardarsveitar",
    checkedAt: "2026-12-30T09:22:17.258Z",
    digest: "3242ac88bbe67f0b83e9df485ffe3968e21ab4e2a8b8d426dc75e338668a7d42",
    proofs: ["Gjaldskrá fyrir sund og líkamsrækt 2026 Fullorðnir Eitt skipti - 1.100 kr.","Börn 6-17 ára Eitt skipti - 350 kr.","Eldri borgarar 67+ Eitt skipti - 500 kr."],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.esveit.is/eyjafjardarsveit/mannlif/ithrottir-og-utivist/sundlaug-eyjafjardarsveitar","checkedAt":"2026-12-11T10:43:03.490Z","title":"Gjaldskrá fyrir sund og líkamsrækt","scope":"Stakt sund 2026","prices":["Fullorðnir 1.100 ISK","Börn 6–17 ára 350 ISK","Eldri borgarar 67+ 500 ISK"],"terms":[]},
    venues: [
      {
        sectionId: "is-sundlaugin-hrafnagili",
        website: "https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
        destination: ["Sundlaugin Hrafnagili","","6513","Sundlaugin Hrafnagili","Skólatröð 1, 605 Akureyri (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.fjallabyggd.is/static/research/files/1770904480-gjaldskra-ithrottamidstodvar-2026.pdf",
    checkedAt: "2026-12-30T09:22:17.391Z",
    digest: "1b4b86e4c7ad11cbe601c371687406acfff6cf65c4f0d3c0bfbbdd966ab050ac",
    proofs: ["Íþróttamiðstöðvar Fjallabyggðar Gjaldskrá frá 1. janúar 2026 Sund fullorðnir Tækjasalur - Stakt gjald kr. 1.090","Sund 67 ára+ og öryrkjar Tækjasalur nemar, 67 ára + og öryrkjar - Stakt gjald kr. 520","Sund börn Íþróttasalur (klst.) - Stakt gjald kr. 520","Með keyptum aðgangi að líkamsrækt fylgir aðgangur að sundlaug."],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.fjallabyggd.is/static/research/files/1770904480-gjaldskra-ithrottamidstodvar-2026.pdf","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá íþróttamiðstöðva Fjallabyggðar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.090 ISK","Börn 520 ISK","Gestir 67 ára og eldri og öryrkjar 520 ISK"],"terms":["Aðgangur að tækjasal hefur sérgjald og innifelur sund."]},
    venues: [
      {
        sectionId: "is-sundlaug-olafsfjardar",
        website: "https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar",
        destination: ["Sundlaug Ólafsfjarðar","","6250","Sundlaug Ólafsfjarðar","Tjarnarstíg 1, 625 Ólafsfirði","outdoor",false],
      },
      {
        sectionId: "is-sundlaug-siglufjardar",
        website: "https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar",
        destination: ["Sundlaug Siglufjarðar","","6250","Sundlaug Siglufjarðar","Hvanneyrarbraut 52, 580 Siglufirði","mixed",false],
      },
    ],
  },
  {
    url: "https://www.fludir.is/static/files/Fjarmal/Gjaldskrar/2026/ithrottamannvirki-gjaldskrar-20262.pdf",
    checkedAt: "2026-12-30T09:22:17.534Z",
    digest: "4ffe9828b116cd91e1642d9eac945b0f35be648b6ab1c7bcc6eb58c7be307879",
    proofs: ["Gjaldskrá íþróttamannvirkja Hrunamannahrepps árið 2026 Sundlaug Fullorðnir 18-66 ára 1.400","Börn 10-17 ára 650 Börn á grunnskólaaldri búsett í Hrunamannahreppi Gjaldfrjálst","67 ára og eldri sem og öryrkjar óháð búsetu. Gjaldfrjálst"],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.fludir.is/static/files/Fjarmal/Gjaldskrar/2026/ithrottamannvirki-gjaldskrar-20262.pdf","title":"Gjaldskrá íþróttamannvirkja Hrunamannahrepps 2026","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["18–66 ára 1.400 ISK","10–17 ára 650 ISK","67 ára og eldri og öryrkjar frítt"],"terms":["Grunnskólabörn búsett í Hrunamannahreppi fá frítt samkvæmt gjaldskrá."]},
    venues: [
      {
        sectionId: "is-sundlaugin-a-fludum",
        website: "https://www.fludir.is/is/thjonusta/ithrottir-og-utivist/ithrottamannvirki/sundlaug",
        destination: ["Sundlaugin á Flúðum","","8710","Sundlaugin á Flúðum","Flúðum, 846 Flúðum (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    // Council approved the unchanged 2027 tariff at meeting 627 (2 December 2026).
    // https://www.gogg.is/is/stjornsysla/fundargerdir/sveitarstjorn/955
    url: "https://www.gogg.is/static/one/attachments/627.-fundur-mal-nr-3-e-gjaldskra_ithrottamidstod_2027.pdf",
    checkedAt: "2026-12-31T10:22:17.564Z",
    digest: "68a35f28dbe25710f91e41f89019aafa40c1f5df7a795560366924b8f7083e97",
    proofs: ["ÍÞRÓTTAMIÐSTÖÐIN BORG GJALDSKRÁ 2027 FULLORÐNIR · 18 – 67 ÁRA Stakt gjald 1.500 kr.","BÖRN OG UNGMENNI 0 – 9 ára Frítt* Stakt gjald · 10 – 17 ára 500 kr.*","ELDRI BORGARAR · 67+ Stakt gjald 350 kr.","ÖRYRKJAR Aðgangur Frítt","Leiga á sundfötum / handklæði (hvort um sig) 800 kr."],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.gogg.is/static/one/attachments/609.-fundur-mal-nr.-02-gjaldskra-ithrottamidstodvarinnar-borg-2026-04.02.2026.pdf","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá Íþróttamiðstöðvarinnar Borg 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.500 ISK","10–17 ára 500 ISK","0–9 ára frítt","67 ára og eldri 350 ISK","Öryrkjar frítt"],"terms":["Gjaldskrá setur sund, ræktarsal og íþróttasal í sama flokk. Aldurstakmark í ræktarsal er 14 ár á almanaksárinu."]},
    offer: {"title":"Gjaldskrá Íþróttamiðstöðvarinnar Borg 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Fullorðnir 1.500 ISK","10–17 ára 500 ISK","0–9 ára frítt","67 ára og eldri 350 ISK","Öryrkjar frítt"],"terms":["Gjaldskrá skarast við 67 ára aldur (fullorðnir eru merktir 18–67 ára og eldri borgarar 67+); staðfestið við afgreiðslu ef þið eruð 67 ára.","Valfrjáls handklæða- eða sundfataleiga 800 ISK hvort."]},
    venues: [
      {
        sectionId: "is-sundlaugin-borg",
        website: "https://www.gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug",
        destination: ["Sundlaugin Borg","","8719","Sundlaugin Borg","Borg, 805 Selfossi (dreifbýli)","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.klaustur.is/static/files/Ymislegt/ska_200126_gjaldskra-.pdf",
    checkedAt: "2026-12-30T09:22:18.046Z",
    digest: "fc4de266deb07a3461aa8399f09d5ccffbfbcaf825c3ab2c54cd75b37ba2f6e4",
    proofs: ["Deild Flokkur 2026 verð Sundlaug Fullorðnir – Stakt gjald 2.000","Sundlaug Börn (5–15 ára) – Stakt gjald 390","Sundlaug Aldraðir / Öryrkjar – Stakt gjald 590","Sund&rækt Fullorðnir – Stakt gjald 3.250"],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.klaustur.is/static/files/Ymislegt/ska_200126_gjaldskra-.pdf","title":"Gjaldskrá Íþróttamiðstöðvarinnar 2026","checkedAt":"2026-12-11T13:19:08.578Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 2.000 ISK","5–15 ára 390 ISK","Eldri borgarar og öryrkjar 590 ISK"],"terms":["Stakur miði í sund og tækjasal saman kostar 3.250 ISK."]},
    venues: [
      {
        sectionId: "is-sundlaugin-kirkjubaejarklaustri",
        website: "https://www.klaustur.is/is/ibuar/heilsa-og-fristundir/ithrottamidstodin-kirkjubaejarklaustri",
        destination: ["Sundlaugin Kirkjubæjarklaustri","","8509","Sundlaugin Kirkjubæjarklaustri","Klausturvegi 4, 880 Kirkjubæjarklaustri","indoor",false],
      },
    ],
  },
  {
    url: "https://www.langanesbyggd.is/static/files/Gjaldskrar/2026/gjaldskra-vers-2026.pdf",
    checkedAt: "2026-12-30T09:22:18.453Z",
    digest: "f3a578193a7dc677e48b408b20d6998fb24f37f9a5ce01e8168606809623d8f3",
    proofs: ["Verðskrá í sund Fullorðnir 18 ára og eldri Stakur tími … kr. 1.200","Börn/unglingar 6-18 ára (frítt fyrir 5 ára og yngri) Stakur tími barna … kr. 450","(sund og gufa innifalið á opnunartíma sundlaugar) Stakur tími … kr. 2.700"],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.langanesbyggd.is/static/files/Gjaldskrar/2026/gjaldskra-vers-2026.pdf","title":"Gjaldskrá sundlaugar í Veri 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.200 ISK","Barnagjald 450 ISK","5 ára og yngri frítt"],"terms":["Gjaldskrá setur 18 ára gesti í báða aldursflokka. Stakur tími í líkamsrækt með sundi og gufu kostar 2.700 ISK."]},
    venues: [
      {
        sectionId: "is-sundlaugin-thorshofn",
        website: "https://www.langanesbyggd.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki",
        destination: ["Sundlaugin Þórshöfn","","6710","Sundlaugin Þórshöfn","Langanesvegi 18b, 680 Þórshöfn","indoor",false],
      },
    ],
  },
  {
    url: "https://www.olfus.is/static/files/Stjornsysla/Gjaldskrar/2026/sundlaug-og-ithrottahus.pdf",
    checkedAt: "2026-12-30T09:22:18.532Z",
    digest: "3cd1f7cea3088b6d00676b90205bfa7c97e1b479b1db58d3074c07ba5baedca9",
    proofs: ["Gjaldskrár Sveitarfélagsins Ölfuss fyrir árið 2026 Gjaldskrá sundlaugar 2026 Fullorðnir stakt gjald kr. 1.345","Börn að 18 ára aldri með lögheimili í sveitarfélaginu frítt Börn 10-18 ára 400 Ellilífeyrisþegar frítt Öryrkjar frítt","Stakt skipti með sundi 3.110"],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.olfus.is/static/files/Stjornsysla/Gjaldskrar/2026/sundlaug-og-ithrottahus.pdf","title":"Gjaldskrá Sundlaugar Þorlákshafnar 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.345 ISK","10–18 ára 400 ISK","Eldri borgarar og öryrkjar frítt"],"terms":["Börn að 18 ára aldri með lögheimili í Ölfusi fá frítt. Stakur miði í rækt og sund saman kostar 3.110 ISK."]},
    venues: [
      {
        sectionId: "is-sundlaug-thorlakshafnar",
        website: "https://www.olfus.is/is/mannlif/gestir-og-gangandi/sundlaug-thorlakshafnar",
        destination: ["Sundlaug Þorlákshafnar","","8717","Sundlaug Þorlákshafnar","Hafnarbergi 41, 815 Þorlákshöfn","mixed",false],
      },
    ],
  },
  {
    url: "https://www.reykholar.is/static/files/Skrar/gjaldskrar/Gjaldskrar-2026/gjaldskra-grettislaug-2026final.pdf",
    checkedAt: "2026-12-30T09:22:18.562Z",
    digest: "a0096e03cc3aff0156b062f950109a211491fd08bb311cf62ded842166e37be4",
    proofs: ["fyrir Grettislaug í Reykhólahreppi Börn og unglingar 6-17 ára Einstök skipti 600","Fullorðnir 18-66 ára Einstök skipti 1.200","Elli- og örorkulífeyrisþegar Einstök skipti 600","Leiga á handklæði 1.200 Leiga á sundfatnaði 1.200","Börn innan 10 ára verða að vera í fylgd með fullorðnum. Þar er miðað við að börn ljúki vorönn í grunnskóla árið sem þau verða 10 ára. Börn 0-5 ára eru ekki gjaldskyld.","tekur gildi 1. janúar 2026."],
    pdfPage: 1,
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.reykholar.is/static/files/Skrar/gjaldskrar/Gjaldskrar-2026/gjaldskra-grettislaug-2026final.pdf","checkedAt":"2026-12-11T14:03:42.451Z","title":"Gjaldskrá Grettislaugar 2026","scope":"Stakur aðgangur í sundlaug","prices":["18–66 ára 1.200 ISK","6–17 ára 600 ISK","0–5 ára frítt","Elli- og örorkulífeyrisþegar 600 ISK"],"terms":["Börn yngri en 10 ára þurfa fylgd fullorðins. Miðað er við lok vorannar árið sem barn verður 10 ára.","Handklæða- og sundfataleiga 1.200 ISK hvort."]},
    venues: [
      {
        sectionId: "is-grettislaug",
        website: "https://www.reykholar.is/is/stjornsysla/reykholahreppur/stofnanir/grettislaug",
        destination: ["Grettislaug Reykhólum","","4502","Grettislaug Reykhólum","Reykjabraut 12, 380 Reykhólahreppi","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.reykjanesbaer.is/reykjanesbaer/fjarmal/gjaldskra-2026",
    checkedAt: "2026-12-30T09:22:19.391Z",
    digest: "e4035e0ad6eaa1be9bca95600c639661a18e3be586934fba8230607d8207831d",
    proofs: ["Gjaldskrá sundlauga í Reykjanesbæ","*Börn 10 – 18 ára búsett í Reykjanesbæ fá fría árs áfyllingu gegn framvísun á útgefnu aðgangskorti. **Kaupa þarf aðgangskort til áfyllingar, fyrir 10 miða, 30 miða og árskort. Frír aðgangur fyrir börn yngri en 10 ára Frá 01.01.2026 Stakt gjald 10 miðar 30 miðar Árskort Fullorðnir 1.300 kr.","Börn 10–18 ára* 240 kr. 1.500 kr. 11.000 kr. 67 ára og eldri 240 kr. 4.500 kr. 15.600 kr. Öryrkjar 240 kr."],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.reykjanesbaer.is/reykjanesbaer/fjarmal/gjaldskra-2026","checkedAt":"2026-12-11T12:16:12.989Z","title":"Gjaldskrá sundlauga Reykjanesbæjar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Börn 10–18 ára 240 ISK","67 ára og eldri og öryrkjar 240 ISK"],"terms":["Frítt undir 10 ára aldri samkvæmt gjaldskrá. Börn 10–18 ára búsett í Reykjanesbæ fá fría ársáfyllingu gegn útgefnu aðgangskorti. Kortagjald á aðeins við áfyllingar á fjölskipta- og árskortum."]},
    venues: [
      {
        sectionId: "is-stapalaug",
        website: "https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug",
        destination: ["Stapalaug","","2000","Stapalaug","Dalsbraut 11, 260 Reykjanesbær","mixed",false],
      },
      {
        sectionId: "is-sundlaug-njardvikur",
        website: "https://www.reykjanesbaer.is/mannlif/sundlaugar/sundlaug-njardvikur",
        destination: ["Sundlaug Njarðvíkur","","2000","Sundlaug Njarðvíkur","Norðurstíg 4, 260 Reykjanesbæ","mixed",false],
      },
      {
        sectionId: "is-vatnaverold-reykjanesbae",
        website: "https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold",
        destination: ["Vatnaveröld Reykjanesbæ","","2000","Vatnaveröld Reykjanesbæ","Sunnnubraut 31, 230 Reykjanesbæ","indoor",false],
      },
    ],
  },
  {
    url: "https://www.seltjarnarnes.is/is/stjornsysla/fjarmal/gjaldskrar",
    checkedAt: "2026-12-31T10:19:23.944Z",
    digest: "1b9519cbddf2b316a4fc08dfa018869fc174c4185966398d14bd5a12b23cb31a",
    proofs: ["Gjaldskrá Sundlaugar Seltjarnarness gildir frá 1. janúar 2027 Fullorðnir frá 18 ára Stakur 10 skipta* 30 skipta** 3ja mán. kort 1/2 árs kort Árskort 1.350","Börn yngri en 18 ára fá frítt í sund Eldri borgarar, 67 ára og eldri fá frítt í sund","Leiga sundfata 2500 kr. og 1500 kr. endurgreiddar við skil. Leiga handklæðis 2500 kr. og 1500 kr. endurgreiddar við skil."],
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.seltjarnarnes.is/is/stjornsysla/fjarmal/gjaldskrar","checkedAt":"2026-12-11T14:08:09.061Z","title":"Gjaldskrá sundlaugar Seltjarnarness 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.300 ISK","Yngri en 18 ára frítt","67 ára og eldri frítt"],"terms":["Sundfata- eða handklæðaleiga kostar 2.500 ISK við afhendingu. 1.500 ISK endurgreiðast við skil."]},
    offer: {"title":"Gjaldskrá sundlaugar Seltjarnarness 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Fullorðnir 1.350 ISK","Yngri en 18 ára frítt","67 ára og eldri frítt"],"terms":["Sundfata- eða handklæðaleiga kostar 2.500 ISK við afhendingu. 1.500 ISK endurgreiðast við skil."]},
    venues: [
      {
        sectionId: "is-seltjarnarneslaug",
        website: "https://laug.is/laug/seltjarnarneslaug",
        destination: ["Seltjarnarneslaug","","1100","Seltjarnarneslaug","Suðurströnd 8, 170 Seltjarnarnes","outdoor",false],
      },
    ],
  },
  {
    url: "https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    checkedAt: "2026-12-30T09:23:57.352Z",
    digest: "feb9b3ecd09e203184c6b70b99236068ee77d691fda6be4a0a0f1a5796467cce",
    proofs: ["sveitarfélagið rekur sundlaugar á Sauðárkróki, Hofsósi, Vamahlíð og leigir út rekstur sundlaugarinnar á Sólgörðum í Fljótum.","Gjaldskrá sundlauga í Skagafirði","Handhafar þjónustukorta Skagafjarðar fá endurgjaldslausan aðgang í sund. Börn með lögheimili utan Skagafjarðar, byrja að greiða 1. júní árið sem að þau verða 6 ára.","Börn 0 - 6 ára 0 Börn 7 -18 ára, með lögheimili utan Skagafjarðar 425 kr.","Eldri borgarar og öryrkjar 425 kr. Fullorðnir í sund/gufu 1.400 kr."],
    until: "2026-12-31T00:00:00Z",
    offer: {"title":"Gjaldskrá sundlauga Skagafjarðar 2026","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.400 ISK","Börn 7–18 ára með lögheimili utan Skagafjarðar 425 ISK","Eldri borgarar og öryrkjar 425 ISK"],"terms":["Handhafar þjónustukorta Skagafjarðar fá frían aðgang. Gjaldskráin gefur misvísandi upplýsingar um sex ára börn. Spyrjið í afgreiðslu."]},
    venues: [
      {
        sectionId: "is-sundlaug-saudarkroks",
        destination: ["Sundlaug Sauðárkróks","","5716","Sundlaug Sauðárkróks","Skagfirðingabraut, 550 Sauðárkrókur","outdoor",false],
        previous: {"url":"https://www.skagafjordur.is/is/stjornsysla/gjaldskrar","title":"Gjaldskrá sundlauga Skagafjarðar 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.400 ISK","Barnagjald 425 ISK","Eldri borgarar og öryrkjar 425 ISK"],"terms":["Fyrir börn búsett utan Skagafjarðar miðar gjaldskrá greiðslur við 1. júní árið sem þau verða 6 ára. Handhafar þjónustukorta Skagafjarðar fá frían aðgang."]},
      },
      {
        sectionId: "is-sundlaugin-hofsosi",
        destination: ["Sundlaugin Hofsósi","","5716","Sundlaugin Hofsósi","Suðurbraut, 565 Hofsósi","outdoor",false],
        previous: {"url":"https://www.skagafjordur.is/is/stjornsysla/gjaldskrar","title":"Gjaldskrá sundlauga Skagafjarðar 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.400 ISK","Barnagjald 425 ISK","Eldri borgarar og öryrkjar 425 ISK"],"terms":["Fyrir börn búsett utan Skagafjarðar miðar gjaldskrá greiðslur við 1. júní árið sem þau verða 6 ára. Handhafar þjónustukorta Skagafjarðar fá frían aðgang."]},
      },
      {
        sectionId: "is-sundlaugin-varmahlid",
        destination: ["Sundlaugin Varmahlíð","","5716","Sundlaugin Varmahlíð","Varmahlíð, 561 Varmahlíð","outdoor",false],
        previous: {"url":"https://www.skagafjordur.is/is/stjornsysla/gjaldskrar","title":"Gjaldskrá sundlauga Skagafjarðar 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.400 ISK","Barnagjald 425 ISK","Eldri borgarar og öryrkjar 425 ISK"],"terms":["Fyrir börn búsett utan Skagafjarðar miðar gjaldskrá greiðslur við 1. júní árið sem þau verða 6 ára. Handhafar þjónustukorta Skagafjarðar fá frían aðgang."]},
      },
      {
        sectionId: "is-sundlaugin-solgordum",
        destination: ["Sundlaugin Sólgörðum","","5716","Sundlaugin Sólgörðum","Sólgörðum, 570 Fljótum","outdoor",false],
        previous: {"url":"https://sundlaugar.is/en/sundlaugasafn/solgardar-i-fljotum/","checkedAt":"2026-12-11T11:07:39.867Z","title":"Gjaldskrá sundlauga Skagafjarðar 2026","scope":"Stakur aðgangur 2026","prices":["Fullorðnir 1.400 ISK","Barnagjald 425 ISK","Eldri borgarar og öryrkjar 425 ISK"],"terms":["Frítt fyrir yngstu börnin samkvæmt aldursreglum gjaldskrár. Aðgangur innifalinn í gistingu á Sóta Lodge."]},
      },
    ],
  },
  {
    url: "https://www.snb.is/static/files/gjaldskrar/2027/06-05-gjaldskra-ithrottahuss-og-sundlaugar-2027.pdf",
    checkedAt: "2026-12-30T09:53:34.633Z",
    digest: "cd55a2a48fca5747839c73d800385485254441d91a25339b7a6b0ae4273dd726",
    proofs: ["Sundlaug Snæfellsbæjar í Ólafsvík Stakar sundferðir: Börn, 9 ára og yngri… Frítt Börn, 10-17 ára… 400 kr. Fullorðnir… 1.400 kr. Ellilífeyrisþegar og öryrkjar… 700 kr.","Börnum yngri en 10 ára er óheimill aðgangur að sundlauginni nema í fylgd með syndum einstaklingi, 15 ára eða eldri. Viðkomandi má ekki hafa fleiri en tvö börn með sér, nema um sé að ræða foreldri eða forráðamann barna."],
    pdfPage: 1,
    effectiveDateProof: {"pdfPage":2,"proof":"Gjaldskrá þessi er samþykkt í bæjarstjórn Snæfellsbæjar þann 3. desember 2026. Tekur gjaldskrá þessi gildi þann 1. janúar 2027 og frá sama tíma fellur niður gjaldskrá fyrir íþróttahús og sundlaug Snæfellsbæjar sem gilt hefur frá 1. janúar 2026."},
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.snb.is/static/files/gjaldskrar/2026/06-05-gjaldskra-ithrottahuss-og-sundlaugar-2026.pdf","checkedAt":"2026-12-11T11:22:51.641Z","title":"Gjaldskrá Snæfellsbæjar 2026","scope":"Stakt sund 2026","prices":["Fullorðnir 1.400 ISK","Börn 10–17 ára 500 ISK","Börn 9 ára og yngri fá frítt"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings að minnsta kosti 15 ára. Að jafnaði má fylgja tveimur börnum. Foreldrar eða forráðamenn geta fylgt fleiri börnum."]},
    offer: {"title":"Gjaldskrá Snæfellsbæjar 2027","scope":"Stakt sund 2027","prices":["Fullorðnir 1.400 ISK","Börn 10–17 ára 400 ISK","Börn 9 ára og yngri fá frítt","Ellilífeyrisþegar og öryrkjar 700 ISK"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings að minnsta kosti 15 ára. Að jafnaði má fylgja tveimur börnum. Foreldrar eða forráðamenn geta fylgt fleiri börnum.","Á bls. 2 kemur fram að gjaldskráin tekur gildi 1. janúar 2027 þótt fyrirsögnin á bls. 1 vísi til ársins 2026."]},
    venues: [
      {
        sectionId: "is-sundlaug-olafsvikur",
        website: "https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/sundlaug-snaefellsbaejar",
        destination: ["Sundlaug Ólafsvíkur","","3714","Sundlaug Ólafsvíkur","Ennisbraut 11, 355 Ólafsvík","mixed",false],
        retiredPriceNote: "Stakt sund kostar 1.400 ISK fyrir fullorðna samkvæmt gjaldskrá sem tók gildi 1. janúar 2026. Börn 9 ára og yngri fá frítt og börn 10–17 ára greiða 500 ISK.",
      },
    ],
  },
  {
    url: "https://www.snb.is/static/files/gjaldskrar/2027/06-56-gjaldskra-lysulauga-2027.pdf",
    checkedAt: "2026-12-30T09:53:35.927Z",
    digest: "983f5a72d83bf42fa7eac8e0607b62084aaf9f084e500bc37225ce9ab1a50614",
    proofs: ["Gildir frá 1. janúar 2027 Sundlaug Snæfellsbæjar á Lýsuhóli Stakar sundferðir: Börn, 9 ára og yngri… Frítt Börn, 10-17 ára… 500 kr. Fullorðnir… 2.000 kr. Ellilífeyrisþegar og öryrkjar… 700 kr.","Börnum yngri en 10 ára er óheimill aðgangur að sundlauginni nema í fylgd með syndum einstaklingi, 15 ára eða eldri. Viðkomandi má ekki hafa fleiri en tvö börn með sér, nema um sé að ræða foreldri eða forráðamann barna."],
    pdfPage: 1,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.snb.is/static/files/gjaldskrar/2026/06-56-gjaldskra-lysulauga-2026.pdf","checkedAt":"2026-12-11T11:22:51.641Z","title":"Gjaldskrá Snæfellsbæjar 2026","scope":"Stakt sund 2026","prices":["Fullorðnir 1.800 ISK","Börn 10–17 ára 500 ISK","Börn 9 ára og yngri fá frítt"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings að minnsta kosti 15 ára. Að jafnaði má fylgja tveimur börnum. Foreldrar eða forráðamenn geta fylgt fleiri börnum."]},
    offer: {"title":"Gjaldskrá Snæfellsbæjar 2027","scope":"Stakt sund 2027","prices":["Fullorðnir 2.000 ISK","Börn 10–17 ára 500 ISK","Börn 9 ára og yngri fá frítt","Ellilífeyrisþegar og öryrkjar 700 ISK"],"terms":["Börn yngri en 10 ára þurfa fylgd synds einstaklings að minnsta kosti 15 ára. Að jafnaði má fylgja tveimur börnum. Foreldrar eða forráðamenn geta fylgt fleiri börnum."]},
    venues: [
      {
        sectionId: "is-lysuholslaug",
        website: "https://lysulaugar.is/",
        destination: ["Lýsulaugar","","3714","Lýsulaugar","Lýsuhóli, 356 Snæfellsbæ","outdoor",false],
      },
    ],
  },
  {
    // Final 2027 municipal tariff, approved by council on 10 December 2026.
    url: "https://www.stykkisholmur.is/static/files/gjaldskrar/2027/gjaldskra_2027_lokaskjal-vefur.pdf",
    checkedAt: "2026-12-31T10:20:42.693Z",
    digest: "46ac4770289505a953a2216e457e534859d5ffa7772ce3b2c2702b3acce0b170",
    proofs: ["Sundlaug Gjaldaliður 2026 2027 Fullorðnir 1.750 1.793 Stakt gjald eldri borgarar og öryrkjar 900 922 Börn 550 563","Leiga á handklæði 1.000 1.025 Leiga á sundfatnaði 1.000 1.025"],
    pdfPage: 11,
    effectiveDateProof: {"pdfPage":1,"proof":"Gjaldskrá Sveitarfélagsins Stykkishólms 2027 Lagt fram á bæjarráðsfundi 3. desember 2026. Samþykkt á fundi bæjarstjórnar 10. desember 2026."},
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    previous: {"url":"https://www.stykkisholmur.is/static/files/gjaldskrar/2026/gjaldskra-ithrottahuss-og-sundlaugar.pdf","title":"Samþykkt gjaldskrá sundlaugar Stykkishólms 2026","checkedAt":"2026-12-11T13:39:43.701Z","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.750 ISK","Börn 550 ISK","Eldri borgarar og öryrkjar 900 ISK"],"terms":["Valfrjáls handklæða- eða sundfataleiga 1.000 ISK hvort."]},
    offer: {"title":"Samþykkt gjaldskrá sundlaugar Stykkishólms 2027","scope":"Stakur aðgangur í sundlaug 2027","prices":["Fullorðnir 1.793 ISK","Börn 563 ISK","Eldri borgarar og öryrkjar 922 ISK"],"terms":["Valfrjáls handklæða- eða sundfataleiga 1.025 ISK hvort."]},
    venues: [
      {
        sectionId: "is-sundlaug-stykkisholms",
        website: "https://www.stykkisholmur.is/is/mannlif/afthreying/yfirlit-thjonustu/sundlaug",
        destination: ["Sundlaug Stykkishólms","","3716","Sundlaug Stykkishólms","Borgarbraut 4, 340 Stykkishólmi","mixed",false],
      },
    ],
  },
  {
    // The municipal council adopted the attached 2027 tariff unanimously on
    // 1 December 2026 (meeting 253, item 4):
    // https://www.vogar.is/is/stjornsysla/stjornkerfi/fundargerdir/baejarstjorn-sveitarfelagsins-voga/1618
    url: "https://vogar.oneportal.is/meetingsearch/displaydocument.aspx?cc=Document&filename=Gjaldskr%C3%A1+2027+Vogar+-+til+framlagningar+%C3%AD+b%C3%A6jarstj%C3%B3rn+(uppf%C3%A6rt).pdf&itemid=rk8Cjv7KeUQrfvePrWG8A&meetingid=INUm0eLi1keExiUdBOWlCg1",
    checkedAt: "2026-12-31T15:08:51.112Z",
    digest: "621169a2314c1ad4d55906f360d06ffdacda99a22e950e747db7964b3dc6fd85",
    pdfPage: 4,
    from: "2027-01-01T00:00:00Z",
    until: "2027-12-31T00:00:00Z",
    proofs: ["Sundlaug - aðgangseyrir 2026 2027", "Eitt skipti barna (0-17 ára)", "Eitt skipti eldra fólks (67 ára og eldri)",
      "Eitt skipti fullorðinna (18–66 ára)", "10 skipta kort fyrir fullorðna", "30 skipta kort fyrir fullorðna", "Leiga á sundfatnaði"],
    previous: {"url":"https://www.vogar.is/is/stjornsysla/gjaldskrar_og_talnaefni/gjaldskra-2026","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá sundlaugar 2026","scope":"Stakur aðgangur í sundlaug","prices":["18–66 ára 1.000 ISK","0–17 ára frítt","67 ára og eldri frítt"],"terms":["Valfrjáls leiga á handklæði eða sundfötum kostar 690 ISK hvort fyrir fullorðna og 430 ISK hvort fyrir börn."]},
    offer: {
      title: "Gjaldskrá sundlaugar 2027",
      scope: "Stakur aðgangur og sundkort 2027",
      prices: ["18–66 ára 1.000 ISK","0–17 ára frítt","67 ára og eldri frítt","10 skipta kort fullorðinna 6.050 ISK","30 skipta kort fullorðinna 14.350 ISK","Árskort fullorðinna 20.900 ISK"],
      terms: ["Valfrjáls leiga á handklæði eða sundfötum kostar 700 ISK hvort fyrir fullorðna og 440 ISK hvort fyrir börn."],
    },
    venues: [
      {
        sectionId: "is-sundlaugin-i-vogum",
        website: "https://www.vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug",
        destination: ["Sundlaugin í Vogum","","2506","Sundlaugin í Vogum","Hafnargötu 17, 190 Vogum","indoor",false],
      },
    ],
  },
  {
    url: "https://www.vogar.is/is/stjornsysla/gjaldskrar_og_talnaefni/gjaldskra-2026",
    checkedAt: "2026-12-30T09:22:19.334Z",
    digest: "39ad425f9a2bcca4180f33c99f21d0af7630582ec686a0666079ec5937e5e9a9",
    proofs: ["Sundlaug, aðgangseyrir Gjald Eitt skipti barna (0-17 ára), kr. Gjaldfrjálst Eitt skipti eldra fólks (67 ára og eldri), kr. Gjaldfrjálst Eitt skipti fullorðinna (18-66 ára), kr. 1.000","Sundföt, fullorðnir, kr. 690 Handklæði, fullorðnir, kr. 690 Sundföt, börn, kr. 430 Handklæði, börn, kr. 430"],
    until: "2026-12-31T00:00:00Z",
    previous: {"url":"https://www.vogar.is/is/stjornsysla/gjaldskrar_og_talnaefni/gjaldskra-2026","checkedAt":"2026-12-11T12:52:06.646Z","title":"Gjaldskrá sundlaugar 2026","scope":"Stakur aðgangur í sundlaug","prices":["18–66 ára 1.000 ISK","0–17 ára frítt","67 ára og eldri frítt"],"terms":["Valfrjáls leiga á handklæði eða sundfötum kostar 690 ISK hvort fyrir fullorðna og 430 ISK hvort fyrir börn."]},
    venues: [
      {
        sectionId: "is-sundlaugin-i-vogum",
        website: "https://www.vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug",
        destination: ["Sundlaugin í Vogum","","2506","Sundlaugin í Vogum","Hafnargötu 17, 190 Vogum","indoor",false],
      },
    ],
  },
  {
    url: "https://www.husafell.com/activities/thermal-baths",
    checkedAt: "2026-12-30T09:49:50.244Z",
    digest: "867f57de80e73f3b1cf63035b5222683dc2ca12233e2f8e74277d04daa4f47ca",
    proofs: ["Price Adults: ISK 1900 kr Children (10-16 years old): ISK 750 Children under 10: free","Free for children under 6","Enjoy year-round access to our swimming complex","Please note that the Lindin is open to the public and is not for the exclusive use of hotel guests."],
    previous: {"url":"https://www.husafell.is/afthreying/lindin","checkedAt":"2026-12-11T12:10:22.568Z","title":"Verð í Lindinni","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.900 ISK"],"terms":["Íslenska síðan nefnir 750 ISK fyrir 10–16 ára og frítt fyrir börn undir 10 ára. Enska síðan gefur misvísandi aldurstakmörk."]},
    offer: {"title":"Verð í Lindinni","scope":"Stakur aðgangur í sundlaug","prices":["Fullorðnir 1.900 ISK","Börn 10–16 ára 750 ISK","Börn yngri en 6 ára frítt"],"terms":["Enska verðskráin nefnir bæði 6 og 10 ára aldursmörk fyrir frían aðgang. Spyrjið í afgreiðslu um 6–9 ára börn."]},
    venues: [
      {
        sectionId: "is-husafell",
        destination: ["Lindin í Húsafelli","","3609","Lindin í Húsafelli","Húsafelli, 320 Reykholti","outdoor",false],
      },
    ],
  },
];

// Always require a scheduled download. A seed merge cannot renew a price.
export const icelandRenewableTickets = tariffs.flatMap(({ venues, ...rule }) => venues.map(venue => {
  const previous = venue.previous ?? rule.previous;
  const { title, scope, prices, terms } = previous;
  return {
    ...rule, ...venue,
    from: rule.from ?? rule.checkedAt,
    offer: rule.offer ?? { title, scope, prices, terms },
  };
}));
