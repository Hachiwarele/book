const icons = {
  book: '<path d="M12 5.5C9.5 3.8 6.4 3.4 3.2 4.3v14.2c3.2-.8 6.3-.4 8.8 1.4 2.5-1.8 5.6-2.2 8.8-1.4V4.3c-3.2-.9-6.3-.5-8.8 1.2zm0 0v14.4M6.1 8.2c1.1 0 2.1.2 3 .7m-3 2.8c1.1 0 2.1.2 3 .7m8.8-4.2c-1.1 0-2.1.2-3 .7m3 2.8c-1.1 0-2.1.2-3 .7"/>',
  search: '<circle cx="10.7" cy="10.7" r="5.9"/><path d="m15 15 5 5"/>',
  bookmark: '<path d="M6.6 4h10.8v16l-5.4-3.8L6.6 20z"/>',
  clock: '<circle cx="12" cy="12" r="8.3"/><path d="M12 7.5V12l3.7 2"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--control-bg,#3b2417)"/><circle cx="15" cy="12" r="2" fill="var(--control-bg,#3b2417)"/><circle cx="10" cy="17" r="2" fill="var(--control-bg,#3b2417)"/>',
  back: '<path d="m11 5-7 7 7 7M4 12h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  up: '<path d="m6 14 6-6 6 6"/>',
  down: '<path d="m6 10 6 6 6-6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  leaf: '<path d="M3 19C11 16 15 10 19 4M10 15c-5 2-7 1-8-2 4-1 6-1 8 2zm3-4c-4 0-5-2-5-5 3 1 5 2 5 5zm3-4c0-4 1-6 5-6 0 4-2 6-5 6zm-6 8c5-3 8-2 10 0-3 3-7 3-10 0zm4-4c4-3 7-4 9-2-1 2-6 4-9 2z"/>',
};

export function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

const crescent = '<path fill="currentColor" stroke="none" d="M40 8a24 24 0 1 0 15 31C33 47 21 23 40 8Z"/>';

const emblems = {
  album: '<rect x="12" y="14" width="40" height="34" rx="2"/><circle cx="25" cy="24" r="4" fill="currentColor"/><path d="m14 44 13-12 8 6 7-9 8 10v7H14z" fill="currentColor" fill-opacity=".52"/><path d="M18 53h28"/>',
  ledger: '<path d="M50 23c-5-7-15-9-23-7l-5-5-3 9c-5 3-9 8-9 15H5v8h10l4 8h7l2-5h13l3 5h7l2-11c3-1 5-5 5-9m-9-7 6-4 3 4"/><path d="M28 23h13"/><circle cx="19" cy="31" r="1.5" fill="currentColor"/><path d="M29 10c3-4 9-4 12 0"/>',
  cookbook: '<path d="M17 10v13c0 6 12 6 12 0V10m-6 0v42m18-23v23m0-23c-10 0-9-19 0-19s10 19 0 19Z"/><path d="M12 56h40" opacity=".5"/>',
  journal: '<path d="M16 37c-13-2-11-20 2-20 2-10 20-14 25 0 13-1 17 16 5 20v14H16zm0 8h32m-24-6v-8m8 8V28m8 11v-8"/>',
  lammy: '<path d="M32 22c-7-6-16-7-26-6v29c10-1 19 0 26 6 7-6 16-7 26-6V16c-10-1-19 0-26 6zm0 0v29M12 24c5 0 10 1 14 4m-14 3c5 0 10 1 14 4m-14 3c5 0 10 1 14 4m26-18c-5 0-10 1-14 4m14 3c-5 0-10 1-14 4m14 3c-5 0-10 1-14 4"/>',
  midnight: crescent + '<path d="M50 11v13m-6-6h12M19 45v8m-4-4h8M11 14v6m-3-3h6"/>',
  pantry: '<rect x="18" y="9" width="28" height="46" rx="4"/><path d="M18 25h28m-23-11v6m0 10v9m0 16v4m18-4v4"/><path d="M37 15v5m-2-2.5h4" opacity=".65"/>',
  gingham: '<path d="M23 13h18l9 13a22 22 0 1 1-36 0z" fill="currentColor" fill-opacity=".12"/><path d="M21 12h22v6H21zM12 36c14-4 25 10 40 0"/><path d="M31 25v8m-4-4h8m4 15v7m-3.5-3.5h7"/>',
  island: '<path d="M31 53c-3-17 1-31 12-43-4 12-4 23-2 34M33 29C26 11 14 9 7 15c10 0 17 7 24 19m4-9c6-12 16-13 23-8-8 2-13 6-21 15M10 51c7-7 16-7 22 0 7 7 15 7 22 0"/>',
  field: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="17" stroke-width="1"/><path d="m39 16-3 19-11 13 3-19z" fill="currentColor" fill-opacity=".6"/><path d="M32 7v5m0 40v5M7 32h5m40 0h5"/>',
};

const sprig = (leaf, bloom, flower = false) => `
  <path d="M17 104C43 84 67 50 89 9m-44 65-7-32m4 38 42-13M61 53l-1-25m4 24 30-13" fill="none" stroke="${leaf}" stroke-width="1.45"/>
  <g fill="${leaf}"><path d="M35 85c-15 1-23-7-24-14 10 1 19 5 24 14zm12-15c-13-3-15-13-16-20 10 5 14 10 16 20zm1 8c11-13 23-13 31-11-6 9-18 12-31 11zm18-29c-9-9-11-18-6-24 6 8 8 16 6 24zm7-6c11-11 18-14 25-10-2 8-14 12-25 10zM21 98c15-7 23-5 29 0-10 4-19 4-29 0z"/></g>
  <g fill="${bloom}" transform="rotate(27 86 22)">
  ${flower ? '<ellipse cx="83" cy="27" rx="4" ry="8"/><ellipse cx="91" cy="24" rx="4" ry="8"/><ellipse cx="82" cy="17" rx="4" ry="7"/><ellipse cx="91" cy="14" rx="3.5" ry="7"/><ellipse cx="85" cy="7" rx="3" ry="6"/>' : '<path d="M83 31c-5-7-7-12-3-18 6 5 7 11 3 18zm4 1c5-8 9-11 14-11-1 8-7 12-14 11zm1-14c1-9 4-13 8-15 1 6-2 13-8 15z"/>'}
  </g>`;

const landscape = `
  <path fill="#d5ca97" d="M0 104V51L21 32l12 12L53 14l16 23 9-7 32 31v43z"/>
  <path fill="#75845e" d="M0 106V63l29-22 10 8 27-16 11 9 9-1 24 24v41z"/>
  <path fill="#a6a06a" d="M0 64c26 2 43-11 62-12 18-1 33 9 48 14v42H0z"/>
  <path fill="#4a7678" d="M0 78c31-9 53-4 72-8 13-3 26-9 38-7v45H0z"/>
  <path fill="none" stroke="#e5c991" stroke-width="1.1" d="M8 92c22-5 37-2 49-4s22-5 32-3m-53-8 25-1m24 18 18-3M20 103l16-4"/>
  <path fill="#3d5d45" d="M0 94c13 3 16 1 26 16H0zm110-4c-10 4-23 6-28 20h28z"/>
  <path fill="#767d47" d="M4 100 0 87l10 14-1-8 6 12m77-2 6-14-2 13 13-9-4 12"/>
`;

const motifs = {
  album: sprig('#64664b', '#a67c32', true),
  ledger: '<g fill="none" stroke="#c6a168" stroke-width="1.4"><path d="M10 60h90M24 54c24-13 32 25 58 0M24 65c24 13 32-25 58 0"/><path d="m55 46 8 14-8 14-8-14zM17 60l-5-5-5 5 5 5zm86 0-5-5-5 5 5 5z"/></g>',
  cookbook: '<ellipse cx="55" cy="87" rx="39" ry="9" fill="#79553a" opacity=".18"/><path d="M24 55h62l-3 16c-4 17-16 21-28 21s-24-4-28-21z" fill="#a64e33"/><path d="M28 59c4 19 13 26 24 27-8-8-12-25-12-26zm51 3c-2 15-7 22-14 24 11-1 16-10 17-21z" fill="#ca7850"/><path d="M23 56h-9c-4 0-4 7 2 8h10m61-8h9c4 0 4 7-2 8H84" fill="none" stroke="#794329" stroke-width="3"/><ellipse cx="55" cy="55" rx="34" ry="8" fill="#bf6845"/><path d="M48 49c-1-6 1-9 7-9s8 3 7 9z" fill="#68432a"/><path d="M46 34c-5-7 6-10 2-19m13 18c-4-6 6-8 3-15" fill="none" stroke="#a97750" opacity=".5"/>',
  journal: sprig('#b8aa71', '#d6b378'),
  lammy: sprig('#726d56', '#765a88', true),
  midnight: '<path fill="#9c7580" opacity=".7" d="M0 83 15 65l11 8 14-13 16 11 23-13 31 30v22H0z"/><path fill="#594757" d="m0 90 31-18 22 13 16-8 41 18v15H0z"/><path fill="#202635" d="m3 110 52-29 53 29zm59-12 31 12H63z"/><path fill="#efc985" d="M52 96h10v14H52z"/><path fill="#222938" d="M36 83v-7c0-3 3-5 5-6l-2-8 4 3 4-4v9c5 5 4 11 0 13z"/><path d="M43 80c-10 5-18 2-16-5" fill="none" stroke="#222938" stroke-width="2"/><g fill="#dfc99c"><circle cx="19" cy="34" r="1"/><circle cx="76" cy="24" r="1.3"/><circle cx="89" cy="43" r="1"/><circle cx="42" cy="43" r="1"/></g>',
  pantry: '<path fill="#687c44" d="M60 79c-4-29 15-45 21-41 5 4-2 18-15 31 14-14 24-18 27-11 2 10-9 18-33 24 13-6 27-6 27 0-1 8-14 10-30 8zm1 4c-4-24 2-41 7-41 8 0 3 18-7 41z"/><path fill="none" stroke="#b6ac6d" d="m57 85 24-38M58 87l31-24"/><path fill="#a64d36" d="M27 67c8-5 15-5 21 0 14-5 24 6 19 21-3 11-13 15-24 13-11 3-24-3-25-17-2-8 2-14 9-17z"/><path fill="#d78558" d="M25 84c-4-10 6-17 15-12-8 2-11 6-15 12z"/><path fill="#596d43" d="m44 68-7-10 9 5 7-4-3 7 9 3-10 1-5 6-2-6-9-3z"/>',
  gingham: '<path d="M33 68c18-1 19-28 36-26 14 2 10 19-3 16-10-2-9-15-19-17-19-3-20 16-4 18 15 3 30 8 35 28M51 56c7 15 3 28-7 34" fill="none" stroke="#945c62" stroke-width="2.5"/><path d="M22 42v12m-6-6h12m65-13v12m-6-6h12m-7 29v8m-4-4h8" fill="none" stroke="#a47863" stroke-width="1.4"/>',
  island: landscape,
  field: '<path fill="#8b7658" d="M28 85c0-22 22-40 37-31 8 4 12 12 19 16l11 5-9 7c-3 8-13 15-30 15-15 0-24-4-28-12z"/><path fill="#c4a67f" d="M66 69c7 0 12 6 20 8l-8 12c-8 5-18 5-22 1 7-4 4-16 10-21z"/><circle cx="74" cy="77" r="2.3" fill="#4f382b"/><circle cx="92" cy="76" r="2.7" fill="#493629"/><path stroke="#ddc194" fill="none" d="m35 77 6-6m1 12 7-8m-1-10 7-7m2 13 5-7m-10 19 5-8m-15-7 3-6"/><path fill="#7c8051" d="M27 97c-14-2-18-12-15-16 8 3 13 8 15 16zm-2-2c-1-12 4-16 8-16 1 8-2 12-8 16zm56 3c11-10 18-11 22-8-4 7-11 9-22 8z"/>',
};

function drawEmblem(mark, className) {
  return `<svg class="${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${mark}</svg>`;
}

export function emblem(theme) {
  return drawEmblem(emblems[theme], 'emblem');
}

export function motif(theme, className = 'motif') {
  return `<svg class="${className}" viewBox="0 0 110 110" aria-hidden="true">${motifs[theme]}</svg>`;
}

const spineEmblems = {
  album: emblems.album,
  ledger: '<path d="M8 29h48M12 35h40" stroke-width="1.25"/>',
  midnight: crescent,
  gingham: emblems.gingham,
};

export function spineMotif(theme) {
  const mark = spineEmblems[theme];
  return mark ? drawEmblem(mark, 'spine-mark') : motif(theme, 'spine-mark');
}

export function bindingBorder() {
  const curl = '<path d="M3 19V5c0-1 1-2 2-2h14M6 13c-1-6 7-7 8-2 1 6-8 8-9 3m6-8c6-1 8 3 7 6m-5 6c-2 1-5 1-7-1M13 6c1 5 5 8 10 8M6 13c5 1 8 5 8 10"/>';
  return `<i class="binding-line" aria-hidden="true"></i><span class="binding-ornaments" aria-hidden="true">${[0,1,2,3].map(n => `<svg class="corner corner-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".9">${curl}</svg>`).join('')}</span>`;
}

// Local copies of the actual app artwork, framed like a bookplate.
export function appBadge(book, className = '') {
  return book.appIcon ? `<span class="app-bookplate ${className}" aria-hidden="true"><img src="./assets/app-icons/${book.id}.webp" alt="" width="180" height="180" draggable="false"></span>` : '';
}
