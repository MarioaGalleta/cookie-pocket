/* Diálogos propios (formulario y confirmación). */
function _dialogShell(inner) {
  const ov = document.createElement("div");
  ov.className = "cp-dialog fixed inset-0 flex items-center justify-center p-4";
  ov.style.cssText = "z-index:10000;background:rgba(0,0,0,.55);";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.innerHTML = inner;
  return ov;
}
function _dialogRun(ov, build) {
  return new Promise(resolve => {
    const prev = document.activeElement;
    const close = val => {
      document.removeEventListener("keydown", onKey, true);
      ov.remove();
      if (prev && prev.focus) { try { prev.focus(); } catch (e) { logWarn(e); } }
      resolve(val);
    };
    const onKey = ev => { if (ev.key === "Escape") { ev.preventDefault(); close(null); } };
    document.addEventListener("keydown", onKey, true);
    ov.addEventListener("mousedown", ev => { if (ev.target === ov) close(null); });
    document.body.appendChild(ov);
    build(close);
  });
}

function _fieldHTML(f, i) {
  const cls = "w-full p-3 rounded-2xl glass-card text-sm font-semibold", id = "cp-f" + i;
  if (f.type === "textarea") return `<textarea id="${id}" rows="${f.rows || 4}" maxlength="${f.max || 2000}" placeholder="${escapeAttr(f.placeholder || "")}" class="${cls}">${escapeAttr(f.value ?? "")}</textarea>`;
  if (f.type === "select") return `<select id="${id}" class="${cls}">${(f.options || []).map(o => `<option value="${escapeAttr(o.value)}">${escapeAttr(o.label)}</option>`).join("")}</select>`;
  return `<input id="${id}" type="${f.type === "number" || f.type === "password" ? f.type : "text"}" ${f.type === "number" ? 'inputmode="decimal" step="any"' : ""} value="${escapeAttr(f.value ?? "")}" class="${cls}" />`;
}

/* uiForm(titulo, [{name,label,value,type}]) -> Promise<{name: valor} | null> */
function uiForm(title, fields, okLabel) {
  const inputs = fields.map((f, i) => `
    <div>
      ${f.label ? `<label class="text-xs opacity-70 block mb-1" for="cp-f${i}">${escapeAttr(f.label)}</label>` : ""}
      ${_fieldHTML(f, i)}
    </div>`).join("");
  const ov = _dialogShell(`
    <form class="glass-panel w-full max-w-sm rounded-4xl p-5 space-y-4">
      <h3 class="text-base font-extrabold">${escapeAttr(title)}</h3>
      ${inputs}
      <div class="flex gap-2 justify-end">
        <button type="button" data-x="cancel" class="px-4 py-2.5 rounded-2xl glass-card text-sm font-bold">Cancelar</button>
        <button type="submit" class="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-sm font-extrabold">${escapeAttr(okLabel || "Aceptar")}</button>
      </div>
    </form>`);
  return _dialogRun(ov, close => {
    ov.querySelector('[data-x="cancel"]').addEventListener("click", () => close(null));
    ov.querySelector("form").addEventListener("submit", ev => {
      ev.preventDefault();
      const out = {};
      fields.forEach((f, i) => { out[f.name] = ov.querySelector("#cp-f" + i).value; });
      close(out);
    });
    const first = ov.querySelector("input,textarea,select");
    if (first) { first.focus(); if (first.select) first.select(); }
  });
}

async function uiPrompt(message, def) {
  const r = await uiForm(message, [{ name: "v", value: def || "" }]);
  return r ? r.v : null;
}

/* uiConfirm(mensaje) -> Promise<boolean> */
function uiConfirm(message) {
  const ov = _dialogShell(`
    <div class="glass-panel w-full max-w-sm rounded-4xl p-5 space-y-4">
      <p class="text-sm font-semibold">${escapeAttr(message)}</p>
      <div class="flex gap-2 justify-end">
        <button type="button" data-x="no" class="px-4 py-2.5 rounded-2xl glass-card text-sm font-bold">Cancelar</button>
        <button type="button" data-x="yes" class="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-sm font-extrabold">Eliminar</button>
      </div>
    </div>`);
  return _dialogRun(ov, close => {
    ov.querySelector('[data-x="no"]').addEventListener("click", () => close(false));
    ov.querySelector('[data-x="yes"]').addEventListener("click", () => close(true));
    ov.querySelector('[data-x="no"]').focus();
  }).then(v => v === true);
}
