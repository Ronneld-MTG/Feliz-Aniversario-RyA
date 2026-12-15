(function () {
  "use strict";

  // Datos: datos.js, o el link generado por crear.html (#d=<base64>) si existe.
  var P = window.PAREJA || {};
  try {
    var m = location.hash.match(/[#&]d=([^&]+)/);
    // Los datos del link (#d=) solo se usan si datos.js lo permite: asi un QR viejo
    // hecho con crear.html no tapa lo publicado (fotos, carta) con textos antiguos.
    if (m && P.usarDatosDelLink) P = Object.assign({}, P, JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))));
  } catch (e) { console.warn("Link invalido, uso datos.js", e); }

  var $ = function (id) { return document.getElementById(id); };
  var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function fechaLarga(s) {
    // "AAAA-MM-DD" se interpreta como UTC y en America cae el dia anterior: forzar hora local
    s = s || "";
    if (/^\d{4}$/.test(s)) return s;                                  // solo el año
    var ym = s.match(/^(\d{4})-(\d{2})$/);                            // año y mes
    if (ym) return MESES[+ym[2] - 1] + " " + ym[1];
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T00:00";
    var d = new Date(s); if (isNaN(d)) return s || "";
    return d.getDate() + " " + MESES[d.getMonth()] + " " + d.getFullYear();
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // ---------- Contenido ----------
  document.title = (P.nombre1 || "") + " & " + (P.nombre2 || "");
  if (P.titulo) $("eyebrow").textContent = P.titulo;
  $("n1").textContent = P.nombre1 || "";
  $("n2").textContent = P.nombre2 || "";
  $("frase").textContent = P.frase || "";
  $("desde").textContent = P.desde ? "Desde el " + fechaLarga(P.desde) : "";

  var C = P.cancion || {};
  $("cover").src = C.portada || "fotos/portada.svg";
  $("tit").textContent = C.titulo || "Nuestra cancion";
  $("art").textContent = C.artista || "";

  var tl = $("timeline");
  (P.historia || []).forEach(function (h) {
    var li = el("li");
    li.appendChild(el("div", "tl-fecha", fechaLarga(h.fecha)));
    li.appendChild(el("h3", "tl-tit", h.titulo));
    if (h.texto) li.appendChild(el("p", "tl-txt", h.texto));
    if (h.foto) { var im = el("img", "tl-foto"); im.src = h.foto; im.alt = h.titulo || ""; im.loading = "lazy"; li.appendChild(im); }
    tl.appendChild(li);
  });

  var gal = $("galeria");
  (P.galeria || []).forEach(function (src, i) {
    var im = el("img"); im.src = src; im.alt = "Foto " + (i + 1); im.loading = "lazy"; gal.appendChild(im);
  });

  // ---------- Lightbox ----------
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.tagName === "IMG" && (t.classList.contains("tl-foto") || t.parentNode === gal)) {
      $("lbImg").src = t.src; $("lightbox").hidden = false;
    }
  });
  $("lightbox").addEventListener("click", function () { this.hidden = true; });

  // ---------- Contador ----------
  var inicio = new Date(P.desde || Date.now());
  var cont = $("contador"), celdas = {};
  ["anos", "meses", "dias", "horas", "min", "seg"].forEach(function (k) {
    var c = el("div", "cnt"), b = el("b", null, "0");
    c.appendChild(b); c.appendChild(el("span", null, k === "anos" ? "años" : k));
    cont.appendChild(c); celdas[k] = b;
  });
  function diff(a, b) { // diferencia calendario a -> b
    var y = b.getFullYear() - a.getFullYear(), mo = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
    var h = b.getHours() - a.getHours(), mi = b.getMinutes() - a.getMinutes(), s = b.getSeconds() - a.getSeconds();
    if (s < 0) { s += 60; mi--; } if (mi < 0) { mi += 60; h--; } if (h < 0) { h += 24; d--; }
    if (d < 0) { d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); mo--; } if (mo < 0) { mo += 12; y--; }
    return { anos: y, meses: mo, dias: d, horas: h, min: mi, seg: s };
  }
  function tick() {
    var r = diff(inicio, new Date());
    for (var k in r) celdas[k].textContent = Math.max(0, r[k]);
    sorpresa();
  }

  // ---------- Sorpresa ----------
  var S = P.sorpresa || null, sz = $("sorpresa");
  function sorpresa() {
    if (!S || !S.fecha) { sz.closest(".seccion").hidden = true; return; }
    var f = new Date(S.fecha), ms = f - new Date();
    if (ms <= 0) {
      if (!sz.dataset.ok) { sz.dataset.ok = 1; sz.innerHTML = ""; sz.appendChild(el("div", "candado", "🎁")); sz.appendChild(el("p", "revelada", S.texto)); }
      return;
    }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    if (!sz.dataset.lock) {
      sz.dataset.lock = 1;
      sz.appendChild(el("div", "candado", "🔒"));
      sz.appendChild(el("p", null, "Se abre el " + fechaLarga(S.fecha)));
      sz.appendChild(el("div", "cuenta"));
    }
    sz.querySelector(".cuenta").textContent = d + "d " + h + "h " + mi + "m " + s + "s";
  }
  tick(); setInterval(tick, 1000);

  // ---------- Carta (efecto maquina de escribir) ----------
  $("sobre").addEventListener("click", function () {
    if (this.classList.contains("abierto")) return;
    this.classList.add("abierto");
    var carta = $("carta"), p = $("cartaTxt"), txt = P.carta || "", i = 0;
    setTimeout(function () {
      carta.hidden = false; p.classList.add("cursor");
      carta.scrollIntoView({ behavior: "smooth", block: "start" });
      (function escribe() {
        p.textContent = txt.slice(0, ++i);
        if (i < txt.length) setTimeout(escribe, txt[i - 1] === "\n" ? 220 : 28);
        else p.classList.remove("cursor");
      })();
    }, 600);
  });

  // ---------- Reproductor ----------
  // Con mp3 usa <audio>; sin mp3, una melodia de demo sintetizada con WebAudio.
  var audio = $("audio"), usarMp3 = !!C.audio, demo = null, sonando = false;
  if (usarMp3) { audio.src = C.audio; audio.onerror = function () { usarMp3 = false; $("tTot").textContent = fmt(DEMO_DUR); }; }
  var DEMO_DUR = 48;
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }

  function Demo() { // melodia suave en bucle (I-V-vi-IV)
    var ctx = new (window.AudioContext || window.webkitAudioContext)(), master = ctx.createGain();
    master.gain.value = 0.18; master.connect(ctx.destination);
    var acordes = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]];
    var melodia = [659.3, 587.3, 523.3, 587.3, 659.3, 659.3, 659.3, 0, 587.3, 587.3, 587.3, 0, 659.3, 784, 784, 0];
    var paso = 0.375, pos = 0, base = 0, timer = null;
    function nota(f, t, dur, vol, tipo) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
    var prox = 0, n = 0;
    function agenda() {
      while (prox < ctx.currentTime + 0.3) {
        var i = n % 16;
        if (i % 4 === 0) acordes[Math.floor(n / 4) % 4].forEach(function (f) { nota(f / 2, prox, paso * 4, 0.12, "triangle"); });
        if (melodia[i]) nota(melodia[i], prox, paso * 0.9, 0.2, "sine");
        prox += paso; n++;
      }
    }
    return {
      play: function () { ctx.resume(); prox = ctx.currentTime + 0.05; n = Math.round(pos / paso); base = ctx.currentTime - pos; agenda(); timer = setInterval(agenda, 100); },
      pause: function () { pos = this.time(); clearInterval(timer); ctx.suspend(); },
      time: function () { return ctx.state === "running" ? (ctx.currentTime - base) % DEMO_DUR : pos; },
      seek: function (t) { var s = ctx.state === "running"; if (s) this.pause(); pos = t; if (s) this.play(); }
    };
  }

  function play() {
    sonando = true; $("play").textContent = "❚❚"; $("play").setAttribute("aria-label", "Pausar");
    document.querySelector(".player").classList.add("sonando");
    if (usarMp3) audio.play().catch(function () { usarMp3 = false; play(); });
    else { demo = demo || Demo(); demo.play(); }
  }
  function pause() {
    sonando = false; $("play").textContent = "▶"; $("play").setAttribute("aria-label", "Reproducir");
    document.querySelector(".player").classList.remove("sonando");
    if (usarMp3) audio.pause(); else if (demo) demo.pause();
  }
  function actual() { return usarMp3 ? audio.currentTime : demo ? demo.time() : 0; }
  function total() { return usarMp3 && isFinite(audio.duration) ? audio.duration : DEMO_DUR; }
  function seek(t) { t = Math.max(0, Math.min(total() - 0.1, t)); if (usarMp3) audio.currentTime = t; else { demo = demo || Demo(); demo.seek(t); } }

  $("play").addEventListener("click", function () { sonando ? pause() : play(); });
  $("atras").addEventListener("click", function () { seek(actual() - 10); });
  $("adelante").addEventListener("click", function () { seek(actual() + 10); });
  $("barra").addEventListener("click", function (e) { var r = this.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * total()); });
  $("like").addEventListener("click", function () { this.classList.toggle("on"); if (this.classList.contains("on")) lluvia(18); });
  audio.addEventListener("ended", pause);
  $("tTot").textContent = fmt(total());
  (function loop() {
    var t = actual(), T = total();
    $("prog").style.width = (T ? t / T * 100 : 0) + "%";
    $("tAct").textContent = fmt(t); $("tTot").textContent = fmt(T);
    requestAnimationFrame(loop);
  })();

  // ---------- Intro ----------
  $("btnAbrir").addEventListener("click", function () {
    $("app").hidden = false; $("intro").classList.add("fuera");
    setTimeout(function () { $("intro").remove(); }, 900);
    play(); lluvia(30); revelar();
  });
  // index.html?directo -> sin pantalla de bienvenida (vista previa / capturas)
  if (/[?&]directo/.test(location.search)) {
    $("app").hidden = false; $("intro").remove();
    document.body.classList.add("sin-anim");
    document.querySelectorAll(".seccion").forEach(function (s) { s.classList.add("visible"); });
  }

  // ---------- Aparicion de secciones al hacer scroll ----------
  function revelar() {
    var secs = document.querySelectorAll(".seccion");
    if (!("IntersectionObserver" in window)) { secs.forEach(function (s) { s.classList.add("visible"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    secs.forEach(function (s) { io.observe(s); });
  }

  // ---------- Corazones flotando ----------
  var cv = $("corazones"), cx = cv.getContext("2d"), parts = [], dpr = Math.min(2, window.devicePixelRatio || 1);
  function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  size(); addEventListener("resize", size);
  function lluvia(n) {
    for (var i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: cv.height + Math.random() * 200 * dpr, v: (0.6 + Math.random() * 1.4) * dpr, s: (8 + Math.random() * 14) * dpr, a: 0.35 + Math.random() * 0.5, o: Math.random() * 6 });
  }
  setInterval(function () { if (parts.length < 14) lluvia(1); }, 900);
  (function anim(t) {
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.fillStyle = "#ff4d6d";
    parts = parts.filter(function (p) {
      p.y -= p.v; var x = p.x + Math.sin(t / 900 + p.o) * 12 * dpr;
      cx.globalAlpha = p.a * Math.min(1, p.y / (cv.height * 0.4));
      cx.font = p.s + "px serif"; cx.fillText("❤", x, p.y);
      return p.y > -30;
    });
    requestAnimationFrame(anim);
  })(0);
})();
