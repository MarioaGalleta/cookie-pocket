/* Utilidades generales: registro, formato de moneda, escape y avisos. */
function logWarn(err) { if (window.console) console.warn("[CookiePocket]", err); }

let _lastStorageWarn = 0;
function warnStorageFull(err) {
  const now = Date.now();
  if (now - _lastStorageWarn < 30000) return;
  _lastStorageWarn = now;
  const quota = err && (err.name === "QuotaExceededError" || err.code === 22);
  notifyToast(quota
    ? "Almacenamiento lleno: los últimos cambios no se guardaron. Libera espacio (fotos o archivos pesados)."
    : "No se pudo guardar. Revisa que el navegador permita almacenamiento.", "warn");
}

/* Argumento seguro para handlers inline: onclick="fn(${jsArg(valor)})" */
function jsArg(v) { return escapeAttr(JSON.stringify(String(v == null ? "" : v))); }

function formatMXN(val) {
      return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(Number(val) || 0);
    }

    function formatMXNShort(val) {
      return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(Number(val) || 0);
    }

    function escapeAttr(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function notifyToast(msg, tone = "info", action) {
      const root = document.getElementById("toast-root");
      if (!root) return;
      const item = document.createElement("div");
      const styleMap = {
        success: "bg-emerald-600/95 text-white border-emerald-300/40",
        warn: "bg-amber-500/95 text-slate-950 border-amber-200/60",
        info: "bg-slate-900/95 text-white border-white/20"
      };
      item.className = `pointer-events-auto px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl text-xs sm:text-sm font-semibold transition-all duration-300 ${styleMap[tone] || styleMap.info}`;
      item.textContent = msg;
      if (action && action.fn) {
        const b = document.createElement("b"); b.textContent = " · " + (action.label || "Ver"); b.style.textDecoration = "underline";
        item.appendChild(b); item.style.cursor = "pointer"; item.onclick = () => { item.remove(); action.fn(); };
      }
      root.appendChild(item);
      setTimeout(() => {
        item.style.opacity = "0";
        setTimeout(() => item.remove(), 280);
      }, action ? 5200 : 2600);
    }
function parseMoney(v){ var n=parseFloat(String(v==null?"":v).replace(/[^0-9.\-]/g,"")); return isNaN(n)?0:n; }
