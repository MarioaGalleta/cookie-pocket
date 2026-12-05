/* Entregables incluidos. */
/* ---- Entregables: página con todo lo que incluye el trabajo (editable, fijable y borrable) ---- */
const ENT_SUGERIDOS = ["Storyboard", "Historia con el cliente", "Uso de IA", "Guion", "Dirección creativa", "Edición", "Corrección de color", "Revisiones"];
function entItems() { const q = AppState.data.quoteConfig; if (!Array.isArray(q.entregablesItems)) q.entregablesItems = []; return q.entregablesItems; }
function updateEntItem(id, field, val) { const i = entItems().find(x => x.id === id); if (!i || i.locked) return; i[field] = val; saveStorage(); }
function toggleLockEnt(id) { const i = entItems().find(x => x.id === id); if (!i) return; i.locked = !i.locked; saveStorage(); render(); }
function deleteEnt(id) {
  const q = AppState.data.quoteConfig, i = entItems().find(x => x.id === id); if (!i) return;
  if (i.locked) return notifyToast("Quita el candado para borrar este concepto", "warn");
  q.entregablesItems = q.entregablesItems.filter(x => x.id !== id); saveStorage(); render();
}
function addEntItem(name) {
  const n = document.getElementById("ent-new-name"), nt = document.getElementById("ent-new-note");
  const nm = (name || (n ? n.value : "") || "").trim();
  if (!nm) return notifyToast("Escribe qué se hizo (ej. Storyboard)", "warn");
  entItems().push({ id: "e-" + Date.now() + Math.floor(Math.random() * 1000), name: nm, note: name ? "" : (nt ? nt.value.trim() : ""), locked: false });
  saveStorage(); render();
  const nn = document.getElementById("ent-new-name"); if (nn && !name) nn.focus();
}
function renderEntregablesDetalle() {
  const q = AppState.data.quoteConfig, e = escapeAttr, list = entItems();
  const usados = list.map(i => i.name.trim().toLowerCase());
  const sug = ENT_SUGERIDOS.filter(x => !usados.includes(x.toLowerCase()));
  return `<div class="max-w-3xl mx-auto space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <button onclick="goBack()" class="px-4 py-2 rounded-2xl glass-card text-xs font-bold">${ic("chevL")} Volver a Cotizar</button>
      <h2 class="text-base sm:text-lg font-extrabold">Entregables y trabajo incluido</h2>
    </div>
    <section class="glass-panel p-4 sm:p-5 rounded-4xl space-y-3">
      <div class="text-xs"><span class="opacity-65">Proyecto:</span> <span class="font-bold">${e((q.projectName || "").trim() || "Sin nombre")}</span></div>
      <div class="text-[11px] opacity-65">Anota todo lo que se hizo o incluye: storyboard, historia con el cliente, uso de IA, etc. Edita el nombre y los detalles, fija con el candado para no cambiarlo ni borrarlo por error, o bórralo.</div>
      <div class="space-y-2">
        ${list.length ? list.map(i => `
          <div class="glass-card p-3 rounded-2xl space-y-2 text-xs">
            <div class="flex items-center gap-2">
              <input value="${e(i.name)}" ${i.locked ? "disabled" : ""} placeholder="Concepto" oninput="updateEntItem('${i.id}','name',this.value)" class="flex-1 min-w-0 p-2 rounded-xl glass-card font-bold ${i.locked ? "opacity-65" : ""}" />
              <button type="button" onclick="toggleLockEnt('${i.id}')" title="${i.locked ? "Desbloquear" : "Fijar con candado"}" class="w-9 h-9 rounded-xl flex items-center justify-center ${i.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">${ic("lock", 14)}</button>
              <button type="button" onclick="deleteEnt('${i.id}')" class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center ${i.locked ? "opacity-40" : ""}">${ic("trash", 14)}</button>
            </div>
            <textarea rows="2" ${i.locked ? "disabled" : ""} placeholder="Detalle (opcional): qué se hizo, cuántas piezas, herramientas…" oninput="updateEntItem('${i.id}','note',this.value)" class="w-full p-2.5 rounded-xl glass-card ${i.locked ? "opacity-65" : ""}">${e(i.note || "")}</textarea>
          </div>`).join("") : `<div class="glass-card p-4 rounded-2xl text-xs text-center opacity-70">Aún no hay conceptos. Agrega el primero abajo.</div>`}
      </div>
      ${sug.length ? `<div class="flex flex-wrap gap-1.5 text-[11px]">${sug.map(x => `<button type="button" onclick="addEntItem('${x}')" class="px-3 py-1.5 rounded-full glass-card font-bold">+ ${x}</button>`).join("")}</div>` : ""}
      <div class="space-y-2 pt-1 text-xs">
        <div class="flex items-center gap-2">
          <input id="ent-new-name" placeholder="Nuevo concepto (ej. Storyboard)" onkeydown="if(event.key==='Enter')addEntItem()" class="flex-1 min-w-0 p-2.5 rounded-xl glass-card" />
          <button type="button" onclick="addEntItem()" class="px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Añadir</button>
        </div>
        <textarea id="ent-new-note" rows="2" placeholder="Detalle (opcional)" class="w-full p-2.5 rounded-xl glass-card"></textarea>
      </div>
    </section>
  </div>`;
}
