/* Render principal y arranque. */
function render() {
  const root = document.getElementById("app"), q = AppState.data.quoteConfig, ov = AppState.overlayView, tab = AppState.activeTab;
  const activos = AppState.data.orders.filter(o => o.status === "activo").length;
  const pill = (id, t) => `<button onclick="goTab('${id}')" class="px-4 py-2 rounded-2xl text-xs font-extrabold ${tab === id ? "bg-amber-100 text-slate-950" : "glass-card opacity-80"}">${t}</button>`;
  const nombre = !ov && tab === "cotizar" && q.tab === "cotizador" ? `
    <section class="glass-panel p-4 sm:p-5 rounded-4xl space-y-2">
      <label for="cp-proj-name" class="text-xs font-extrabold block">Nombre de la cotización o proyecto <span class="text-rose-400">*</span></label>
      <input id="cp-proj-name" value="${escapeAttr(q.projectName)}" placeholder="Ej. Sesión de retrato — Ana" maxlength="80"
        oninput="updateQuoteField('projectName', this.value, false, false); this.classList.toggle('ring-2', !this.value.trim());"
        class="w-full p-3 rounded-xl glass-card font-semibold ${(q.projectName || "").trim() ? "" : "ring-2"} ring-rose-400" />
      <div class="text-[11px] opacity-60">Obligatorio: cada cotización lleva su nombre y aparece en tickets, PDF y WhatsApp.</div>
    </section>` : "";
  root.innerHTML = `<main class="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-5 pb-16 space-y-5">
    ${ov === "tarifasEditor" ? renderTarifasEditorView() : ov === "entregablesDetalle" ? renderEntregablesDetalle() : ov === "pedidoDetalle" ? renderPedidoDetalle() : `
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-amber-100 text-slate-950 flex items-center justify-center">${logoSVG(28, "currentColor")}</div>
          <h1 class="text-xl font-black">${tab === "pedidos" ? "Pedidos" : tab === "cuenta" ? "Cuenta" : "Cotizar"}</h1>
        </div>
        <nav class="flex gap-1.5">${pill("cotizar", "Cotizar")}${pill("pedidos", "Pedidos" + (activos ? " · " + activos : ""))}${pill("cuenta", "Cuenta")}</nav>
      </header>
      ${nombre}
      ${tab === "pedidos" ? renderPedidosTab() : tab === "cuenta" ? renderCuentaTab() : renderCotizarTab()}`}
  </main>`;
  if (!ov && tab === "cotizar" && q.tab === "cotizador") requestAnimationFrame(dibujarBudgetCanvas);
}
window.addEventListener("resize", () => { if (!AppState.overlayView && AppState.activeTab === "cotizar" && AppState.data.quoteConfig.tab === "cotizador") dibujarBudgetCanvas(); });
loadData();
render();
Sync.iniciar();
