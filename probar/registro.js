"use strict";
/* Registro a la beta cerrada de Tesorela. Lo que la persona escribe va directo al formulario de Google de Kavira Studio; esta página no guarda nada. */
(() => {
  const $ = id => document.getElementById(id);
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Teselas: el mismo mosaico de la app ----------
  const azar = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const NS = "http://www.w3.org/2000/svg";
  function svg(caja, vista) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", vista); s.setAttribute("class", "mosaico"); s.setAttribute("aria-hidden", "true");
    caja.prepend(s); return s;
  }
  function tesela(s, w, h, rx, giro, n, minimo) {
    const r = document.createElementNS(NS, "rect");
    r.setAttribute("x", (-w / 2).toFixed(1)); r.setAttribute("y", (-h / 2).toFixed(1));
    r.setAttribute("width", w.toFixed(1)); r.setAttribute("height", h.toFixed(1)); r.setAttribute("rx", rx);
    r.setAttribute("transform", giro); r.setAttribute("opacity", (minimo + azar(n) * (1 - minimo)).toFixed(2));
    s.append(r); return r;
  }
  const prende = (r, c, ms) => {
    r.setAttribute("class", c + (quieto ? "" : " nueva"));
    r.style.animationDelay = ms + "ms";
  };
  // Anillo: reparto = [[color, columnas], ...]
  function anillo(caja, reparto, paso) {
    const N = 66, R = [139, 122, 105], s = svg(caja, "2 2 296 296"), col = reparto.flatMap(([c, n]) => Array(n).fill(c));
    R.forEach((r, k) => {
      for (let i = 0; i < N; i++) {
        const n = k * N + i, a = (i + .5) / N * Math.PI * 2 - Math.PI / 2, w = 2 * Math.PI * r / N - 2.1;
        const t = tesela(s, w, 15.2, 1.6, `translate(${(150 + r * Math.cos(a)).toFixed(1)} ${(150 + r * Math.sin(a)).toFixed(1)}) rotate(${(a * 180 / Math.PI + 90 + (azar(n + 9) - .5) * 5).toFixed(1)})`, n, .62);
        if (col[i]) prende(t, col[i], i * paso + (n % 7) * 14);
      }
    });
  }
  anillo($("fondo"), [["c1", 22], ["c2", 13], ["c5", 8], ["c3", 9], ["c4", 5], ["c8", 4], ["c7", 5]], 7);

  // Tira de avance: cada dato listo pone sus teselas
  const TIRA = 32, tira = (() => {
    const s = svg($("avance"), `0 0 ${TIRA * 9.6 - 1.7} 17.5`), t = [];
    for (let i = 0; i < TIRA; i++) for (let y = 0; y < 2; y++) {
      const n = i * 2 + y;
      t.push(tesela(s, 7.9, 7.9, 1.3, `translate(${(i * 9.6 + 3.95).toFixed(1)} ${(y * 9.6 + 3.95).toFixed(1)}) rotate(${((azar(n + 77) - .5) * 7).toFixed(1)})`, n, .66));
    }
    return t;
  })();
  const PARTES = { nombre: [0, "c1"], correo: [1, "c2"], android: [2, "c3"], permiso: [3, "c7"] }, puestas = {};
  function avance(id, ok) {
    if (!!puestas[id] === ok) return;
    puestas[id] = ok;
    const [p, c] = PARTES[id], largo = TIRA / 4 * 2;
    for (let i = 0; i < largo; i++) { const r = tira[p * largo + i]; if (ok) prende(r, c, i * 16); else r.removeAttribute("class"); }
  }

  // ---------- Revisión de los datos ----------
  const form = $("registro"), boton = $("enviar"), campos = ["nombre", "correo", "android", "permiso"];
  const correo = () => $("correo").value.trim().toLowerCase();
  const falta = {
    nombre: () => $("nombre").value.trim().length < 2 ? "Escribe tu nombre." : "",
    correo: () => !correo() ? "Escribe tu correo de Gmail." : /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(correo()) ? "" : "Al correo le falta algo. Debe verse así: nombre@gmail.com",
    android: () => $("android").checked ? "" : "Marca esta casilla para participar.",
    permiso: () => $("permiso").checked ? "" : "Sin tu autorización no podemos guardar tu registro."
  };
  function marca(id, texto) {
    $(id + "-e").textContent = texto;
    if (texto) $(id).setAttribute("aria-invalid", "true"); else $(id).removeAttribute("aria-invalid");
  }
  // Errores comunes al escribir: gmial.com, gmail.con, gmail…
  function casiGmail(c) {
    const [u, d = ""] = c.split("@");
    if (!u || !d || d === "gmail.com") return "";
    return /^(g?m+a?i+a?l+|g[amil]{2,5}|gemail|gmaill?)\.?(co|con|cm|om|vom|comm|cim|c0m|com|es|com\.co)?$/.test(d) ? u + "@gmail.com" : "";
  }
  function sugerencia() {
    const c = correo(), s = casiGmail(c), caja = $("sugiere"), valido = !falta.correo();
    caja.replaceChildren();
    if ($("correo-e").textContent) return;
    if (s) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = "Sí, corregir";
      b.addEventListener("click", () => { $("correo").value = s; marca("correo", ""); sugerencia(); avance("correo", true); });
      caja.append("¿Quisiste escribir " + s + "? ", b);
    } else if (valido && !/@(gmail|googlemail)\.com$/.test(c)) {
      caja.append("Ese correo no es de Gmail. Déjalo solo si con él entras a la Play Store.");
    }
  }
  form.noValidate = true;
  campos.forEach(id => {
    const el = $(id), texto = el.type !== "checkbox";
    el.addEventListener("input", () => { const f = falta[id](); avance(id, !f); if (!f) marca(id, ""); if (id === "correo" && $("sugiere").textContent) sugerencia(); });
    if (texto) el.addEventListener("blur", () => { if (el.value.trim()) { marca(id, falta[id]()); if (id === "correo") sugerencia(); } });
  });
  // El navegador puede dejar los campos llenos al volver atrás
  addEventListener("pageshow", () => campos.forEach(id => avance(id, !falta[id]())));

  // ---------- Envío ----------
  let enviando = false;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (enviando) return;
    let primero = null;
    campos.forEach(id => { const f = falta[id](); marca(id, f); if (f && !primero) primero = $(id); });
    sugerencia();
    if (primero) { primero.focus(); return; }
    if ($("web").value) return listo();                       // lo llenó un robot: no se envía
    enviando = true; $("fallo").hidden = true;
    boton.setAttribute("aria-disabled", "true"); boton.textContent = "Enviando…";
    const datos = new URLSearchParams();
    datos.set($("nombre").name, $("nombre").value.trim());
    datos.set($("correo").name, correo());
    datos.set($("android").name, $("android").value);
    datos.set($("permiso").name, $("permiso").value);
    const corta = new AbortController(), reloj = setTimeout(() => corta.abort(), 20000);
    try {
      await fetch(form.action, { method: "POST", mode: "no-cors", credentials: "omit", body: datos, signal: corta.signal });
      listo();
    } catch { $("fallo").hidden = false; $("fallo").scrollIntoView({ block: "nearest" }); }
    clearTimeout(reloj); enviando = false;
    boton.removeAttribute("aria-disabled"); boton.textContent = "Unirme a la beta";
  });

  function listo() {
    const n = $("nombre").value.trim().split(/\s+/)[0].slice(0, 24);
    $("listo-t").textContent = `¡Listo, ${n}!`; $("listo-c").textContent = correo(); $("copiado").textContent = "";
    form.hidden = true; $("listo").hidden = false;
    $("aro").querySelector("svg")?.remove();
    anillo($("aro"), [["c1", 17], ["c2", 17], ["c3", 16], ["c7", 16]], 9);
    $("listo").focus({ preventScroll: true });
    document.querySelector(".tarjeta").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
  }
  $("otra").addEventListener("click", () => {
    form.reset(); campos.forEach(id => { marca(id, ""); avance(id, false); }); $("sugiere").replaceChildren();
    $("listo").hidden = true; form.hidden = false; $("nombre").focus();
  });
  $("invitar").addEventListener("click", async () => {
    const url = location.origin + location.pathname;
    const texto = "Me uní a la beta cerrada de Tesorela, una app para Android que te muestra en qué se va tu plata. Si tienes Android, únete tú también:";
    if (navigator.share) { try { await navigator.share({ title: "Beta cerrada de Tesorela", text: texto, url }); } catch { /* cerró el menú */ } return; }
    try { await navigator.clipboard.writeText(texto + " " + url); $("copiado").textContent = "Mensaje copiado. Pégalo donde quieras."; }
    catch { $("copiado").textContent = url; }
  });
})();
