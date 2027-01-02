import {load} from "cheerio";
import {createHash} from "node:crypto";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// A municipality's public adopted plan renders this fee table from its
// own static chapter/index and JSON data. No login or private API is used.
// Every profile pins the municipal adoption notice, exact approved plan,
// heading and table reference; a later edition requires another review.
const vallePlan="https://pub.framsikt.net/2027/valle/bm-2027-vedtekegebyrliste2027";
export const valleTariffUrl=vallePlan+"#/generic/summary/feesmanagemant?scrollTo=t-7";
const plan="https://pub.framsikt.net/2027/surnadal/bm-2027-okha2730ks";
export const surnadalTariffUrl=plan+"#/generic/summary/feesmanagemant?scrollTo=t-137";
const bomloPlan="https://pub.framsikt.net/2027/bomlo/bm-2027-okplan2027-30vedtak";
export const bomloTariffUrl=bomloPlan+"#/generic/summary/feesmanagemant?scrollTo=t-13";
const nesPlan="https://pub.framsikt.net/2027/nes/bm-2027-okonomiplan_2027-2030_med_budsjett_2027";
export const nesTariffUrl=nesPlan+"#/generic/summary/feesmanagemant?scrollTo=t-87";
export const nesFullTariffUrl141=nesPlan+"#/generic/summary/feesmanagemant?scrollTo=t-88&returnScrollId=%23frontPageCentralChap5";
const rakkestadPlan="https://pub.framsikt.net/2027/rakkestad/bm-2027-budsjett2027og_okonimiplan2027_2030";
export const rakkestadTariffUrl=rakkestadPlan+"#/generic/summary/feesmanagemant?scrollTo=t-34";
const rakkestadMinutesPath="/download/18.580f3e481a23a662a9b232b/1796997167197/Samlet%20saksfremstilling%20(endelig)%20-%20Budsjett%202027%20og%20%C3%98konomiplan%202027%20-%202030.PDF";
const vardoPlan="https://pub.framsikt.net/2027/vardo/bm-2027-budsjett_2027";
export const vardoTariffUrl=vardoPlan+"#/generic/summary/feesmanagemant?scrollTo=t-82";
const sunndalPlan="https://pub.framsikt.net/2027/sunndal/bm-2027-2027-2030";
export const sunndalTariffUrl=sunndalPlan+"#/generic/summary/feesmanagemant?scrollTo=t-16";
const aurskogPlan="https://pub.framsikt.net/2027/nyeaurskog-holand/bm-2027-okonomiplan_2027-2030_kommunestyrets_vedtak";
export const bjorkebadetTariffUrl=aurskogPlan+"#/generic/summary/feesmanagemant?scrollTo=t-43";
const voldaPlan="https://pub.framsikt.net/2027/volda/bm-2027-2027-2030";
export const voldabadetTariffUrl=voldaPlan+"#/generic/summary/feesmanagemant?scrollTo=t-185";
const sunnfjordPlan="https://pub.framsikt.net/2027/sunnfjord/bm-2027-aaboeh2027_2030";
export const fordeOnlineTariffUrl=sunnfjordPlan+"#/generic/summary/feesmanagemant?scrollTo=t-184";
export const fordeSaunaTariffUrl=sunnfjordPlan+"#/generic/summary/feesmanagemant?scrollTo=t-181";
const kongsbergPlan="https://pub.framsikt.net/2027/kongsberg/bm-2027-hop_kommunedir_forslag";
export const kongsbergTariffUrl=kongsbergPlan+"#/generic/summary/feesmanagemant?scrollTo=t-37";
const kongsbergCase="https://prod02.elementscloud.no/publikum/Documents/ShowDmbHandlingDocument/5a1cf4db-7b4b-480a-93df-df86d6e6d6b3/14011/";
const fredrikstadPlan="https://pub.framsikt.net/2027/fredrikstad/bm-2027-budsjettogokonomiplanfredrikstad2020_2030";
export const kongstenAdultTariffUrl=fredrikstadPlan+"#/generic/summary/feesmanagemant?scrollTo=t-341";
const ulsteinPlan="https://pub.framsikt.net/2027/ulstein/bm-2027-okonomiplan_2027_til_2030";
export const ulsteinbadetTariffUrl=ulsteinPlan+"#/generic/summary/feesmanagemant";
const ullensvangPlan144="https://pub.framsikt.net/2027/ullensvang/bm-2027-gebyrliste_2027";
export const ullensvangTariffUrl144=ullensvangPlan144+"#/generic/summary/feesmanagemant?scrollTo=t-107";
const ullensvangPublicLink144=ullensvangPlan144+"#/generic/summary/feesmanagemant?scrollTo=FeesManagemant-FeesSummary&returnScrollId=%23frontPageCentralChap0";
const heimPlan="https://pub.framsikt.net/2027/heim/bm-2027-geb-27";
const heimRoute=heimPlan+"#/generic/summary/feesmanagemant?scrollTo=";
const heimReturn="&returnScrollId=%23frontPageCentralChap0";
export const heimHalsaTariffUrl=heimRoute+"t-247"+heimReturn;
export const heimKyrksaeteroraTariffUrl=heimRoute+"t-244"+heimReturn;
const heimProfile={plan:heimPlan,planLink:heimRoute+"FeesManagemant-FeesSummary"+heimReturn,municipal:"https://www.heim.kommune.no/tjenester/okonomitjenester-og-gebyrer/betalingsregulativ-gebyrer",heading:"Gebyrregulativ",adoption:"Følgende satser ble vedtatt av Heim kommunestyre 10.12.2026 og gjelder fra 01.01.2027:",title:"Gebyrregulativ 2027",subtitle:"Heim kommune",columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"]};
const fordeProfile={
  plan:sunnfjordPlan,planLink:sunnfjordPlan+"#/home",municipal:"https://www.sunnfjord.kommune.no/aktuelt-fra-kommunen/kommunestyret-har-vedteke-budsjett-og-okonomiplan-for-2027-2030.37851.aspx",
  heading:"Kommunestyret har vedteke budsjett og økonomiplan for 2027–2030",
  adoption:"Kommunestyret vedtok årsbudsjettet og økonomi- og handlingsplanen for 2027–2030 i møtet 17. desember, i samsvar med framlegget frå kommunedirektøren.",
  title:"Årsbudsjett, økonomi- og handlingsplan 2027-2030",subtitle:"Sunnfjord kommune",
  columns:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %"],
};
const fordeOnlineScope=[["t-177","Symjehall, nettkjøp"],["t-172","Symjehall"],["t-169","Ekstrautstyr"],["t-167","Idrettsdel - Førdehuset"]];
const profiles=new Map([[ullensvangTariffUrl144,{
  plan:ullensvangPlan144,planLink:ullensvangPublicLink144,
  municipal:"https://ullensvang.kommune.no/tenester/politikk-administrasjon-og-okonomi/okonomi-prisar-og-avgifter/okonomiplanar-og-rapportar/",
  heading:"Økonomiplanar og rapportar",adoption:"Budsjett 2027 og økonomiplan 2027-2030 (Kommunestyret sitt vedtak)",
  linkText:"Gebyrliste 2027",title:"Gebyrliste 2027",subtitle:"Ullensvang kommune",section:"t-107",label:"Bading",
  table:"feemangementcitylevel-8207--1",tableSection:"t-109",columns:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],expectedRows:18,
  // Municipal index directly links the adopted budget and its fee list.
  // Normal public Budgetvedtak chapter, read in the rendered interface:
  adoptionObservation:{url:"https://pub.framsikt.net/2027/ullensvang/bm-2027-kommunestyret_sitt_vedtak_27-30#/generic/summary/budprp?scrollTo=BudPrp-BudgetProposalText&returnScrollId=%23frontPageCentralChap0",
    checkedAt:"2027-01-02T06:41:41.040Z",digest:"5e6c01e6286de7276f6276cdc8c2922c7deb3c96bd9ae28fe5558c6c57ed94b8",
    case:"Budsjettvedtak (Kommunestyret sitt vedtak)",proof:"Ullensvang kommunestyre vedtar avgifter og gebyr i samsvar med gebyrliste for Ullensvang kommune 2027."}
}],[ulsteinbadetTariffUrl,{
  plan:ulsteinPlan,municipal:"https://www.ulstein.kommune.no/tenester/organisasjon-og-tilsette/innsyn-postlister-hoyringar-og-kunngjeringar/hoyringar-og-kunngjeringar/no-kan-du-seie-di-meining-om-budsjett-og-okonomiplan-2027-2030.206178.aspx",
  heading:"No kan du seie di meining om budsjett og økonomiplan 2027-2030",
  adoption:'Ulstein kommunestyre godkjenner sektorane sine nye betalingssatsar for år 2027 slik det går fram av menypunkt "Gebyrliste".',
  title:"Økonomiplan 2027-2030,  Årsbudsjett 2027",subtitle:"Ulstein kommune",
  section:"t-35",label:"Ulstein Arena",table:"feemangementcitylevel-8298-25095",
  tableSection:"t-37",trendColumn:6,
  columns:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
  // The hearing links the proposed plan; the independently observed
  // final public Kaukus decision PS112/26, 10 Dec 2026, expressly approves
  // point 4, the new 2027 fees in that plan. No recurrent browser or
  // invented fresh decision stamp. Revalidate the actual named table
  // through ordinary public static data; the historical decision remains
  // a dated observation. The operative majority amendment did not alter
  // the named Ulsteinbadet rows. The exact table has unrelated arena fees;
  // project only the 30 explicitly named rows observed in public UI.
  adoptionObservation:{url:"https://app.kaukus.no/ulstein/cases/44712",checkedAt:"2027-01-02T03:13:54.085Z",digest:"f7ff288822aba11d4d23c8b2c86cebc63468284755eaf9987ff2b57c3715f53b",case:"PS 112/26 · Vedtak 10.12.2026 · punkt 4",proof:'Ulstein kommunestyre godkjenner sektorane sine nye betalingssatsar for år 2027 slik det går fram av menypunkt "Gebyrliste".'},
  rowPrefix:"Ulsteinbadet ",expectedRows:30
}],[heimHalsaTariffUrl,{...heimProfile,section:"t-246",label:"Billettpriser svømmehallen Liabø - fritatt for MVA",table:"feemangementcitylevel-5852-16842"}],[heimKyrksaeteroraTariffUrl,{...heimProfile,section:"t-243",label:"Billettpriser svømmehallen Kyrksæterøra - fritatt for MVA",table:"feemangementcitylevel-5852-16841"}],[valleTariffUrl,{
  plan:vallePlan,planLink:vallePlan,municipal:"https://www.valle.kommune.no/tenester/tekniske-tenester/prisar-og-gebyr/",
  heading:"Prisar og gebyr",adoption:"Gebyrregulativ 2026 og 2027",
  linkText:"Her finn du gebyrlista for 2026 og 2027",title:"Gebyrliste 2027",subtitle:"",
  section:"t-7",label:"Familiebading/vaksenbading/badstove",table:"feemangementcitylevel-4044-11701",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[surnadalTariffUrl,{
  plan,municipal:"https://www.surnadal.kommune.no/aktuelt/okonomi-og-handlingsplan-2027-2030.19805.aspx",
  heading:"Økonomi- og handlingsplan 2027 - 2030",
  adoption:"Økonomi- og handlingsplan 2027 - 2030 vart vedtatt i kommunestyremøte 17.12.2026 sak 71/26.",
  title:"Økonomi - og handlingsplan 2027-2030",subtitle:"Vedteke i kommunestyremøte 17.12.2026 sak 71/26",
  section:"t-137",label:"Leigesatsar for gymsalar, symjehall og idrett",table:"feemangementcitylevel-8568-25805",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[bomloTariffUrl,{
  plan:bomloPlan,municipal:"https://www.bomlo.kommune.no/aktuelt-og-kunngjeringar/kommunebudsjettet-i-hamn-til-jul.21641.aspx",
  heading:"Kommunebudsjettet i hamn til jul",
  adoption:"Kommunestyret vedtok samrøystes årsbudsjett 2027 og økonomiplan for åra 2028–2030 med vedtekne endringar og verbalforslag.",
  title:"Økonomiplan 2027-2030",subtitle:"Kommunestyrets vedtak 14.12.2026",
  section:"t-13",label:"Symjehall",table:"feemangementcitylevel-7928-24020",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[nesTariffUrl,{
  plan:nesPlan,municipal:"https://www.nes.kommune.no/tjenester/okonomi-skatt-og-avgifter/handlingsplan-med-okonomiplan-og-budsjett/",
  heading:"Økonomiplan og budsjett",adoption:"Vedtatt økonomiplan for 2027-2030 med budsjett for 2027 - verbalforslag",
  title:"Økonomiplan 2027-2030 med budsjett 2027",subtitle:"",
  linkText:"Økonomiplan 2027-2030 med budsjett 2027",
  section:"t-87",label:"Enkeltbillett",table:"feemangementcitylevel-4983-14090",
  parentSection:"t-83",parentLabel:"Nes svømmehall",
  // The trend arrow is a decorative tooltip, not a tariff cell. Never
  // serialize its embedded client-side event attributes or IDs.
  trendColumn:6,
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
}],[rakkestadTariffUrl,{
  plan:rakkestadPlan,municipal:"https://www.rakkestad.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-11-budsjett-2027-og-okonomiplan-2027---20230-vedtatt",
  heading:"Budsjett 2027 og økonomiplan 2027 - 20230 vedtatt",
  adoption:"Rakkestad kommunestyre vedtok Budsjett 2027 og Økonomiplan 2027 – 2030, torsdag 10. desember 2026.",
  title:"Budsjett 2027 og Økonomiplan 2027-2030",subtitle:"Kommunedirektørens forslag",
  // The title of the linked plan remains the director's proposal. Its
  // separately published final council minutes explicitly adopt the
  // fee list (p.30, point 3) and identify this exact plan (p.35, annex 1).
  // Hash the exact reviewed public minutes, never copy PDF content.
  adoptionPdf:{path:rakkestadMinutesPath,url:"https://www.rakkestad.kommune.no"+rakkestadMinutesPath,
    digest:"6207c7116b9046a7b00120d323a944d3d111a2a45d71eb6bf3d2947ef3670d89"},
  section:"t-34",label:"Badet",table:"feemangementcitylevel-5636-16062",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[vardoTariffUrl,{
  plan:vardoPlan,municipal:"https://www.vardo.kommune.no/nyheter/2026-10-20-budsjett--2027--og-okonomiplan-2027-2030",
  heading:"Budsjett2027og økonomiplan 2027-2030",headings:["Budsjett","2027","og økonomiplan 2027-2030"],
  adoption:"Vardø formannskap har lagt ut budsjettforslaget til offentlig ettersyn",
  title:"Budsjett og økonomiplan 2027-2030",subtitle:"Vardø kommune",
  // The municipal article announces only a proposal. Case 52/26's
  // final public council resolution (p.4) adopts the submitted plan.
  // Its matching case annex (p.2) explicitly links this Framsikt plan.
  // None of the adopted amendments changes pool prices.
  adoptionPdf:{url:"https://opengov.360online.com/Meetings/Vardo/File/Details/436052.pdf",
    digest:"6f5df3af8b4c8c0a0ec291437788f3c81810759064f68988b2825436db3ec5f5"},
  supportingPdf:{url:"https://opengov.360online.com/Meetings/Vardo/File/Details/434751.pdf",
    digest:"36201d48cb77ec57d3316a3d68d200993279813ed0e65f806de033c2dc2e8da4"},
  section:"t-82",label:"Svømmebassenget",table:"feemangementcitylevel-5019-14208",
  trendColumn:6,
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
}],[sunndalTariffUrl,{
  plan:sunndalPlan,municipal:"https://www.sunndal.kommune.no/toppmeny/kunngjoring-horing/offentlig-ettersyn-okonomi-og-handlingsplan-2027-2030.24761.aspx",
  heading:"Offentlig ettersyn - økonomi- og handlingsplan 2027- 2030",
  adoption:"Økonomi- og handlingsplan for perioden 2027-2030 behandles i Sunndal kommunestyre 10. desember 2026.",
  title:"Økonomi- og handlingsplan 2027-2030",subtitle:"Sunndal kommune ",
  // Official final case 80/26, p.22, adopts the director's plan.
  // Case submission p.4 identifies this exact plan and p.11 its PDF
  // annex 549041, whose p.108 was checked against the live tariff.
  // No adopted amendment alters the named swimming hall tariff.
  adoptionPdf:{url:"https://opengov.360online.com/Meetings/sunndal/File/Details/556207.pdf",
    digest:"11a571af5eed6533813276d0474d78d1e81e05504d0c7e970c433ab6663617c6"},
  supportingPdf:{url:"https://opengov.360online.com/Meetings/sunndal/File/Details/552045.pdf",
    digest:"f81b5897075dd952e6acb75ba7e1de3f985678961eaea2a54aebbb39091c3985"},
  section:"t-16",label:"Svømmehall",table:"feemangementcitylevel-8478--1",
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[bjorkebadetTariffUrl,{
  plan:aurskogPlan,planLink:aurskogPlan,
  municipal:"https://www.aurskog-holand.kommune.no/nyheter2/kommunestyrets-vedtatte-budsjett-og-okonomiplan-for-2027/",
  heading:"Kommunestyrets vedtatte budsjett og økonomiplan for 2027",
  adoption:"Kommunestyret i Aurskog-Høland vedtok 9. desember årsbudsjettet for 2027 og økonomiplanen for 2027–2030.",
  title:"Økonomiplan 2027-2030 Kommunestyrets vedtak",subtitle:"",
  section:"t-43",label:"Bjørkebadet ",table:"feemangementcitylevel-3846-11096",
  caption:"Betalingsregulativ",trendColumn:6,
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
}],[voldabadetTariffUrl,{
  plan:voldaPlan,municipal:"https://www.volda.kommune.no/aktuelt/vedteken-okonomiplan-2027-2030-og-arsbudsjett-2027.207068.aspx",
  heading:"Vedteken økonomiplan 2027–2030 og årsbudsjett 2027",
  adoption:"Kommunestyret vedtok økonomiplanen for 2027–2030 og årsbudsjettet for 2027 i møtet 17. desember 2026.",
  title:"Økonomiplan 2027-2030 og Årsbudsjett 2027",subtitle:"Vedtatt i kommunestyret 17.12.2026 - Sak 102/26",
  parentSection:"t-183",parentLabel:"Voldabadet",section:"t-185",label:"Dagskort",
  table:"feemangementcitylevel-7969-24223",caption:"Betalingssatsar",trendColumn:6,
  columns:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
}],[kongsbergTariffUrl,{
  plan:kongsbergPlan,planLink:kongsbergPlan,municipal:"https://www.kongsberg.kommune.no/artikkel/budsjettprosess-2027",
  heading:"Budsjettprosess 2027",adoption:"Budsjettet skal til sluttbehandling i kommunestyret 9. desember.",
  title:"Handlings- og økonomiplan 2027-2030",subtitle:"Kommunedirektørens forslag",
  // Case 117/2026, 9 December, final vote 21–13 and decision point
  // 6 explicitly adopt the director's fee table from 1 January 2027.
  // The separate case submission identifies the public Framsikt plan;
  // voted changes concern the separate Skinnarberga rehab pool, not
  // the ordinary Glabak swimming hall tariff.
  adoptionPdf:{url:kongsbergCase+"Protokoll",digest:"17ea47e85292941a24150a3086de8f2f6185fc6ee79c102ebf7351f4596accdb"},
  supportingPdf:{url:kongsbergCase+"CasesFremlegg",digest:"2c4c904ebd131bfc2fffa5a763b650eec743d913a479c49105647df281d86391"},
  section:"t-37",label:"Svømmehall",table:"feemangementcitylevel-7950-24126",
  scopeChain:[["t-34","Kulturskole"],["t-31","Bibliotek"],["t-29","Kultur og velferd"]],
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i %","Merknad"],
}],[kongstenAdultTariffUrl,{
  plan:fredrikstadPlan,municipal:"https://www.fredrikstad.kommune.no/budsjett-og-okonomiplan/",
  heading:"Budsjett 2027 og økonomiplan 2027-2030",
  adoption:"Bystyret vedtar budsjett 2027 og økonomiplan 2027-2030 i sitt møte 10. desember.",
  title:"Budsjett 2027 og økonomiplan 2027-2030",subtitle:"Fredrikstad kommune",
  // The actual final decision in case 162/26, p.9–10, adopts
  // the tariff chapter subject to point 17.5 (certain child/elderly
  // services). No extrapolation to those audiences; only the ordinary
  // adult indoor single admission is retained.
  adoptionPdf:{url:"https://www.fredrikstad.kommune.no/media/3nanxzhl/bystyrets-moeteprotokoll-10-og-11122026.pdf",
    digest:"3c704d9b356e28f4dd1494ee21f867c93dddbdc9d4aa9a6d6dffd8ebc7382d53"},
  section:"t-341",label:"Kongstenbadet svømmehall og friluftsbadet",table:"feemangementcitylevel-5561-15958",
  parentSection:"t-337",parentLabel:"Offentlig bad",
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Merknad"],
}],[fordeOnlineTariffUrl,{
  ...fordeProfile,section:"t-184",label:"Offentleg bading",table:"feemangementcitylevel-5511-15859",
  scopeChain:[["t-181","Badstue"],...fordeOnlineScope],
}],[fordeSaunaTariffUrl,{
  ...fordeProfile,section:"t-181",label:"Badstue",table:"feemangementcitylevel-5511-15908",scopeChain:fordeOnlineScope,
}]]);
// Extra tables are present in the ordinary public rendered Nes 2027 tariff
// chapter, observed Jan 2 at 05:14:20Z. Their visible table references
// use the identical public Framsikt data format as the existing day tariff.
const nesFullTables141=[
  ["t-87","Enkeltbillett","feemangementcitylevel-4983-14090",3],
  ["t-90","Familiebillett","feemangementcitylevel-4983-14097",4],
  ["t-93","Halvårskort","feemangementcitylevel-4983-14091",3],
  ["t-96","Helårskort","feemangementcitylevel-4983-14092",3],
  ["t-99","Klippekort","feemangementcitylevel-4983-14093",6],
  ["t-102","Morgensvømming fra kl. 06 til kl. 12","feemangementcitylevel-4983-14094",6],
  ["t-105","Månedskort","feemangementcitylevel-4983-14096",3],
  ["t-108","Tilgang til sauna","feemangementcitylevel-4983-14095",2],
];
const nesExtraProfiles141=new Map(nesFullTables141.map(([section,label,table,expectedRows],i)=>[
  nesPlan+"#/generic/summary/feesmanagemant?scrollTo="+section,
  {...profiles.get(nesTariffUrl),municipal:"https://www.nes.kommune.no/tjenester/politikk-og-administrasjon/priser-avgifter-og-gebyrer/",
    heading:"Priser, avgifter og gebyrer",adoption:"Vedtatt gebyrliste 2027",planLink:nesFullTariffUrl141,linkText:"Gebyrliste Framsikt",
    section,label,table,expectedRows,parentSection:undefined,
    scopeChain:[...nesFullTables141.slice(0,i).map(([id,name])=>[id,name]).reverse(),["t-83","Nes svømmehall"]]},
]));

export const framsiktTariffUrls=[...profiles.keys()];
const clean=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function reject(){throw Error("Adopted Framsikt municipal tariff changed");}
const hidden=($,n)=>$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
const paths=p=>[
  p.municipal,
  p.plan+"/content/data/title.json",
  p.plan+"/content/html/summary/feesmanagemant/content.html",
  p.plan+"/content/data/summary/feesmanagemant/"+p.table+".json",
];
export function framsiktTariffEvidence(url,municipalHtml,title,chapterHtml,table,adoptionDigest,supportingDigest){
  return framsiktEvidenceWithProfile(url,profiles.get(url),municipalHtml,title,chapterHtml,table,adoptionDigest,supportingDigest);
}
function framsiktEvidenceWithProfile(url,p,municipalHtml,title,chapterHtml,table,adoptionDigest,supportingDigest){
  if(!p)reject();
  const $=load(municipalHtml),main=$("main"),h=main.find("h1");
  $("script,style,noscript,template,nav,[hidden],[inert],[aria-hidden=true i],s,strike,del").remove();
  $("[style]").filter((_,n)=>hidden($,n)).remove();
  const links=main.find("a[href]").filter((_,n)=>$(n).attr("href")===(p.planLink??p.plan+"#/")&&
    (!p.linkText||clean($(n).text())===p.linkText));
  if(main.length!==1||!same(h.map((_,n)=>clean($(n).text())).get(),p.headings??[p.heading])||h.toArray().some(n=>hidden($,n))||clean(h.text())!==p.heading||
     links.length!==1||hidden($,links[0])||!clean(main.text()).includes(p.adoption)||
     $("meta[http-equiv=refresh i]").length||title?.documentTitle1!==p.title||title?.documentTitle2!==p.subtitle)reject();
  if(p.adoptionPdf){
    if(adoptionDigest!==p.adoptionPdf.digest)reject();
    if(p.adoptionPdf.path){
      const minutes=main.find("a[href]").filter((_,n)=>$(n).attr("href")===p.adoptionPdf.path);
      if(minutes.length!==1||hidden($,minutes[0]))reject();
    }
  }
  if(p.supportingPdf&&supportingDigest!==p.supportingPdf.digest)reject();
  const c=load(chapterHtml),section=c("section").filter((_,n)=>c(n).attr("tooltiptext")===p.label&&
    (!p.scopeChain||c(n).attr("id")===p.section));
  const reference=section.find("div[type=table][dataid]");
  if(p.scopeChain){
    // Førdehuset publishes identically named tariff subsections for
    // different sales channels. Verify the complete preceding section
    // chain, not merely the matching label or an unrelated pool.
    const scope=section.prevAll("section[tooltiptext]").slice(0,p.scopeChain.length);
    if(scope.length!==p.scopeChain.length||!same(scope.map((_,n)=>[[c(n).attr("id"),c(n).attr("tooltiptext")]]).get(),p.scopeChain)||
      scope.toArray().some((n,i)=>hidden(c,n)||c(n).find("[role=heading]").filter((_,h)=>clean(c(h).text())===p.scopeChain[i][1]).length!==1))reject();
  }
  if(p.parentSection){
    const parent=section.prevAll("section[tooltiptext]").first();
    if(parent.length!==1||parent.attr("id")!==p.parentSection||parent.attr("tooltiptext")!==p.parentLabel||hidden(c,parent[0])||
       parent.find("[role=heading]").filter((_,n)=>clean(c(n).text())===p.parentLabel).length!==1)reject();
  }
  if(section.length!==1||section.attr("id")!==p.section||hidden(c,section[0])||
     section.find("[role=heading]").filter((_,n)=>clean(c(n).text())===clean(p.label)).length!==1||
     reference.length!==1||hidden(c,reference[0])||
     reference.attr("dataid")!=="/summary/feesmanagemant/"+p.table||
     (p.tableSection&&(!reference.closest("section").is("section#"+p.tableSection)||reference.closest("section").parent()[0]!==section[0]))||
     c("meta[http-equiv=refresh i]").length||table?.caption!==(p.caption??"Gebyrliste")||table?.tableName!==p.table||table?.type!=="table"||
     !Array.isArray(table.column)||table.column.length!==p.columns.length||
     !same(table.column.map(x=>[x.title,x.field]),p.columns.map((x,i)=>[x,"column"+i]))||
     !Array.isArray(table.data)||!table.data.length||table.data.length>100)reject();
  const selected=p.rowPrefix?table.data.filter(row=>{
    if(typeof row?.column0!=="string"||row.column0.length>2000)reject();
    // Select only the published named row labels. A malformed matching
    // cell is rejected by the normal strict visible-cell parser below.
    return clean(load(row.column0,null,false).root().text()).startsWith(p.rowPrefix);
  }):table.data;
  if(p.expectedRows&&selected.length!==p.expectedRows)reject();
  const rows=selected.map((row,rowIndex)=>p.columns.map((_,i)=>{
    const html=row?.["column"+i];
    if(typeof html!=="string"||html.length>2000)reject();
    const cell=load(html,null,false);
    // Volda places a decorative info icon beside two named age labels;
    // Førdehuset does likewise for the unclaimed family discount.
    // Review only the visibly published tariff and Merknad fields; the
    // tooltip's executable attributes and IDs must never be serialized.
    const tooltipLabel=i===0?(url===voldabadetTariffUrl?["Baby 0-2 år","Born 3-17 år"][rowIndex]:
      url===heimKyrksaeteroraTariffUrl&&rowIndex===0?"Fri bruk Hemne Revmatikerforening":
      url===fordeOnlineTariffUrl&&rowIndex===2?"Familie":
      url===valleTariffUrl?[undefined,"Enkeltbillett, Ungdom, vgs.-alder","Enkeltbillett, vaksen","Årskort, familie",undefined,"Årskort, ungdom - vgs.-alder","Årskort, vaksen"][rowIndex]:undefined):undefined;
    if(tooltipLabel){
      const outer=cell.root().children("span.content2.left"),tip=outer.children("span.grid-tooltip"),
        anchor=tip.children("a.kendo-tooltip-style"),icon=anchor.children("img.margin-right5");
      if(outer.length!==1||cell.root().children().length!==1||outer.children().length!==1||
        tip.length!==1||tip.children().length!==1||tip.attr("data-role")!=="tooltip"||clean(tip.text())||
        anchor.length!==1||anchor.children().length!==1||anchor.attr("href")!=="javascript:void(0)"||
        icon.length!==1||icon.attr("alt")!=="info"||icon.attr("src")!=="images/icon-tooltip.png"||
        hidden(cell,outer[0])||hidden(cell,tip[0]))reject();
      tip.remove();
      if(clean(outer.text())!==tooltipLabel)reject();
    }
    const span=cell("span");
    if(i===p.trendColumn){
      if(cell.root().children().length!==1||!cell.root().children().is("span.content2.left")||clean(cell.root().text()))reject();
      return "";
    }
    if(span.length!==1||cell.root().children().length!==1||span.children().length||hidden(cell,span[0])||
      Object.keys(span[0].attribs).some(k=>k!=="class")||!/^content2 (?:left|right)$/u.test(span.attr("class")??""))reject();
    return clean(span.text());
  }));
  // Hash all rows, headings, the adopted plan and exact table reference;
  // no unrelated tariff rows, scripts or private data are emitted.
  const evidence=[url,p.municipal,p.heading,p.adoption,p.title,p.subtitle,p.label,p.table,p.columns,rows];
  if(p.adoptionPdf)evidence.push([p.adoptionPdf.url,p.adoptionPdf.digest]);
  if(p.supportingPdf)evidence.push([p.supportingPdf.url,p.supportingPdf.digest]);
  if(p.adoptionObservation)evidence.push(p.adoptionObservation);
  return Buffer.from(JSON.stringify(evidence));
}
export async function readFramsiktTariff(url,fetchImpl=globalThis.fetch){
  const profile=profiles.get(url);if(!profile)reject();
  const pending=paths(profile).map(async (u,i)=>{
    const response=await fetchSourceResponse(u,{signal:AbortSignal.timeout(12000)},(destination,options)=>fetchImpl(destination.href,options));
    const format=i===0||i===2?"html":"json";
    if(response.status!==200||response.url!==u||response.headers.has("refresh")||
      !(format==="html"?/^text\/html(?:;|$)/iu:/^application\/json(?:;|$)/iu).test(response.headers.get("content-type")??"")){
      await response.body?.cancel();reject();
    }
    const text=await readSourceResponse(response,"html");
    return format==="json"?JSON.parse(text):text;
  });
  if(profile.adoptionPdf)pending.push(readNordicVisitorDocument(profile.adoptionPdf.url,
    (destination,options)=>fetchImpl(destination.href,options)).then(bytes=>createHash("sha256").update(bytes).digest("hex")));
  if(profile.supportingPdf)pending.push(readNordicVisitorDocument(profile.supportingPdf.url,
    (destination,options)=>fetchImpl(destination.href,options)).then(bytes=>createHash("sha256").update(bytes).digest("hex")));
  const results=await Promise.all(pending);
  return framsiktTariffEvidence(url,...results);
}

// The current edition hashes all eight directly observed public tables,
// not just the day admission. Reuse shared metadata/municipal evidence
// once per scheduled read, with a fixed finite set of visible references.
export function nesFullTariffEvidence141(municipal,title,chapter,tables){
  if(!Array.isArray(tables)||tables.length!==nesFullTables141.length)reject();
  const sections=[...nesExtraProfiles141.keys()];
  const rows=sections.map((url,i)=>JSON.parse(framsiktEvidenceWithProfile(url,nesExtraProfiles141.get(url),municipal,title,chapter,tables[i]).toString()));
  return Buffer.from(JSON.stringify([nesFullTariffUrl141,rows]));
}
export async function readNesFullTariff141(url,fetchImpl=globalThis.fetch){
  if(url!==nesFullTariffUrl141)reject();
  const profile=nesExtraProfiles141.get(nesTariffUrl);
  const requested=[...paths(profile).slice(0,3),...nesFullTables141.map(([, ,table])=>profile.plan+"/content/data/summary/feesmanagemant/"+table+".json")];
  const result=[];
  // Bound concurrency because every table belongs to a single municipal host.
  for(let i=0;i<requested.length;i+=3){
    result.push(...await Promise.all(requested.slice(i,i+3).map(async(u,j)=>{
      const response=await fetchSourceResponse(u,{signal:AbortSignal.timeout(12000)},(destination,options)=>fetchImpl(destination.href,options));
      const format=i+j===0||i+j===2?"html":"json";
      if(response.status!==200||response.url!==u||response.headers.has("refresh")||
        !(format==="html"?/^text\/html(?:;|$)/iu:/^application\/json(?:;|$)/iu).test(response.headers.get("content-type")??"")){
        await response.body?.cancel();reject();
      }
      const text=await readSourceResponse(response,"html");
      return format==="json"?JSON.parse(text):text;
    })));
  }
  return nesFullTariffEvidence141(result[0],result[1],result[2],result.slice(3));
}
