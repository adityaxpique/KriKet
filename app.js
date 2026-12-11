/* THE KRIKET LEAGUE. Vanilla JS, no build step. Reads everything from window.INVITE (config.js). */
(function () {
  'use strict';
  var C = window.INVITE || {};
  var P1 = C.p1 || {}, P2 = C.p2 || {}, EV = C.events || [], SP = C.sponsors || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var enc = encodeURIComponent;
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function parts(iso) { var p = iso.split('-').map(Number); return { y: p[0], m: p[1] - 1, d: p[2], wd: new Date(p[0], p[1] - 1, p[2]).getDay() }; }
  function hr(h) { h = h % 24; return h === 0 ? 'Midnight' : h === 12 ? 'Noon' : (h % 12) + (h < 12 ? ' AM' : ' PM'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var M = parts(C.mainDateISO), mainEv = EV.filter(function (e) { return e.main; })[0] || EV[EV.length - 1] || {};
  var couple = P1.name + ' & ' + P2.name;
  var first = EV.length ? parts(EV[0].dateISO) : M;
  var range = (first.m === M.m ? first.d : first.d + ' ' + MON[first.m].slice(0, 3)) + '–' + M.d + ' ' + MON[M.m].slice(0, 3) + ' ' + M.y;

  /* ---------- the guest: ?to=Kapoor+family ---------- */
  var to = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
  if (to) $$('.to-line').forEach(function (el) { el.textContent = 'Selected: ' + to; el.hidden = false; });

  /* ---------- simple facts ---------- */
  var facts = { n1: P1.name, n2: P2.name, seriesLine: EV.length + ' matches · ' + range };
  $$('[data-f]').forEach(function (el) { var k = el.getAttribute('data-f'), v = k in facts ? facts[k] : C[k]; if (v != null) el.textContent = v; });
  $$('[data-total]').forEach(function (el) { el.textContent = (C.total || {})[el.getAttribute('data-total')] || ''; });
  $$('[data-maps]').forEach(function (a) { a.href = C.mapsUrl; });
  $$('[data-pdf]').forEach(function (a) { a.href = C.dressPdf; });
  $$('[data-av]').forEach(function (img) { var p = img.getAttribute('data-av') === 'p1' ? P1 : P2; img.src = p.avatar; });
  $$('[data-act]').forEach(function (img) { var p = img.getAttribute('data-act') === 'p1' ? P1 : P2; img.src = p.action || p.avatar; });
  $$('[data-img]').forEach(function (img) { var src = C[img.getAttribute('data-img')]; if (src) img.src = src; else img.remove(); });
  document.title = (C.hashtag || couple) + ' · ' + couple + ' · The Final';

  /* ---------- sponsors: logo badges + the boundary boards ---------- */
  $$('[data-sponsors]').forEach(function (ul) {
    ul.innerHTML = SP.map(function (s, i) { return '<li>' + window.sponsorLogo(s, i) + '</li>'; }).join('');
  });
  var board = SP.map(function (s, i) { return '<span class="hl">' + window.sponsorLogo(s, i) + '</span><i>★</i>'; }).join('') +
    '<span class="h3c">' + esc(C.hashtag) + '</span><i>★</i><span>Official sponsors of this love story</span><i>★</i>';
  $$('[data-hoard]').forEach(function (el) { el.innerHTML = board + board; });

  /* ---------- scoreboard ---------- */
  function plates(str) { return String(str).split('').map(function (c) { return c === ',' ? '<span class="sep">,</span>' : '<span class="pl">' + c + '</span>'; }).join(''); }
  var tgt = $('[data-plates="target"]');
  if (tgt) tgt.innerHTML = [('0' + M.d).slice(-2), ('0' + (M.m + 1)).slice(-2), String(M.y).slice(-2)].map(function (n) { return '<span class="pl">' + n + '</span>'; }).join('<span class="sep">·</span>');
  var since = parts(C.partnershipSince || '2023-05-01');
  var days = Math.max(0, Math.floor((Date.now() - Date.UTC(since.y, since.m, since.d)) / 86400000));
  var dEl = $('[data-plates="days"]'); if (dEl) dEl.innerHTML = plates(String(days));

  var target = Date.UTC(M.y, M.m, M.d) + ((mainEv.start || 0) * 60 - 330) * 60000;   // India time, UTC+5:30
  var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function setPlate(el, v) { if (el.textContent === v) return; el.textContent = v; if (!reduce) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); } }
  function tick() {
    var t = Math.max(0, target - Date.now()) / 1000;
    setPlate(cd.d, two(Math.floor(t / 86400))); setPlate(cd.h, two(Math.floor(t / 3600) % 24));
    setPlate(cd.m, two(Math.floor(t / 60) % 60)); setPlate(cd.s, two(Math.floor(t) % 60));
  }
  tick(); setInterval(tick, 1000);

  /* ---------- 1st innings scorecard ---------- */
  var rows = $('.bat-rows');
  if (rows) rows.innerHTML = (C.innings || []).map(function (b) {
    return '<li class="bat-row' + (b.r === 'W' ? ' wkt' : '') + '">' +
      '<p class="b-name"><small>' + esc(b.when) + '</small>' + esc(b.title) + '</p>' +
      '<p class="b-how">' + esc(b.how) + '</p>' +
      '<p class="b-r"><b' + (/^[A-Za-z0-9]+$/.test(b.r) ? '' : ' class="sym"') + '>' + esc(b.r) + '</b><small>' + esc(b.unit) + '</small></p>' +
      '<p class="b-text">' + esc(b.text) + '</p></li>';
  }).join('');

  /* ---------- calendar ---------- */
  function utc(iso, h) { var p = parts(iso); return new Date(Date.UTC(p.y, p.m, p.d) + (h * 60 - 330) * 60000).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; }
  function evTitle(e) { return e.name + ' · ' + couple + ' ' + (C.hashtag || ''); }
  function evAbout(e) { return 'Kit: ' + (e.kit || 'festive') + '. Stumps: ' + (e.stumps || '') + ' Invite: ' + C.siteUrl; }
  function where() { return C.venue + ', ' + C.venueLine; }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(evTitle(e)) + '&dates=' + utc(e.dateISO, e.start) + '/' + utc(e.dateISO, e.end) +
      '&ctz=Asia/Kolkata&location=' + enc(where()) + '&details=' + enc(evAbout(e) + ' Directions: ' + C.mapsUrl);
  }
  $$('[data-gcal]').forEach(function (a) { a.href = gcal(mainEv); });
  function icsEsc(s) { return String(s).replace(/([,;\\])/g, '\\$1'); }
  $$('[data-ics]').forEach(function (b) {
    b.addEventListener('click', function () {
      var stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
      var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kriket//Invite//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
      EV.forEach(function (e, i) {
        L.push('BEGIN:VEVENT', 'UID:kriket-' + i + '-' + e.dateISO + '@invite', 'DTSTAMP:' + stamp, 'DTSTART:' + utc(e.dateISO, e.start), 'DTEND:' + utc(e.dateISO, e.end),
          'SUMMARY:' + icsEsc(evTitle(e)), 'LOCATION:' + icsEsc(where()), 'DESCRIPTION:' + icsEsc(evAbout(e)), 'URL:' + C.siteUrl,
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(e.name + ' is tomorrow'), 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT');
      });
      L.push('END:VCALENDAR');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' }));
      a.download = (P1.name + '-' + P2.name + '-kriket.ics').toLowerCase();
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  });

  /* ---------- fixtures ---------- */
  var fx = $('.fixtures');
  if (fx) fx.innerHTML = EV.map(function (e, i) {
    var p = parts(e.dateISO);
    return '<li class="fx' + (e.main ? ' main' : '') + '">' +
      '<div class="fx-side"><span class="fx-no">' + (e.main ? 'The Final 🏆' : 'Match ' + (i + 1)) + '</span>' +
      '<span class="fx-date">' + p.d + ' ' + MON[p.m].slice(0, 3) + '<small>' + DAY[p.wd] + '</small></span></div>' +
      '<div class="fx-body"><p class="fx-format">' + esc(e.format || '') + '</p>' +
      '<h3>' + esc(e.name) + (e.hindi ? ' <span class="hi" lang="hi">' + esc(e.hindi) + '</span>' : '') + '</h3>' +
      '<dl class="fx-meta"><div><dt>Start of play</dt><dd>' + esc(e.startText || hr(e.start)) + '</dd></div>' +
      '<div class="stumps"><dt>Stumps</dt><dd>' + esc(e.stumps || hr(e.end)) + '</dd></div>' +
      '<div><dt>Kit</dt><dd>' + esc(e.kit || 'Festive') + '</dd></div></dl>' +
      '<a class="fx-cal" target="_blank" rel="noopener" href="' + gcal(e) + '">+ Add to calendar</a></div></li>';
  }).join('');

  /* ---------- dressing room: the PDF's pages ---------- */
  var pages = $('.pages');
  if (pages) pages.innerHTML = (C.dressPages || []).map(function (src, i) {
    var cap = i === 0 ? 'The full kit list' : (EV[i - 1] || {}).name || 'Page ' + (i + 1);
    return '<li><a href="' + esc(C.dressPdf) + '#page=' + (i + 1) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="Dress code: ' + esc(cap) + '" loading="lazy" width="1238" height="1548"></a>' +
      '<p>' + (i + 1) + ' / ' + C.dressPages.length + ' · ' + esc(cap) + '</p></li>';
  }).join('');

  /* ---------- laws ---------- */
  var laws = $('.laws');
  if (laws) laws.innerHTML = (C.laws || []).map(function (l) {
    return '<li class="law"><span class="law-no">' + esc(l.law) + '</span><div><b>' + esc(l.title) + '</b><p>' + esc(l.text) + '</p></div></li>';
  }).join('');

  /* ---------- team sheet → WhatsApp ---------- */
  var form = $('.teamsheet');
  if (form) {
    var nameIn = form.elements.name, out = form.querySelector('output'), count = 2;
    if (to) nameIn.value = to;
    $('.chips', form).innerHTML = EV.map(function (e) {
      var n = e.short || e.name;
      return '<label><input type="checkbox" name="ev" value="' + esc(n) + '" checked><span>' + esc(n) + '</span></label>';
    }).join('');
    $$('[data-step]', form).forEach(function (b) {
      b.addEventListener('click', function () { count = Math.max(0, Math.min(20, count + Number(b.getAttribute('data-step')))); out.textContent = count; });
    });
    var people = { p1: P1, p2: P2 };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var who = people[(e.submitter || document.activeElement).getAttribute('data-to')] || P1;
      var evs = $$('input[name="ev"]:checked', form).map(function (i) { return i.value; });
      var nm = nameIn.value.trim(), note = form.elements.note.value.trim();
      var msg = count === 0
        ? 'Hi ' + who.name + '! Sadly we have to sit out the ' + (C.hashtag || 'series') + ' this time 🏏 Sending all our love and blessings.\nName: ' + nm
        : 'Hi ' + who.name + '! Squad confirmed for ' + (C.hashtag || 'the Final') + ' 🏏\nName: ' + nm + '\nSquad size: ' + count + '\nAvailable for: ' + (evs.join(', ') || 'to be decided');
      if (note) msg += '\nNote: ' + note;
      var url = 'https://wa.me/' + who.whatsapp + '?text=' + enc(msg);
      if (!window.open(url, '_blank', 'noopener')) location.href = url;
    });
  }
  $$('[data-share]').forEach(function (a) {
    a.href = 'https://wa.me/?text=' + enc((C.hashtag || '') + ' ' + couple + ' are getting married! ' + range + ' at ' + C.ground + '. ' + C.siteUrl);
  });

  /* ---------- confetti ---------- */
  var cv = $('.confetti'), ctx = cv.getContext('2d'), bits = [], running = false;
  function sizeCv() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  sizeCv(); addEventListener('resize', sizeCv);
  function burst(x, y, n) {
    if (reduce) return;
    var cols = ['#e9b949', '#b3122e', '#f6f1e3', '#3c9a5f', '#6a3fc1'];
    for (var i = 0; i < n; i++) bits.push({ x: x, y: y, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, c: cols[i % cols.length], life: 0 });
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(function (b) { return b.life < 160 && b.y < innerHeight + 30; });
    bits.forEach(function (b) {
      b.life++; b.vy += .28; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); ctx.restore();
    });
    if (bits.length) requestAnimationFrame(draw); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------- HERO: Niket bowls, Krishna hits, the ball becomes the heart ---------- */
  var hero = $('.ground'), stage = $('.stage'), av1 = $('.av1'), av2 = $('.av2'), hball = $('.hero-ball'), thwack = $('.thwack');
  var av1b = $('.av1b'), av2b = $('.av2b');   // bowling and batting poses, swapped in for the delivery
  var heart = $('h1 .heart'), amp = $('h1 .amp'), n1 = $('h1 .n1'), n2 = $('h1 .n2');
  var anims = [], timers = [];
  function A(el, kf, opt) { var a = el.animate(kf, opt); anims.push(a); return a; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function finish() { hero.classList.add('done'); anims.forEach(function (a) { a.cancel(); }); anims = []; }
  function ready(img) { return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (r) { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }); }

  function play() {
    timers.forEach(clearTimeout); timers = []; anims.forEach(function (a) { a.cancel(); }); anims = [];
    if (reduce || !Element.prototype.animate) { hero.classList.add('done'); return; }
    hero.classList.remove('done');
    // where things are, measured from layout (ignores the off-screen starting transforms)
    var hand = { x: av1b.offsetLeft + av1b.offsetWidth * .33, y: av1b.offsetTop + av1b.offsetHeight * .055 };   // the ball in the bowling pose
    var bat = { x: av2b.offsetLeft + av2b.offsetWidth * .3, y: av2b.offsetTop + av2b.offsetHeight * .4 };
    var pitch = { x: (hand.x + bat.x) / 2, y: stage.offsetHeight * .9 };
    var sr = stage.getBoundingClientRect(), ar = amp.getBoundingClientRect();
    var slot = { x: ar.left + ar.width / 2 - sr.left, y: ar.top + ar.height / 2 - sr.top };
    var peak = { x: (bat.x + slot.x) / 2 + 30, y: Math.min(slot.y, 0) - 70 };
    function at(p, s, r) { return 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + r + 'deg) scale(' + s + ')'; }
    var easeOut = 'cubic-bezier(.2,1.3,.4,1)';

    // 1. the players walk out
    A(av1, [{ transform: 'translateX(-140%)' }, { transform: 'translateX(0)' }], { duration: 800, delay: 200, easing: easeOut, fill: 'both' });
    A(av2, [{ transform: 'translateX(140%)' }, { transform: 'translateX(0)' }], { duration: 800, delay: 450, easing: easeOut, fill: 'both' });
    // 2. pose swaps: Niket into his bowling action, Krishna into her batting stance, then back to standing
    function swap(still, action, inAt, outAt) {
      var T = outAt + 150, k = function (ms) { return ms / T; };
      A(still, [{ opacity: 1, offset: 0 }, { opacity: 1, offset: k(inAt) }, { opacity: 0, offset: k(inAt + 150) }, { opacity: 0, offset: k(outAt) }, { opacity: 1, offset: 1 }], { duration: T, fill: 'both' });
      A(action, [{ opacity: 0, offset: 0 }, { opacity: 0, offset: k(inAt) }, { opacity: 1, offset: k(inAt + 150) }, { opacity: 1, offset: k(outAt) }, { opacity: 0, offset: 1 }], { duration: T, fill: 'both' });
    }
    swap(av1, av1b, 1150, 2650);
    swap(av2, av2b, 1850, 3150);
    // Niket's run-up bound and delivery stride
    A(av1b, [{ transform: 'translate(-30px,0) rotate(-3deg)' }, { transform: 'translate(0,-26px) rotate(4deg)', offset: .5 }, { transform: 'translate(10px,0) rotate(0)' }], { duration: 560, delay: 1250, easing: 'ease-out', fill: 'both' });
    // 3. the ball: hand → pitches on the strip → bat → up into the sky → lands as the heart
    A(hball, [
      { offset: 0, opacity: 0, transform: at(hand, 1, 0) },
      { offset: .03, opacity: 1, transform: at(hand, 1, 30) },
      { offset: .2, opacity: 1, transform: at(pitch, .9, 200), easing: 'ease-out' },
      { offset: .38, opacity: 1, transform: at(bat, 1, 360), easing: 'cubic-bezier(.3,0,.6,1)' },
      { offset: .7, opacity: 1, transform: at(peak, 1.6, 900), easing: 'ease-in' },
      { offset: .96, opacity: 1, transform: at(slot, 2, 1260) },
      { offset: 1, opacity: 0, transform: at(slot, 2.2, 1300) }
    ], { duration: 1700, delay: 1700, fill: 'forwards' });
    // 4. Krishna's swing + THWACK
    A(av2b, [{ transform: 'rotate(0)' }, { transform: 'rotate(5deg)', offset: .3 }, { transform: 'rotate(-12deg)', offset: .6 }, { transform: 'rotate(0)' }], { duration: 480, delay: 2220, fill: 'both' });
    A(thwack, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.15)', offset: .25 }, { opacity: 1, transform: 'scale(1)', offset: .75 }, { opacity: 0, transform: 'scale(1)' }], { duration: 900, delay: 2300, fill: 'forwards' });
    // 5. heart pops, names land, the rest follows
    A(heart, [{ transform: 'scale(0)' }, { transform: 'scale(1.45)', offset: .6 }, { transform: 'scale(1)' }], { duration: 520, delay: 3320, easing: 'ease-out', fill: 'both' });
    A(n1, [{ opacity: 0, transform: 'translateX(-50px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 3420, easing: easeOut, fill: 'both' });
    A(n2, [{ opacity: 0, transform: 'translateX(50px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 3520, easing: easeOut, fill: 'both' });
    A($('.tagline', hero), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 3900, fill: 'both' });
    A($('.hero-out', hero), [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 4100, fill: 'both' });
    later(function () { var r = amp.getBoundingClientRect(); if (r.bottom > 0) burst(r.left + r.width / 2, r.top + r.height / 2, 110); }, 3380);
    later(finish, 4800);
  }
  document.documentElement.classList.add('js');
  Promise.all([ready(av1), ready(av2), ready(av1b), ready(av2b), document.fonts ? document.fonts.ready : null]).then(function () { requestAnimationFrame(play); });
  $('.replay').addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); play(); });

  /* ---------- hit it for six ---------- */
  var batBtn = $('.bat'), fly = $('.flyball'), box = $('.pitchbox'), sixEl = $('[data-six]');
  var sixes = 0, busy = false;
  try { sixes = Number(localStorage.getItem('kriket-sixes')) || 0; } catch (e) {}
  sixEl.textContent = sixes;
  // the ball waits at the crease, just in front of the bat
  function start() { return { x: batBtn.offsetLeft + Math.min(150, box.clientWidth * .3), y: box.clientHeight - 36 }; }
  function rest() { if (busy) return; var s = start(); fly.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px)'; fly.style.opacity = 1; }
  rest(); addEventListener('resize', rest);
  batBtn.addEventListener('click', function () {
    if (busy) return; busy = true;
    batBtn.classList.remove('swing'); void batBtn.offsetWidth; batBtn.classList.add('swing');
    var W = box.clientWidth, H = box.clientHeight, s = start();
    var x0 = s.x, y0 = s.y, cx = W * .55, cy = -H * .9, x1 = W + 160, y1 = H * .15;
    setTimeout(function () {
      var t0 = performance.now(), dur = reduce ? 1 : 1100;
      (function step(now) {
        var t = Math.min(1, (now - t0) / dur), u = 1 - t;
        var x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        fly.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (t * 900).toFixed(0) + 'deg) scale(' + (1 - t * .5).toFixed(2) + ')';
        if (t < 1) requestAnimationFrame(step);
        else {
          fly.style.opacity = 0; busy = false;
          setTimeout(rest, 900);
          sixes++; sixEl.textContent = sixes;
          try { localStorage.setItem('kriket-sixes', sixes); } catch (e) {}
          var pop = document.createElement('span'); pop.className = 'six-pop'; pop.textContent = 'SIX!';
          box.appendChild(pop); setTimeout(function () { pop.remove(); }, 1300);
          var r = box.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .3, 90);
        }
      })(t0);
    }, 140);
  });

  /* ---------- reveal on scroll ---------- */
  $$('.sec h2, .lede, .scoreboard, .card, .bat-row, .fx, .dr-hand, .pages li, .gate, .links, .law, .teamsheet').forEach(function (el) { el.classList.add('rise'); });
  $$('.bat-row, .fx, .pages li, .law').forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .1 }) : null;
  $$('.rise').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* ---------- background music ----------
     Browsers block sound until the guest interacts, so the music starts on their first tap, click or key press
     anywhere on the page. The button pauses/resumes it; switching it off is remembered on this device. */
  var bgm = $('.bgm'), music = $('.music'), mBtn = $('.music-btn');
  if (bgm && music && C.music) {
    bgm.src = C.music;
    music.hidden = false;
    var VOL = .5, fadeId = 0, resumeOnShow = false, muted = false;
    try { muted = localStorage.getItem('kriket-music') === 'off'; } catch (e) {}
    if (muted) music.classList.add('muted');
    function fade(to, ms, done) {
      clearInterval(fadeId);
      var from = bgm.volume, t0 = performance.now();
      fadeId = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / ms);
        try { bgm.volume = from + (to - from) * k; } catch (e) {}   // iOS ignores volume; that's fine
        if (k >= 1) { clearInterval(fadeId); if (done) done(); }
      }, 30);
    }
    function show(on) {
      music.classList.toggle('on', on);
      mBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      mBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    }
    function start() {
      try { bgm.volume = 0; } catch (e) {}
      var p = bgm.play();
      if (p && p.then) p.then(function () { show(true); fade(VOL, 1500); }).catch(function () { show(false); });
      else { show(true); fade(VOL, 1500); }
    }
    function stop() { show(false); fade(0, 400, function () { bgm.pause(); }); }
    function setMuted(m) {
      muted = m; music.classList.toggle('muted', m);
      try { localStorage.setItem('kriket-music', m ? 'off' : 'on'); } catch (e) {}
    }
    mBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (bgm.paused) { setMuted(false); start(); } else { setMuted(true); stop(); }
    });
    // first interaction anywhere starts it (unless the guest switched it off before)
    function firstTouch(e) {
      if (e.target.closest && e.target.closest('.music')) return;
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.removeEventListener(ev, firstTouch, true); });
      if (!muted && bgm.paused) start();
    }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, firstTouch, true); });
    setTimeout(function () { music.classList.add('hint-gone'); }, 6000);
    // quiet while the tab or app is in the background
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (!bgm.paused) { resumeOnShow = true; bgm.pause(); show(false); } }
      else if (resumeOnShow) { resumeOnShow = false; start(); }
    });
  }
})();
