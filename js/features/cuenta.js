/* Pestaña Cuenta: sesión, estado de sincronización y respaldos. */
function renderCuentaTab() {
  const btn = "px-4 py-3 rounded-2xl text-xs font-extrabold";
  const input = "w-full p-3 rounded-xl glass-card font-semibold";
  const sesion = !Sync.activo
    ? `<p class="text-xs opacity-75">La nube aún no está configurada. Tus datos se guardan solo en este dispositivo.</p>`
    : Sync.user
      ? `<p class="text-xs">Entraste como <b>${escapeAttr(Sync.user.email)}</b></p>
         <p class="text-xs">Estado: <b id="sync-estado">${escapeAttr(Sync.estado)}</b></p>
         <button onclick="Sync.salir()" class="${btn} glass-card">Cerrar sesión</button>`
      : `<input id="sync-correo" type="email" autocomplete="username" placeholder="Correo" class="${input}" />
         <input id="sync-clave" type="password" autocomplete="current-password" placeholder="Contraseña" class="${input}" onkeydown="if(event.key==='Enter')Sync.entrar()" />
         <button onclick="Sync.entrar()" class="${btn} bg-indigo-600 text-white">Entrar</button>`;
  return `<div class="max-w-md mx-auto space-y-4">
    <section class="glass-panel p-5 rounded-4xl space-y-3"><h3 class="font-extrabold">Sincronización</h3>${sesion}</section>
    <section class="glass-panel p-5 rounded-4xl space-y-3">
      <h3 class="font-extrabold">Respaldo</h3>
      <p class="text-xs opacity-75">El archivo incluye tus pedidos, tarifas y datos bancarios. Guárdalo en un lugar privado.</p>
      <div class="flex flex-wrap gap-2">
        <button onclick="exportarRespaldo()" class="${btn} bg-emerald-500 text-slate-950">Exportar respaldo</button>
        <label class="${btn} glass-card cursor-pointer">Importar respaldo<input type="file" accept=".json,application/json" onchange="importarRespaldo(this)" hidden /></label>
        ${localStorage.getItem(COPIA_KEY) ? `<button onclick="exportarRespaldo(COPIA_KEY)" class="${btn} glass-card">Descargar copia anterior</button>` : ""}
      </div>
    </section>
  </div>`;
}

function exportarRespaldo(clave) {
  const json = clave ? localStorage.getItem(clave) : JSON.stringify(AppState.data);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  a.download = `respaldo-cookie-pocket-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function importarRespaldo(input) {
  const file = input.files[0];
  if (!file) return;
  let d = null;
  try { d = JSON.parse(await file.text()); } catch (e) { logWarn(e); }
  input.value = "";
  if (!d || !d.quoteConfig || !Array.isArray(d.orders)) return notifyToast("Ese archivo no es un respaldo de esta app", "warn");
  const r = await uiForm("Importar reemplaza todos los datos actuales", [{ name: "ok", label: "Escribe SI para continuar" }], "Importar");
  if (!r || r.ok.trim().toUpperCase().replace("Í", "I") !== "SI") return;
  Sync.guardarCopia();
  localStorage.setItem(STORE_KEY, JSON.stringify(d));
  loadData(); saveStorage(); render();
  notifyToast("Respaldo importado", "success");
}
