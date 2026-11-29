(function () {
  const C = window.CONFIG, E = C.empresa;
  const $ = (id) => document.getElementById(id);
  const eur = (n) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = (txt) => "https://wa.me/" + E.whatsapp + "?text=" + encodeURIComponent(txt || "Hola, quisiera pedir un presupuesto.");

  /* ---------- Datos de empresa en la página ---------- */
  ["waHero", "waFlot"].forEach((id) => { $(id).href = wa("Hola Construoleison, quisiera hacer una consulta."); });
  $("fRazon").textContent = E.razon; $("fCif").textContent = E.cif; $("fAnio").textContent = new Date().getFullYear();
  $("fDir").textContent = E.direccion;
  $("fDir").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(E.direccion);
  $("valDias").textContent = C.validezDias;

  /* ---------- Menú móvil ---------- */
  $("burger").addEventListener("click", () => $("menu").classList.toggle("abierto"));
  document.querySelectorAll("#menu a").forEach((a) => a.addEventListener("click", () => $("menu").classList.remove("abierto")));

  /* ---------- Sliders antes / después ---------- */
  document.querySelectorAll("[data-ba]").forEach((ba) => {
    const r = ba.querySelector("input[type=range]"), d = ba.querySelector(".despues"), l = ba.querySelector(".linea");
    const set = () => { d.style.clipPath = "inset(0 0 0 " + r.value + "%)"; l.style.left = r.value + "%"; };
    r.addEventListener("input", set); set();
  });

  /* ---------- Selectores de trabajo ---------- */
  const sel = $("cTrabajo"), selQ = $("qTipo");
  C.trabajos.forEach((t) => { sel.add(new Option(t.nombre, t.id)); selQ.add(new Option(t.nombre, t.nombre)); });
  selQ.add(new Option("Otro", "Otro"));
  const trabajo = () => C.trabajos.find((t) => t.id === sel.value);
  const esMO = () => $("cMod").value === "mo";
  const etiquetaMod = () => (esMO() ? "solo mano de obra" : "materiales incluidos");
  const precioDe = (t) => (esMO() ? t.precioMO : t.precio);

  /* ---------- IVA según requisitos ---------- */
  function ivaAplicable() {
    const quien = $("cQuien").value, edad = $("cEdad").value;
    const ok = (quien === "comunidad" || quien === "particular") && edad === "si" && C.iva.materialesHasta40;
    return ok ? C.iva.reducido : C.iva.general;
  }

  /* ---------- Nota para empresas (obra subcontratada) ---------- */
  function notaEmpresa() {
    if ($("cQuien").value !== "otro") return "";
    return "Si contratas como empresa constructora o promotora una obra de edificación, la factura puede ir sin IVA por inversión del sujeto pasivo. Se confirma en el presupuesto definitivo.";
  }

  /* ---------- Cálculo ---------- */
  let ultimo = null;
  function calcula() {
    const t = trabajo();
    $("cCantLbl").textContent = "Cantidad (" + t.unidad + ")";
    $("cCant").min = t.min; $("cCant").step = t.paso;
    const p = precioDe(t);
    $("cModAyuda").textContent = esMO()
      ? "Calculamos solo nuestro trabajo; el material lo aportas tú (o la empresa que contrata)."
      : "El precio incluye el material y la mano de obra.";
    $("cAyuda").textContent = p == null ? "" : "Precio de referencia: " + eur(p) + " por " + t.unidadCorta.replace(/s$/, "") + " + IVA (" + etiquetaMod() + ").";
    const body = $("resBody"), btns = $("resBtns");
    const cant = parseFloat(String($("cCant").value).replace(",", "."));
    if (p == null) {
      ultimo = null;
      body.innerHTML = '<p class="vacio"><b>' + esc(t.nombre) + '</b> (' + etiquetaMod() + ')<br>Este caso se presupuesta a medida, según el estado real de la obra. Cuéntanos tu caso y te respondemos con un presupuesto detallado.</p>';
      btns.innerHTML = '<a class="btn btn-primario" href="#consulta" id="irCons">Pedir presupuesto a medida</a>';
      $("irCons").addEventListener("click", () => { selQ.value = t.nombre; $("qMod").selectedIndex = esMO() ? 1 : 0; });
      return;
    }
    if (!(cant >= t.min)) {
      ultimo = null;
      body.innerHTML = '<p class="vacio">Indica una cantidad de al menos ' + t.min + ' ' + t.unidadCorta + '.</p>';
      restauraBtns(); return;
    }
    const iva = ivaAplicable();
    const base = Math.round(cant * p * 100) / 100;
    const cuota = Math.round(base * iva) / 100;
    const total = base + cuota;
    ultimo = { t, cant, iva, base, cuota, total, p, mo: esMO() };
    body.innerHTML =
      '<div class="lin"><span>' + esc(t.nombre) + ' <small>(' + etiquetaMod() + ')</small></span></div>' +
      '<div class="lin"><span>' + cant.toLocaleString("es-ES") + ' ' + esc(t.unidadCorta) + ' × ' + eur(p) + '</span><span>' + eur(base) + '</span></div>' +
      '<div class="lin"><span>IVA (' + iva + ' %)</span><span>' + eur(cuota) + '</span></div>' +
      '<div class="lin total"><span>Total orientativo</span><span>' + eur(total) + '</span></div>' +
      (notaEmpresa() ? '<p class="aviso">' + notaEmpresa() + '</p>' : '');
    restauraBtns();
  }
  function restauraBtns() {
    const btns = $("resBtns");
    if ($("bPdf")) return;
    btns.innerHTML = '<button class="btn btn-primario" id="bPdf" type="button">Descargar presupuesto (PDF)</button>' +
      '<button class="btn btn-wa" id="bWa" type="button">Enviar a Construoleison por WhatsApp</button>' +
      '<button class="btn btn-borde" id="bMail" type="button">Enviar por correo</button>';
    enlaza();
  }
  ["cMod", "cTrabajo", "cCant", "cQuien", "cEdad"].forEach((id) => { $(id).addEventListener("input", calcula); $(id).addEventListener("change", calcula); });

  /* ---------- Textos de envío ---------- */
  function datosCliente() {
    return { nombre: $("cNombre").value.trim(), tel: $("cTel").value.trim(), mail: $("cMail").value.trim(), obra: $("cObra").value.trim() };
  }
  function ref() { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return "WEB-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()); }
  function textoPres() {
    const c = datosCliente(), u = ultimo;
    return "Hola Construoleison, he calculado un presupuesto orientativo en la web:\n\n" +
      "• Trabajo: " + u.t.nombre + "\n" +
      "• Modalidad: " + (u.mo ? "solo mano de obra (el material lo aporta el cliente)" : "con materiales incluidos") + "\n" +
      "• Cantidad: " + u.cant.toLocaleString("es-ES") + " " + u.t.unidadCorta + "\n" +
      "• Base imponible: " + eur(u.base) + "\n" +
      "• IVA (" + u.iva + " %): " + eur(u.cuota) + "\n" +
      "• Total orientativo: " + eur(u.total) + "\n\n" +
      "Mis datos:\n• Nombre: " + c.nombre + "\n• Teléfono: " + c.tel + (c.mail ? "\n• Correo: " + c.mail : "") + (c.obra ? "\n• Obra: " + c.obra : "") +
      "\n\nQuedo a la espera de su visita para confirmar el presupuesto. Gracias.";
  }
  function valida(msgEl, okEl, nombre, tel) {
    const faltan = [];
    if (!nombre) faltan.push("tu nombre");
    if (!tel || tel.replace(/\D/g, "").length < 9) faltan.push("un teléfono válido");
    if (!okEl.checked) faltan.push("la aceptación de la política de privacidad");
    if (faltan.length) { msgEl.hidden = false; msgEl.textContent = "Falta " + faltan.join(", ") + "."; msgEl.scrollIntoView({ block: "center", behavior: "smooth" }); return false; }
    msgEl.hidden = true; return true;
  }

  function enlaza() {
    $("bPdf").addEventListener("click", () => {
      const c = datosCliente();
      if (!ultimo) return;
      if (!c.nombre) { const m = $("cMsg"); m.hidden = false; m.textContent = "Escribe tu nombre para que figure en el presupuesto."; $("cNombre").focus(); return; }
      $("cMsg").hidden = true;
      const u = ultimo, hoy = new Date(), val = new Date(Date.now() + C.validezDias * 864e5);
      const f = (d) => d.toLocaleDateString("es-ES");
      $("doc").innerHTML =
        '<div class="doc-cab"><div><h2>PRESUPUESTO ORIENTATIVO</h2><div>Nº ' + ref() + '<br>Fecha: ' + f(hoy) + '<br>Válido hasta: ' + f(val) + '</div></div><img src="img/logo-header.png" alt="Construoleison"></div>' +
        '<p><b>' + esc(E.razon) + '</b> · CIF ' + esc(E.cif) + '<br>' + esc(E.direccion) + '<br>Tel. ' + esc(E.telefono) + ' · ' + esc(E.email) + '</p>' +
        '<p style="margin-top:12px"><b>Cliente:</b> ' + esc(c.nombre) + (c.tel ? ' · Tel. ' + esc(c.tel) : '') + (c.mail ? ' · ' + esc(c.mail) : '') + '<br><b>Obra:</b> ' + esc(c.obra || "A indicar") + '</p>' +
        '<table><tr><th>Concepto</th><th class="num">Cantidad</th><th class="num">Precio unit.</th><th class="num">Importe</th></tr>' +
        '<tr><td>' + esc(u.t.nombre) + '<br><small>' + (u.mo ? 'Solo mano de obra. El material lo aporta el cliente.' : 'Materiales y mano de obra incluidos.') + '</small></td><td class="num">' + u.cant.toLocaleString("es-ES") + ' ' + esc(u.t.unidadCorta) + '</td><td class="num">' + eur(u.p) + '</td><td class="num">' + eur(u.base) + '</td></tr>' +
        '<tr><td colspan="3" class="num">Base imponible</td><td class="num">' + eur(u.base) + '</td></tr>' +
        '<tr><td colspan="3" class="num">IVA (' + u.iva + ' %)</td><td class="num">' + eur(u.cuota) + '</td></tr>' +
        '<tr class="tot"><td colspan="3" class="num">TOTAL ORIENTATIVO</td><td class="num">' + eur(u.total) + '</td></tr></table>' +
        '<p><small>Importe orientativo calculado en la web con precios medios por unidad. El presupuesto definitivo se confirma tras la visita técnica y la medición de la obra. El tipo de IVA aplicado (' + u.iva + ' %) depende de que se cumplan los requisitos legales y se confirmará en el presupuesto definitivo. La forma de pago y el plazo de ejecución se acuerdan en el presupuesto definitivo.</small></p>' +
        (notaEmpresa() ? '<p><small>' + notaEmpresa() + '</small></p>' : '');
      window.print();
    });
    $("bWa").addEventListener("click", () => {
      const c = datosCliente();
      if (!ultimo || !valida($("cMsg"), $("cOk"), c.nombre, c.tel)) return;
      window.open(wa(textoPres()), "_blank", "noopener");
    });
    $("bMail").addEventListener("click", () => {
      const c = datosCliente();
      if (!ultimo || !valida($("cMsg"), $("cOk"), c.nombre, c.tel)) return;
      location.href = "mailto:" + E.email + "?subject=" + encodeURIComponent("Presupuesto orientativo - " + ultimo.t.nombre) + "&body=" + encodeURIComponent(textoPres());
    });
  }
  enlaza(); calcula();

  /* ---------- Formulario de consulta ---------- */
  function textoConsulta() {
    return "Hola Construoleison, os escribo desde la web:\n\n" +
      "• Trabajo: " + selQ.value + "\n" +
      "• Modalidad: " + $("qMod").value + "\n" +
      "• Descripción: " + ($("qDesc").value.trim() || "—") + "\n" +
      "• Soy: " + $("qQuien").value + "\n" +
      "• Municipio: " + ($("qObra").value.trim() || "—") + "\n\n" +
      "Mis datos:\n• Nombre: " + $("qNombre").value.trim() + "\n• Teléfono: " + $("qTel").value.trim() + ($("qMail").value.trim() ? "\n• Correo: " + $("qMail").value.trim() : "") +
      "\n\nGracias.";
  }
  $("qWa").addEventListener("click", () => {
    if (!valida($("qMsg"), $("qOk"), $("qNombre").value.trim(), $("qTel").value.trim())) return;
    window.open(wa(textoConsulta()), "_blank", "noopener");
  });
  $("qMail2").addEventListener("click", () => {
    if (!valida($("qMsg"), $("qOk"), $("qNombre").value.trim(), $("qTel").value.trim())) return;
    location.href = "mailto:" + E.email + "?subject=" + encodeURIComponent("Consulta desde la web - " + selQ.value) + "&body=" + encodeURIComponent(textoConsulta());
  });
})();
