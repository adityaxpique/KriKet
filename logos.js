/* Sponsor logos for the #KriKet invite, shared by the website and the video.
   sponsorLogo(sponsor, index) returns an inline SVG lockup: an emblem + a wordmark.
   The wordmark uses currentColor, so it reads white on dark backgrounds and navy on light ones.
   Styles alternate: 0 = crest shield, 1 = sunburst roundel. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function shield(s) {
    var name = esc(s.name.toUpperCase()), w = 108 + name.length * 30;
    return '<svg class="logo logo-shield" viewBox="0 0 ' + w + ' 100" role="img" aria-label="' + esc(s.name) + ' Family">' +
      '<path d="M6 8 H84 V50 C84 76 62 90 45 96 C28 90 6 76 6 50Z" fill="#12263f" stroke="#e9b949" stroke-width="4"/>' +
      '<path d="M16 20 H74 V48 C74 68 58 80 45 85 C32 80 16 68 16 48Z" fill="none" stroke="#e9b949" stroke-width="1.5" opacity=".6"/>' +
      '<text x="45" y="76" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="44" fill="#e9b949">' + esc(s.name[0].toUpperCase()) + '</text>' +
      '<path d="M45 13 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1z" fill="#e9b949"/>' +
      '<text x="100" y="58" font-family="Anton, Impact, sans-serif" font-size="58" font-style="italic" letter-spacing="2" fill="currentColor" transform="skewX(-8)" transform-origin="100 58">' + name + '</text>' +
      '<path d="M100 70 C ' + (100 + w * .25) + ' 60, ' + (100 + w * .45) + ' 60, ' + (w - 6) + ' 66" stroke="#e9b949" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<text x="102" y="93" font-family="Oswald, sans-serif" font-weight="500" font-size="15" letter-spacing="8" fill="currentColor">FAMILY</text></svg>';
  }

  function roundel(s) {
    var name = esc(s.name.toUpperCase()), w = 112 + name.length * 34, rays = '';
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, b = a + Math.PI / 16;
      rays += 'M' + (48 + Math.cos(a) * 30).toFixed(1) + ' ' + (50 + Math.sin(a) * 30).toFixed(1) +
        ' L' + (48 + Math.cos(a + Math.PI / 32) * 47).toFixed(1) + ' ' + (50 + Math.sin(a + Math.PI / 32) * 47).toFixed(1) +
        ' L' + (48 + Math.cos(b) * 30).toFixed(1) + ' ' + (50 + Math.sin(b) * 30).toFixed(1) + 'Z ';
    }
    return '<svg class="logo logo-roundel" viewBox="0 0 ' + w + ' 100" role="img" aria-label="' + esc(s.name) + ' Family">' +
      '<path d="' + rays + '" fill="#e9b949"/>' +
      '<circle cx="48" cy="50" r="33" fill="#b3122e" stroke="#fff" stroke-width="4"/>' +
      '<circle cx="48" cy="50" r="25" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/>' +
      '<text x="48" y="67" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="44" fill="#fff">' + esc(s.name[0].toUpperCase()) + '</text>' +
      '<text x="108" y="56" font-family="Oswald, sans-serif" font-weight="600" font-size="50" letter-spacing="7" fill="currentColor">' + name + '</text>' +
      '<rect x="108" y="66" width="' + (w - 116) + '" height="5" fill="#b3122e"/>' +
      '<text x="109" y="93" font-family="Oswald, sans-serif" font-weight="500" font-size="15" letter-spacing="8" fill="currentColor">FAMILY</text></svg>';
  }

  window.sponsorLogo = function (s, i) { return (i % 2 ? roundel : shield)(s); };
})();
