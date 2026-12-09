// Round-5 registry — DRAFT, NOT wired, NOT Lenovo-validated.
// Edition window 2026-12-08 -> 2027-01-31. See README.md.
// On merge: Ikaalinen SUPERSEDES the round-4 entry; Kuhmo and Karhula are new.

export const EDITION_WINDOW = { from: '2026-12-08', to: '2027-01-31' };

export const R5_ENTRIES = [
  {
    venueId: 'fi-kuhmon-uimahalli',
    venue: 'Kuhmon uimahalli',
    parser: 'parseKuhmoR5',
    extra: 'kuhmoHolidayClosures',
    status: 'new',
    sources: [
      'https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/',
      'https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/ohjattu-toiminta-ja-tapahtumat/',
    ],
    covers: '2026-12-21..27 week block, swim close = hall close -30 (Mon/Tue 13:00-19:30, Wed 07:00-12:30); 2027-01-01 and 2027-01-06 closed by stated rule. 28–30.12 unpublished; 31.12 closes by 16:00, exact time unpublished.',
  },
  {
    venueId: 'fi-karhulan-uimahalli',
    venue: 'Karhulan uimahalli',
    parser: 'parseKarhulaR5',
    status: 'new',
    sources: [
      'https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/',
      'https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/',
    ],
    covers: '2026-12-31 open 06:30–17:30 swim (hall closes 18:00 by eve rule, swim -30); 2027-01-01 closed. 6.1 unknown, not emitted.',
  },
  {
    venueId: 'fi-ikaalisten-kylpyla',
    venue: 'Ikaalisten kylpylä (Vesitropiikki)',
    parser: 'parseIkaalinenR5',
    status: 'supersedes-round-4',
    sources: [
      'https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto',
      'https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa',
    ],
    covers: '24/25/26.12 from the Christmas programme; 23.12, 31.12, 1.1, 6.1 at normal week hours, DERIVED from the "open every day of the year" claim — re-check for a published exception before wiring. All closes are swim closes (hall -30: 24.12 19:30, otherwise 20:30).',
  },
];
