/* Estado global, persistencia en localStorage y navegación. */
const STORE_KEY = "cookie_pocket_cotizar_v1";
const AppState = { data: null, overlayView: null, recorridoActivo: false, cotizarAbiertos: {}, tarifasContexto: "owner", activeTab: "cotizar", orderFilter: "activo", searchText: "", selectedOrderId: null };
function recorridoStep() { return null; }
function defaultQuoteConfig() { return {
          tab: "cotizador", // cotizador | tarifas | servicios | paquetes
          recorridoVersion: 4,
          projectName: "",
          deliverables: "",
          tarifaHora: 300,
          horasProd: 2,
          horasEdit: 2,
          horasTraslado: 2,
          desgasteEquipo: 500,
          suscripcionesProyecto: 0,
          personalCantidad: 1,
          personalHoras: 0,
          personalTarifaHora: 0,
          equipoProveedor: "yo",
          margenGanancia: 10,
          isrResico: 0,
          isResico: false,
          incluirIVA: false,
          esPersonaMoral: false,
          paymentMethod: "Transferencia SPEI",
          applyCommission35: false,
          commissionPercent: 3.5,
          // Tarifas base para calcular hora real y desgaste diario
          baseSueldo: 15000,
          baseDias: 20,
          baseHorasDia: 3,
          baseGastosFijos: 1000,
          eqPorcentaje: 0.5,
          tarifasItems: [
            { id: "ti-1", name: "Ingreso mensual objetivo", amount: 15000, locked: false },
            { id: "ti-2", name: "Gastos fijos mensuales", amount: 1000, locked: false }
          ],
          equipoItems: [
            { id: "eq-1", name: "Cámara(s)", amount: 35000, locked: false },
            { id: "eq-2", name: "Lentes", amount: 25000, locked: false },
            { id: "eq-3", name: "Luces y Audio", amount: 15000, locked: false },
            { id: "eq-4", name: "PC / Mac Edición", amount: 25000, locked: false }
          ],
          // Conceptos adicionales unitarios (ej. Impresiones 4x6 a $2.50, USB, etc.)
          conceptosExtra: [
            { id: "ce-1", name: "Impresiones 4×6\" (papel lustre)", qty: 20, unitPrice: 2.50, selected: false },
            { id: "ce-2", name: "Sobre / caja de entrega personalizada", qty: 1, unitPrice: 35.00, selected: false }
          ],
          services1x1: [
            { id: "s1", name: "Sesión Fotográfica Individual (1 hr)", priceMXN: 1200, desc: "10 fotos editadas en alta resolución" },
            { id: "s2", name: "Reel / Video Corto Vertical (1 pieza)", priceMXN: 1200, desc: "Grabación + edición sencilla" }
          ],
          packages: [
            { id: "p1", name: "Sesión para redes", priceMXN: 2500, desc: "2 hrs sesión + 15 fotos editadas; traslado según zona" },
            { id: "p2", name: "Contenido para redes", priceMXN: 4500, desc: "3 hrs sesión + 30 fotos editadas + 1 reel sencillo" }
          ],
          savedQuotes: []
        }; }
function saveStorage() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ profile: AppState.data.profile, quoteConfig: AppState.data.quoteConfig, orders: AppState.data.orders, seq: AppState.data.seq })); Sync.cambio(); }
  catch (e) { logWarn(e); warnStorageFull(e); }
}
function loadData() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e) { logWarn(e); }
  const old = s && s.brandName ? { brandName: s.brandName } : {};
  const pr = Object.assign({ bankName: "", clabe: "", holder: "" }, (s && s.profile) || old); pr.brandName = "Mario Pocket";
  AppState.data = { profile: pr, quoteConfig: (s && s.quoteConfig) || defaultQuoteConfig(), orders: (s && s.orders) || [], seq: (s && s.seq) || 0 };
  ensureQuoteConfigDefaults(AppState.data.quoteConfig);
}
function goOverlay(v) { AppState.overlayView = v; render(); window.scrollTo(0, 0); }
function goBack() { AppState.overlayView = null; render(); window.scrollTo(0, 0); }
function setProfile(k, v) { AppState.data.profile[k] = v; saveStorage(); }

/* Cada cotización necesita nombre de cotización o proyecto */
function requireName() {
  const q = AppState.data.quoteConfig;
  if ((q.projectName || "").trim()) return true;
  q.tab = "cotizador"; AppState.overlayView = null; render();
  const el = document.getElementById("cp-proj-name");
  if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { logWarn(e); } el.focus(); }
  notifyToast("Ponle un nombre a la cotización o proyecto para continuar", "warn");
  return false;
}
