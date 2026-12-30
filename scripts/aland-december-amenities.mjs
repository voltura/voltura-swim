import { mariebad, previousMariebad } from "./mariebad.mjs";

// The Havsvidden hot tub is
// separately reserved with the smoke sauna, as explained in the venue's
// visit notes. The operator's guest schedules do not establish public hours.
export const alandDecemberPages = [
  // The gym is on site. Non-residents can pay separately at /aktiviteter/uthyrning-tjanster.
  ["ax-karingsund-resort", {
    website: "https://www.karingsund.ax/aktiviteter/bastu-bad-chillax",
    url: "https://www.karingsund.ax/grupp-konferens/skol-sportgrupper/sportgrupper",
    title: "Sportgrupper | Käringsund Resort & Conference", heading: "Sportgrupper", alternateHeading: "Hitta din sport hos oss!",
    proof: { gym: "Njut av vårt eget gym som ligger i receptionsbyggnaden." },
  }],
  ["ax-mariebad", {
    website: mariebad, alternateWebsite: previousMariebad,
    url: "https://www.motion.ax/grupptraning/vattengymnastik",
    title: "Vattengymnastik | Ålands Motionsförening", heading: "Vattengymnastik",
    proof: { classes: "Vattenpilates ordnas i terapibassängen på Mariebad" },
  }],
  ["ax-hotell-adlon", {
    website: "https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool",
    url: "https://www.alandhotels.fi/sv/hotell-adlon/adlon-pizzeria-sportbar",
    title: "Adlon Pizzeria & sportbar | Ålandhotels", heading: "Adlon Pizzeria & Sportbar",
    proof: { cafe: "Hotell Adlons restaurang är Ålands enda sportbar som också serverar de bästa pizzorna." },
  }],
  ["ax-hotell-savoy", {
    website: "https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool",
    url: "https://www.alandhotels.fi/sv/hotell-savoy/mat-dryck",
    title: "Mat & dryck | Ålandhotels", heading: "Mat & dryck",
    proof: { cafe: "Hotellet har en lobbybar med drycker och lättare snacks. Vi kan servera måltider för förbokade grupper mot förfrågan. Välkommen med din förfrågan! Kontakta Hotell Savoy" },
  }],
  ["ax-havsvidden-poolhus", {
    website: "https://www.havsvidden.com/sv/information",
    url: "https://www.havsvidden.com/sv/restaurang",
    title: "Restaurang på Åland | Havsvidden | Havsvidden",
    proof: { cafe: "I hjärtat av Havsviddens restaurang pulserar kärleken till åländska smaker och lokala råvaror." },
  }],
  ["ax-havsvidden-poolhus", {
    website: "https://www.havsvidden.com/sv/information",
    url: "https://www.havsvidden.com/sv/aktiviteter",
    title: "Aktiviteter | Havsvidden",
    // The terrace corroborates the existing relaxation area. It cannot establish a new one.
    checkOnly: ["relaxArea"],
    proof: {
      sauna: "Här finns flera bastur, en inomhuspool och en terrass med havsbris.",
      relaxArea: "Poolhus och Bastu Havsviddens poolhus ligger vid gästhamnen med utsikt över det mäktiga Norrhavet. Här finns flera bastur, en inomhuspool och en terrass med havsbris.",
      hotTub: "Rökbastu och badtunna – för privat avkoppling Att boka vår rökbastu och vedeldade badtunna",
    },
  }],
];
