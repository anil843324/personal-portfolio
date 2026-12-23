const lines = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
  list:'M9 5h12M9 12h12M9 19h12M3 5l1 1 2-2M3 12l1 1 2-2M3 19l1 1 2-2',
  bookmark:'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  trophy:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 5 5M17 5h4v2a5 5 0 0 1-5 5M12 14v6M8 21h8',
  back:'M20 12H4m6-6-6 6 6 6', arrow:'M4 12h16m-6-6 6 6-6 6',
  left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  settings:'M10 3l.5-1h3L15 5l2 .7 3-.2 1.5 3-2 2.5v2l2 2.5-1.5 3-3-.2-2 .7-1.5 3h-3L9 19l-2-.7-3 .2-1.5-3 2-2.5v-2l-2-2.5 1.5-3 3 .2L9 5zM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',
  fire:'M12 2c.5 5-5 6-4 11-2-1-2-3-2-4-6 9 2 13 6 13s12-4 6-15c0 3-1 4-2 4 1-4-2-7-4-9zM10 21q-2-3 2-7 4 4 2 7',
  bolt:'M14 2L4 14h7l-1 8 10-13h-7z', play:'M6 4v16l13-8z',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 4V3m0 4h4',
  chart:'M4 19v-6m5 6V9m5 10V5m5 14V2', check:'M4 12l5 5L20 6',
  medal:'M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0M7 14l-1 8 6-3 6 3-1-8M10 9l1.5 1.5L15 7',
  star:'M12 2l3 6.5L22 10l-5 5 1 7-6-3.5L6 22l1-7-5-5 7-1.5z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
  interview:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0m-9 1v3',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5', close:'M6 6l12 12M6 18 18 6',
  trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
  format:'M8 4H4v16h4M16 4h4v16h-4M9 10h6m-6 4h4',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  strings:'M3 5h12M9 5v15M6 20h6m0-9h9m-4.5 0v9',
  arrays:'M2 7h20v10H2zM9 7v10m6-10v10', numbers:'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  'two-pointers':'M2 12h8L6 8m4 4-4 4m16-4h-8l4-4m-4 4 4 4',
  'sliding-window':'M3 5h18v14H3zM8 5v14m8-14v14',
  stack:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  sorting:'M3 6h10M3 12h7M3 18h4m10-14v16l-4-4m4 4 4-4',
  'prefix-sum':'M19 5H6l7 7-7 7h13',intervals:'M4 5v6m0-3h11m0-3v6m-6 2v6m0-3h11m0-3v6',
  bars:'M3 20V4m0 16h18M7 14l4-5 4 3 6-8',flag:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0'
};
export const icon = (key,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[({matrix:'grid',recursion:'reset','hash-map':'numbers','binary-search':'search'})[key]||key]||lines.star}"/></svg>`;

// Layered ridgelines, individual evergreens and a winding path to the summit.
export function landscape() {
  function grove(x,y,n,scale,color,grade) {
    return Array.from({length:n},(_,i)=>{
      const h=scale*(.4+.6*Math.abs(Math.sin(i*73+4)));
      return `<use href="#pine" transform="translate(${x+i*scale*13} ${y+grade*i+Math.sin(i)*4}) scale(${h.toFixed(2)})" fill="${color}"/>`;
    }).join('');
  }
  return `<svg class="scene" viewBox="0 0 680 248" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <defs>
      <path id="pine" d="M-1 2v-8l-12 1 7-10-4 1 5-10-3 1 5-11-2 2L0-48l6 16-3-2 5 11-3-1 6 11-4-2 7 10L1-6v8Z"/>
      <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".31" stop-color="white"/></linearGradient>
      <mask id="mist"><path fill="url(#fade)" d="M0 0h680v248H0z"/></mask>
    </defs>
    <g mask="url(#mist)">
      <circle cx="385" cy="104" r="61" fill="#f3d19b"/>
      <g fill="none" stroke="#fffdf2" stroke-width="2" opacity=".75" stroke-linecap="round">
        <path d="M134 104h161m-78-9h45m154-18h83m-42 9h69M540 38h61m-23 9h46"/>
      </g>
      <path fill="#c4d2bc" d="M0 182L104 122l57 15 84-43 75 38 42-24 69 32 84-40 34 14 98-59 33 9v184H0Z"/>
      <path fill="#a5bea9" d="M0 155l95 9 49-23 45 15 102-37 35 19 33-2 40 12 108-39 50 4L680 71v177H0Z"/>
      <path fill="#8caa94" d="M0 161q112-42 242 2t238 6q121-61 200-71v150H0Z"/>
      ${grove(200,180,28,.47,'#789c83',.65)}
      <path fill="#789c83" d="M0 177q211-42 392 3t288-46v114H0Z"/>
      <path fill="#699175" d="M179 245c128-86 214-86 292-129 41-21 56-10 85 9 36 22 67 29 124 41v82z"/>
      <path fill="#8fad79" d="M82 248c53-27 219-59 271-77 64-20 123-77 163-63-14 47-130 85-129 140Z"/>
      <path fill="#e8dfb7" d="M507 107c-3 10-76 27-52 36 48 17-28 33-73 45-107 27 66 26 53 60h-73c24-18-95-26-32-52 39-17 180-35 118-50-29-13 43-28 59-39Z"/>
      <g class="pole" stroke="#3a604a" stroke-width="3"><path d="M507 107V49"/></g>
      <path class="pennant" d="M508 50c16-10 26 9 45-2l-6 13 6 10c-19 10-30-9-45 2" fill="#315741"/>
      <path d="M215 67q6-2 10 4 1-6 8-7m10-10q5 0 8 4 2-5 7-5m17 25q5-3 9 3 2-5 8-5" stroke="#52705a" fill="none" stroke-width="2" stroke-linecap="round"/>
      ${grove(516,175,25,.65,'#4a795d',-1.9)}
      <path fill="#4a795d" d="M301 248q128-60 243-80t136-62v142Z"/>
      ${grove(455,226,21,.95,'#325d48',-3)}
      <path fill="#325d48" d="M389 248q97-45 165-54t126-52v106Z"/>
      ${grove(530,248,7,2.1,'#234b38',-2)}
      <path fill="#234b38" d="M461 248q108-30 219-41v41Z"/>
      ${grove(112,236,11,.96,'#5f8665',.3)}
      <path fill="#5f8665" d="M0 248v-62q228 32 305 62Z"/>
      ${grove(100,252,4,1.6,'#43694e',1)}
    </g></svg>`;
}
