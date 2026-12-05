/* Pestaña Cotizar: vista principal. */
function renderCotizarTab() {
      const q = AppState.data.quoteConfig;
      ensureQuoteConfigDefaults(q);
      const calc = getQuoteProMetrics();
      const tb = getTarifasBaseMetrics();

      return `
        <div class="space-y-5">
          <!-- Sub-navegación del Módulo Cotizar -->
          <div class="glass-panel p-2 rounded-3xl flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            ${[
              { id: "cotizador", label: "Cotizador Proyecto" },
              { id: "servicios", label: "Servicios 1×1" }
            ].map(t => `
              <button data-recorrido-target="menu-${t.id}" onclick="AppState.data.quoteConfig.tab='${t.id}'; saveStorage(); render();"
                class="px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition ${
                  q.tab === t.id ? "bg-amber-100 text-slate-950" : "opacity-75 hover:opacity-100"
                }">
                ${escapeAttr(t.label)}
              </button>
            `).join("")}
          </div>

          ${q.tab === "servicios" ? `
            <section data-recorrido-target="seccion-servicios" class="glass-panel p-5 rounded-4xl space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-extrabold text-base">Catálogo Servicios 1×1</h3>
                <button onclick="addCatalogItem('services1x1')" class="px-4 py-2 rounded-2xl bg-indigo-600 text-white text-xs font-bold">+ Servicio</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${q.services1x1.map(s => `
                  <div class="glass-card p-4 rounded-3xl flex flex-col justify-between gap-3">
                    <div>
                      <div class="font-extrabold text-sm">${escapeAttr(s.name)}</div>
                      <div class="text-xs opacity-70 mt-1">${escapeAttr(s.desc)}</div>
                      <div class="text-lg font-black text-emerald-400 mt-2">${formatMXN(s.priceMXN)}</div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button onclick="addServiceToQuote('${s.id}')" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold">+ Añadir a cotizar${(() => { const x = (q.conceptosExtra || []).find(c => c.fromService === s.id); return x ? " (×" + x.qty + ")" : ""; })()}</button>
                      <button onclick="editCatalogItem('services1x1','${s.id}')" class="px-3 py-1.5 rounded-xl glass-card text-xs font-bold">Editar</button>
                      <button onclick="deleteCatalogItem('services1x1','${s.id}')" class="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-bold">Eliminar</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            </section>
          ` : `
            <!-- Tarjeta Compacta Unida: Mis Tarifas Base y Desgaste de Equipo -->
            <section data-recorrido-target="seccion-tarifas" onclick="abrirTarifasEditor('owner')"
              class="glass-panel p-4 sm:p-5 rounded-4xl cursor-pointer hover:scale-[1.005] transition flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                  ${ic("sliders", 20)}
                </div>
                <div>
                  <div class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300">Configuración Base · Toca para editar</div>
                  <h3 class="font-extrabold text-sm sm:text-base">Mis Tarifas Base y Desgaste de Equipo</h3>
                </div>
              </div>
              <div class="flex items-center gap-3 text-xs">
                <div class="glass-card px-3 py-2 rounded-2xl text-right">
                  <div class="text-[10px] opacity-65">Tarifa Hora</div>
                  <div class="font-black text-emerald-400">${formatMXNShort(tb.tarifaHora)}/hr</div>
                </div>
                <div class="glass-card px-3 py-2 rounded-2xl text-right">
                  <div class="text-[10px] opacity-65">Desgaste / Proy.</div>
                  <div class="font-black text-sky-400">${formatMXNShort(tb.desgasteProyecto)}</div>
                </div>
                <span class="opacity-70">${ic("chevR", 16)}</span>
              </div>
            </section>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <!-- Columna Izquierda: Inputs del Proyecto -->
              <div class="lg:col-span-7 space-y-4">
                <!-- 1. Tiempo y Producción -->
                <section data-recorrido-target="seccion-tiempo" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('tiempo', '1. Tiempo y Producción', 'clock', 'indigo')}
                  ${isCotizarBloqueOpen('tiempo') ? `<div class="space-y-4 border-t border-white/10 pt-4">
                  
                  <div data-recorrido-target="cuadro-entregables" class="text-xs">
                    <label class="opacity-70 block mb-1">Entregables para el cliente</label>
                    <textarea rows="2" oninput="updateQuoteField('deliverables', this.value, false, false)"
                      class="w-full p-3 rounded-xl glass-card font-semibold" placeholder="Ej. 10 fotografías digitales editadas para redes">${escapeAttr(q.deliverables || "")}</textarea>
                    <div class="text-[11px] opacity-60 mt-1">Describe cantidad, formato y edición. Esto define el alcance del servicio.</div>
                    <button type="button" onclick="goOverlay('entregablesDetalle')" class="mt-2 w-full p-3 rounded-2xl glass-card text-left flex items-center justify-between gap-3">
                      <span><span class="font-bold block">Ver todo lo que incluye</span><span class="opacity-70">${(q.entregablesItems || []).length ? (q.entregablesItems || []).length + " conceptos: " + escapeAttr((q.entregablesItems || []).slice(0, 3).map(i => i.name).join(", ")) + ((q.entregablesItems || []).length > 3 ? "…" : "") : "Storyboard, historia con el cliente, uso de IA… agrégalos aquí"}</span></span>
                      <span class="font-extrabold text-base">›</span>
                    </button>
                  </div>
                  <div data-recorrido-target="cuadro-tarifa-hora" class="text-xs">
                    <label class="opacity-70 block mb-1">Tarifa / Hr ($)</label>
                    <input type="text" inputmode="decimal" data-money value="${escapeAttr(q.tarifaHora)}" oninput="updateQuoteField('tarifaHora', this.value, true, false)" class="w-full p-3 rounded-xl glass-card font-extrabold" />
                  </div>
                  <div class="space-y-2">
                    ${(q.horasItems || []).map(i => `
                      <div class="glass-card p-3 rounded-2xl flex items-center gap-2 text-xs">
                        <input value="${escapeAttr(i.name)}" ${i.locked ? "disabled" : ""} oninput="updateHoraItem('${i.id}','name',this.value)" class="flex-1 min-w-0 p-2 rounded-xl glass-card font-semibold ${i.locked ? "opacity-65" : ""}" />
                        <input type="number" min="0" step="0.5" value="${escapeAttr(i.hrs)}" ${i.locked ? "disabled" : ""} oninput="updateHoraItem('${i.id}','hrs',this.value)" class="w-20 p-2 rounded-xl glass-card text-center font-extrabold ${i.locked ? "opacity-65" : ""}" />
                        <span class="text-[10px] opacity-60">hrs</span>
                        <button type="button" onclick="toggleLockHora('${i.id}')" title="${i.locked ? "Desbloquear" : "Fijar con candado"}" class="w-9 h-9 rounded-xl flex items-center justify-center ${i.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">${ic("lock", 14)}</button>
                        <button type="button" onclick="deleteHora('${i.id}')" class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center ${i.locked ? "opacity-40" : ""}">${ic("trash", 14)}</button>
                      </div>`).join("")}
                  </div>
                  <div class="flex items-center gap-2 pt-1 text-xs">
                    <input id="hora-new-name" placeholder="Nuevo concepto de hora (ej. Producción)" class="flex-1 min-w-0 p-2.5 rounded-xl glass-card" />
                    <input id="hora-new-hrs" type="number" min="0" step="0.5" value="1" class="w-16 p-2.5 rounded-xl glass-card text-center" />
                    <button type="button" onclick="addHoraItem()" class="px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Añadir</button>
                  </div>
                  <div class="text-[11px] opacity-65">Todas las horas se cobran a la tarifa por hora. Con el candado se fija un concepto para no editarlo ni borrarlo por error.</div>
                  <div class="glass-card p-3 rounded-2xl text-xs space-y-1.5">
                    <label class="font-bold block">Tiempo total del proyecto (hrs)</label>
                    <input type="number" min="0" step="0.5" value="${escapeAttr(q.horasTotal)}" oninput="updateQuoteField('horasTotal', this.value, true, false)" class="w-full p-3 rounded-xl glass-card font-extrabold" />
                    <div class="text-[11px] opacity-65">Úsalo si prefieres una sola cifra: se cobra a la tarifa por hora aunque sesión, edición y traslado estén en 0. Si también llenas las de arriba, se suman.</div>
                  </div>
                  </div>` : ""}
                </section>

                <!-- 2. Personal contratado y equipo -->
                <section data-recorrido-target="seccion-personal" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('personal', '2. Personal por hora y equipo', 'user', 'sky')}
                  ${isPersonalDesgloseOpen() ? `<div class="space-y-4 border-t border-white/10 pt-4">
                  <div data-recorrido-target="cuadro-personal" class="space-y-3">
                    <p class="text-[11px] opacity-65">Si necesitas apoyo, calcula lo que pagarás al personal por el tiempo que trabaje.</p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label class="opacity-70 block mb-1">Personas</label>
                        <input type="number" min="0" step="1" value="${escapeAttr(q.personalCantidad)}" oninput="updateQuoteField('personalCantidad', this.value, true, false)"
                          class="w-full p-3 rounded-xl glass-card font-extrabold" />
                      </div>
                      <div>
                        <label class="opacity-70 block mb-1">Horas por persona</label>
                        <input type="number" min="0" step="0.5" value="${escapeAttr(q.personalHoras)}" oninput="updateQuoteField('personalHoras', this.value, true, false)"
                          class="w-full p-3 rounded-xl glass-card font-extrabold" />
                      </div>
                      <div>
                        <label class="opacity-70 block mb-1">Pago por hora y persona ($)</label>
                        <input type="text" inputmode="decimal" data-money min="0" value="${calc.staffLinked ? calc.personalTarifaEfectiva : q.personalTarifaHora}" ${calc.staffLinked ? "disabled" : ""} oninput="updateQuoteField('personalTarifaHora', this.value, true, false)"
                          class="w-full p-3 rounded-xl glass-card font-extrabold ${calc.staffLinked ? "opacity-70" : ""}" />
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-3 glass-card p-3 rounded-2xl text-xs">
                      <div>
                        <div class="font-bold">${calc.staffLinked ? "Conectado a las tarifas base del staff" : "Pago por hora manual"}</div>
                        <div class="opacity-60 mt-1">${calc.staffLinked ? `Tarifa del staff: ${formatMXNShort(calc.staffTarifaHora)}/hr · desgaste de su equipo: ${formatMXNShort(calc.staffDesgasteProyecto)} por persona` : (q.personalTarifaAuto !== false ? "Llena las tarifas base del staff para conectar su pago por hora." : "Se usa el pago por hora que escribas arriba.")}</div>
                      </div>
                      <button type="button" onclick="togglePersonalAuto()" class="px-3 py-2 rounded-xl glass-card font-bold">${q.personalTarifaAuto !== false ? "Desconectar" : "Conectar"}</button>
                    </div>
                    <label class="flex items-center justify-between gap-3 glass-card p-3 rounded-2xl text-xs cursor-pointer">
                      <div>
                        <div class="font-bold">Sumar el costo del empleado a la cotización</div>
                        <div class="opacity-60 mt-1">${q.incluirPersonal !== false ? "Se suma al total que ve el cliente." : "No se suma: el costo queda fuera de la cotización."}</div>
                      </div>
                      <input type="checkbox" ${q.incluirPersonal !== false ? "checked" : ""} onchange="updateQuoteField('incluirPersonal', this.checked, false, true)" class="w-4 h-4 accent-indigo-500" />
                    </label>
                    <div class="flex items-center justify-between gap-3 glass-card p-3 rounded-2xl text-xs ${q.incluirPersonal !== false ? "" : "opacity-60"}">
                      <span class="font-bold">${q.incluirPersonal !== false ? "Costo de personal" : "Costo de personal (no se suma)"}</span>
                      <span id="cp-cost-personal" class="font-black text-sky-300">${formatMXN(calc.costoPersonalBruto)}</span>
                    </div>
                  </div>

                  <div data-recorrido-target="cuadro-equipo-proveedor" class="border-t border-white/10 pt-4 space-y-3">
                    <div>
                      <h4 class="font-bold text-xs">¿Quién proporciona el equipo?</h4>
                      <p class="text-[11px] opacity-65 mt-1">El desgaste de tu equipo solo se suma cuando tú lo llevas.</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <label class="glass-card p-3 rounded-2xl flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="equipoProveedor" value="yo" ${q.equipoProveedor === "yo" ? "checked" : ""} onchange="updateQuoteField('equipoProveedor', this.value, false, true)" class="accent-indigo-500" />
                        <span>Yo llevo mi equipo</span>
                      </label>
                      <label class="glass-card p-3 rounded-2xl flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="equipoProveedor" value="personal" ${q.equipoProveedor === "personal" ? "checked" : ""} onchange="updateQuoteField('equipoProveedor', this.value, false, true)" class="accent-indigo-500" />
                        <span>El personal trae su equipo</span>
                      </label>
                      <label class="glass-card p-3 rounded-2xl flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="equipoProveedor" value="cliente" ${q.equipoProveedor === "cliente" ? "checked" : ""} onchange="updateQuoteField('equipoProveedor', this.value, false, true)" class="accent-indigo-500" />
                        <span>Lo proporciona el cliente</span>
                      </label>
                    </div>
                    <div data-recorrido-target="cuadro-desgaste-equipo" class="glass-card p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div class="font-bold">${q.equipoProveedor === "personal" ? "Desgaste del equipo del staff" : "Desgaste de mi equipo"}</div>
                        <div class="opacity-60 mt-1">${q.equipoProveedor === "yo" ? "Se incluirá en los costos del proyecto." : (calc.desgastePersonalActivo ? `Conectado al desgaste del staff (${formatMXNShort(calc.staffDesgasteProyecto)} por persona).` : (q.equipoProveedor === "personal" && q.incluirPersonal === false ? "No se suma porque el costo del empleado no va en la cotización." : "No se incluirá porque tú no aportas el equipo."))}</div>
                      </div>
                      ${q.equipoProveedor === "yo" ? `
                        <input type="text" inputmode="decimal" data-money min="0" value="${escapeAttr(q.desgasteEquipo)}" oninput="updateQuoteField('desgasteEquipo', this.value, true, false)"
                          class="w-32 p-2.5 rounded-xl glass-card font-extrabold text-right" aria-label="Desgaste de equipo" />
                      ` : (calc.desgastePersonalActivo ? `<span id="cp-desgaste-staff" class="font-black text-sky-300">${formatMXN(calc.desgastePersonal)}</span>` : `<span class="font-black opacity-60">No aplicado</span>`)}
                    </div>
                    <button type="button" onclick="abrirTarifasEditor('staff')" class="px-3.5 py-2.5 rounded-xl glass-card text-xs font-bold flex items-center gap-2">
                      ${ic("sliders", 14)} Tarifas base y desgaste de equipo
                    </button>
                  </div>
                  </div>` : ""}
                </section>

                <!-- 3. Costos de proyecto y adicionales por unidad en un solo bloque -->
                <section data-recorrido-target="seccion-costos" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('costos', '3. Costos del proyecto y adicionales', 'cash', 'emerald')}
                  ${isCotizarBloqueOpen('costos') ? `<div class="space-y-4 border-t border-white/10 pt-4">
                  <div class="text-[11px] opacity-65">Registra los gastos propios de este trabajo y, abajo, los extras por unidad. Evita repetir gastos que ya estén en tus costos fijos.</div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div data-recorrido-target="cuadro-suscripciones">
                      <label class="opacity-70 block mb-1">Suscripciones del proyecto ($)</label>
                      <input type="text" inputmode="decimal" data-money value="${escapeAttr(q.suscripcionesProyecto)}" oninput="updateQuoteField('suscripcionesProyecto', this.value, true, false)"
                        class="w-full p-3 rounded-xl glass-card font-extrabold" />
                    </div>
                  </div>
                  <div class="border-t border-white/10 pt-4 space-y-3">
                    <h4 data-recorrido-target="seccion-extras" class="font-extrabold text-xs sm:text-sm">Adicionales por unidad (impresiones, USB, extras)</h4>
                    <div class="space-y-2">
                    ${(q.conceptosExtra || []).map(c => `
                      <div class="glass-card p-3 rounded-2xl flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs">
                        <input type="checkbox" ${c.selected ? "checked" : ""} onchange="toggleConceptoExtra('${c.id}')" class="w-4 h-4 accent-emerald-500" />
                        <input value="${escapeAttr(c.name)}" oninput="updateConceptoExtra('${c.id}','name',this.value)"
                          class="flex-1 min-w-[120px] p-2 rounded-xl glass-card font-semibold" />
                        <input type="number" value="${c.qty}" oninput="updateConceptoExtra('${c.id}','qty',this.value)"
                          class="w-16 p-2 rounded-xl glass-card text-center font-bold" />
                        <input type="text" inputmode="decimal" data-money step="0.5" value="${escapeAttr(c.unitPrice)}" oninput="updateConceptoExtra('${c.id}','unitPrice',this.value)"
                          class="w-20 p-2 rounded-xl glass-card text-right font-bold" />
                        <span id="ce-sub-${c.id}" class="w-20 text-right font-black text-emerald-400">
                          ${formatMXN((Number(c.qty) || 0) * (Number(c.unitPrice) || 0))}
                        </span>
                        <button type="button" onclick="deleteConceptoExtra('${c.id}')" class="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                          ${ic("trash", 13)}
                        </button>
                      </div>
                    `).join("")}
                    </div>
                    <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 text-xs">
                      <input id="ce-new-name" placeholder="Nuevo adicional..." class="flex-1 min-w-[130px] p-2.5 rounded-xl glass-card" />
                      <input id="ce-new-qty" type="number" value="1" class="w-16 p-2.5 rounded-xl glass-card text-center" />
                      <input id="ce-new-price" type="text" inputmode="decimal" data-money step="0.5" placeholder="$ c/u" class="w-24 p-2.5 rounded-xl glass-card" />
                      <button type="button" onclick="addConceptoExtra()" class="px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Añadir</button>
                    </div>
                  </div>
                  </div>` : ""}
                </section>

                <!-- 4. Utilidad e Impuestos -->
                <section data-recorrido-target="seccion-impuestos" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('impuestos', '4. Recargo e impuestos (MXN)', 'pie', 'rose')}
                  ${isCotizarBloqueOpen('impuestos') ? `<div class="space-y-4 border-t border-white/10 pt-4">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold opacity-70">Recargo sobre costos</span>
                    <span id="cp-lbl-margen" class="text-sm font-black text-emerald-400">${escapeAttr(q.margenGanancia)}%</span>
                  </div>
                  <div data-recorrido-target="cuadro-recargo">
                    <div class="text-[11px] opacity-65">El porcentaje es un recargo sobre los costos del proyecto, no un margen sobre el total.</div>
                    <input type="range" min="0" max="150" step="5" value="${escapeAttr(q.margenGanancia)}"
                      oninput="updateQuoteField('margenGanancia', this.value, true, false)"
                      class="w-full cp-range" />
                  </div>

                    <div class="space-y-2 text-xs">
                      <div class="font-bold">Método de pago</div>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        ${METODOS_PAGO.map(m => `
                          <label class="glass-card p-3 rounded-2xl flex items-center gap-2 cursor-pointer ${m === "Solo cotización" ? "sm:col-span-2" : ""}">
                            <input type="radio" name="metodoPago" value="${m}" ${q.metodoPago === m ? "checked" : ""} onchange="setMetodoPago('${m}')" class="accent-indigo-500" />
                            <span>${m}</span>
                          </label>`).join("")}
                      </div>
                      <div class="opacity-60">${q.metodoPago === "Solo cotización" ? "Solo se muestra la cotización: el ticket, el PDF y el WhatsApp no llevan método ni datos de pago. Al crear el pedido eliges cómo se paga." : q.metodoPago === "Tarjeta / Mercado Pago" ? "Con tarjeta se activa la comisión de Mercado Pago (3.5%)." : "Sin tarjeta no se cobra comisión de Mercado Pago."}</div>
                      ${["Transferencia SPEI", "Depósito bancario"].includes(q.metodoPago) ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <input value="${escapeAttr(AppState.data.profile.bankName)}" placeholder="Banco" aria-label="Banco" oninput="setProfile('bankName', this.value)" class="p-2.5 rounded-xl glass-card font-semibold" />
                        <input value="${escapeAttr(AppState.data.profile.clabe)}" placeholder="CLABE" aria-label="CLABE" inputmode="numeric" oninput="setProfile('clabe', this.value)" class="p-2.5 rounded-xl glass-card font-semibold" />
                        <input value="${escapeAttr(AppState.data.profile.holder)}" placeholder="Titular de la cuenta" aria-label="Titular" oninput="setProfile('holder', this.value)" class="p-2.5 rounded-xl glass-card font-semibold" />
                      </div>` : ""}
                    </div>
                    <div class="glass-card p-3 rounded-2xl space-y-2 text-xs">
                      <label class="flex items-center justify-between gap-3 cursor-pointer">
                        <span><span class="font-bold block">Tarifa por uso comercial</span><span class="opacity-70">Recargo extra sobre el pedido cuando el cliente lo usará con fines comerciales. Sin esto, el precio es para uso personal.</span></span>
                        <input type="checkbox" ${q.usoComercial ? "checked" : ""} onchange="updateQuoteField('usoComercial', this.checked, false, true)" class="w-4 h-4 accent-indigo-500 shrink-0" />
                      </label>
                      ${q.usoComercial ? `<div class="flex items-center justify-between"><span class="opacity-70">Porcentaje</span><span id="cp-lbl-uso" class="text-sm font-black text-emerald-400">${escapeAttr(q.usoComercialPct)}%</span></div>
                      <input type="range" min="0" max="100" step="1" value="${escapeAttr(q.usoComercialPct)}" oninput="updateQuoteField('usoComercialPct', this.value, true, false)" class="w-full cp-range" />` : ""}
                    </div>
                    <button type="button" onclick="toggleRedondeo()" class="w-full p-3 rounded-2xl text-xs text-left flex items-center justify-between gap-3 ${q.redondear20 ? "bg-indigo-600 text-white" : "glass-card"}">
                      <span><span class="font-bold block">Redondear a múltiplos de $20</span><span class="opacity-75">Sube el total al siguiente múltiplo de $20 para cobrar en pesos cerrados (.00).${q.redondear20 ? ' Ajuste actual: <span id="cp-ajuste">' + formatMXN(calc.ajusteRedondeo) + "</span>" : ""}</span></span>
                      <span class="font-extrabold">${q.redondear20 ? "Activado" : "Desactivado"}</span>
                    </button>
                    <div data-recorrido-target="cuadro-impuestos" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <label data-recorrido-target="cuadro-iva" class="glass-card p-3 rounded-2xl flex items-center justify-between cursor-pointer">
                      <span class="font-bold">Añadir IVA 16% (si aplica)</span>
                      <input type="checkbox" ${q.incluirIVA ? "checked" : ""} onchange="updateQuoteField('incluirIVA', this.checked, false, true)" class="w-4 h-4 accent-indigo-500" />
                    </label>
                    <label data-recorrido-target="cuadro-comision" class="glass-card p-3 rounded-2xl flex items-center justify-between cursor-pointer">
                      <span class="font-bold">Comisión MP (3.5%)</span>
                      <input type="checkbox" ${q.applyCommission35 ? "checked" : ""} onchange="updateQuoteField('applyCommission35', this.checked, false, true)" class="w-4 h-4 accent-indigo-500" />
                    </label>
                    <label data-recorrido-target="cuadro-resico" class="glass-card p-3 rounded-2xl flex items-center justify-between cursor-pointer">
                      <span class="font-bold">Soy persona física en RESICO</span>
                      <input type="checkbox" ${q.isResico ? "checked" : ""} onchange="updateQuoteField('isResico', this.checked, false, true)" class="w-4 h-4 accent-indigo-500" />
                    </label>
                    <label data-recorrido-target="cuadro-cliente-moral" class="glass-card p-3 rounded-2xl flex items-center justify-between cursor-pointer">
                      <span class="font-bold">Cliente persona moral</span>
                      <input type="checkbox" ${q.esPersonaMoral ? "checked" : ""} onchange="updateQuoteField('esPersonaMoral', this.checked, false, true)" class="w-4 h-4 accent-indigo-500" />
                    </label>
                    <div data-recorrido-target="cuadro-isr" class="glass-card p-3 rounded-2xl">
                      <label class="font-bold block mb-1">ISR estimado (%)</label>
                      <input type="number" min="0" max="100" step="0.1" value="${escapeAttr(q.isrResico)}" oninput="updateQuoteField('isrResico', this.value, true, false)" class="w-full p-2 rounded-xl glass-card" />
                      <div class="opacity-60 mt-1">Configúralo según tu régimen; inicia en 0%.</div>
                    </div>
                  </div>
                  </div>` : ""}
                </section>
                <!-- 5. Descuentos antes de impuestos -->
                <section data-recorrido-target="seccion-descuentos" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('descuentos', '5. Descuentos (antes de impuestos)', 'percent', 'amber')}
                  ${isCotizarBloqueOpen('descuentos') ? `<div class="space-y-3 border-t border-white/10 pt-4">
                    <div class="text-[11px] opacity-65">Se restan de la base (costos + recargo) antes de ISR, comisión de MP e IVA, así que salen de tu ganancia. Marca la casilla de cada descuento para aplicarlo. Puedes sumar varios; el total no pasa de 100%.</div>
                    ${(q.descuentos || []).map(d => `
                      <div class="glass-card p-3 rounded-2xl space-y-2 text-xs">
                        <div class="flex items-center gap-2">
                          <input type="checkbox" title="Aplicar este descuento" ${d.on !== false ? "checked" : ""} onchange="toggleDescuento('${d.id}')" class="w-4 h-4 accent-amber-500 shrink-0" />
                          <input value="${escapeAttr(d.name)}" ${d.locked ? "disabled" : ""} oninput="updateDescuento('${d.id}','name',this.value)" class="flex-1 min-w-0 p-2 rounded-xl glass-card font-semibold ${d.locked ? "opacity-65" : ""}" />
                          <button type="button" onclick="toggleLockDescuento('${d.id}')" title="${d.locked ? "Desbloquear" : "Fijar con candado"}" class="w-9 h-9 rounded-xl flex items-center justify-center ${d.locked ? "bg-amber-100 text-slate-950" : "glass-card"}">${ic("lock", 14)}</button>
                          <button type="button" onclick="deleteDescuento('${d.id}')" class="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center ${d.locked ? "opacity-40" : ""}">${ic("trash", 14)}</button>
                        </div>
                        <div class="flex items-center gap-3">
                          <input id="dc-r-${d.id}" type="range" min="0" max="100" step="1" value="${d.pct}" ${d.locked ? "disabled" : ""} oninput="updateDescuento('${d.id}','pct',this.value)" class="flex-1 cp-range" />
                          <span id="dc-p-${d.id}" class="w-12 text-right font-black text-amber-400">${d.pct}%</span>
                          <span id="dc-m-${d.id}" class="w-24 text-right font-bold">${d.on === false ? "No aplica" : "− " + formatMXN(calc.baseBruta * d.pct / 100)}</span>
                        </div>
                      </div>`).join("")}
                    <div class="flex items-center gap-2 pt-1 text-xs">
                      <input id="dc-new-name" placeholder="Nuevo descuento (ej. Pronto pago)..." class="flex-1 min-w-0 p-2.5 rounded-xl glass-card" />
                      <button type="button" onclick="addDescuento()" class="px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">+ Añadir</button>
                    </div>
                    <div class="flex justify-between text-xs font-bold border-t border-white/10 pt-3"><span>Descuento total</span><span id="cp-desc-total" class="text-amber-400">− ${formatMXN(calc.descuentoTotal)}</span></div>
                  </div>` : ""}
                </section>
                <!-- 6. Cláusulas -->
                <section data-recorrido-target="seccion-clausulas" class="glass-panel p-4 sm:p-5 rounded-4xl space-y-4">
                  ${bloqueHeader('clausulas', '6. Cláusulas y condiciones', 'doc', 'sky')}
                  ${isCotizarBloqueOpen('clausulas') ? clausulasBody() : ""}
                </section>
              </div>

              <!-- Columna Derecha: Gráfica de Dona Centrada y Resumen Final -->
              <div class="lg:col-span-5 space-y-4">
                <section data-recorrido-target="seccion-total" class="glass-panel p-5 sm:p-6 rounded-4xl space-y-5">
                  <div class="text-center">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider opacity-65">Reparto del Presupuesto</div>
                    <h3 class="text-base font-extrabold">Total al Cliente</h3>
                  </div>

                  <!-- Contenedor Cuadrado Centrado para la Gráfica de Dona -->
                  <div class="relative w-52 h-52 mx-auto flex items-center justify-center">
                    <canvas id="cp-budget-canvas" class="w-full h-full block"></canvas>
                    <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                      <span class="text-[10px] font-extrabold uppercase opacity-65">Total MXN</span>
                      <span id="cp-center-total" class="text-xl sm:text-2xl font-black leading-tight mt-0.5">${formatMXNShort(calc.totalCliente)}</span>
                    </div>
                  </div>

                  <!-- Desglose en 4 Rubros -->
                  <div class="space-y-2 text-xs">
                    <div class="glass-card p-3 rounded-2xl flex items-center justify-between">
                      <span class="flex items-center gap-2 font-bold"><span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Tu Sueldo + Ganancia Neta</span>
                      <span id="cp-rep-ganancia" class="font-black text-emerald-400">${formatMXN(calc.gananciaNeta)}</span>
                    </div>
                    <div class="glass-card p-3 rounded-2xl flex items-center justify-between">
                      <span class="flex items-center gap-2 font-bold"><span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Costos Operativos</span>
                      <span id="cp-rep-costos" class="font-black text-sky-400">${formatMXN(calc.costosSinEmpleado)}</span>
                    </div>
                    <div class="glass-card p-3 rounded-2xl flex items-center justify-between ${calc.incluirPersonal ? "" : "opacity-60"}">
                      <span class="flex items-center gap-2 font-bold"><span class="w-2.5 h-2.5 rounded-full bg-violet-400"></span> ${calc.incluirPersonal ? "Costo de empleado" : "Costo de empleado (no incluido)"}</span>
                      <span id="cp-rep-empleado" class="font-black text-violet-400">${formatMXN(calc.costoEmpleado)}</span>
                    </div>
                    <div class="glass-card p-3 rounded-2xl flex items-center justify-between">
                      <span class="flex items-center gap-2 font-bold"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Impuestos y retenciones</span>
                      <span id="cp-rep-impuestos" class="font-black text-amber-400">${formatMXN(calc.repartoImpuestos)}</span>
                    </div>
                  </div>

                  <div class="border-t border-white/10 pt-3 space-y-1.5 text-xs">
                    <div class="flex justify-between opacity-80"><span>Subtotal servicios:</span><span id="cp-subtotal" class="font-bold">${formatMXN(calc.subtotal)}</span></div>
                    <div class="flex justify-between opacity-80"><span>IVA (16%):</span><span id="cp-iva" class="font-bold">${formatMXN(calc.ivaTotal)}</span></div>
                    <div class="flex justify-between text-base font-black pt-1">
                      <span>Total Cliente:</span>
                      <span id="cp-total-final" class="text-emerald-400">${formatMXN(calc.totalCliente)}</span>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 gap-2.5 pt-1">
                    <button onclick="copyWhatsAppQuote()" class="w-full py-3 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2">
                      ${ic("whatsapp", 16)} Copiar Cotización WhatsApp
                    </button>
                    <div class="grid grid-cols-2 gap-2"><button onclick="docQuote('cliente')" class="py-2.5 rounded-2xl glass-card text-xs font-bold">Ticket Cliente</button><button onclick="docQuote('mio')" class="py-2.5 rounded-2xl glass-card text-xs font-bold">Ticket Interno</button></div><button onclick="resetQuote()" class="w-full py-3 rounded-2xl glass-card font-extrabold text-xs">+ Nueva cotización</button>${renderPedidoAccion()}
                  </div>
                </section>
              </div>
            </div>
          `}
        </div>
      `;
    }
