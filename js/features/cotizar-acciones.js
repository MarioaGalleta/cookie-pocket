/* Acciones del cotizador: pago, bloques, descuentos, adicionales, horas y gráfica. */
function setMetodoPago(m) {
      const q = AppState.data.quoteConfig;
      if (!METODOS_PAGO.includes(m)) return;
      q.metodoPago = m;
      // La comisión de Mercado Pago solo aplica cuando el cliente paga con tarjeta
      q.applyCommission35 = (m === "Tarjeta / Mercado Pago");
      saveStorage();
      render();
    }

    // Bloques 1 a 4 del cotizador: solo muestran nombre + botón; el desglose se abre/cierra aquí.
    function isCotizarBloqueOpen(key) {
      if (key === "descuentos" && !(AppState.cotizarAbiertos && "descuentos" in AppState.cotizarAbiertos)) return true;
      if (AppState.cotizarAbiertos && AppState.cotizarAbiertos[key]) return true;
      if (!AppState.recorridoActivo) return false;
      const step = recorridoStep();
      const objetivos = {
        tiempo: ["seccion-tiempo", "cuadro-nombre", "cuadro-entregables", "cuadro-tarifa-hora", "cuadro-horas-sesion", "cuadro-horas-edicion", "cuadro-horas-traslado"],
        personal: ["seccion-personal", "cuadro-personal", "cuadro-equipo-proveedor", "cuadro-desgaste-equipo"],
        costos: ["seccion-costos", "cuadro-suscripciones", "seccion-extras"],
        impuestos: ["seccion-impuestos", "cuadro-recargo", "cuadro-impuestos", "cuadro-iva", "cuadro-comision", "cuadro-resico", "cuadro-cliente-moral", "cuadro-isr"]
      }[key] || [];
      return !!step && objetivos.includes(step.target);
    }

    function isPersonalDesgloseOpen() {
      return isCotizarBloqueOpen("personal");
    }

    function toggleCotizarBloque(key) {
      if (!AppState.cotizarAbiertos) AppState.cotizarAbiertos = {};
      AppState.cotizarAbiertos[key] = key === "descuentos" ? !isCotizarBloqueOpen(key) : !AppState.cotizarAbiertos[key];
      render();
    }

    function bloqueHeader(key, titulo, icono, tono) {
      const abierto = isCotizarBloqueOpen(key);
      const tonos = {
        indigo: "bg-indigo-500/20 text-indigo-300",
        sky: "bg-sky-500/20 text-sky-300",
        emerald: "bg-emerald-500/20 text-emerald-300",
        rose: "bg-rose-500/20 text-rose-300",
        amber: "bg-amber-500/20 text-amber-300"
      };
      return `<div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl ${tonos[tono] || tonos.indigo} flex items-center justify-center shrink-0">${ic(icono, 20)}</div>
          <h3 class="font-extrabold text-sm sm:text-base">${titulo}</h3>
        </div>
        <button type="button" onclick="toggleCotizarBloque('${key}')" aria-expanded="${abierto}"
          class="px-3.5 py-2.5 rounded-xl glass-card text-xs font-bold flex items-center gap-2">
          ${abierto ? "Ocultar" : "Desglose"}
          <span style="display:inline-flex;transition:transform .2s;transform:rotate(${abierto ? 90 : 0}deg)">${ic("chevR", 14)}</span>
        </button>
      </div>`;
    }

    function togglePersonalAuto() {
      const q = AppState.data.quoteConfig;
      q.personalTarifaAuto = !(q.personalTarifaAuto !== false);
      saveStorage();
      render();
    }

    function updateQuoteField(key, val, isNum = true, rerender = false) {
      const q = AppState.data.quoteConfig;
      q[key] = isNum ? (parseFloat(val) || 0) : val;
      saveStorage();
      if (rerender) render();
      else refreshQuoteProDOM();
    }

    /* ---- 5. Descuentos antes de impuestos (barra tipo volumen; editables, fijables y borrables) ---- */
    function addDescuento() {
      const el = document.getElementById("dc-new-name"), name = el ? el.value.trim() : "";
      if (!name) return notifyToast("Escribe el concepto del descuento", "warn");
      AppState.data.quoteConfig.descuentos.push({ id: "dc-" + Date.now(), name, pct: 10, locked: false });
      saveStorage(); render();
    }
    function updateDescuento(id, field, val) {
      const ds = AppState.data.quoteConfig.descuentos, d = ds.find(x => x.id === id); if (!d || d.locked) return;
      if (field === "name") d.name = val;
      else { const otros = ds.reduce((a, x) => a + (x.id === id || x.on === false ? 0 : Math.max(0, Number(x.pct) || 0)), 0); d.pct = Math.max(0, Math.min(100 - otros, parseFloat(val) || 0)); }
      saveStorage(); refreshQuoteProDOM();
    }
    function toggleDescuento(id) {
      const d = AppState.data.quoteConfig.descuentos.find(x => x.id === id); if (!d) return;
      d.on = d.on === false;
      if (d.on) {
        const otros = AppState.data.quoteConfig.descuentos.reduce((a, x) => a + (x.id === id || x.on === false ? 0 : Math.max(0, Number(x.pct) || 0)), 0);
        d.pct = Math.min(Number(d.pct) || 0, Math.max(0, 100 - otros));
      }
      saveStorage(); render();
    }
    function toggleLockDescuento(id) {
      const d = AppState.data.quoteConfig.descuentos.find(x => x.id === id); if (!d) return;
      d.locked = !d.locked; saveStorage(); render();
    }
    function deleteDescuento(id) {
      const q = AppState.data.quoteConfig, d = q.descuentos.find(x => x.id === id); if (!d) return;
      if (d.locked) return notifyToast("Quita el candado para borrar este descuento", "warn");
      q.descuentos = q.descuentos.filter(x => x.id !== id); saveStorage(); render();
    }

    // Servicios 1×1 → "3. Costos del proyecto y adicionales" del cotizador (si ya está, suma 1 a la cantidad)
    function addServiceToQuote(id) {
      const q = AppState.data.quoteConfig, sv = (q.services1x1 || []).find(x => x.id === id); if (!sv) return;
      q.conceptosExtra = q.conceptosExtra || [];
      const ex = q.conceptosExtra.find(c => c.fromService === id);
      if (ex) { ex.qty = (Number(ex.qty) || 0) + 1; ex.selected = true; }
      else q.conceptosExtra.push({ id: "ce-" + Date.now(), name: sv.name, qty: 1, unitPrice: Number(sv.priceMXN) || 0, selected: true, fromService: id });
      AppState.cotizarAbiertos = Object.assign({}, AppState.cotizarAbiertos, { costos: true });
      saveStorage(); render();
      notifyToast(`“${sv.name}” añadido a Costos del proyecto y adicionales`, "success");
    }

    function addConceptoExtra() {
      const nameEl = document.getElementById("ce-new-name");
      const qtyEl = document.getElementById("ce-new-qty");
      const priceEl = document.getElementById("ce-new-price");
      const name = nameEl ? nameEl.value.trim() : "";
      const qty = qtyEl ? (parseFloat(qtyEl.value) || 1) : 1;
      const unitPrice = priceEl ? (parseMoney(priceEl.value)) : 0;
      if (!name) {
        notifyToast("Escribe el nombre del concepto adicional", "warn");
        return;
      }
      AppState.data.quoteConfig.conceptosExtra.push({
        id: "ce-" + Date.now(),
        name,
        qty,
        unitPrice,
        selected: true
      });
      saveStorage();
      render();
    }

    function toggleConceptoExtra(id) {
      const item = (AppState.data.quoteConfig.conceptosExtra || []).find(c => c.id === id);
      if (!item) return;
      item.selected = !item.selected;
      saveStorage();
      render();
    }

    function updateConceptoExtra(id, field, val) {
      const item = (AppState.data.quoteConfig.conceptosExtra || []).find(c => c.id === id);
      if (!item) return;
      item[field] = field === "name" ? val : (parseFloat(val) || 0);
      saveStorage();
      refreshQuoteProDOM();
    }

    function deleteConceptoExtra(id) {
      AppState.data.quoteConfig.conceptosExtra = (AppState.data.quoteConfig.conceptosExtra || []).filter(c => c.id !== id);
      saveStorage();
      render();
    }

    function dibujarBudgetCanvas() {
      const canvas = document.getElementById("cp-budget-canvas");
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(180, Math.round(rect.width || 208));
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      const calc = getQuoteProMetrics();
      const values = [
        Math.max(0, calc.costosSinEmpleado),
        Math.max(0, calc.gananciaNeta),
        Math.max(0, calc.repartoImpuestos),
        Math.max(0, calc.costoEmpleado)
      ];
      const colors = ["#38bdf8", "#34d399", "#fbbf24", "#a78bfa"];
      const total = values.reduce((a, b) => a + b, 0) || 1;

      const cx = size / 2;
      const cy = size / 2;
      const lineW = 16;
      const radius = (size / 2) - lineW - 4;

      ctx.clearRect(0, 0, size, size);
      let start = -Math.PI / 2;
      values.forEach((v, idx) => {
        const slice = (v / total) * Math.PI * 2;
        if (slice <= 0) return;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, start, start + slice);
        ctx.strokeStyle = colors[idx];
        ctx.lineWidth = lineW;
        ctx.lineCap = "round";
        ctx.stroke();
        start += slice;
      });
    }

    function refreshQuoteProDOM() {
      const calc = getQuoteProMetrics();
      const q = AppState.data.quoteConfig;
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setTxt("cp-lbl-margen", `${q.margenGanancia}%`);
      setTxt("cp-lbl-uso", `${q.usoComercialPct}%`);
      setTxt("cp-cost-personal", formatMXN(calc.costoPersonalBruto));
      setTxt("cp-desgaste-staff", formatMXN(calc.desgastePersonal));
      setTxt("cp-center-total", formatMXNShort(calc.totalCliente));
      setTxt("cp-rep-costos", formatMXN(calc.costosSinEmpleado));
      setTxt("cp-rep-empleado", formatMXN(calc.costoEmpleado));
      setTxt("cp-rep-ganancia", formatMXN(calc.gananciaNeta));
      setTxt("cp-rep-impuestos", formatMXN(calc.repartoImpuestos));
      setTxt("cp-subtotal", formatMXN(calc.subtotal));
      setTxt("cp-iva", formatMXN(calc.ivaTotal));
      setTxt("cp-total-final", formatMXN(calc.totalCliente));
      setTxt("cp-ajuste", formatMXN(calc.ajusteRedondeo));

      (q.conceptosExtra || []).forEach(c => {
        const subEl = document.getElementById(`ce-sub-${c.id}`);
        if (subEl) subEl.textContent = formatMXN((Number(c.qty) || 0) * (Number(c.unitPrice) || 0));
      });
      (q.descuentos || []).forEach(d => {
        const r = document.getElementById(`dc-r-${d.id}`); if (r) r.value = d.pct;
        setTxt(`dc-p-${d.id}`, `${d.pct}%`); setTxt(`dc-m-${d.id}`, d.on === false ? "No aplica" : "− " + formatMXN(calc.baseBruta * d.pct / 100));
      });
      setTxt("cp-desc-total", "− " + formatMXN(calc.descuentoTotal));

      dibujarBudgetCanvas();
    }

function resetQuote() {
  const q = AppState.data.quoteConfig, d = defaultQuoteConfig(); ensureQuoteConfigDefaults(d); q.horasItems = JSON.parse(JSON.stringify(d.horasItems)); q.entregablesItems = [];
  ["projectName","deliverables","horasProd","horasEdit","horasTraslado","horasTotal","personalHoras","suscripcionesProyecto","margenGanancia","incluirIVA","isrResico","isResico","esPersonaMoral","metodoPago","applyCommission35","redondear20","usoComercial","usoComercialPct"].forEach(k => { q[k] = d[k]; });
  q.linkedOrderId = null; (q.conceptosExtra || []).forEach(c => { c.selected = false; });
  (q.descuentos || []).forEach(x => { x.on = false; });
  saveStorage(); render(); notifyToast("Cotización nueva: escribe su nombre. Tus tarifas y servicios se conservaron", "success");
}
function copyWhatsAppQuote() {
  if (!requireName()) return;
  const txt = buildWhatsAppQuoteText(getQuoteProMetrics());
  const ok = () => notifyToast("Cotización copiada para WhatsApp", "success");
  const fb = () => { const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { notifyToast("No se pudo copiar", "warn"); } ta.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
}

/* ---- Redondeo a múltiplos de $20 ---- */
function toggleRedondeo() { const q = AppState.data.quoteConfig; q.redondear20 = !q.redondear20; saveStorage(); render(); }

function updateHoraItem(id, field, val) {
  const i = (AppState.data.quoteConfig.horasItems || []).find(x => x.id === id); if (!i || i.locked) return;
  i[field] = field === "name" ? val : (parseFloat(val) || 0); saveStorage(); refreshQuoteProDOM();
}
function toggleLockHora(id) { const i = (AppState.data.quoteConfig.horasItems || []).find(x => x.id === id); if (!i) return; i.locked = !i.locked; saveStorage(); render(); }
function deleteHora(id) {
  const q = AppState.data.quoteConfig, i = (q.horasItems || []).find(x => x.id === id); if (!i) return;
  if (i.locked) return notifyToast("Quita el candado para borrar este concepto", "warn");
  q.horasItems = q.horasItems.filter(x => x.id !== id); saveStorage(); render();
}
function addHoraItem() {
  const n = document.getElementById("hora-new-name"), hr = document.getElementById("hora-new-hrs"), name = n ? n.value.trim() : "";
  if (!name) return notifyToast("Escribe el nombre del concepto de hora", "warn");
  AppState.data.quoteConfig.horasItems.push({ id: "h-" + Date.now(), name, hrs: hr ? (parseFloat(hr.value) || 0) : 0, locked: false });
  saveStorage(); render();
}
