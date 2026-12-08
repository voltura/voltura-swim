import data from "./assets/arms-credits.json" with { type: "json" };
import { armsAndSeals } from "./guide-copy";
import { escape as e, href } from "./html";
import type { Language } from "./i18n";
import { localizedMarketName } from "./markets";

type Credit = {
  id: string;
  name: string;
  source: string[];
  credit?: string;
  licence?: string[];
  publicDomain?: boolean;
  extraSources?: string[][];
  market?: string;
};

const { counties, municipalities, nordic, municipal }: Record<string, Credit[]> = data;

const labels = {
  en: ["Swedish county arms", "Swedish municipal arms", "Nordic regional arms", "Public domain", "The artwork is displayed as PNG thumbnails."],
  da: ["Svenske länsvåben", "Svenske kommunevåben", "Nordiske regionsvåben", "Fri af ophavsret", "Illustrationerne vises som PNG-miniaturer."],
  de: ["Schwedische Provinzwappen", "Schwedische Gemeindewappen", "Nordische Regionalwappen", "Gemeinfrei", "Die Abbildungen werden als PNG-Miniaturen angezeigt."],
  es: ["Escudos provinciales de Suecia", "Escudos municipales de Suecia", "Escudos regionales nórdicos", "Dominio público", "Las ilustraciones se muestran como miniaturas PNG."],
  fi: ["Ruotsin läänien vaakunat", "Ruotsin kuntavaakunat", "Pohjoismaiset alueelliset vaakunat", "Vapaa tekijänoikeudesta", "Kuvat näytetään PNG-pienoiskuvina."],
  fr: ["Armoiries des comtés suédois", "Armoiries communales suédoises", "Armoiries régionales nordiques", "Domaine public", "Les illustrations sont affichées sous forme de miniatures PNG."],
  is: ["Skjaldarmerki sænskra léna", "Sænsk byggðarmerki", "Norræn héraðsskjaldarmerki", "Í almenningseigu", "Myndirnar eru sýndar sem PNG-smámyndir."],
  it: ["Stemmi delle contee svedesi", "Stemmi comunali svedesi", "Stemmi regionali nordici", "Pubblico dominio", "Le illustrazioni sono mostrate come miniature PNG."],
  ja: ["スウェーデンの県の紋章", "スウェーデンの自治体の紋章", "北欧の地域の紋章", "パブリックドメイン", "図版はPNGサムネイルで表示しています。"],
  nb: ["Svenske länsvåpen", "Svenske kommunevåpen", "Nordiske regionvåpen", "Falt i det fri", "Illustrasjonene vises som PNG-miniatyrer."],
  nl: ["Zweedse provinciewapens", "Zweedse gemeentewapens", "Noordse regiowapens", "Publiek domein", "De illustraties worden weergegeven als PNG-miniaturen."],
  pl: ["Herby szwedzkich regionów", "Herby szwedzkich gmin", "Herby regionów nordyckich", "Domena publiczna", "Ilustracje są wyświetlane jako miniatury PNG."],
  "pt-BR": ["Brasões dos condados suecos", "Brasões municipais suecos", "Brasões regionais nórdicos", "Domínio público", "As ilustrações são exibidas como miniaturas PNG."],
  "pt-PT": ["Brasões dos condados suecos", "Brasões municipais suecos", "Brasões regionais nórdicos", "Domínio público", "As ilustrações são apresentadas como miniaturas PNG."],
  sv: ["Svenska länsvapen", "Svenska kommunvapen", "Nordiska regionvapen", "Fri från upphovsrätt", "Bilderna visas som PNG-miniatyrer."],
  "zh-TW": ["瑞典各省紋章", "瑞典各市鎮紋章", "北歐各地區紋章", "公有領域", "圖片以 PNG 縮圖顯示。"],
} satisfies Record<Language, readonly [string, string, string, string, string]>;

const link = (url: string, label: string) => `<a href="${href(url)}" target="_blank" rel="noopener">${e(label)}</a>`;

export function armsCredits(locale: Language, anchor = "") {
  const [countyTitle, municipalityTitle, nordicTitle, publicDomain, intro] = labels[locale];
  const rows = (items: Credit[]) => `<ul role="list">${items.map(row => {
    const year = row.market === "dk" || row.market === "is" ? row.source[1].match(/\b\d{4}(?:–\d{4})?\b/u)?.[0] : undefined;
    const name = year ? `${row.name} (${year})` : row.name;
    return `<li id="${e(row.id)}">${[
      link(row.source[0], name),
      row.credit && e(row.credit),
      row.licence && link(row.licence[0], row.licence[1]),
      row.publicDomain && e(publicDomain),
      ...(row.extraSources?.map(([url, label]) => link(url, label)) ?? []),
    ].filter(Boolean).join(" · ")}</li>`;
  }).join("")}</ul>`;
  const group = (title: string, items: Credit[], id = "", body = rows(items)) =>
    `<details${id ? ` id="${id}"` : ""}${anchor && (id === anchor || items.some(item => item.id === anchor)) ? " open" : ""}>
      <summary>${e(title)}</summary>${body}</details>`;
  return `<div class="arms-credits">
    <p>${e(intro)}</p>
    ${group(countyTitle, counties)}
    ${group(municipalityTitle, municipalities)}
    ${group(nordicTitle, nordic, "nordic")}
    ${group(armsAndSeals[locale], municipal, "municipal", (["ax", "fi", "dk", "is"] as const).map(market =>
      `<section><h3>${e(localizedMarketName(market, locale))}</h3>${rows(municipal.filter(row => row.market === market))}</section>`).join(""))}
  </div>`;
}
