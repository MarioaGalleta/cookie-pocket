/* Motor de cálculo de tarifas, horas y cotización. */
// Motor de cálculo de Tarifas Base (Hora real + Desgaste de equipo por proyecto)
    function getTarifasBaseMetrics(src) {
      const root = AppState.data.quoteConfig;
      ensureQuoteConfigDefaults(root);
      const q = src || root;
      const horasMes = Math.max(1, (Number(q.baseDias) || 1) * (Number(q.baseHorasDia) || 1));
      const totalMensualBase = (q.tarifasItems || []).reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
      // Para una tarifa inicial fácil de cotizar, redondea al siguiente múltiplo de $50.
      const tarifaHora = Math.ceil((totalMensualBase / horasMes) / 50) * 50;
      const valorEquipo = (q.equipoItems || []).reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
      const pct = Math.min(5, Math.max(0, Number(q.eqPorcentaje) || 1.5));
      const desgasteProyecto = Math.round(valorEquipo * (pct / 100));
      const proyectosRecuperacion = desgasteProyecto > 0 ? Math.ceil(valorEquipo / desgasteProyecto) : 0;
      return { horasMes, totalMensualBase, tarifaHora, valorEquipo, desgasteProyecto, proyectosRecuperacion };
    }

    // Motor de cálculo del Cotizador Pro (incluye Conceptos Adicionales con cantidad × precio unitario)
    function getQuoteProMetrics() {
      const q = AppState.data.quoteConfig;
      ensureQuoteConfigDefaults(q);

      const tarifaHora = Math.max(0, Number(q.tarifaHora) || 0);
      const horasProd = Math.max(0, Number(q.horasProd) || 0);
      const horasEdit = Math.max(0, Number(q.horasEdit) || 0);
      const horasTraslado = Math.max(0, Number(q.horasTraslado) || 0);
      const horasTotal = Math.max(0, Number(q.horasTotal) || 0);
      const desgastePropio = Math.max(0, Number(q.desgasteEquipo) || 0);
      const suscripciones = Math.max(0, Number(q.suscripcionesProyecto) || 0);
      const personalCantidad = Math.max(0, Number(q.personalCantidad) || 0);
      const personalHoras = Math.max(0, Number(q.personalHoras) || 0);
      // Conexión con las tarifas base del staff (pago por hora y desgaste de su equipo)
      const staffTb = getTarifasBaseMetrics(q.staffTarifas);
      const staffConectado = q.personalTarifaAuto !== false;
      const staffLinked = staffConectado && staffTb.tarifaHora > 0;
      const personalTarifaEfectiva = staffLinked ? staffTb.tarifaHora : Math.max(0, Number(q.personalTarifaHora) || 0);
      const desgastePersonalActivo = q.equipoProveedor === "personal" && staffConectado && q.incluirPersonal !== false;
      const desgastePersonal = desgastePersonalActivo ? staffTb.desgasteProyecto * personalCantidad : 0;
      const desgaste = (q.equipoProveedor === "yo" ? desgastePropio : 0) + desgastePersonal;
      const incluirPersonal = q.incluirPersonal !== false;
      const costoPersonalBruto = personalCantidad * personalHoras * personalTarifaEfectiva;
      const costoPersonal = incluirPersonal ? costoPersonalBruto : 0;

      // Suma de conceptos extra marcados (ej. 20 impresiones 4x6 a $2.50 = $50.00)
      const conceptosSum = (q.conceptosExtra || [])
        .filter(c => c.selected)
        .reduce((acc, c) => acc + ((Number(c.qty) || 0) * (Number(c.unitPrice) || 0)), 0);

      const margenPct = Math.max(0, Number(q.margenGanancia) || 0);
      const isrPct = Math.max(0, Number(q.isrResico) || 0);
      const commPct = q.applyCommission35 ? Math.max(0, Number(q.commissionPercent) || 3.5) : 0;

      // El tiempo de traslado se cobra completo como hora de trabajo.
      const costoManoObra = tarifaHora * horasTotalSum(q);
      const costosOperativos = costoManoObra + desgaste + suscripciones + costoPersonal + conceptosSum;
      const gananciaDeseada = costosOperativos * (margenPct / 100);

      const baseBruta = costosOperativos + gananciaDeseada;
      const descuentoPct = Math.min(100, (q.descuentos || []).filter(d => d.on !== false).reduce((a, d) => a + Math.max(0, Number(d.pct) || 0), 0));
      const descuentoTotal = baseBruta * (descuentoPct / 100);
      const baseSinImpuestos = baseBruta - descuentoTotal;
      // Tarifa por uso comercial: % extra sobre el pedido (0 a 100), antes de ISR, comisión e IVA
      const usoPct = q.usoComercial ? Math.min(100, Math.max(0, Number(q.usoComercialPct) || 0)) : 0;
      const baseConUso = baseSinImpuestos * (1 + usoPct / 100);
      const denom = 1 - (isrPct / 100);
      const subtotalBase = denom > 0 ? baseConUso / denom : baseConUso;
      const commissionFee = subtotalBase * (commPct / 100);
      const subtotal = subtotalBase + commissionFee;
      const usoComercialMonto = usoPct > 0 ? subtotal * (usoPct / 100) / (1 + usoPct / 100) : 0;

      const isrTotal = subtotal * (isrPct / 100);
      const costosSinSueldo = desgaste + suscripciones + costoPersonal + conceptosSum + commissionFee;
      // Costo del empleado (conectado a "Personal por hora y equipo"): pago por hora + desgaste de su equipo
      const costoEmpleado = costoPersonal + desgastePersonal;
      const costosSinEmpleado = costosSinSueldo - costoEmpleado;
      const ivaTotal = q.incluirIVA ? subtotal * 0.16 : 0;
      const retencionISR = (q.esPersonaMoral && q.isResico) ? subtotal * 0.0125 : 0;
      const totalSinRedondeo = subtotal + ivaTotal - retencionISR;
      // Redondeo hacia arriba al siguiente múltiplo de $20 (el cobro queda en pesos cerrados, .00)
      const ajusteRedondeo = (q.redondear20 && totalSinRedondeo > 0) ? Math.ceil(totalSinRedondeo / 20 - 1e-9) * 20 - totalSinRedondeo : 0;
      const totalCliente = totalSinRedondeo + ajusteRedondeo;
      const gananciaNeta = subtotal - costosSinSueldo - isrTotal + ajusteRedondeo;
      const repartoImpuestos = Math.max(0, isrTotal + ivaTotal - retencionISR);

      return {
        costoManoObra,
        costoPersonal,
        costoPersonalBruto,
        incluirPersonal,
        staffLinked,
        staffTarifaHora: staffTb.tarifaHora,
        staffDesgasteProyecto: staffTb.desgasteProyecto,
        personalTarifaEfectiva,
        desgastePersonal,
        desgastePersonalActivo,
        desgasteAplicado: desgaste,
        conceptosSum,
        descuentoTotal,
        descuentoPct,
        baseBruta,
        costosOperativos,
        costosSinSueldo,
        costoEmpleado,
        costosSinEmpleado,
        commissionFee,
        gananciaNeta,
        isrTotal,
        ivaTotal,
        retencionISR,
        repartoImpuestos,
        subtotal,
        ajusteRedondeo,
        usoComercialMonto,
        usoPct,
        totalSinRedondeo,
        totalCliente
      };
    }

function horasItemList(q) { return (q.horasItems || []).map(i => Object.assign({}, i, { h: Math.max(0, Number(i.hrs) || 0) })); }
function horasSesion(q) { return horasItemList(q).filter(i => i.kind === "sesion").reduce((a, i) => a + i.h, 0); }
function horasTotalSum(q) { return horasItemList(q).reduce((a, i) => a + i.h, 0) + Math.max(0, Number(q.horasTotal) || 0); }
