/* نبيه — SVG icon set (no emoji as icons) */
var ICON_PATHS={
  /* ui */
  close:'M6 6l12 12M18 6L6 18',
  back:'M15 5l-7 7 7 7',
  fwd:'M9 5l7 7-7 7',
  restart:'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
  bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  flag:'M5 21V4M5 4h11l-2 3.5L16 11H5',
  coin:'M12 3c4.4 0 8 1.8 8 4s-3.6 4-8 4-8-1.8-8-4 3.6-4 8-4zM4 7v6c0 2.2 3.6 4 8 4s8-1.8 8-4V7',
  star:'M12 3.5l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10l6.1-.9z',
  lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  play:'M8 5l11 7-11 7z',
  grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-3.6 3.6-6 8-6s8 2.4 8 6',
  mail:'M3 6h18v12H3zM3 7l9 6 9-6',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.2A1.6 1.6 0 0 0 7.9 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4 13.9H3a2 2 0 1 1 0-4h.2A1.6 1.6 0 0 0 4.6 7.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1.2z',
  sound:'M11 5L6 9H3v6h3l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  mute:'M11 5L6 9H3v6h3l5 4zM17 9l5 6M22 9l-5 6',
  check:'M5 13l4 4L19 7',
  info:'M12 11v6M12 7.5v.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  erase:'M20 20H9L3 14l7-7 10 10zM13 7l6 6',
  trophy:'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M9 20h6M12 14v6',
  adplay:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5l6 3.5-6 3.5z',
  up:'M12 19V6M5 12l7-7 7 7', down:'M12 5v13M19 12l-7 7-7-7',
  left:'M19 12H6M12 5l-7 7 7 7', right:'M5 12h13M12 19l7-7-7-7',
  paint:'M19 3H5a2 2 0 0 0-2 2v6h18V5a2 2 0 0 0-2-2zM3 11v4a4 4 0 0 0 4 4h2v2h4v-6H7',
  logout:'M10 21H5V3h5M16 16l4-4-4-4M20 12H9',
  home:'M4 10l8-7 8 7v10H4z',
  /* game types */
  g_sudoku:'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',
  g_sequence:'M4 12h12M12 7l5 5-5 5M19 7v10',
  g_memory:'M4 6h7v12H4zM13 6h7v12h-7zM7.5 11v2M16.5 11v2',
  g_lights:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  g_slide:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM17 15v4M15 17h4',
  g_math:'M12 5v14M5 12h14',
  g_nonogram:'M4 4h16v16H4zM4 10h16M4 16h16M10 4v16M16 4v16M4 10h6v6H4z',
  g_odd:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  g_water:'M9 3h6v5l3 7a4 4 0 0 1-3.6 5.8H9.6A4 4 0 0 1 6 15l3-7zM6.5 14h11',
  g_pipes:'M3 12h6a3 3 0 0 0 3-3V3M12 21v-6a3 3 0 0 1 3-3h6',
  g_maze:'M3 3h18v18H3zM3 8h10M21 13H11M7 21v-8M16 3v6',
  g_simon:'M4 13a8 8 0 0 1 16 0M7 17a5 5 0 0 1 10 0M11 21h2',
  g_match3:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5zM10 7.5h4M7.5 10v4',
  g_blast:'M12 3l2.2 4.6L19 9l-3.6 3.3.9 4.9L12 14.9 7.7 17.2l.9-4.9L5 9l4.8-1.4zM4 20l2-1M20 20l-2-1M12 21v-2',
  g_dots:'M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01M6 6h6v6h6',
  g_words:'M4 7V5h16v2M12 5v14M9 19h6',
  g_know:'M12 3l9 5-9 5-9-5zM5 10.5V16c0 1.7 3.1 3 7 3s7-1.3 7-3v-5.5',
  g_anagram:'M4 15h4l2-6 2 6h4M6 9h.01M18 15h.01M3 5h18v14H3z',
  g_missing:'M5 12h4M11 12h2M15 12h4M4 6h16v12H4zM13 9v6',
  g_wordsearch:'M4 4h16v16H4zM8 8l8 8M8 16l8-8M4 10h16M10 4v16',
  g_history:'M12 7v5l3 2M3 12a9 9 0 1 0 2.6-6.4M3 4v4h4',
  g_geo:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18',
  g_bio:'M8 3c0 5 8 5 8 10s-8 5-8 8M16 3c0 3-2.6 4.3-5 5M8 13c2.4.7 5 2 5 5M7 7h10M7 17h10',
  g_general:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.3 9.5a2.8 2.8 0 1 1 3.7 2.6c-.6.3-1 .9-1 1.6v.3M12 17h.01',
  cup:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M10 17h4M9 21h6M12 13v4',
  crown:'M4 18h16M5 18l-1.5-9L9 12l3-6 3 6 5.5-3L19 18z'
};
/* filled symbol shapes used by the memory game (distinct silhouettes, not emoji) */
var SYMBOLS=[
 {c:'#6D3BF5',d:'M32 6l7.6 15.9L56 24.2 44 36.3l2.9 17L32 45.2 17.1 53.3 20 36.3 8 24.2l16.4-2.3z'},
 {c:'#EC4899',d:'M32 56S8 42 8 25.5A12.5 12.5 0 0 1 32 20a12.5 12.5 0 0 1 24 5.5C56 42 32 56 32 56z'},
 {c:'#0E9F6E',d:'M32 8a24 24 0 1 0 0 48 24 24 0 0 0 0-48zm0 11a13 13 0 1 1 0 26 13 13 0 0 1 0-26z'},
 {c:'#F5A524',d:'M32 6l26 46H6z'},
 {c:'#2B8FE0',d:'M32 6c8 11 16 19 16 28a16 16 0 1 1-32 0c0-9 8-17 16-28z'},
 {c:'#E24C41',d:'M12 12h40v40H12z'},
 {c:'#8B5CF6',d:'M32 4l10 18 18 10-18 10-10 18-10-18L4 32l18-10z'},
 {c:'#0EA5A5',d:'M44 6a26 26 0 1 0 14 34A22 22 0 0 1 44 6z'},
 {c:'#D97706',d:'M20 6h24l-6 20h12L24 58l6-24H16z'},
 {c:'#DB2777',d:'M32 10a10 10 0 0 1 10 10c0 4-2 6-2 10h-16c0-4-2-6-2-10a10 10 0 0 1 10-10zM24 36h16v6H24zM26 46h12l-6 8z'},
 {c:'#16A34A',d:'M32 58C18 48 10 36 10 26A22 22 0 0 1 54 26c0 10-8 22-22 32zm0-40a8 8 0 1 0 0 16 8 8 0 0 0 0-16z'},
 {c:'#7C3AED',d:'M10 32h18V10h8v22h18v8H36v22h-8V40H10z'},
 {c:'#0891B2',d:'M8 40c8-20 20-28 48-28-6 14-16 24-30 28-8 2-14 4-18 8zM10 54c2-8 8-12 14-14'},
 {c:'#CA8A04',d:'M32 6l8 16 18 2-13 13 3 18-16-9-16 9 3-18L6 24l18-2z'}
];
function Icon(name,size){
  var d=ICON_PATHS[name]||ICON_PATHS.info;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '+
         'stroke-linejoin="round" aria-hidden="true"'+(size?' width="'+size+'" height="'+size+'"':'')+'><path d="'+d+'"/></svg>';
}
function IconFill(name){
  var d=ICON_PATHS[name]||ICON_PATHS.star;
  return '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
}
function SymbolSVG(i){
  var s=SYMBOLS[i%SYMBOLS.length];
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+s.d+'" fill="'+s.c+'"/></svg>';
}
