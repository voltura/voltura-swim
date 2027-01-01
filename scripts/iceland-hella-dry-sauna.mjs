// The municipal joint information portal Suðurlíf lists wood and infrared
// sauna at the exact public pool, independently corroborated by the
// municipality's 2024 anniversary notice and the visible current World
// Class Hella facility list. Sauna presence is not a guarantee of
// equipment availability today or inclusion in a normal swim ticket.
// Municipal ownership of the portal:
// https://www.ry.is/is/frettir/sudurlif-nyr-upplysingavefur-fyrir-ibua-og-gesti
// Historical municipal pool sauna:
// https://www.ry.is/is/frettir/sundlaugin-a-hellu-fagnar-fertugsafmaeli
// Current separately operated gym at the shared entrance:
// https://www.worldclass.is/stodvar-og-sundlaugar/hella
const proof="Viðarsauna og infrarauð sána eru við sundlaugina.";
const rule={
  sectionId:"is-sundlaugin-hellu",
  destination:["Sundlaugin Hellu","","8614","Sundlaugin Hellu","Útskálum 4, 850 Hellu","mixed",false],
  website:"https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
  url:"https://www.sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hellu",
  checkedAt:"2027-01-01T10:47:54.000Z",
  digest:"d9fb54d0aa7b22737051c33880b31227c3334ca4cc13e553b277d82df892192b",
  amenities:{sauna:proof},
  amenityGuidance:{sauna:"Suðurlíf, upplýsingavefur sveitarfélaganna, skráir viðarsánu og innrauða sánu við sundlaugina. World Class á sama stað auglýsir einnig þurrgufu og innrauða gufu. Kannið hjá sundlauginni hvort báðar sánur séu í notkun og hvaða aðgangur eða miðategund þarf; þetta er ekki loforð um rekstur þeirra á hverjum tíma."},
  visitLinkTitle:"Sána og innrauð sána – Suðurlíf sveitarfélaganna",
  visitProof:proof,
};
// Exact previously unanswered slots only. Production's steam-only
// correction and the original reviewed seed must not block new separate
// dry sauna evidence; other independent or newer findings stay intact.
export const hellaDrySaunaReviews=[
  {url:"https://www.south.is/en/experiences/bathing-wellness/swimming-pools/hella-swimming-pool",checkedAt:"2026-12-31T11:46:19.471Z"},
  {url:"https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-hellu-1",checkedAt:"2026-12-10T22:30:00.000Z"},
].map(prior=>({...rule,unknownPrior:{sauna:prior}}));
