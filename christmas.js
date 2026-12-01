/* ═══════════════════════════════════════════════════════════════
   Croissanji Christmas theme
   Snow, Santa hat on the logo, string lights, countdown banner,
   Christmas tree card, Santa's sleigh flying by, and the Christmas
   add-to-cart effects (CartFX "santa", "sleigh" and "gift").

   ON/OFF SWITCH
   - By default the theme turns itself on from 15 Nov to 6 Jan
     and off for the rest of the year, so nothing needs to change
     in January.
   - Set FORCE to true to keep it on, or false to turn it off now.
   - For testing: add ?xmas=on or ?xmas=off to any page URL.
   ═══════════════════════════════════════════════════════════════ */
(function(){
  "use strict";

  var FORCE = null;   // null = follow the dates, true = always on, false = always off

  function inSeason(d){
    var m = d.getMonth(), day = d.getDate();          // m: 0 = Jan, 10 = Nov, 11 = Dec
    return (m === 10 && day >= 15) || m === 11 || (m === 0 && day <= 6);
  }
  function isOn(){
    var q = /[?&]xmas=(on|off)\b/.exec(location.search);
    if(q) return q[1] === "on";
    if(FORCE !== null) return FORCE;
    return inSeason(new Date());
  }
  if(!isOn()) return;

  var root = document.documentElement;
  root.classList.add("xmas");

  function reduceMotion(){
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function onReady(fn){
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* ── Christmas add-to-cart effects (replace the everyday ones) ── */
  var XMAS_CART_FX = ["santa", "sleigh", "gift"];
  if(window.CartFX) window.CartFX.defaultVariant = XMAS_CART_FX;

  /* ── Christmas tree card ── */
  var TREE_SVG =
    '<svg class="xmas-tree" viewBox="0 0 120 148" aria-hidden="true" focusable="false">' +
      '<rect x="52" y="118" width="16" height="16" rx="2" fill="#6b3e1f"/>' +
      '<path d="M60 64 L106 122 L14 122 Z" fill="#1d6b35"/>' +
      '<path d="M60 38 L94 88 L26 88 Z" fill="#23803f"/>' +
      '<path d="M60 18 L84 58 L36 58 Z" fill="#2a9447"/>' +
      '<path d="M40 52 Q60 60 80 50 M32 82 Q60 94 88 80 M22 116 Q60 128 100 112" fill="none" stroke="#e6b95f" stroke-width="2" stroke-linecap="round"/>' +
      '<g class="xmas-orns">' +
        '<circle cx="60" cy="34" r="3.5" fill="#ff4d4d"/>' +
        '<circle cx="51" cy="47" r="3.5" fill="#ffd34d"/>' +
        '<circle cx="70" cy="45" r="3.5" fill="#4fc3ff"/>' +
        '<circle cx="45" cy="75" r="4" fill="#ff4d4d"/>' +
        '<circle cx="62" cy="79" r="4" fill="#fff7f2"/>' +
        '<circle cx="79" cy="71" r="4" fill="#ffd34d"/>' +
        '<circle cx="35" cy="107" r="4.5" fill="#4fc3ff"/>' +
        '<circle cx="54" cy="111" r="4.5" fill="#ffd34d"/>' +
        '<circle cx="73" cy="108" r="4.5" fill="#ff4d4d"/>' +
        '<circle cx="87" cy="103" r="4.5" fill="#fff7f2"/>' +
      '</g>' +
      '<polygon class="xmas-star" points="60,3 62.6,10.4 70.5,10.6 64.3,15.4 66.5,22.9 60,18.5 53.5,22.9 55.7,15.4 49.5,10.6 57.4,10.4" fill="#ffd34d"/>' +
      '<rect x="12" y="124" width="24" height="20" rx="2" fill="#d4202f"/><rect x="22" y="124" width="4" height="20" fill="#e6b95f"/><rect x="12" y="132" width="24" height="4" fill="#e6b95f"/>' +
      '<rect x="84" y="128" width="22" height="16" rx="2" fill="#2f6fd6"/><rect x="93" y="128" width="4" height="16" fill="#fff7f2"/>' +
      '<rect x="68" y="134" width="14" height="10" rx="2" fill="#e6b95f"/><rect x="74" y="134" width="3" height="10" fill="#d4202f"/>' +
    '</svg>';
  function addTree(){
    if(document.querySelector(".xmas-tree-card")) return;
    var card = document.createElement("div");
    card.className = "xmas-tree-card";
    card.innerHTML = TREE_SVG +
      '<div class="xmas-tree-text"><strong>Merry Christmas!</strong>' +
      '<span>Warm croissants and cozy treats, all season long. Happy holidays from all of us at Croissanji 🎄</span></div>';
    var menu = document.querySelector(".menu-sections");
    var gallery = document.querySelector(".gallery-section");
    if(menu) menu.insertBefore(card, menu.firstChild);
    else if(gallery) gallery.parentNode.insertBefore(card, gallery);
  }

  /* ── Santa's sleigh flying across the sky now and then ── */
  function addFlyby(){
    var el = null;
    function launch(){
      if(document.hidden || el){ return schedule(); }
      el = document.createElement("div");
      el.className = "xmas-flyby";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<span class="xmas-flyby-sled">🛷<span>🎅</span></span><i></i><b>🦌</b><b>🦌</b><b>🦌</b>';
      document.body.appendChild(el);
      var W = window.innerWidth;
      var y = 70 + Math.random() * Math.max(40, window.innerHeight * 0.25);
      var dur = Math.max(7000, W * 9);
      var x0 = -230, x1 = W + 40;
      var t0 = null;
      function step(ts){
        if(!el) return;
        if(!t0) t0 = ts;
        var t = Math.min(1, (ts - t0) / dur);
        var x = x0 + (x1 - x0) * t;
        el.style.transform = "translate(" + x + "px," + (y - t * 40 + Math.sin((ts - t0) / 260) * 6) + "px)";
        if(t < 1) requestAnimationFrame(step);
        else { el.remove(); el = null; schedule(); }
      }
      requestAnimationFrame(step);
    }
    function schedule(first){
      setTimeout(launch, first ? 4000 : 25000 + Math.random() * 20000);
    }
    schedule(true);
  }

  /* ── 2. Santa hat on the logo ── */
  var HAT_SVG =
    '<svg class="xmas-hat" viewBox="0 0 100 80" aria-hidden="true" focusable="false">' +
      '<path d="M12 62 C16 34 38 10 66 10 C82 10 92 22 95 36 C88 30 79 28 73 31 C79 41 83 52 84 62 Z" fill="#d4202f"/>' +
      '<path d="M66 10 C82 10 92 22 95 36 C88 30 79 28 73 31 C70 22 68 15 66 10 Z" fill="#a3121f"/>' +
      '<rect x="4" y="56" width="88" height="17" rx="8.5" fill="#fff7f2"/>' +
      '<circle cx="94" cy="38" r="8" fill="#fff7f2"/>' +
    '</svg>';
  function addHat(){
    var logo = document.querySelector("header .logo");
    if(!logo || logo.parentNode.classList.contains("xmas-logo-wrap")) return;
    var wrap = document.createElement("span");
    wrap.className = "xmas-logo-wrap";
    logo.parentNode.insertBefore(wrap, logo);
    wrap.appendChild(logo);
    wrap.insertAdjacentHTML("beforeend", HAT_SVG);
  }

  /* ── 3. String lights ── */
  var BULB_COLORS = ["#ff4d4d", "#ffd34d", "#3ddc84", "#4fc3ff"];
  var SPACING = 32;
  function buildLights(strip){
    var n = Math.ceil(strip.clientWidth / SPACING) + 1;
    if(strip.childElementCount === n) return;
    var html = "";
    for(var i = 0; i < n; i++){
      html += '<span class="xmas-bulb" style="left:' + (i * SPACING + SPACING / 2 - 3.5) + 'px;' +
        '--bulb:' + BULB_COLORS[i % BULB_COLORS.length] + ';' +
        '--delay:' + (-(i * 0.37) % 1.6).toFixed(2) + 's;' +
        '--dur:' + (1.2 + (i % 3) * 0.35).toFixed(2) + 's"></span>';
    }
    strip.innerHTML = html;
  }
  function addLights(){
    var header = document.querySelector("header");
    if(!header || header.querySelector(".xmas-lights")) return;
    if(getComputedStyle(header).position === "static") header.style.position = "relative";
    var strip = document.createElement("div");
    strip.className = "xmas-lights";
    strip.setAttribute("aria-hidden", "true");
    header.appendChild(strip);
    buildLights(strip);
    var t;
    window.addEventListener("resize", function(){
      clearTimeout(t);
      t = setTimeout(function(){ buildLights(strip); }, 150);
    });
  }

  /* ── 11. Countdown banner ── */
  var BANNER_KEY = "croissanjiXmasBannerClosed";
  function bannerText(now){
    var y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if(m === 0) return "🎆 Happy New Year from Croissanji!";
    if(m === 11 && d === 24) return "🎄 It's Christmas Eve! Order your holiday treats";
    if(m === 11 && d === 25) return "🎄 Merry Christmas from Croissanji!";
    if(m === 11 && d > 25) return "✨ Happy Holidays from Croissanji!";
    var today = new Date(y, m, d);
    var xmas = new Date(y, 11, 25);
    var days = Math.round((xmas - today) / 86400000);
    return "🎅 <b>" + days + "</b> " + (days === 1 ? "day" : "days") + " to Christmas! Order your holiday treats";
  }
  function addBanner(){
    var header = document.querySelector("header");
    if(!header || document.querySelector(".xmas-banner")) return;
    try{ if(sessionStorage.getItem(BANNER_KEY)) return; }catch(e){}
    var onMenu = !!document.querySelector(".menu-sections");
    var bar = document.createElement("div");
    bar.className = "xmas-banner";
    bar.innerHTML = '<span>' + bannerText(new Date()) + '</span>' +
      (onMenu ? "" : '<a href="code.html">See the menu →</a>') +
      '<button type="button" class="xmas-banner-close" aria-label="Close holiday banner">×</button>';
    header.parentNode.insertBefore(bar, header.nextSibling);
    bar.querySelector(".xmas-banner-close").addEventListener("click", function(){
      bar.remove();
      try{ sessionStorage.setItem(BANNER_KEY, "1"); }catch(e){}
    });
  }

  /* ── 1. Falling snow ── */
  function addSnow(){
    var canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if(!ctx) return;

    var W = 0, H = 0, flakes = [], last = 0, running = true;
    var calm = reduceMotion();               // gentler snow for people who asked for less motion
    function makeFlake(randomY){
      var big = Math.random() < 0.35;        // about a third are real six-armed snowflakes
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -12,
        r: big ? 3.5 + Math.random() * 3.5 : 1 + Math.random() * 1.8,
        big: big,
        vy: (big ? 22 : 30) + Math.random() * 34,   // px per second
        sway: 8 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 1.2,
        a: 0.5 + Math.random() * 0.45
      };
    }
    function drawFlake(x, y, f){
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      for(var k = 0; k < 6; k++){
        ctx.moveTo(0, 0); ctx.lineTo(0, -f.r);
        ctx.moveTo(0, -f.r * 0.55); ctx.lineTo(f.r * 0.3, -f.r * 0.8);
        ctx.moveTo(0, -f.r * 0.55); ctx.lineTo(-f.r * 0.3, -f.r * 0.8);
        ctx.rotate(Math.PI / 3);
      }
      ctx.stroke();
      ctx.restore();
    }
    function resize(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var oldW = W, oldH = H;
      W = window.innerWidth; H = window.innerHeight;
      // spread existing flakes over the new size (some in-app browsers start at 0 width)
      for(var i = 0; i < flakes.length; i++){
        flakes[i].x = oldW > 0 ? flakes[i].x * W / oldW : Math.random() * W;
        flakes[i].y = oldH > 0 ? flakes[i].y * H / oldH : Math.random() * H;
      }
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(30, Math.min(95, Math.round(W * H / 11000)));
      if(calm) want = Math.round(want / 2);
      while(flakes.length < want) flakes.push(makeFlake(true));
      flakes.length = want;
    }
    function frame(ts){
      if(!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      var speed = calm ? 0.5 : 1;
      for(var i = 0; i < flakes.length; i++){
        var f = flakes[i];
        f.y += f.vy * dt * speed;
        f.phase += dt * 0.9 * speed;
        f.rot += f.spin * dt * speed;
        var x = f.x + Math.sin(f.phase) * f.sway;
        if(f.y - f.r > H){ flakes[i] = makeFlake(false); continue; }
        ctx.globalAlpha = f.a;
        if(f.big){ drawFlake(x, f.y, f); }
        else {
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function(){
      if(document.hidden){ running = false; }
      else if(!running){ running = true; last = 0; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }

  onReady(function(){
    if(window.CartFX) window.CartFX.defaultVariant = XMAS_CART_FX;
    addHat();
    addLights();
    addBanner();
    addTree();
    addSnow();
    addFlyby();
  });
})();
