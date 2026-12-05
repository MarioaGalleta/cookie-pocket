/* Editor de tarifas base y desgaste de equipo. */
    // Fuente de datos del editor de tarifas: el usuario (quoteConfig) o el staff (quoteConfig.staffTarifas)
    function tarifasSrc() {
      const q = AppState.data.quoteConfig;
      ensureQuoteConfigDefaults(q);
      return AppState.tarifasContexto === "staff" ? q.staffTarifas : q;
    }

    function updateTarifasField(key, val) {
      tarifasSrc()[key] = parseFloat(val) || 0;
      saveStorage();
    }

    function abrirTarifasEditor(ctx) {
      AppState.tarifasContexto = ctx === "staff" ? "staff" : "owner";
      goOverlay('tarifasEditor');
    }

    function applyTarifasToProject() {
      const q = AppState.data.quoteConfig;
      if (AppState.tarifasContexto === "staff") {
        const stb = getTarifasBaseMetrics(tarifasSrc());
        q.personalTarifaAuto = true;
        saveStorage();
        notifyToast(`Staff conectado: ${formatMXNShort(stb.tarifaHora)}/hr y desgaste ${formatMXNShort(stb.desgasteProyecto)}`, "success");
        AppState.overlayView = null;
        AppState.activeTab = "cotizar";
        render();
        return;
      }
      const tb = getTarifasBaseMetrics();
      q.tarifaHora = tb.tarifaHora;
      q.desgasteEquipo = tb.desgasteProyecto;
      saveStorage();
      notifyToast(`Tarifa (${formatMXNShort(tb.tarifaHora)}/hr) y desgaste (${formatMXNShort(tb.desgasteProyecto)}) aplicados`, "success");
      AppState.overlayView = null;
      AppState.activeTab = "cotizar";
      render();
    }

    function addTarifaItem(listKey) {
      const nameEl = document.getElementById(listKey === "tarifasItems" ? "new-tarifa-name" : "new-equipo-name");
      const amtEl = document.getElementById(listKey === "tarifasItems" ? "new-tarifa-amt" : "new-equipo-amt");
      const name = nameEl ? nameEl.value.trim() : "";
      const amount = amtEl ? (parseMoney(amtEl.value)) : 0;
      if (!name) {
        notifyToast("Escribe un nombre para el concepto", "warn");
        return;
      }
      tarifasSrc()[listKey].push({
        id: (listKey === "tarifasItems" ? "ti-" : "eq-") + Date.now(),
        name,
        amount,
        locked: false
      });
      saveStorage();
      render();
    }

    function updateTarifaItem(listKey, id, field, val) {
      const list = tarifasSrc()[listKey] || [];
      const item = list.find(x => x.id === id);
      if (!item || item.locked) return;
      item[field] = field === "amount" ? (parseFloat(val) || 0) : val;
      saveStorage();
      refreshTarifasEditorTotals();
    }

    function toggleLockTarifaItem(listKey, id) {
      const list = tarifasSrc()[listKey] || [];
      const item = list.find(x => x.id === id);
      if (!item) return;
      item.locked = !item.locked;
      saveStorage();
      render();
    }

    function deleteTarifaItem(listKey, id) {
      const list = tarifasSrc()[listKey] || [];
      const item = list.find(x => x.id === id);
      if (item?.locked) {
        notifyToast("Desbloquea el candado antes de eliminar", "warn");
        return;
      }
      tarifasSrc()[listKey] = list.filter(x => x.id !== id);
      saveStorage();
      render();
    }

    function refreshTarifasEditorTotals() {
      const tb = getTarifasBaseMetrics(tarifasSrc());
      const elHoras = document.getElementById("te-horas-mes");
      const elTarifaHr = document.getElementById("te-tarifa-hora");
      const elTotalBloque1 = document.getElementById("te-total-bloque-1");
      const elTotalBloque2 = document.getElementById("te-total-bloque-2");
      const elDesgasteProy = document.getElementById("te-desgaste-proy");
      const elProyRec = document.getElementById("te-proy-rec");

      if (elHoras) elHoras.textContent = `${tb.horasMes} hrs/mes`;
      if (elTarifaHr) elTarifaHr.textContent = `${formatMXNShort(tb.tarifaHora)} MXN/hr`;
      if (elTotalBloque1) elTotalBloque1.textContent = `${formatMXN(tb.totalMensualBase)} MXN/mes`;
      if (elTotalBloque2) elTotalBloque2.textContent = `${formatMXN(tb.valorEquipo)} MXN`;
      if (elDesgasteProy) elDesgasteProy.textContent = `${formatMXN(tb.desgasteProyecto)} MXN/proy.`;
      if (elProyRec) elProyRec.textContent = `${tb.proyectosRecuperacion} proyectos`;
    }

    function renderTarifasEditorView() {
      const q = AppState.data.quoteConfig;
      ensureQuoteConfigDefaults(q);
      const src = tarifasSrc();
      const tb = getTarifasBaseMetrics(src);

      return `
        <div class="max-w-3xl mx-auto space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button onclick="goBack()" class="px-4 py-2 rounded-2xl glass-card text-xs font-bold">${ic("chevL")} Volver a Cotizar</button>
            <h2 class="text-base sm:text-lg font-extrabold">Mis Tarifas Base y Desgaste de Equipo</h2>
            <button onclick="applyTarifasToProject()" class="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-extrabold">
              ${AppState.tarifasContexto === "staff" ? "Conectar al Proyecto" : "Aplicar al Proyecto"}
            </button>
          </div>

          ${AppState.tarifasContexto === "staff" ? `
          <section class="glass-panel p-5 rounded-4xl space-y-4 border-2 border-sky-400/50">
            <div class="flex items-center gap-3">
              <span class="w-12 h-12 rounded-2xl bg-sky-500/30 flex items-center justify-center shrink-0">${ic("user", 26)}</span>
              <div class="text-lg sm:text-2xl font-black leading-tight">Es un empleado o staff extra</div>
            </div>
            <div class="text-xs">
              <label class="opacity-70 block mb-1">Nombre del staff</label>
              <input value="${escapeAttr(q.staffNombre || "")}" placeholder="Ej. Ana López"
                oninput="AppState.data.quoteConfig.staffNombre = this.value; saveStorage();"
                class="w-full p-3 rounded-xl glass-card font-extrabold text-sm" />
            </div>
          </section>` : `
          <section class="glass-panel p-5 rounded-4xl space-y-4 border-2 border-emerald-400/50">
            <div class="flex items-center gap-3">
              <span class="w-12 h-12 rounded-2xl bg-emerald-500/30 flex items-center justify-center shrink-0">${ic("user", 26)}</span>
              <div class="text-lg sm:text-2xl font-black leading-tight">Es el usuario (dueño de la cuenta)</div>
            </div>
            <div class="text-xs">
              <label class="opacity-70 block mb-1">Nombre del usuario</label>
              <input value="${escapeAttr(q.usuarioNombre || "")}" placeholder="Ej. Mario Alberto"
                oninput="AppState.data.quoteConfig.usuarioNombre = this.value; saveStorage();"
                class="w-full p-3 rounded-xl glass-card font-extrabold text-sm" />
            </div>
          </section>`}

          <!-- BLOQUE 1: Sueldo y Gastos Fijos Mensuales -->
          <section class="glass-panel p-5 rounded-4xl space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">Bloque 1 · Hora Real de Trabajo</div>
                <h3 class="font-extrabold text-base">Sueldo y Gastos Fijos Mensuales</h3>
              </div>
              <div class="px-3 py-1.5 rounded-2xl glass-card text-xs font-extrabold text-emerald-400">
                Tarifa Hora: <span id="te-tarifa-hora">${formatMXNShort(tb.tarifaHora)} MXN/hr</span>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2.5 text-xs">
              <div>
                <label class="opacity-70 block mb-1">Días al mes</label>
                <input type="number" value="${escapeAttr(src.baseDias)}" oninput="updateTarifasField('baseDias', this.value); refreshTarifasEditorTotals();" class="w-full p-2.5 rounded-xl glass-card font-bold" />
              </div>
              <div>
                <label class="opacity-70 block mb-1">Hrs/día facturables</label>
                <input type="number" value="${escapeAttr(src.baseHorasDia)}" oninput="updateTarifasField('baseHorasDia', this.value); refreshTarifasEditorTotals();" class="w-full p-2.5 rounded-xl glass-card font-bold" />
              </div>
              <div class="glass-card p-2.5 rounded-xl flex flex-col justify-center">
                <span class="text-[10px] opacity-65">Capacidad</span>
                <span id="te-horas-mes" class="font-black text-xs">${escapeAttr(tb.horasMes)} hrs/mes</span>
              </div>
            </div>

            <div class="space-y-2">
              ${(src.tarifasItems || []).map(item => `
                <div class="glass-card p-3 rounded-2xl flex items-center gap-2 text-xs">
                  <input value="${escapeAttr(item.name)}" ${item.locked ? "disabled" : ""}
                    oninput="updateTarifaItem('tarifasItems','${item.id}','name',this.value)"
                    class="flex-1 min-w-0 p-2 rounded-xl glass-card font-semibold ${item.locked ? "opacity-65" : ""}" />
                  <input type="text" inputmode="decimal" data-money value="${item.amount}" ${item.locked ? "disabled" : ""}
                    oninput="updateTarifaItem('tarifasItems','${item.id}','amount',this.value)"
                    class="w-28 p-2 rounded-xl glass-card font-extrabold text-right ${item.locked ? "opacity-65" : ""}" />
                  <button type="button" onclick="toggleLockTarifaItem('tarifasItems','${item.id}')" title="${item.locked ? "Desbloquear" : "Fijar con candado"}"
                    class="w-9 h-9 rounded-xl flex items-center justify-center ${item.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">
                    ${ic("lock", 14)}
                  </button>
                  <button type="button" onclick="deleteTarifaItem('tarifasItems','${item.id}')"
                    class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    ${ic("trash", 14)}
                  </button>
                </div>
              `).join("")}
            </div>

            <!-- Agregar Nuevo Concepto -->
            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 text-xs">
              <input id="new-tarifa-name" placeholder="Nuevo concepto (ej. Renta estudio)" class="flex-1 min-w-[140px] p-2.5 rounded-xl glass-card" />
              <input id="new-tarifa-amt" type="text" inputmode="decimal" data-money placeholder="Monto MXN" class="w-32 p-2.5 rounded-xl glass-card" />
              <button type="button" onclick="addTarifaItem('tarifasItems')" class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Agregar</button>
            </div>

            <!-- Monto Total del Bloque 1 en Grande debajo de Nuevo Concepto -->
            <div class="glass-card p-4 rounded-3xl flex flex-wrap items-center justify-between gap-2 border border-emerald-400/25">
              <div>
                <div class="text-[11px] font-extrabold uppercase tracking-wider opacity-70">Monto Total del Bloque (Mensual)</div>
                <div class="text-xs opacity-65">Suma de sueldo deseado y gastos fijos</div>
              </div>
              <div id="te-total-bloque-1" class="text-2xl sm:text-3xl font-black text-emerald-400">
                ${formatMXN(tb.totalMensualBase)} MXN/mes
              </div>
            </div>
          </section>

          <!-- BLOQUE 2: Inventario de Equipo y Desgaste por Proyecto -->
          <section class="glass-panel p-5 rounded-4xl space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-[10px] font-extrabold uppercase tracking-wider text-sky-400">Bloque 2 · Amortización de Equipo</div>
                <h3 class="font-extrabold text-base">Inventario de Equipo y Desgaste (Máx 5%)</h3>
              </div>
              <div class="px-3 py-1.5 rounded-2xl glass-card text-xs font-extrabold text-sky-400">
                Desgaste: <span id="te-desgaste-proy">${formatMXN(tb.desgasteProyecto)} MXN/proy.</span>
              </div>
            </div>

            <div class="glass-card p-3.5 rounded-2xl space-y-2 text-xs">
              <div class="flex justify-between font-bold">
                <span>Porcentaje de desgaste por proyecto (0.5% - 5.0%):</span>
                <span class="text-sky-400 font-black"><span id="te-pct">${escapeAttr(src.eqPorcentaje)}</span>% (<span id="te-proy-rec">${escapeAttr(tb.proyectosRecuperacion)} proyectos</span>)</span>
              </div>
              <input type="range" min="0.5" max="5" step="0.5" value="${escapeAttr(src.eqPorcentaje)}"
                oninput="updateTarifasField('eqPorcentaje', this.value); refreshTarifasEditorTotals(); document.getElementById('te-pct').textContent = this.value;"
                class="w-full cp-range" />
            </div>

            <div class="space-y-2">
              ${(src.equipoItems || []).map(item => `
                <div class="glass-card p-3 rounded-2xl flex items-center gap-2 text-xs">
                  <input value="${escapeAttr(item.name)}" ${item.locked ? "disabled" : ""}
                    oninput="updateTarifaItem('equipoItems','${item.id}','name',this.value)"
                    class="flex-1 min-w-0 p-2 rounded-xl glass-card font-semibold ${item.locked ? "opacity-65" : ""}" />
                  <input type="text" inputmode="decimal" data-money value="${item.amount}" ${item.locked ? "disabled" : ""}
                    oninput="updateTarifaItem('equipoItems','${item.id}','amount',this.value)"
                    class="w-28 p-2 rounded-xl glass-card font-extrabold text-right ${item.locked ? "opacity-65" : ""}" />
                  <button type="button" onclick="toggleLockTarifaItem('equipoItems','${item.id}')" title="${item.locked ? "Desbloquear" : "Fijar con candado"}"
                    class="w-9 h-9 rounded-xl flex items-center justify-center ${item.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">
                    ${ic("lock", 14)}
                  </button>
                  <button type="button" onclick="deleteTarifaItem('equipoItems','${item.id}')"
                    class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    ${ic("trash", 14)}
                  </button>
                </div>
              `).join("")}
            </div>

            <!-- Agregar Nuevo Equipo -->
            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 text-xs">
              <input id="new-equipo-name" placeholder="Nuevo equipo (ej. Dron / Gimbal)" class="flex-1 min-w-[140px] p-2.5 rounded-xl glass-card" />
              <input id="new-equipo-amt" type="text" inputmode="decimal" data-money placeholder="Valor MXN" class="w-32 p-2.5 rounded-xl glass-card" />
              <button type="button" onclick="addTarifaItem('equipoItems')" class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Agregar</button>
            </div>

            <!-- Monto Total del Bloque 2 en Grande debajo de Nuevo Equipo -->
            <div class="glass-card p-4 rounded-3xl flex flex-wrap items-center justify-between gap-2 border border-sky-400/25">
              <div>
                <div class="text-[11px] font-extrabold uppercase tracking-wider opacity-70">Monto Total del Bloque (Valor Equipo)</div>
                <div class="text-xs opacity-65">Suma total de tu inventario audiovisual</div>
              </div>
              <div id="te-total-bloque-2" class="text-2xl sm:text-3xl font-black text-sky-400">
                ${formatMXN(tb.valorEquipo)} MXN
              </div>
            </div>
          </section>
        </div>
      `;
    }
