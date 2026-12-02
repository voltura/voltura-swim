const marks = {
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/>',
  map: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  district: '<path d="M3 21h18M5 21V10h5v11m0 0V4h5v17m0 0v-8h4v8M7 13h.01m0 3h.01m5-9h.01m0 4h.01m0 4h.01m5 1h.01"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  filter: '<path d="M3 4h18l-7 8v7l-4 2v-9Z"/>',
  sliders: '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h2m4 0h12"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  directions: '<path d="m21 3-7 18-3-8-8-3 18-7Z"/>',
  length: '<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4"/>',
  sauna: '<path d="M5 21c4-5-4-7 0-12m7 12c4-5-4-7 0-12m7 12c4-5-4-7 0-12"/>',
  hotTub: '<path d="M3 13h18l-2 6H5l-2-6Zm5-3c3-2-2-3 0-6m4 6c3-2-2-3 0-6m4 6c3-2-2-3 0-6"/>',
  gym: '<path d="M5 8v8m14-8v8M8 6v12m8-12v12m-8-6h8M3 10v4m18-4v4"/>',
  classes: '<path d="M3 18c3 0 3-2 6-2s3 2 6 2 3-2 6-2M6 13l4-3 4 3m-4-3 3-4 4 2"/><circle cx="6" cy="8" r="1.5"/>',
  settings: '<path d="m10 3-.8 2.4-2 .9L5 5.2 3 7l1.2 2.3-.8 2L1 12v2.6l2.4.7.8 2-1.2 2.2 2 2 2.2-1.1 2 .8L10 23h3l.7-2.8 2-.8 2.2 1.1 2-2-1.1-2.2.8-2 2.4-.7V12l-2.4-.7-.8-2 1.1-2.3-2-1.8-2.2 1.1-2-.9L13 3Z" transform="translate(1 -1) scale(.93)"/><circle cx="12" cy="11.4" r="3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  external: '<path d="M13 4h7v7m0-7-9 9m7-1v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  share: '<path d="M12 16V3m-4 4 4-4 4 4M6 12H4v9h16v-9h-2"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3 17 5-4 4 4 4-6 5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  swim: '<path d="M2 19c4 0 4-2 7-2s3 2 6 2 4-2 7-2M3 15l7-5 5 4m-5-4 4-6 5 2"/><circle cx="6" cy="9" r="2"/>',
  outdoor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  indoor: '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-6h6v6"/>',
} as const;

export function icon(name: keyof typeof marks, size = 20) {
  return `<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${marks[name]}</svg>`;
}
