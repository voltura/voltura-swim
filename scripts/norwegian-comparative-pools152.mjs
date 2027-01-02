// Exact venue inventories and current image receipts; no source payloads retained.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export const comparativePools152=[
  {
    "sectionId": "no-ballangen-svommehall",
    "website": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    "witnesses": [
      {
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.159Z",
        "digest": "136e7e8a8e375f4601ac8c3f78abdd94f0f890f9b26fcd3d080d1197648c5e7b",
        "proof": "Current operator: hall closed indefinitely; generic fellesbad rules conditional on equipment existing"
      },
      {
        "url": "https://jobbsafari.no/jobb/badevakt-100-fast-stilling-x-2-459110",
        "checkedAt": "2027-01-02T10:30:13.329Z",
        "digest": "d84fdbd46bed60bded2583ac828366dcee3e748070b8958793fcc47e01148953",
        "proof": "Aug 2026 Narvik municipality employer-authored complete three-hall comparison: single 25m pools at Ballangen and Bjerkvik, separate 25m pool with tower and child basin at central Narvik"
      },
      {
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.190Z",
        "digest": "9e79f078f24b77b40a1e682e1b01a5f851bfd8e68b7704671a4696279eea9da5",
        "proof": "Current centre-specific tower 1,3,5 m and dedicated child pool"
      },
      {
        "url": "https://www.narvik.kommune.no/nyheter/ballangen-svommehall-stengt.12256.aspx",
        "checkedAt": "2027-01-02T10:31:09.253Z",
        "digest": "fc2b404fd8dd22ba6da4d630997b00a2b0b5bd2e308960ed4bb2ea63328035d4",
        "proof": "15 Dec 2026 municipal precautionary closure after legionella detected in shower installation; no reported infection in release, not reopening notice"
      }
    ],
    "gallery": [
      {
        "url": "https://www.narvik.kommune.no/handlers/bv.ashx/i50697f9d-ba75-463f-b22d-9e8934a724cf/w1200/q201/k57b961b93fa2/ballangen-svommehall2-1.jpeg",
        "source": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
        "bytes": 160766,
        "sha256": "06e77f612d6bb501530b61cf2eaa573115032b880e5fa41f754ccc58d2a6ec97"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
        "guidance": "Narvik kommunes sammenlignende beskrivelse av tre svømmehaller (august 2026) og de nåværende hallspesifikke sidene identifiserer stupetårnet ved Idrettens Hus i Narvik sentrum. Kommunens bilde av det ordinære 25 m-bassenget i Ballangen viser vanlige bassengkanter, ikke fast hevet stupetårn. Regelen om stupetårn i fellesbad gjelder der det finnes. Ballangen er stengt inntil videre; dette er ikke opplysning om gjenåpning. Ny kontroll senest 30. juni 2027."
      }
    },
    "notice": {
      "from": "2026-12-15",
      "to": "2027-01-31",
      "url": "https://www.narvik.kommune.no/nyheter/ballangen-svommehall-stengt.12256.aspx",
      "text": "Ballangen svømmehall er stengt inntil videre fordi kommunen 15. desember 2026 påviste legionella i dusjanlegget. Kommunen opplyste at stengingen var forebyggende og at det ikke var meldt smitte da. Ingen dato for gjenåpning er oppgitt. Kontroller oppdatert driftsstatus hos kommunen før besøk."
    },
    "directory": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    "destination": [
      "Ballangen svømmehall",
      "Narvik kommune",
      "1806",
      "Ballangen svømmehall",
      "Ørnåsveien 37",
      "indoor",
      false
    ],
    "location": [
      68.3429339,
      16.8314179
    ],
    "pools": [
      [
        "Svømmebasseng",
        25
      ]
    ],
    "emptySeed": true,
    "checkedAt": "2027-01-02T10:31:09.253Z",
    "validTo": "2027-06-30"
  },
  {
    "sectionId": "no-bjerkvik-svommehall",
    "website": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
    "witnesses": [
      {
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.190Z",
        "digest": "b04f46eb7a34abb994873b22c46c2220e4813f4b0f9b69d4a21dd2b4b85f4916",
        "proof": "Current venue-specific single 25m pool and sauna; generic fellesbad rules conditional on equipment existing"
      },
      {
        "url": "https://jobbsafari.no/jobb/badevakt-100-fast-stilling-x-2-459110",
        "checkedAt": "2027-01-02T10:30:13.329Z",
        "digest": "d84fdbd46bed60bded2583ac828366dcee3e748070b8958793fcc47e01148953",
        "proof": "Aug 2026 Narvik municipality employer-authored complete three-hall comparison: single 25m pools at Ballangen and Bjerkvik, separate 25m pool with tower and child basin at central Narvik"
      },
      {
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.190Z",
        "digest": "9e79f078f24b77b40a1e682e1b01a5f851bfd8e68b7704671a4696279eea9da5",
        "proof": "Current centre-specific tower 1,3,5 m and dedicated child pool"
      }
    ],
    "gallery": [
      {
        "url": "https://www.narvik.kommune.no/handlers/bv.ashx/id1f5041d-d242-4940-b859-e9135738d2da/w1200/q202/kce1bf3bd44aa/bjerkvik-svommehall-1.jpg",
        "source": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
        "bytes": 262725,
        "sha256": "054e7a23b1b160d2d148c0763773fbf2296389300b26c11ff1ed5b5a724938d2"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
        "guidance": "Narvik kommunes sammenlignende beskrivelse av tre svømmehaller (august 2026) og de nåværende hallspesifikke sidene identifiserer stupetårnet ved Idrettens Hus i Narvik sentrum. Kommunens bilde av det ordinære 25 m-bassenget i Bjerkvik viser vanlige bassengkanter, ikke fast hevet stupetårn. Regelen om stupetårn i fellesbad gjelder der det finnes. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
    "destination": [
      "Bjerkvik svømmehall",
      "Narvik kommune",
      "1806",
      "Bjerkvik svømmehall",
      "Nattmålsveien 11, 8530 Bjerkvik",
      "indoor",
      false
    ],
    "location": [
      68.5527519,
      17.5541609
    ],
    "pools": [
      [
        "25 m basseng",
        25
      ]
    ],
    "emptySeed": false,
    "checkedAt": "2027-01-02T10:31:09.253Z",
    "validTo": "2027-06-30"
  },
  {
    "sectionId": "no-hundvag-svommehall",
    "website": "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
    "witnesses": [
      {
        "url": "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.262Z",
        "digest": "7b357e7e71d6ffba61978aa81d20ad6a50380c9376bc542c3a17ec778de6b7f3",
        "proof": "Current Stavanger municipality: 25m pool, no separate child pool, depth max 3.6m"
      },
      {
        "url": "https://www.mercell.com/da-dk/m/file/getfile.ashx?id=37470441#page=6",
        "checkedAt": "2027-01-02T10:30:27.187Z",
        "digest": "80580b45442fcad93f352a04f7c39e3747edb2a24e1d2e987bd609bbedcac6b1",
        "proof": "2013 Hundvåg detailed building report specifies only 1m flexible springboard; generic waterproofing specification on p20 mentions possible fixed structures, not installed tower"
      },
      {
        "url": "https://www.janchristensen.org/000/pdf/Dahl-Christensen.pdf#page=13",
        "checkedAt": "2027-01-02T10:30:26.150Z",
        "digest": "6e0c40a680ea0b645edf9f482222bfee126744a07e8560e20c1ba7fe41ddb06f",
        "proof": "Finished 2015 exact pool interior several perspectives show no tower"
      },
      {
        "url": "https://pooltech.no/hundvag-svommehall/",
        "checkedAt": "2027-01-02T10:30:13.775Z",
        "digest": "4faae3b7aad4803c741f72994b07b7180c9094ff4d5149413c82b0bb8067997b",
        "proof": "Completed pool supplier describes single 25 x15.5 m pool 0.9–3.6m"
      }
    ],
    "gallery": [
      {
        "url": "https://www.stavanger.kommune.no/siteassets/kultur-og-fritid/svommehaller/hundvag-svommehall-inne.jpg",
        "source": "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
        "bytes": 140176,
        "sha256": "fd134afe541ca82859f2df588007562393fa890af63c2bbb68f02397bc7479fe"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
        "guidance": "Stavanger kommunes detaljprosjekt for Hundvåg beskriver et enkelt 1 m sviktbrett. Den ferdigstilte svømmehallen er dokumentert av kunstnerne, bassengleverandøren og kommunens nåværende bilde. Det ordinære 25 m-bassenget har ikke et fast hevet stupetårn; et sviktbrett er noe annet. Dette er ikke opplysning om hvorvidt sviktbrettet er i drift. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Hundvåg Svømmehall",
      "Stavanger kommune",
      "1103",
      "Hundvåg Svømmehall",
      "Austbøgeilen 35, 4085 Hundvåg",
      "indoor",
      false
    ],
    "location": [
      58.9946969,
      5.7402023
    ],
    "pools": [
      [
        "Hovedbasseng",
        25
      ]
    ],
    "emptySeed": false,
    "checkedAt": "2027-01-02T10:31:09.253Z",
    "validTo": "2027-06-30"
  }
];
function exact(s,r){return same(s.location,r.location)&&(s.poolCount==null||s.poolCount===r.pools.length)&&(s.pools?.length===0&&r.emptySeed||s.pools?.length===r.pools.length&&r.pools.every(([name,len])=>s.pools.some(p=>p.name===name&&p.length===len)&&(!r.depth||same(s.pools[0]?.depth,r.depth))));}
const unknown=v=>v===undefined||same(v,{available:null});
export function applyComparativePools152(market,f,s,entry,time){
 const r=comparativePools152.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance};changed=true;
 }
 if(r.notice&&local.format(at)<=r.notice.to&&Array.isArray(s.notices)&&!s.notices.some(n=>same(n,r.notice)||n.url===r.notice.url)){
  s.notices.push(structuredClone(r.notice));changed=true;
 }
 return changed;
}
