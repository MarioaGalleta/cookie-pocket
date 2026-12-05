/* Valores por defecto y migración de la configuración. */
// Métodos de pago disponibles en la cotización y en los pedidos
    const METODOS_PAGO = ["Efectivo", "Transferencia SPEI", "Depósito bancario", "Tarjeta / Mercado Pago", "Solo cotización"];

    function ensureQuoteConfigDefaults(q) {
      if (!q) return;
      if (!Array.isArray(q.descuentos)) q.descuentos = [];
      if (!q.descuentosInit) { q.descuentosInit = true; if (!q.descuentos.length) q.descuentos.push({ id: "dc-1", name: "Descuento", pct: 0, locked: false }); }
      if (!q.descuentosInit2) { q.descuentosInit2 = true; [["dc-amigo", "Amigo", 20], ["dc-conocidos", "Conocidos", 15]].forEach(x => { if (!q.descuentos.some(d => d.id === x[0])) q.descuentos.push({ id: x[0], name: x[1], pct: x[2], locked: false, on: false }); }); }
      // Actualiza la versión del recorrido sin abrirlo automáticamente.
      if (q.recorridoVersion !== 4) {
        q.recorridoVersion = 4;
        if (q.tab === "idea") q.tab = "cotizador";
      }
      // Se elimina el antiguo porcentaje de traslado: las horas de viaje ya se cobran como tiempo de trabajo.
      delete q.tarifaTrasladoPct;
      // Viáticos se retira del cotizador; el apoyo contratado se calcula por persona y hora.
      delete q.viaticos;
      if (!["cotizador", "servicios"].includes(q.tab)) q.tab = "cotizador";
      if (q.projectName == null) q.projectName = "Sesión para redes · 15 fotos editadas";
      if (q.deliverables == null) {
        if (q.projectName === "Sesión para redes · 15 fotos editadas") {
          q.projectName = "Sesión para redes";
          q.deliverables = "15 fotografías digitales editadas para redes sociales";
        } else {
          q.deliverables = "";
        }
      }
      if (q.tarifaHora == null) q.tarifaHora = 300;
      if (q.horasProd == null) q.horasProd = 2;
      if (q.horasEdit == null) q.horasEdit = 2;
      if (q.horasTraslado == null) q.horasTraslado = 2;
      if (q.horasTotal == null) q.horasTotal = 0;
      if (!Array.isArray(q.horasItems)) q.horasItems = [
        { id: "h-sesion", name: "Sesión", hrs: q.horasProd == null ? 2 : q.horasProd, kind: "sesion", locked: false },
        { id: "h-edicion", name: "Edición", hrs: q.horasEdit == null ? 2 : q.horasEdit, locked: false },
        { id: "h-traslado", name: "Traslado", hrs: q.horasTraslado == null ? 2 : q.horasTraslado, locked: false }
      ];
      if (q.desgasteEquipo == null) q.desgasteEquipo = 500;
      if (q.suscripcionesProyecto == null) q.suscripcionesProyecto = 0;
      if (q.personalCantidad == null) q.personalCantidad = 1;
      if (q.staffNombre == null) q.staffNombre = "";
      if (q.usuarioNombre == null) q.usuarioNombre = "";
      // Tarifas base propias del staff (separadas de las del usuario) y conexión con el pago por hora
      if (!q.staffTarifas || typeof q.staffTarifas !== "object") q.staffTarifas = {};
      const st = q.staffTarifas;
      if (st.baseDias == null) st.baseDias = 20;
      if (st.baseHorasDia == null) st.baseHorasDia = 3;
      if (st.eqPorcentaje == null) st.eqPorcentaje = 0.5;
      if (!Array.isArray(st.tarifasItems)) st.tarifasItems = [
        { id: "sti-1", name: "Pago mensual objetivo del staff", amount: 0, locked: false },
        { id: "sti-2", name: "Gastos fijos mensuales del staff", amount: 0, locked: false }
      ];
      if (!Array.isArray(st.equipoItems)) st.equipoItems = [
        { id: "seq-1", name: "Equipo del staff", amount: 0, locked: false }
      ];
      if (q.personalTarifaAuto == null) q.personalTarifaAuto = true;
      if (q.incluirPersonal == null) q.incluirPersonal = true;
      if (!METODOS_PAGO.includes(q.metodoPago)) q.metodoPago = "Transferencia SPEI";
      if (q.personalHoras == null) q.personalHoras = 0;
      if (q.personalTarifaHora == null) q.personalTarifaHora = 0;
      if (!["yo", "personal", "cliente"].includes(q.equipoProveedor)) q.equipoProveedor = "yo";
      if (q.margenGanancia == null) q.margenGanancia = 10;
      if (q.isrResico == null) q.isrResico = 0;
      if (q.isResico == null) q.isResico = false;
      if (q.incluirIVA == null) q.incluirIVA = false;
      if (q.redondear20 == null) q.redondear20 = false;
      if (q.usoComercial == null) q.usoComercial = false;
      if (q.usoComercialPct == null) q.usoComercialPct = 20;
      if (!Array.isArray(q.entregablesItems)) q.entregablesItems = [];
      if (!Array.isArray(q.clausulas)) q.clausulas = [];
      if (!q.clausulasInit1) { q.clausulasInit1 = true; ["Se requiere el 50% de anticipo para iniciar el proyecto.", "Una vez terminado el proyecto, el saldo debe liquidarse antes de enviar los entregables.", "El precio incluye únicamente uso personal.", "El uso comercial tiene un costo adicional del 20% sobre el total del pedido.", "Incluye 2 cambios básicos; cada cambio adicional se cobra por separado."].forEach((t, i) => q.clausulas.push({ id: "cl-base-" + i, text: t, locked: false, on: true })); }
      if (q.esPersonaMoral == null) q.esPersonaMoral = false;
      if (q.commissionPercent == null) q.commissionPercent = 3.5;
      if (q.applyCommission35 == null) q.applyCommission35 = false;
      if (q.baseSueldo == null) q.baseSueldo = 15000;
      if (q.baseDias == null) q.baseDias = 20;
      if (q.baseHorasDia == null) q.baseHorasDia = 3;
      if (q.baseGastosFijos == null) q.baseGastosFijos = 1000;
      if (q.eqPorcentaje == null) q.eqPorcentaje = 0.5;
      if (!Array.isArray(q.tarifasItems)) {
        q.tarifasItems = [
          { id: "ti-1", name: "Ingreso mensual objetivo", amount: Number(q.baseSueldo) || 15000, locked: false },
          { id: "ti-2", name: "Gastos fijos mensuales", amount: Number(q.baseGastosFijos) || 1000, locked: false }
        ];
      }
      if (!Array.isArray(q.equipoItems)) {
        q.equipoItems = [
          { id: "eq-1", name: "Cámara(s)", amount: Number(q.eqCamara) || 35000, locked: false },
          { id: "eq-2", name: "Lentes", amount: Number(q.eqLentes) || 25000, locked: false },
          { id: "eq-3", name: "Luces y Audio", amount: Number(q.eqLuces) || 15000, locked: false },
          { id: "eq-4", name: "PC / Mac Edición", amount: Number(q.eqPc) || 25000, locked: false }
        ];
      }
      if (!Array.isArray(q.conceptosExtra)) {
        q.conceptosExtra = [
          { id: "ce-1", name: "Impresiones 4×6\" (papel lustre)", qty: 20, unitPrice: 2.50, selected: false },
          { id: "ce-2", name: "Sobre / caja de entrega personalizada", qty: 1, unitPrice: 35.00, selected: false }
        ];
      }
      if (!Array.isArray(q.services1x1)) q.services1x1 = [];
      if (!Array.isArray(q.packages)) q.packages = [];
      const paqueteRedesBase = q.packages.find(pk => pk.id === "p1");
      if (paqueteRedesBase?.desc === "2 hrs sesión + 15 fotos editadas; traslado y viáticos según zona") {
        paqueteRedesBase.desc = "2 hrs sesión + 15 fotos editadas; traslado según zona";
      }
    }
