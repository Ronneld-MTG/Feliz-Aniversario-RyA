(function () {
  "use strict";
  var P = window.PAREJA || {}, f = document.getElementById("f"), $ = function (id) { return document.getElementById(id); };
  var fotosNuevas = []; // dataURLs reducidas

  // ---------- Rellenar con los datos actuales ----------
  function set(n, v) { if (f.elements[n]) f.elements[n].value = v || ""; }
  set("nombre1", P.nombre1); set("nombre2", P.nombre2); set("desde", P.desde); set("frase", P.frase);
  var C = P.cancion || {}; set("titulo", C.titulo); set("artista", C.artista); set("audio", C.audio);
  set("carta", P.carta);
  var S = P.sorpresa || {}; set("sfecha", S.fecha); set("stexto", S.texto);
  (P.historia || []).forEach(addMomento);
  $("base").value = location.href.replace(/crear\.html.*$/, "index.html");

  function addMomento(m) {
    m = m || {};
    var d = document.createElement("div"); d.className = "mom";
    d.innerHTML = '<button type="button" class="sec quitar" title="Quitar">✕</button>' +
      '<div class="fila"><div><label>Fecha</label><input type="date" data-k="fecha"></div><div><label>Título</label><input data-k="titulo"></div></div>' +
      '<label>Texto</label><input data-k="texto"><label>Foto (ruta)</label><input data-k="foto" placeholder="fotos/foto1.svg">';
    ["fecha", "titulo", "texto", "foto"].forEach(function (k) { d.querySelector('[data-k="' + k + '"]').value = m[k] || ""; });
    d.querySelector(".quitar").onclick = function () { d.remove(); };
    $("momentos").appendChild(d);
  }
  $("addMom").onclick = function () { addMomento(); };

  // ---------- Leer formulario ----------
  function leer() {
    var v = function (n) { return f.elements[n].value.trim(); };
    var hist = [].map.call(document.querySelectorAll(".mom"), function (d) {
      var o = {}; ["fecha", "titulo", "texto", "foto"].forEach(function (k) { o[k] = d.querySelector('[data-k="' + k + '"]').value.trim(); }); return o;
    }).filter(function (o) { return o.titulo; });
    return {
      nombre1: v("nombre1"), nombre2: v("nombre2"), desde: v("desde"), frase: v("frase"),
      cancion: { titulo: v("titulo"), artista: v("artista"), portada: C.portada || "fotos/portada.svg", audio: v("audio") },
      historia: hist,
      galeria: fotosNuevas.length ? fotosNuevas : (P.galeria || []),
      carta: f.elements.carta.value, sorpresa: v("sfecha") ? { fecha: v("sfecha"), texto: v("stexto") } : null
    };
  }

  // Para el link/QR no van las fotos subidas (serian demasiado grandes para un QR).
  function paraLink(d) { var c = JSON.parse(JSON.stringify(d)); delete c.galeria; return c; }
  function b64(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }

  // ---------- QR ----------
  var qr = null;
  function generar() {
    var d = leer(), base = $("base").value.trim() || "index.html";
    // Por defecto, el link corto: siempre abre lo ultimo publicado (datos.js).
    // Con la casilla marcada, los textos del formulario viajan dentro del link (#d=...) y quedan fijos en ese QR.
    var conDatos = $("conDatos") && $("conDatos").checked;
    var url = base.split("#")[0] + (conDatos ? "#d=" + b64(paraLink(d)) : "");
    $("tNom").textContent = (d.nombre1 || "") + " & " + (d.nombre2 || "");
    $("tFecha").textContent = d.desde ? "Desde " + d.desde.slice(0, 10).split("-").reverse().join("/") : "";
    $("link").textContent = url;
    var aviso = $("aviso"); aviso.className = "aviso";
    $("qr").innerHTML = "";
    try {
      qr = new QRCode($("qr"), { text: url, width: 440, height: 440, colorDark: "#4a2a22", colorLight: "#ffffff", correctLevel: conDatos ? QRCode.CorrectLevel.L : QRCode.CorrectLevel.H });
      if (!conDatos) { aviso.textContent = "QR del link corto: siempre muestra lo ultimo publicado. No hace falta reimprimirlo al cambiar textos o fotos."; return url; }
      aviso.textContent = "Link de " + url.length + " caracteres. Este QR muestra SIEMPRE los textos de ahora, aunque despues publiques cambios. " +
        (url.length > 900 ? "Es largo: el QR queda denso. En la version real el QR lleva solo un link corto (tusitio.com/ana-y-juan) y los datos viven en el servidor." : "Escanealo con el celular para probar.");
      if (url.length > 900) aviso.className = "aviso mal";
    } catch (e) {
      aviso.className = "aviso mal";
      aviso.textContent = "El contenido es demasiado largo para un QR (" + url.length + " caracteres). Acorta la carta o los momentos, o publica la pagina con datos.js y pon su direccion sin datos en el link.";
    }
    return url;
  }
  $("gen").onclick = generar;
  $("abrir").onclick = function () { open(generar(), "_blank"); };

  // ---------- Descargar datos.js (con fotos incluidas) ----------
  $("bajar").onclick = function () {
    var txt = "// Generado con crear.html el " + new Date().toLocaleString() + "\nwindow.PAREJA = " + JSON.stringify(leer(), null, 2) + ";\n";
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/javascript" }));
    a.download = "datos.js"; a.click();
    $("aviso").className = "aviso";
    $("aviso").textContent = "Reemplaza datos.js en la carpeta del proyecto por el descargado y abre index.html.";
  };

  // ---------- Fotos: reducir a 800 px ----------
  $("fotos").onchange = function () {
    var files = [].slice.call(this.files); fotosNuevas = [];
    $("fotosInfo").textContent = "Procesando " + files.length + " fotos...";
    Promise.all(files.map(reducir)).then(function (r) {
      fotosNuevas = r;
      var kb = Math.round(r.join("").length / 1024);
      $("fotosInfo").textContent = r.length + " fotos listas (" + kb + " KB). Van en el datos.js descargado.";
    });
  };
  function reducir(file) {
    return new Promise(function (ok) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = url;
    });
  }

  generar();
})();
