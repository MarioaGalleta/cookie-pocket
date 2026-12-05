/* Tickets HTML y desgloses. */
    function barcodeHTML(id) {
      let x = 7; for (const ch of String(id)) x = (Math.imul(x, 31) + ch.charCodeAt(0)) >>> 0;
      let bars = "", px = 0;
      for (let i = 0; i < 48; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; const w = 1 + (x >>> 16) % 3; if (i % 2 === 0) bars += `<rect x="${px}" width="${w}" height="46"/>`; px += w; }
      const dg = (String(id).replace(/\D/g, "").padEnd(12, "0").match(/\d{1,4}/g) || []).join(" ");
      return `<svg class="bar" viewBox="0 0 ${px} 46" preserveAspectRatio="none">${bars}</svg><div class="num">${dg}</div>`;
    }
    const TK_CSS = `:root{--pg:#0c0d11}@media print{:root{--pg:#fff}body{background:#fff!important}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;padding:22px 14px;background:var(--pg);font-family:Inter,system-ui,sans-serif;color:#0f172a;display:flex;justify-content:center}
.tk{width:100%;max-width:340px;align-self:flex-start;position:relative}
.lb{font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#7b84a0}
.bar{width:100%;height:54px;display:block;fill:#111318}.num{font-size:10px;letter-spacing:.24em;margin-top:6px;color:#475069;text-align:center}
.tear{position:relative;border-top:2px dotted #c3c9dc;margin:0 16px}
.tear:before,.tear:after{content:"";position:absolute;top:-14px;width:26px;height:26px;border-radius:50%;background:var(--pg)}
.tear:before{left:-29px}.tear:after{right:-29px}`;
    const TK_HEAD = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&display=swap" rel="stylesheet"><style>${TK_CSS}`;

    function ticketCliente(t) {
      const tp = tkParts(t.dateIso), rows = [{ title: "Detalle", rows: t.cells.map(c => [c[0], c[1]]) }];
      if (t.incluye && t.incluye.length) rows.push({ title: "Incluye", rows: t.incluye.map(i => [i.name, i.note || ""]) });
      if (t.lines && t.lines.length) rows.push({ title: "Desglose", rows: t.lines });
      if (t.clausulas && t.clausulas.length) rows.push({ title: "Cláusulas", rows: t.clausulas.map((c, k) => [(k + 1) + ". " + c.text.trim(), ""]) });
      return ticketMio({
        brand: t.brand, title: t.title || t.pill, tagline: `+ ${t.pill.toUpperCase()} +`, foot: `¡GRACIAS POR CONFIAR EN ${t.brand.toUpperCase()}!`,
        tag: `${t.brand} · FOTO Y VIDEO`, client: t.name, time: t.time || "—", day: tp.day, month: tp.month,
        cells: t.row.slice(1).map(c => [c[0], c[1]]), desglose: rows, id: t.id
      });
    }

    function ticketMio(t) {
      const e = escapeAttr;
      const big = t.cells.map(c => `<div><div class="lb">${e(c[0])}</div><div class="bv">${e(c[1])}</div></div>`).join("");
      const sm = (t.small || []).map(c => `<div><div class="lb">${e(c[0])}</div><div style="font-size:11px;font-weight:800">${e(c[1])}</div></div>`).join("");
      const dgHTML = (t.desglose || []).length ? `<div class="dg">${t.desglose.map(s => `<h3>${e(s.title)}</h3>${s.rows.map(r => `<div class="dr${r[2] ? " " + r[2] : ""}"><span>${e(r[0])}</span><b>${e(r[1])}</b></div>`).join("")}`).join("")}</div>` : "";
      return `${TK_HEAD}
body{background:#050506}.tk{color:#111}
.top{background:radial-gradient(circle at 15% 8%,rgba(255,255,255,.85),transparent 42%),linear-gradient(135deg,#b9d7ff 0%,#e4c8ff 32%,#c6f4e2 58%,#fff1c1 80%,#ffcfe4 100%);border-radius:28px 28px 20px 20px;padding:20px 18px 16px;text-align:center}
.top .b{font-size:9px;font-weight:800;letter-spacing:.2em;margin-top:8px}
.ti{font-size:40px;font-weight:900;line-height:.98;letter-spacing:-.04em;text-transform:uppercase;margin:16px 0 10px;word-break:break-word}
.tg{font-size:12px;font-weight:800;letter-spacing:.16em}.ft{font-size:9px;margin-top:14px;letter-spacing:.1em;border-top:1.5px solid #111;padding-top:8px}
.st{background:#f1f1f1;border-radius:20px 20px 28px 28px;margin-top:8px;padding:16px 18px 14px;position:relative}
.st:before,.st:after{content:"";position:absolute;top:-8px;width:16px;height:16px;border-radius:50%;background:#050506}.st:before{left:-8px}.st:after{right:-8px}
.nm{display:flex;justify-content:space-between;gap:10px;align-items:stretch}.nm i{width:14px;height:14px;background:#111;display:block;margin-bottom:6px}
.nm h2{font-size:17px;font-weight:900;line-height:1.05;margin:0;text-transform:uppercase;max-width:170px;word-break:break-word}
.dt{border-left:2px dotted #111;padding-left:10px;text-align:right}.dt b{font-size:36px;font-weight:900;line-height:.9;display:block}.dt span{font-size:15px;font-weight:900}
.g{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px;margin:16px 0 12px;border-top:1.5px solid #111;padding-top:12px}.bv{font-size:21px;font-weight:900;letter-spacing:-.02em;margin-top:2px}
.sm{display:flex;justify-content:space-between;border-top:1.5px solid #111;padding-top:10px}
.fo{display:flex;align-items:center;justify-content:space-between;margin-top:14px;gap:10px}.ck{width:84px;height:14px;background:repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/14px 14px}
.fo p{font-size:7.5px;letter-spacing:.08em;margin:5px 0 0;font-weight:700}.bd{width:42px;height:42px;border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.dg{border-top:1.5px solid #111;padding-top:10px}.dg h3{font-size:8.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;margin:12px 0 4px}.dg h3:first-child{margin-top:0}
.dr{display:flex;justify-content:space-between;gap:10px;font-size:10.5px;line-height:1.55}.dr span{color:#333;min-width:0;word-break:break-word}.dr b{font-weight:800;text-align:right;max-width:62%;word-break:break-word}
.dr.sub{border-top:1px dotted #111;margin-top:3px;padding-top:3px}.dr.sub span{color:#111;font-weight:800}.dr.mute{opacity:.45}
</style></head><body><div class="tk">
<div class="top"><span style="display:inline-flex">${logoSVG(30, "#111")}</span><div class="b">${e(t.brand)} · ${new Date().getFullYear()}</div>
<div class="ti">${e(t.title)}</div><div class="tg">${e(t.tagline || "+ TICKET INTERNO +")}</div><div class="ft">${e(t.tag)}</div></div>
<div class="st"><div class="nm"><div><i></i><h2>${e(t.client)}</h2><div class="lb" style="margin-top:8px">Hora de inicio</div><div style="font-size:22px;font-weight:900">${e(t.time)}</div></div><div class="dt"><b>${e(t.day)}</b><span>${e(t.month)}</span></div></div>
<div class="g">${big}</div>${dgHTML}${sm ? `<div class="sm">${sm}</div>` : ""}
<div class="fo"><div><div class="ck"></div><p>${e(t.foot || "DOCUMENTO INTERNO · NO COMPARTIR")}<br>${e(t.id)}</p></div><span class="bd">${logoSVG(28)}</span></div></div></div></body></html>`;
    }

    function tkParts(dateStr) {
      let d = new Date(String(dateStr || "") + "T00:00:00"); if (isNaN(d)) d = new Date();
      return { day: String(d.getDate()), month: d.toLocaleString("es-MX", { month: "short" }).replace(".", "").toUpperCase() };
    }

    /* Desglose del ticket interno: replica los 4 apartados del Cotizador y el reparto del presupuesto */
    function quoteDesglose() {
      const q = AppState.data.quoteConfig, c = getQuoteProMetrics(), M = formatMXN, n = v => Number(v) || 0;
      const tarifa = Math.max(0, n(q.tarifaHora));
      // 1. Tiempo y producción
      const s1 = (q.horasItems || []).map(i => [i.name || "Concepto", i.hrs]).concat([["Tiempo del proyecto", q.horasTotal]])
        .map(x => [x[0], Math.max(0, n(x[1]))]).filter(x => x[1] > 0)
        .map(x => [`${x[0]} · ${x[1]} h × ${M(tarifa)}`, M(x[1] * tarifa)]);
      s1.push(["Mano de obra", M(c.costoManoObra), "sub"]);
      // 2. Personal por hora y equipo
      const pers = Math.max(0, n(q.personalCantidad)), pH = Math.max(0, n(q.personalHoras)), s2 = [];
      s2.push(pers * pH > 0
        ? [`Personal · ${pers} × ${pH} h × ${M(c.personalTarifaEfectiva)}${c.incluirPersonal ? "" : " (no se suma)"}`, M(c.costoPersonalBruto), c.incluirPersonal ? "" : "mute"]
        : ["Personal", "—"]);
      s2.push(q.equipoProveedor === "yo" ? ["Desgaste de mi equipo", M(c.desgasteAplicado)]
        : q.equipoProveedor === "personal" ? ["Desgaste del equipo del staff" + (c.desgastePersonalActivo ? "" : " (no aplicado)"), M(c.desgastePersonal)]
        : ["Equipo lo proporciona el cliente", M(0)]);
      // 3. Costos del proyecto y adicionales
      const subs = Math.max(0, n(q.suscripcionesProyecto)), extras = (q.conceptosExtra || []).filter(x => x.selected && n(x.qty) > 0), s3 = [];
      if (subs > 0) s3.push(["Suscripciones del proyecto", M(subs)]);
      extras.forEach(x => s3.push([`${n(x.qty)} × ${x.name}`, M(n(x.qty) * n(x.unitPrice))]));
      if (s3.length) s3.push(["Costos y adicionales", M(subs + c.conceptosSum), "sub"]); else s3.push(["Sin costos ni adicionales", "—"]);
      // 4. Recargo e impuestos
      const mg = Math.max(0, n(q.margenGanancia)), isr = Math.max(0, n(q.isrResico)), cm = Math.max(0, n(q.commissionPercent) || 3.5);
      const s4 = [["Costos operativos", M(c.costosOperativos)], [`Recargo ${mg}%`, M(c.costosOperativos * mg / 100)]];
      if (c.descuentoTotal > 0) s4.push([`Descuentos −${c.descuentoPct}%`, "− " + M(c.descuentoTotal)]);
      if (c.usoComercialMonto > 0) s4.push([`Uso comercial ${c.usoPct}%`, M(c.usoComercialMonto)]);
      if (isr > 0) s4.push([`ISR estimado ${isr}%`, M(c.isrTotal)]);
      if (q.applyCommission35) s4.push([`Comisión Mercado Pago ${cm}%`, M(c.commissionFee)]);
      s4.push(["Subtotal servicios", M(c.subtotal), "sub"]);
      if (q.incluirIVA) s4.push(["IVA 16%", M(c.ivaTotal)]);
      if (c.retencionISR > 0) s4.push(["Retención ISR 1.25%", "− " + M(c.retencionISR)]);
      if (c.ajusteRedondeo > 0) s4.push(["Redondeo a múltiplo de $20", M(c.ajusteRedondeo)]);
      s4.push(["Total al cliente", M(c.totalCliente), "sub"], ["Método de pago", q.metodoPago || "—"]);
      const s5d = (q.descuentos || []).filter(d => d.on !== false && n(d.pct) > 0).map(d => [`${d.name} · ${d.pct}%`, "− " + M(c.baseBruta * n(d.pct) / 100)]);
      if (s5d.length) s5d.push(["Descuento total", "− " + M(c.descuentoTotal), "sub"]);
      // Reparto del presupuesto (los 4 rubros de la gráfica)
      const s5 = [["Tu sueldo + ganancia neta", M(c.gananciaNeta)], ["Costos operativos", M(c.costosSinEmpleado)],
        ["Costo de empleado" + (c.incluirPersonal ? "" : " (no incluido)"), M(c.costoEmpleado), c.incluirPersonal ? "" : "mute"],
        ["Impuestos y retenciones", M(c.repartoImpuestos)]];
      return [
        { title: "1 · Tiempo y producción", rows: s1 }, { title: "2 · Personal y equipo", rows: s2 },
        { title: "3 · Costos y adicionales", rows: s3 }, { title: "4 · Recargo e impuestos", rows: s4 }, ...(s5d.length ? [{ title: "5 · Descuentos (antes de impuestos)", rows: s5d }] : []),
        { title: "Reparto del presupuesto", rows: s5 }
      ];
    }

    function quoteClientLines() {
      const q = AppState.data.quoteConfig, c = getQuoteProMetrics(), M = formatMXN, n = v => Number(v) || 0;
      const r = [];
      // Cada concepto (con su margen/impuestos repartidos) para que las líneas sumen exactamente el subtotal
      const horas = n(q.horasProd) + n(q.horasEdit) + n(q.horasTraslado);
      const fmtH = Math.round(horas * 100) / 100;
      const items = [];
      { const fh = v => Math.round(v * 100) / 100, hs = horasSesion(q), ht = horasTotalSum(q);
        if (ht > 0) items.push({ label: ht === hs ? `Sesión · ${fh(hs)} h` : hs > 0 ? `Tiempo total del proyecto · ${fh(ht)} h (incluye ${fh(hs)} h de sesión)` : `Tiempo total del proyecto · ${fh(ht)} h`, base: c.costoManoObra, main: true }); }
      if (c.desgasteAplicado > 0) items.push({ label: "Equipo", base: c.desgasteAplicado });
      if (c.costoPersonal > 0) items.push({ label: "Personal de apoyo", base: c.costoPersonal });
      if (n(q.suscripcionesProyecto) > 0) items.push({ label: "Software y servicios", base: n(q.suscripcionesProyecto) });
      (q.conceptosExtra || []).filter(x => x.selected && n(x.qty) > 0).forEach(x => items.push({ label: `${n(x.qty)} × ${x.name}`, base: n(x.qty) * n(x.unitPrice) }));
      const dPct = Math.min(99.99, c.descuentoPct || 0);
      const sub0 = c.subtotal - (c.usoComercialMonto || 0);
      const subPre = sub0 / (1 - dPct / 100);
      const f = c.costosOperativos > 0 ? subPre / c.costosOperativos : 0;
      const cents = v => Math.round(v * 100) / 100;
      const descTot = cents(subPre - sub0);
      items.forEach(it => it.amt = cents(it.base * f));
      const target = cents(sub0 + descTot);
      const resto = cents(target - items.reduce((a, it) => a + it.amt, 0));
      if (items.length && f > 0) { const adj = items.find(it => it.main) || items[0]; adj.amt = cents(adj.amt + resto); }
      items.forEach(it => r.push([it.label, M(it.amt)]));
      const dsc = (q.descuentos || []).filter(d => d.on !== false && n(d.pct) > 0);
      const dscSum = dsc.reduce((a, d) => a + n(d.pct), 0);
      if (descTot > 0 && dscSum > 0) {
        let acum = 0;
        dsc.forEach((d, i) => { const v = i === dsc.length - 1 ? cents(descTot - acum) : cents(descTot * n(d.pct) / dscSum); acum += v; r.push([`Descuento · ${d.name} (${d.pct}%)`, "− " + M(v)]); });
      }
      if (c.usoComercialMonto > 0) r.push([`Uso comercial ${c.usoPct}%`, M(cents(c.usoComercialMonto))]);
      r.push(["Subtotal", M(c.subtotal)]);
      if (q.incluirIVA) r.push(["IVA 16%", M(c.ivaTotal)]);
      if (c.retencionISR > 0) r.push(["Retención ISR RESICO 1.25%", "− " + M(c.retencionISR)]);
      if (c.ajusteRedondeo > 0) r.push(["Redondeo", M(c.ajusteRedondeo)]);
      r.push(["Total", M(c.totalCliente), "sub"]);
      return r;
    }

/* ---- Tickets (mismo diseño de tu app) y PDF con desglose completo ---- */
function showTicket(html, kind) {
  const old = document.getElementById("ticket-ov"); if (old) old.remove();
  const ov = document.createElement("div"); ov.id = "ticket-ov";
  ov.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(5,6,12,.8);display:flex;flex-direction:column;align-items:center;padding:12px;gap:10px";
  const b = "padding:10px 20px;border-radius:999px;border:0;font:700 13px Inter,sans-serif;cursor:pointer;";
  ov.innerHTML = `<iframe style="flex:1;width:100%;max-width:420px;border:0;border-radius:20px;background:#0c0d11"></iframe><div style="display:flex;gap:8px"><button id="tk-p" style="${b}background:#fff;color:#111">${kind === "mio" ? "Descargar PDF con desglose" : "Descargar PDF"}</button><button id="tk-c" style="${b}background:rgba(255,255,255,.18);color:#fff">Cerrar</button></div>`;
  document.body.appendChild(ov);
  ov.querySelector("iframe").srcdoc = html;
  ov.querySelector("#tk-c").onclick = () => ov.remove();
  const oid = AppState.ticketOid || null;
  ov.querySelector("#tk-p").onclick = () => quotePDF(kind, oid);
}
function payLines() {
  const p = AppState.data.profile, m = AppState.data.quoteConfig.metodoPago;
  if (m === "Solo cotización") return [];
  if (["Transferencia SPEI", "Depósito bancario"].includes(m)) return [["Banco", p.bankName || "—"], ["CLABE", p.clabe || "—"], ["Titular", p.holder || "—"]];
  if (m === "Tarjeta / Mercado Pago") return [["Pago", "Link de pago Mercado Pago"]];
  return [["Pago", "En efectivo"]];
}
function pedidoCtx() { return AppState.ticketOid ? ordenPorId(AppState.ticketOid) : null; }
function clienteQuoteTicket(total) {
  const p = AppState.data.profile, q = AppState.data.quoteConfig, O = pedidoCtx(), M = formatMXN;
  const hoy = new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
  const row = [["Cliente", "—"], ["Total", M(total)], ["Anticipo 50%", M(total * 0.5)]];
  if (O && (O.pagos || []).length) { row.push(["Pagado", M(pagadoPedido(O))], ["Pendiente", M(Math.max(0, r2(total - pagadoPedido(O))))]); }
  showTicket(ticketCliente({
    brand: brandOf(p), code: "COT", name: (O && O.clientName) || "Cotización", pill: "Cotización", title: q.projectName, dateIso: "", time: "", lines: [], incluye: (q.entregablesItems || []).filter(i => (i.name || "").trim()), clausulas: clausulasActivas(), d1: hoy, d2: "Por confirmar", sub2: "Evento",
    cells: [["Entregables", q.deliverables || "Por definir"], ["Uso", q.usoComercial && Number(q.usoComercialPct) > 0 ? "Personal y comercial" : "Personal"]].concat(q.metodoPago === "Solo cotización" ? [] : [["Método de pago", q.metodoPago || "—"]]).concat(payLines()),
    row, id: O ? "PED-" + O.id : "MP-" + Date.now().toString().slice(-8)
  }), "cliente");
}
function mioQuoteTicket(total, netFree) {
  const p = AppState.data.profile, q = AppState.data.quoteConfig, d = tkParts(""), O = pedidoCtx();
  showTicket(ticketMio({
    brand: brandOf(p), title: q.projectName, tag: `${brandOf(p)} · FOTO Y VIDEO`, client: O ? (O.clientName || "Pedido") + " · interno" : "Cotización interna", time: "—", day: d.day, month: d.month,
    cells: [["Total cliente", formatMXN(total)], ["Neta libre", formatMXN(netFree)]], desglose: quoteDesglose().concat(clausulasActivas().length ? [{ title: "Cláusulas", rows: clausulasActivas().map((c, k) => [(k + 1) + ". " + c.text.trim(), ""]) }] : []), id: O ? "PED-" + O.id : "MP-" + Date.now().toString().slice(-8)
  }), "mio");
}
/* Tickets y PDF generados desde un pedido: usan la cotización guardada en el pedido */
async function usingOrderCfg(oid, fn) {
  const o = ordenPorId(oid);
  if (!o || !o.cfg) return fn();
  const real = AppState.data.quoteConfig, tmp = JSON.parse(JSON.stringify(o.cfg));
  if (!tmp.clausulasInit1 && !Array.isArray(tmp.clausulas)) tmp.clausulasInit1 = true;
  ensureQuoteConfigDefaults(tmp);
  AppState.data.quoteConfig = tmp;
  try { return await fn(); } finally { AppState.data.quoteConfig = real; }
}
async function ticketDePedido(oid, kind) {
  const o = ordenPorId(oid);
  if (!o || !o.cfg) return notifyToast("Este pedido no tiene datos para generar el ticket", "warn");
  AppState.ticketOid = oid;
  try { await usingOrderCfg(oid, async () => { const c = getQuoteProMetrics(); if (kind === "cliente") clienteQuoteTicket(c.totalCliente); else mioQuoteTicket(c.totalCliente, c.gananciaNeta); }); }
  finally { AppState.ticketOid = null; }
}
function cambiarMetodoPedido(id) {
  AppState.cotizarAbiertos.impuestos = true;
  abrirEnCotizar(id);
  notifyToast("Elige el método de pago (con tarjeta se suma la comisión) y pulsa «Actualizar pedido».", "success");
}
function docQuote(kind) {
  if (!requireName()) return;
  const c = getQuoteProMetrics();
  if (!(c.totalCliente > 0)) return notifyToast("La cotización está en $0: captura horas o costos primero", "warn");
  if (kind === "cliente") clienteQuoteTicket(c.totalCliente); else mioQuoteTicket(c.totalCliente, c.gananciaNeta);
}
