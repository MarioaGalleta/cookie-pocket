/* Pedidos, pagos y estados. */
/* ---- Pedidos: seguimiento simple y enlazado con Cotizar ---- */
const ESTADOS = { activo: ["Activo", "bg-amber-500/20 text-amber-300"], finalizado: ["Finalizado", "bg-emerald-500/20 text-emerald-300"], archivado: ["Archivado", "bg-slate-400/25 text-slate-200"] };
const fmtFecha = iso => iso ? new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }) : "—";
const ordenPorId = id => AppState.data.orders.find(o => o.id === id);
function linkedOrder() { const id = AppState.data.quoteConfig.linkedOrderId; return id ? ordenPorId(id) || null : null; }
function goTab(t) { AppState.activeTab = t; AppState.overlayView = null; render(); window.scrollTo(0, 0); }
function abrirPedido(id) { AppState.selectedOrderId = id; AppState.overlayView = "pedidoDetalle"; render(); window.scrollTo(0, 0); }
function orderSnapshot() {
  const q = AppState.data.quoteConfig, c = getQuoteProMetrics();
  return { projectName: (q.projectName || "").trim(), deliverables: q.deliverables || "", metodoPago: q.metodoPago, total: Math.round(c.totalCliente * 100) / 100, ganancia: c.gananciaNeta,
    cfg: JSON.parse(JSON.stringify(q)), desglose: quoteDesglose(), clientLines: quoteClientLines() };
}
async function crearPedido() {
  if (!requireName()) return;
  const d = AppState.data, c = getQuoteProMetrics();
  if (!(c.totalCliente > 0)) return notifyToast("La cotización está en $0: captura horas o costos antes de crear el pedido", "warn");
  const solo = d.quoteConfig.metodoPago === "Solo cotización";
  const campos = [{ name: "client", label: "Nombre del cliente (opcional)" }];
  if (solo) campos.push({ name: "metodo", label: "Método de pago del pedido", type: "select", options: ["Transferencia SPEI", "Efectivo", "Depósito bancario", "Tarjeta / Mercado Pago"].map(m => ({ value: m, label: m })) });
  const r = await uiForm("Crear pedido", campos, "Crear pedido");
  if (!r) return;
  if (solo && r.metodo) { d.quoteConfig.metodoPago = r.metodo; d.quoteConfig.applyCommission35 = (r.metodo === "Tarjeta / Mercado Pago"); }
  d.seq = (d.seq || 0) + 1;
  const o = Object.assign({ id: String(d.seq).padStart(4, "0"), clientName: (r.client || "").trim(), status: "activo", createdAt: new Date().toISOString(), finalizedAt: null, archivedAt: null }, orderSnapshot());
  d.orders.unshift(o); d.quoteConfig.linkedOrderId = o.id; saveStorage(); render();
  notifyToast(`Pedido #${o.id} creado`, "success", { label: "Ver pedidos", fn: () => goTab("pedidos") });
}
const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
function pagadoPedido(o) { return r2((o.pagos || []).reduce((a, p) => a + (Number(p.amount) || 0), 0)); }
function pendientePedido(o) { return r2((Number(o.total) || 0) - pagadoPedido(o)); }
function anotarAjuste(o, nuevoTotal, label) {
  const diff = r2(nuevoTotal - (Number(o.total) || 0));
  if (Math.abs(diff) < 0.01) return 0;
  if (o.totalInicial == null) o.totalInicial = Number(o.total) || 0;
  (o.ajustes = o.ajustes || []).push({ id: "aj-" + Date.now() + Math.floor(Math.random() * 1000), date: new Date().toISOString(), amount: diff, label: label || (diff > 0 ? "Cargo extra" : "Ajuste") });
  return diff;
}
async function actualizarPedido() {
  const o = linkedOrder(); if (!o || !requireName()) return;
  const snap = orderSnapshot(), diff = r2(snap.total - (Number(o.total) || 0));
  let label = "";
  if (Math.abs(diff) >= 0.01) {
    const r = await uiForm(diff > 0 ? "Cargo extra" : "Ajuste al total", [{ name: "label", label: `El total cambia ${diff > 0 ? "+" : "−"} ${formatMXN(Math.abs(diff))}. ¿Qué concepto es? (ej. Hora extra)`, value: diff > 0 ? "Cargo extra" : "Ajuste" }], "Actualizar pedido");
    if (!r) return;
    label = (r.label || "").trim();
    anotarAjuste(o, snap.total, label);
  }
  Object.assign(o, snap); saveStorage(); render();
  notifyToast(Math.abs(diff) >= 0.01 ? `Pedido #${o.id} actualizado: ${diff > 0 ? "+" : "−"} ${formatMXN(Math.abs(diff))}. Pendiente: ${formatMXN(Math.max(0, pendientePedido(o)))}` : `Pedido #${o.id} actualizado con la cotización actual`, "success");
}
function agregarExtraPedido(id) {
  AppState.cotizarAbiertos.tiempo = true; AppState.cotizarAbiertos.costos = true;
  abrirEnCotizar(id);
  notifyToast("Agrega la hora extra o el insumo y pulsa «Actualizar pedido». Lo ya pagado se conserva.", "success");
}
async function registrarPago(id, tipo) {
  const o = ordenPorId(id); if (!o) return;
  const def = tipo === "anticipo" ? r2((Number(o.total) || 0) * 0.5) : Math.max(0, pendientePedido(o));
  const r = await uiForm(tipo === "anticipo" ? "Registrar anticipo" : "Registrar pago", [
    { name: "amount", label: "Monto (MXN)", value: def, type: "number" },
    { name: "note", label: "Nota (opcional)", value: tipo === "anticipo" ? "Anticipo 50%" : "" }], "Registrar");
  if (!r) return;
  const amt = parseFloat(r.amount);
  if (!(amt > 0)) return notifyToast("Escribe un monto mayor a 0", "warn");
  (o.pagos = o.pagos || []).push({ id: "pg-" + Date.now() + Math.floor(Math.random() * 1000), amount: r2(amt), date: new Date().toISOString(), note: (r.note || "").trim() });
  saveStorage(); render(); notifyToast(`Pago de ${formatMXN(amt)} registrado`, "success");
}
async function eliminarPago(id, pid) {
  const o = ordenPorId(id); if (!o) return;
  if (!(await uiConfirm("¿Quitar este pago del pedido?"))) return;
  o.pagos = (o.pagos || []).filter(p => p.id !== pid); saveStorage(); render();
}
function pagosHTML(o) {
  const e = escapeAttr, M = formatMXN, pagos = o.pagos || [], aj = o.ajustes || [], pag = pagadoPedido(o), pen = pendientePedido(o);
  const base = o.totalInicial != null ? o.totalInicial : r2((Number(o.total) || 0) - aj.reduce((a, x) => a + x.amount, 0));
  const fila = (a, b, cls) => `<div class="flex justify-between gap-3 text-xs ${cls || ""}"><span class="min-w-0 break-words">${a}</span><b class="text-right shrink-0">${b}</b></div>`;
  const btn = "px-3.5 py-2 rounded-xl text-xs font-extrabold";
  return `<section class="glass-panel p-5 rounded-4xl space-y-2">
    <h3 class="font-extrabold text-sm mb-1">Pagos y cargos extra</h3>
    ${aj.length ? fila("Total original", M(base)) + aj.map(x => fila(`${x.amount > 0 ? "+" : "−"} ${e(x.label)} <span class="opacity-60">· ${fmtFecha(x.date)}</span>`, `${x.amount > 0 ? "+" : "−"} ${M(Math.abs(x.amount))}`, x.amount > 0 ? "text-amber-300" : "text-sky-300")).join("") : ""}
    ${fila("Total actual", M(o.total), "font-black border-t border-white/10 pt-2 mt-1")}
    ${pagos.length ? pagos.map(p => `<div class="flex items-center justify-between gap-2 text-xs"><span class="min-w-0 break-words">Pago · ${fmtFecha(p.date)}${p.note ? " · " + e(p.note) : ""}</span><span class="flex items-center gap-2 shrink-0"><b>${M(p.amount)}</b><button type="button" onclick="eliminarPago('${o.id}','${p.id}')" title="Quitar pago" class="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">${ic("trash", 12)}</button></span></div>`).join("") : `<div class="text-xs opacity-65">Aún no hay pagos registrados.</div>`}
    ${fila("Pagado", M(pag), "text-emerald-400 font-black border-t border-white/10 pt-2 mt-1")}
    ${fila(pen > 0.004 ? "Pendiente por cobrar" : pen < -0.004 ? "Pagado de más" : "Liquidado", pen > 0.004 ? M(pen) : pen < -0.004 ? M(-pen) : "✓", pen > 0.004 ? "font-black text-amber-300" : "font-black")}
    <div class="flex flex-wrap gap-2 pt-2">
      ${pagos.length ? "" : `<button type="button" onclick="registrarPago('${o.id}','anticipo')" class="${btn} bg-emerald-500 text-slate-950">Registrar anticipo 50% · ${M(r2((Number(o.total) || 0) * 0.5))}</button>`}
      <button type="button" onclick="registrarPago('${o.id}')" class="${btn} glass-card">Registrar pago</button>
      ${o.status === "activo" ? `<button type="button" onclick="agregarExtraPedido('${o.id}')" class="${btn} bg-indigo-600 text-white">Agregar extra (hora, insumo…)</button><button type="button" onclick="cambiarMetodoPedido('${o.id}')" class="${btn} glass-card">Cambiar método de pago</button>` : ""}
    </div>
  </section>`;
}
function setEstado(id, st) {
  const o = ordenPorId(id); if (!o) return;
  const now = new Date().toISOString(); o.status = st;
  if (st === "finalizado") { o.finalizedAt = o.finalizedAt || now; o.archivedAt = null; }
  if (st === "archivado") o.archivedAt = now;
  if (st === "activo") { o.finalizedAt = null; o.archivedAt = null; }
  saveStorage(); render(); notifyToast(`Pedido #${o.id}: ${ESTADOS[st][0].toLowerCase()}`, "success");
}
function finalizarPedido(id, desdeCotizar) {
  if (desdeCotizar) { if (!requireName()) return; const o = ordenPorId(id); if (o) { const sn = orderSnapshot(); anotarAjuste(o, sn.total, "Ajuste al finalizar"); Object.assign(o, sn); } }
  setEstado(id, "finalizado");
}
async function eliminarPedido(id) {
  if (!(await uiConfirm(`¿Eliminar el pedido #${id}? No se puede deshacer.`))) return;
  AppState.data.orders = AppState.data.orders.filter(o => o.id !== id);
  if (AppState.data.quoteConfig.linkedOrderId === id) AppState.data.quoteConfig.linkedOrderId = null;
  AppState.overlayView = null; saveStorage(); render();
}
function abrirEnCotizar(id) {
  const o = ordenPorId(id); if (!o || !o.cfg) return;
  // El catálogo y las tarifas base son ajustes generales: no se revierten a los del pedido.
  const actual = AppState.data.quoteConfig;
  const generales = {};
  ["services1x1", "packages", "tarifasItems", "equipoItems", "baseDias", "baseHorasDia", "eqPorcentaje"].forEach(k => { generales[k] = actual[k]; });
  Object.assign(actual, JSON.parse(JSON.stringify(o.cfg)), generales, { linkedOrderId: o.id, tab: "cotizador" });
  ensureQuoteConfigDefaults(AppState.data.quoteConfig);
  AppState.overlayView = null; AppState.activeTab = "cotizar"; saveStorage(); render(); window.scrollTo(0, 0);
}
function renderPedidoAccion() {
  const o = linkedOrder();
  if (!o) return `<button onclick="crearPedido()" class="w-full py-3.5 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Crear pedido</button>`;
  if (o.status !== "activo") return `<div class="glass-card p-3 rounded-2xl text-xs text-center font-bold">Pedido #${o.id} · ${ESTADOS[o.status][0]}</div><button onclick="abrirPedido('${o.id}'); AppState.activeTab='pedidos'; render();" class="w-full py-3 rounded-2xl glass-card font-extrabold text-xs">Ver pedido</button>`;
  return `<div class="grid grid-cols-2 gap-2"><button onclick="actualizarPedido()" class="py-3 rounded-2xl glass-card font-extrabold text-xs">Actualizar pedido #${o.id}</button><button onclick="finalizarPedido('${o.id}', true)" class="py-3 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Finalizar pedido</button></div>`;
}
function chipEstado(st) { return `<span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${ESTADOS[st][1]}">${ESTADOS[st][0]}</span>`; }
function accionesPedido(o) {
  const b = (fn, t, cls) => `<button onclick="${fn}('${o.id}'${fn === "setEstado" ? "" : ""})" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${cls}">${t}</button>`;
  const s = (st, t, cls) => `<button onclick="setEstado('${o.id}','${st}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${cls}">${t}</button>`;
  if (o.status === "activo") return s("finalizado", "Finalizar", "bg-emerald-500 text-slate-950");
  if (o.status === "finalizado") return s("archivado", "Archivar", "bg-indigo-600 text-white") + s("activo", "Reabrir", "glass-card");
  return s("finalizado", "Desarchivar", "glass-card");
}
function pedidosFiltrados() {
  const f = AppState.orderFilter, q = (AppState.searchText || "").toLowerCase().trim();
  return AppState.data.orders.filter(o => (f === "todos" || o.status === f) && (!q || o.id.includes(q) || (o.clientName || "").toLowerCase().includes(q) || (o.projectName || "").toLowerCase().includes(q)));
}
function pedidosLista() {
  const os = pedidosFiltrados(), e = escapeAttr;
  if (!os.length) return `<div class="glass-panel p-8 rounded-4xl text-center text-xs opacity-75">No hay pedidos en esta categoría. Arma una cotización y pulsa «Crear pedido».</div>`;
  return os.map(o => `
    <article onclick="if(!event.target.closest('button')) abrirPedido('${o.id}')" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-3 cursor-pointer ${o.status === "archivado" ? "opacity-75" : ""}">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0"><div class="text-[11px] font-extrabold uppercase tracking-wider opacity-65">Folio #${o.id} · ${fmtFecha(o.createdAt)}</div>
          <h3 class="text-base font-extrabold break-words">${e(o.projectName)}</h3><div class="text-xs opacity-75">${e(o.clientName || "Sin cliente")}</div></div>
        <div class="text-right"><div class="text-lg font-black">${formatMXN(o.total)}</div>${(o.pagos || []).length ? `<div class="text-[11px] font-bold ${pendientePedido(o) > 0.004 ? "text-amber-300" : "text-emerald-400"}">${pendientePedido(o) > 0.004 ? "Pendiente " + formatMXN(pendientePedido(o)) : "Liquidado"}</div>` : ""}${chipEstado(o.status)}</div>
      </div>
      <div class="flex flex-wrap items-center gap-2"><span class="text-[11px] opacity-60 mr-auto">Toca para ver el desglose</span>${accionesPedido(o)}</div>
    </article>`).join("");
}
function renderPedidosTab() {
  const os = AppState.data.orders, n = st => os.filter(o => o.status === st).length;
  const cobrado = os.filter(o => o.status !== "activo").reduce((a, o) => a + (Number(o.total) || 0), 0);
  const card = (t, v, cls) => `<div class="glass-card p-3 rounded-2xl text-center"><div class="text-[10px] opacity-65 font-bold">${t}</div><div class="text-xl font-black ${cls}">${v}</div></div>`;
  const f = [["activo", "Activos"], ["finalizado", "Finalizados"], ["archivado", "Archivados"], ["todos", "Todos"]];
  return `<div class="space-y-4">
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">${card("Activos", n("activo"), "text-amber-300")}${card("Finalizados", n("finalizado"), "text-emerald-300")}${card("Archivados", n("archivado"), "")}${card("Total finalizado", formatMXN(cobrado), "text-sm sm:text-base")}</div>
    <div class="glass-panel p-3 sm:p-4 rounded-3xl flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-1.5">${f.map(x => `<button onclick="AppState.orderFilter='${x[0]}'; render();" class="px-3.5 py-2 rounded-2xl text-xs font-extrabold ${AppState.orderFilter === x[0] ? "bg-amber-100 text-slate-950" : "glass-card opacity-80"}">${x[1]}</button>`).join("")}</div>
      <input value="${escapeAttr(AppState.searchText)}" oninput="AppState.searchText=this.value; document.getElementById('ped-lista').innerHTML=pedidosLista();" placeholder="Buscar folio, cliente o proyecto..." class="w-full sm:w-60 px-3.5 py-2 rounded-2xl glass-card text-xs" />
    </div>
    <div id="ped-lista" class="space-y-3">${pedidosLista()}</div></div>`;
}
/* ---- Pedidos: resumen de lo que incluye el producto (solo lectura; se edita desde Cotizar) ---- */
function pedItems(o) { return ((o.cfg && o.cfg.entregablesItems) || []).filter(i => (i.name || "").trim()); }
function pedidoIncluyeHTML(o) {
  const e = escapeAttr, list = pedItems(o);
  if (!list.length) return "";
  return `<section class="glass-panel p-5 rounded-4xl space-y-2">
    <h3 class="font-extrabold text-sm mb-1">Qué incluye el producto</h3>
    ${list.map(i => `<div class="text-xs"><div class="font-extrabold">• ${e(i.name)}</div>${(i.note || "").trim() ? `<div class="opacity-70 pl-3 break-words">${e(i.note)}</div>` : ""}</div>`).join("")}
  </section>`;
}

function renderPedidoDetalle() {
  const o = ordenPorId(AppState.selectedOrderId), e = escapeAttr;
  if (!o) return `<button onclick="goBack()" class="px-4 py-2 rounded-2xl glass-card text-xs font-bold">${ic("chevL")} Volver</button>`;
  const fila = r => `<div class="flex justify-between gap-3 text-xs ${r[2] === "sub" ? "font-black border-t border-white/10 pt-2 mt-1" : ""} ${r[2] === "mute" ? "opacity-50" : ""}"><span class="min-w-0 break-words">${e(r[0])}</span><b class="text-right shrink-0">${e(r[1])}</b></div>`;
  const paso = (t, d) => `<div class="glass-card p-3 rounded-2xl"><div class="text-[10px] opacity-65 font-bold">${t}</div><div class="text-xs font-extrabold mt-0.5">${d ? fmtFecha(d) : "—"}</div></div>`;
  return `<div class="max-w-3xl mx-auto space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3"><button onclick="goBack()" class="px-4 py-2 rounded-2xl glass-card text-xs font-bold">${ic("chevL")} Volver a Pedidos</button>${chipEstado(o.status)}</div>
    <section class="glass-panel p-5 rounded-4xl space-y-3">
      <div class="text-[11px] font-extrabold uppercase tracking-wider opacity-65">Folio #${o.id}</div>
      <h2 class="text-xl font-black break-words">${e(o.projectName)}</h2>
      <div class="text-xs opacity-75">${e(o.clientName || "Sin cliente")} · ${e(o.metodoPago || "")}</div>
      ${o.deliverables ? `<div class="text-xs"><span class="opacity-65">Entregables:</span> ${e(o.deliverables)}</div>` : ""}
      <div class="text-3xl font-black text-emerald-400">${formatMXN(o.total)}</div>
      <div class="grid grid-cols-3 gap-2">${paso("Creado", o.createdAt)}${paso("Finalizado", o.finalizedAt)}${paso("Archivado", o.archivedAt)}</div>
    </section>
    ${pedidoIncluyeHTML(o)}
    ${pagosHTML(o)}
    <section class="glass-panel p-5 rounded-4xl space-y-1.5"><h3 class="font-extrabold text-sm mb-2">Desglose de lo cobrado</h3>${(o.clientLines || []).map(fila).join("")}</section>
    <section class="glass-panel p-5 rounded-4xl space-y-1.5"><h3 class="font-extrabold text-sm mb-2">Desglose interno</h3>
      ${(o.desglose || []).map(s => `<div class="text-[10px] font-extrabold uppercase tracking-wider opacity-60 pt-2">${e(s.title)}</div>${s.rows.map(fila).join("")}`).join("")}
      <div class="flex justify-between text-xs font-black border-t border-white/10 pt-2 mt-2"><span>Ganancia neta</span><span class="text-emerald-400">${formatMXN(o.ganancia)}</span></div></section>
    <div class="flex flex-wrap gap-2">${accionesPedido(o)}<button onclick="ticketDePedido('${o.id}','cliente')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-emerald-500 text-slate-950">Ticket cliente</button><button onclick="ticketDePedido('${o.id}','mio')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold glass-card">Ticket interno</button><button onclick="abrirEnCotizar('${o.id}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold glass-card">Abrir en Cotizar</button><button onclick="eliminarPedido('${o.id}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-rose-500/20 text-rose-400">Eliminar</button></div>
  </div>`;
}
