/* ═══════════════════════════════════════════════════════════════
   Croissanji Christmas theme
   Snow, Santa hat on the logo, string lights, countdown banner,
   and the gift-wrap add-to-cart effect (CartFX "gift" variant).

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

  /* ── 9. Gift-wrap add-to-cart effect ── */
  if(window.CartFX) window.CartFX.defaultVariant = "gift";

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
    if(reduceMotion()) return;
    if(/\/games?\.html$/i.test(location.pathname)) return;   // keep the game pages clear
    var canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if(!ctx) return;

    var W = 0, H = 0, flakes = [], last = 0, running = true;
    function makeFlake(randomY){
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -6,
        r: 1 + Math.random() * 2.2,
        vy: 18 + Math.random() * 32,          // px per second
        sway: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.45
      };
    }
    function resize(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(24, Math.min(70, Math.round(W * H / 16000)));
      while(flakes.length < want) flakes.push(makeFlake(true));
      flakes.length = want;
    }
    function frame(ts){
      if(!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for(var i = 0; i < flakes.length; i++){
        var f = flakes[i];
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        var x = f.x + Math.sin(f.phase) * f.sway;
        if(f.y - f.r > H){ flakes[i] = makeFlake(false); continue; }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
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
    if(window.CartFX) window.CartFX.defaultVariant = "gift";
    addHat();
    addLights();
    addBanner();
    addSnow();
  });
})();
