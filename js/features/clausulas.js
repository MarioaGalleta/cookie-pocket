/* Cláusulas y condiciones. */
/* ---- Cláusulas: editables, fijables y borrables; se reflejan en tickets, PDF y WhatsApp ---- */
const CLAUSULAS_SUG = [
  ["Vigencia", "Esta cotización tiene una vigencia de 7 días."],
  ["Cancelación", "El anticipo no es reembolsable en caso de cancelación."],
  ["Entrega", "Los entregables se envían por el medio acordado una vez liquidado el saldo."]
];
function clausulasList() { const q = AppState.data.quoteConfig; if (!Array.isArray(q.clausulas)) q.clausulas = []; return q.clausulas; }
function clausulasActivas() { return clausulasList().filter(c => c.on !== false && (c.text || "").trim()); }
function updateClausula(id, val) { const c = clausulasList().find(x => x.id === id); if (!c || c.locked) return; c.text = val; saveStorage(); }
function toggleOnClausula(id) { const c = clausulasList().find(x => x.id === id); if (!c) return; c.on = c.on === false; saveStorage(); render(); }
function toggleLockClausula(id) { const c = clausulasList().find(x => x.id === id); if (!c) return; c.locked = !c.locked; saveStorage(); render(); }
function deleteClausula(id) {
  const q = AppState.data.quoteConfig, c = clausulasList().find(x => x.id === id); if (!c) return;
  if (c.locked) return notifyToast("Quita el candado para borrar esta cláusula", "warn");
  q.clausulas = q.clausulas.filter(x => x.id !== id); saveStorage(); render();
}
function addClausula(idx) {
  const inp = document.getElementById("cl-new-text");
  const text = (typeof idx === "number" ? CLAUSULAS_SUG[idx][1] : (inp ? inp.value : "")).trim();
  if (!text) return notifyToast("Escribe el texto de la cláusula", "warn");
  clausulasList().push({ id: "cl-" + Date.now() + Math.floor(Math.random() * 1000), text, locked: false, on: true });
  saveStorage(); render();
}
function clausulasBody() {
  const e = escapeAttr, list = clausulasList(), usados = list.map(c => c.text.trim());
  const sug = CLAUSULAS_SUG.map((x, i) => [x, i]).filter(x => !usados.includes(x[0][1]));
  return `<div class="space-y-3 border-t border-white/10 pt-4">
      <div class="text-[11px] opacity-65">Las cláusulas marcadas aparecen numeradas en el ticket, el PDF y el texto de WhatsApp. Edítalas, fíjalas con el candado para no cambiarlas ni borrarlas por error, o bórralas. Se conservan al crear otra cotización.</div>
      <div class="space-y-2">
        ${list.length ? list.map((c, k) => `
          <div class="glass-card p-3 rounded-2xl space-y-2 text-xs">
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-2 font-bold flex-1 min-w-0"><input type="checkbox" ${c.on !== false ? "checked" : ""} onchange="toggleOnClausula('${c.id}')" class="w-4 h-4 accent-indigo-500" /> Cláusula ${k + 1}${c.on === false ? ' <span class="opacity-60 font-normal">(no se muestra)</span>' : ""}</label>
              <button type="button" onclick="toggleLockClausula('${c.id}')" title="${c.locked ? "Desbloquear" : "Fijar con candado"}" class="w-9 h-9 rounded-xl flex items-center justify-center ${c.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">${ic("lock", 14)}</button>
              <button type="button" onclick="deleteClausula('${c.id}')" class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center ${c.locked ? "opacity-40" : ""}">${ic("trash", 14)}</button>
            </div>
            <textarea rows="3" ${c.locked ? "disabled" : ""} oninput="updateClausula('${c.id}', this.value)" class="w-full p-2.5 rounded-xl glass-card ${c.locked ? "opacity-65" : ""}">${e(c.text)}</textarea>
          </div>`).join("") : `<div class="glass-card p-4 rounded-2xl text-xs text-center opacity-70">Aún no hay cláusulas. Agrega una abajo o usa un atajo.</div>`}
      </div>
      ${sug.length ? `<div class="flex flex-wrap gap-1.5 text-[11px]">${sug.map(x => `<button type="button" onclick="addClausula(${x[1]})" class="px-3 py-1.5 rounded-full glass-card font-bold">+ ${x[0][0]}</button>`).join("")}</div>` : ""}
      <div class="space-y-2 pt-1 text-xs">
        <textarea id="cl-new-text" rows="2" placeholder="Nueva cláusula…" class="w-full p-2.5 rounded-xl glass-card"></textarea>
        <button type="button" onclick="addClausula()" class="w-full px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Añadir cláusula</button>
      </div>
  </div>`;
}
