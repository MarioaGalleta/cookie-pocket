/* Texto de cotización para WhatsApp. */
    function buildWhatsAppQuoteText(calc) {
      const q = AppState.data.quoteConfig;
      const p = AppState.data.profile;
      const proyecto = (q.projectName || "").trim() || "Servicios de Producción Audiovisual";
      const seleccionados = (q.conceptosExtra || []).filter(c => c.selected && c.qty > 0);

      let texto = `📋 *COTIZACIÓN DE PRODUCCIÓN*\n`;
      texto += `Estudio: ${p.brandName}\n`;
      texto += `Proyecto: ${proyecto}\n`;
      texto += `Entregables: ${(q.deliverables || "").trim() || "Por definir"}\n`;
      { const fh = v => Math.round(v * 100) / 100, hs = horasSesion(q), ht = horasTotalSum(q);
      if (ht > 0) texto += ht === hs ? `Tiempo: ${fh(hs)} hrs de sesión.\n` : hs > 0 ? `Tiempo: ${fh(hs)} hrs de sesión · ${fh(ht)} hrs en total del proyecto.\n` : `Tiempo: ${fh(ht)} hrs en total del proyecto.\n`; }
      if (q.metodoPago !== "Solo cotización") texto += `Método de pago: ${q.metodoPago}\n`;

      if (seleccionados.length > 0) {
        texto += `\n*Conceptos / Adicionales incluidos:*\n`;
        seleccionados.forEach(c => {
          texto += `• ${c.qty} × ${c.name} (${formatMXN(c.unitPrice)} c/u) = ${formatMXN(c.qty * c.unitPrice)}\n`;
        });
      }

      const dcs = (q.descuentos || []).filter(d => d.on !== false && Number(d.pct) > 0);
      if (dcs.length) { texto += `\n*Descuentos aplicados:*\n`; dcs.forEach(d => { texto += `• ${d.name} (${d.pct}%): -${formatMXN(calc.baseBruta * d.pct / 100)}\n`; }); }
      { const cl = clausulasActivas(); if (cl.length) { texto += `\n*Cláusulas:*\n`; cl.forEach((c, k) => { texto += `${k + 1}. ${c.text.trim()}\n`; }); } }
      if (calc.usoComercialMonto > 0) texto += `\n• Incluye tarifa de uso comercial (${calc.usoPct}%): ${formatMXN(calc.usoComercialMonto)} MXN`;
      texto += `\n• Subtotal servicios: ${formatMXN(calc.subtotal)} MXN\n`;
      if (q.incluirIVA) {
        texto += `• IVA (16%): ${formatMXN(calc.ivaTotal)} MXN\n`;
        if (calc.retencionISR > 0) texto += `• Retención ISR RESICO (1.25%): -${formatMXN(calc.retencionISR)} MXN\n`;
        if (calc.ajusteRedondeo > 0) texto += `• Redondeo: ${formatMXN(calc.ajusteRedondeo)} MXN\n`;
        texto += `• *TOTAL A PAGAR: ${formatMXN(calc.totalCliente)} MXN*\n\n`;
        texto += `_Precios en Pesos Mexicanos (MXN). Se requiere 50% de anticipo (${formatMXN(calc.totalCliente * 0.5)}) para apartar fecha._`;
      } else {
        if (calc.retencionISR > 0) texto += `• Retención ISR RESICO (1.25%): -${formatMXN(calc.retencionISR)} MXN\n`;
        if (calc.ajusteRedondeo > 0) texto += `• Redondeo: ${formatMXN(calc.ajusteRedondeo)} MXN\n`;
        texto += `• *TOTAL: ${formatMXN(calc.totalCliente)} MXN*\n\n`;
        texto += `_IVA no incluido; añadirlo si corresponde a tu situación fiscal. Se requiere 50% de anticipo para apartar fecha._`;
      }
      return texto;
    }
