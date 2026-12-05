/* Generación de PDF. */
async function savePdf(doc, fname) {
  let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; } catch (e) { logWarn(e); }
  if (dl) { try { await dl.save({ filename: fname, data: doc.output("blob") }); } catch (err) { if (!err || err.code !== "declined") notifyToast("No se pudo guardar el PDF", "warn"); return; } }
  else doc.save(fname);
  notifyToast("PDF listo: " + fname, "success");
}
async function quotePDF(kind, oid) { return oid ? usingOrderCfg(oid, () => quotePDFCore(kind, oid)) : quotePDFCore(kind, null); }
async function quotePDFCore(kind, oid) {
  if (!requireName()) return;
  if (!window.jspdf) return notifyToast("No se pudo cargar el generador de PDF", "warn");
  const p = AppState.data.profile, q = AppState.data.quoteConfig, c = getQuoteProMetrics(), M = formatMXN, interno = kind === "mio";
  const T = s => String(s == null ? "" : s).replace(/[−–]/g, "-").replace(/[“”]/g, '"').replace(/’/g, "'");
  const doc = new window.jspdf.jsPDF({ unit: "mm", format: "letter" });
  const PW = 216, PH = 279, TW = PW, X0 = 0, X1 = PW, PAD = 18, IW = TW - PAD * 2, TOP = 18, BOT = PH - 14;
  const BG = [5, 5, 6], GRAY = [241, 241, 241], INK = [17, 17, 17], MUTE = [90, 90, 90];
  const font = (sz, bold, col) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(sz); doc.setTextColor(...(col || INK)); };
  const paintBg = () => { doc.setFillColor(...GRAY); doc.rect(0, 0, PW, PH, "F"); };
  const now = new Date(), day = String(now.getDate()), mon = now.toLocaleString("es-MX", { month: "short" }).replace(".", "").toUpperCase();
  const O = oid ? ordenPorId(oid) : null, brand = T(brandOf(p)), tid = O ? "PED-" + O.id : "MP-" + Date.now().toString().slice(-8);
  const dash = on => doc.setLineDashPattern(on ? [0.5, 0.7] : [], 0);
  // Logo de la app (diafragma): círculo con 6 aspas; las rendijas toman el color "paper" del fondo
  const logo = (cx, cy, r, ink, paper) => {
    const k = r / 48, pts = [];
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; pts.push([15 * Math.cos(a), 15 * Math.sin(a)]); }
    doc.setFillColor(...ink); doc.circle(cx, cy, r, "F");
    doc.setDrawColor(...paper); doc.setLineWidth(5 * k);
    pts.forEach((v, i) => {
      const n = pts[(i + 1) % 6], dx = v[0] - n[0], dy = v[1] - n[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
      const pd = v[0] * ux + v[1] * uy, t = -pd + Math.sqrt(pd * pd - (v[0] * v[0] + v[1] * v[1] - 48 * 48));
      doc.line(cx + v[0] * k, cy + v[1] * k, cx + (v[0] + ux * t) * k, cy + (v[1] + uy * t) * k);
    });
    doc.setFillColor(...paper);
    doc.lines(pts.slice(1).map((v, i) => [(v[0] - pts[i][0]) * k, (v[1] - pts[i][1]) * k]).concat([[(pts[0][0] - pts[5][0]) * k, (pts[0][1] - pts[5][1]) * k]]), cx + pts[0][0] * k, cy + pts[0][1] * k, [1, 1], "F", true);
  };
  // ---------- tarjeta superior (degradado pastel) ----------
  const STOPS = [[0, [185, 215, 255]], [.32, [228, 200, 255]], [.58, [198, 244, 226]], [.8, [255, 241, 193]], [1, [255, 207, 228]]];
  const gradAt = t => { for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { const a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]); return a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k)); } return STOPS[4][1]; };
  const inset = (d, r) => d >= r ? 0 : r - Math.sqrt(r * r - (r - d) * (r - d));
  font(34, true);
  const titleLines = doc.splitTextToSize(T(q.projectName || "Cotización").toUpperCase(), IW), th = titleLines.length * 14, cardH = th + 63;
  const strips = (y0, h, rb) => {
    for (let x = 0; x < TW; x += 0.5) {
      const d = Math.min(x + 0.25, TW - x - 0.25), ib = rb ? inset(d, rb) : 0;
      doc.setFillColor(...gradAt((x + 0.25) / TW)); doc.rect(X0 + x, y0, 0.65, h - ib, "F");
    }
  };
  const drawTop = y0 => {
    strips(y0, cardH, 8);
    logo(X0 + TW / 2, y0 + 17, 5, INK, gradAt(0.5));
    font(7.5, true); doc.text(brand + " · " + now.getFullYear(), X0 + TW / 2, y0 + 29, { align: "center" });
    font(34, true); titleLines.forEach((l, i) => doc.text(l, X0 + TW / 2, y0 + 47 + i * 14, { align: "center" }));
    const ty = y0 + 38 + th;
    font(11, true); doc.text(interno ? "+ TICKET INTERNO +" : "+ COTIZACIÓN +", X0 + TW / 2, ty + 6, { align: "center" });
    doc.setDrawColor(...INK); doc.setLineWidth(0.4); doc.line(X0 + PAD, ty + 11, X1 - PAD, ty + 11);
    font(7.5, true); doc.text(brand + " · FOTO Y VIDEO", X0 + TW / 2, ty + 17, { align: "center" });
  };
  // ---------- contenido del talón ----------
  const items = [];
  const gap = h => items.push({ h, draw() { } });
  const rule = () => items.push({ h: 5, draw(y) { doc.setDrawColor(...INK); doc.setLineWidth(0.4); doc.line(X0 + PAD, y + 2, X1 - PAD, y + 2); } });
  const nameBlock = (name, lab, val) => {
    font(13, true); const nl = doc.splitTextToSize(T(name).toUpperCase(), IW - 34), h = Math.max(24, 15 + nl.length * 5.6);
    items.push({ h, draw(y) {
      doc.setFillColor(...INK); doc.rect(X0 + PAD, y + 1, 2.8, 2.8, "F");
      font(13, true); nl.forEach((l, i) => doc.text(l, X0 + PAD, y + 9 + i * 5.6));
      const ly = y + 11 + nl.length * 5.6; font(6, true, MUTE); doc.text(T(lab).toUpperCase(), X0 + PAD, ly);
      font(11, true); doc.text(T(val), X0 + PAD, ly + 5);
      const rx = X1 - PAD; dash(true); doc.setDrawColor(...INK); doc.setLineWidth(0.4); doc.line(rx - 26, y + 1, rx - 26, y + 19); dash(false);
      font(28, true); doc.text(day, rx, y + 10, { align: "right" }); font(12, true); doc.text(mon, rx, y + 17, { align: "right" });
    } });
  };
  const hero = (lab, val) => items.push({ h: 24, draw(y) {
    font(6.5, true, MUTE); doc.text(T(lab).toUpperCase(), X0 + PAD, y + 4);
    font(32, true); doc.text(T(val), X0 + PAD, y + 15); const w = doc.getTextWidth(T(val));
    font(11, true); doc.text("MXN", X0 + PAD + w + 2, y + 15);
  } });
  const grid = cells => { for (let i = 0; i < cells.length; i += 2) {
    const pair = cells.slice(i, i + 2);
    items.push({ h: 16, draw(y) { pair.forEach((cl, k) => {
      const x = X0 + PAD + k * (IW / 2 + 2); font(6, true, MUTE); doc.text(T(cl[0]).toUpperCase(), x, y + 3);
      font(15, true); if (doc.getTextWidth(T(cl[1])) > IW / 2 - 3) font(11.5, true); doc.text(T(cl[1]), x, y + 10);
    }); } });
  } };
  const head = t => items.push({ h: 9, keep: true, draw(y) { font(6.5, true, MUTE); doc.text(T(t).toUpperCase(), X0 + PAD, y + 6); } });
  const rowItem = (a, b, fl) => {
    const sub = fl === "sub", mute = fl === "mute", stack = String(b).length > 60, lh = 3.7;
    font(8.2, sub); const al = doc.splitTextToSize(T(a), stack ? IW : IW * 0.6);
    font(8.2, true); const bl = doc.splitTextToSize(T(b), stack ? IW : IW * 0.38);
    const n = stack ? al.length + bl.length : Math.max(al.length, bl.length), h = n * lh + 1.8 + (sub ? 2 : 0);
    items.push({ h, draw(y) {
      let yy = y + 3 + (sub ? 2 : 0);
      if (sub) { dash(true); doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.line(X0 + PAD, y + 0.8, X1 - PAD, y + 0.8); dash(false); }
      font(8.2, sub, mute ? [150, 150, 150] : (sub ? INK : [51, 51, 51])); al.forEach((l, i) => doc.text(l, X0 + PAD, yy + i * lh));
      font(8.2, true, mute ? [150, 150, 150] : INK);
      if (stack) bl.forEach((l, i) => doc.text(l, X0 + PAD, yy + (al.length + i) * lh)); else bl.forEach((l, i) => doc.text(l, X1 - PAD, yy + i * lh, { align: "right" }));
    } });
  };
  const note = t => { font(6.5, false, MUTE); const ls = doc.splitTextToSize(T(t), IW); items.push({ h: ls.length * 3 + 3, draw(y) { font(6.5, false, MUTE); ls.forEach((l, i) => doc.text(l, X0 + PAD, y + 3 + i * 3)); } }); };
  const footer = txt => items.push({ h: 24, draw(y) {
    doc.setDrawColor(...INK); doc.setLineWidth(0.4); doc.line(X0 + PAD, y + 1, X1 - PAD, y + 1);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 12; k++) { doc.setFillColor(...((r + k) % 2 ? [255, 255, 255] : INK)); doc.rect(X0 + PAD + k * 1.7, y + 5 + r * 1.7, 1.7, 1.7, "F"); }
    font(5.8, true); doc.splitTextToSize(T(txt), IW - 20).forEach((l, i) => doc.text(l, X0 + PAD, y + 12.5 + i * 2.6));
    font(5.8, false, MUTE); doc.text(tid, X0 + PAD, y + 18.5);
    logo(X1 - PAD - 6, y + 11, 6, INK, GRAY);
  } });

  const incluye = (q.entregablesItems || []).filter(i => (i.name || "").trim());
  const clausulasPdf = () => {
    const cl = clausulasActivas(); if (!cl.length) return;
    head("Cláusulas");
    cl.forEach((c, k) => { font(8.2, false, [51, 51, 51]); const ls = doc.splitTextToSize(T((k + 1) + ". " + c.text.trim()), IW);
      items.push({ h: ls.length * 3.7 + 2, draw(y) { font(8.2, false, [51, 51, 51]); ls.forEach((l, i) => doc.text(l, X0 + PAD, y + 3 + i * 3.7)); } }); });
  };
  const detalle = () => {
    rowItem("Entregables", q.deliverables || "Por definir");
    rowItem("Uso", q.usoComercial && Number(q.usoComercialPct) > 0 ? "Personal y comercial" : "Personal");
    if (incluye.length) { head("Incluye"); incluye.forEach(i => rowItem(i.name, i.note || "")); head("Pago"); }
    if (q.metodoPago !== "Solo cotización") { rowItem("Método de pago", q.metodoPago || "—"); payLines().forEach(l => rowItem(l[0], l[1])); }
  };
  if (interno) {
    nameBlock("Cotización interna", "Uso", "Interno"); rule();
    grid([["Total cliente", M(c.totalCliente)], ["Neta libre", M(c.gananciaNeta)]]); rule();
    head("Detalle"); detalle();
    quoteDesglose().forEach(s => { head(s.title); s.rows.forEach(r => rowItem(r[0], r[1], r[2])); });
    clausulasPdf(); gap(4); footer("DOCUMENTO INTERNO · NO COMPARTIR");
  } else {
    nameBlock((O && O.clientName) || "Cotización", "Vigencia", "7 días"); rule();
    hero("Total a pagar", M(c.totalCliente));
    grid([["Anticipo 50%", M(c.totalCliente * 0.5)]].concat(O && (O.pagos || []).length ? [["Pagado", M(pagadoPedido(O))], ["Pendiente", M(Math.max(0, r2(c.totalCliente - pagadoPedido(O))))]] : [])); rule();
    detalle(); clausulasPdf(); gap(3);
    note("Precios en pesos mexicanos (MXN). Cotización vigente 7 días.");
    gap(3); footer("¡GRACIAS POR CONFIAR EN " + brand.toUpperCase() + "!");
  }
  // ---------- paginado ----------
  const stubTop1 = cardH + 8, pages = []; let cur = [], used = 0, avail = BOT - stubTop1;
  items.forEach((it, i) => {
    const need = it.h + (it.keep && items[i + 1] ? items[i + 1].h : 0);
    if (used + need > avail && cur.length) { pages.push({ list: cur, used }); cur = []; used = 0; avail = BOT - TOP; }
    cur.push(it); used += it.h;
  });
  pages.push({ list: cur, used });
  paintBg(); drawTop(0);
  pages.forEach((pg, k) => {
    if (k > 0) { doc.addPage(); paintBg(); strips(0, 8, 0); }
    let y = k === 0 ? stubTop1 : TOP; pg.list.forEach(it => { it.draw(y); y += it.h; });
  });
  const slug = String(q.projectName).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "cotizacion";
  await savePdf(doc, (interno ? "Cotizacion-interna-" : "Cotizacion-") + slug + ".pdf");
}
