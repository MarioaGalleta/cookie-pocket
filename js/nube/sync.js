/* Sincronización con Firebase: sesión, subida y descarga de datos. */
const SYNC_KEY = "cookie_pocket_sync";
const COPIA_KEY = "cookie_pocket_copia_previa";

const Sync = {
  activo: false, user: null, estado: "", db: null, auth: null,
  ref: null, off: null, timer: null, ocupado: false, pendienteRender: false,

  meta() { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } },
  setMeta(m) { try { localStorage.setItem(SYNC_KEY, JSON.stringify(m)); } catch (e) { logWarn(e); } },

  iniciar() {
    if (!window.FIREBASE_CONFIG || !window.firebase) return;
    firebase.initializeApp(window.FIREBASE_CONFIG);
    this.auth = firebase.auth();
    this.db = firebase.firestore();
    this.activo = true;
    this.auth.onAuthStateChanged(u => this.sesion(u));
    window.addEventListener("online", () => this.subir());
    document.addEventListener("focusout", () => setTimeout(() => { if (this.pendienteRender) this.pintar(); }, 100));
  },

  sesion(user) {
    if (this.off) this.off();
    clearTimeout(this.timer);
    this.off = null; this.user = user; this.ref = null;
    if (!user) { this.marcar("Sin sesión"); return; }
    this.ref = this.db.collection("usuarios").doc(user.uid);
    this.marcar("Conectando…");
    this.off = this.ref.onSnapshot(
      { includeMetadataChanges: true },
      snap => this.recibir(snap),
      err => { logWarn(err); this.marcar("Sin permiso o sin conexión"); });
  },

  recibir(snap) {
    // Solo se confía en lo que confirma el servidor.
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    const m = this.meta(), uid = this.user.uid;
    if (!snap.exists) {
      // Cuenta nueva. Nunca se suben los datos de otra cuenta.
      if (m.uid && m.uid !== uid) { this.guardarCopia(); localStorage.removeItem(STORE_KEY); loadData(); this.pintar(); }
      this.setMeta({ uid, rev: 0, dirty: true });
      this.subir();
      return;
    }
    const nube = snap.data();
    if (m.uid === uid && m.rev === nube.rev) {
      if (m.dirty) this.subir(); else this.marcar("Sincronizado");
      return;
    }
    this.aplicar(nube);
  },

  aplicar(nube) {
    const m = this.meta(), local = localStorage.getItem(STORE_KEY);
    const conflicto = local && local !== nube.json && (m.uid !== this.user.uid || m.dirty);
    if (conflicto) this.guardarCopia();
    try { localStorage.setItem(STORE_KEY, nube.json); } catch (e) { warnStorageFull(e); return; }
    this.setMeta({ uid: this.user.uid, rev: nube.rev, dirty: false });
    loadData();
    this.pintar();
    this.marcar("Sincronizado");
    if (conflicto) notifyToast("Se cargaron los datos de la nube. Los que había aquí quedaron como copia en Cuenta.", "warn");
  },

  guardarCopia() {
    const local = localStorage.getItem(STORE_KEY);
    if (local) { try { localStorage.setItem(COPIA_KEY, local); } catch (e) { warnStorageFull(e); } }
  },

  cambio() {
    if (!this.activo) return;
    const m = this.meta();
    this.setMeta(Object.assign(m, { dirty: true, n: (m.n || 0) + 1 }));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.subir(), 1200);
  },

  async subir() {
    const m = this.meta();
    if (!this.user || !m.dirty || m.uid !== this.user.uid || this.ocupado) return;
    const json = localStorage.getItem(STORE_KEY) || JSON.stringify(AppState.data);
    const ref = this.ref;
    this.ocupado = true; this.marcar("Guardando…");
    try {
      // Solo escribe si nadie cambió la nube desde la última vez.
      const res = await this.db.runTransaction(async tx => {
        const s = await tx.get(ref);
        if (s.exists && s.data().rev !== m.rev) return { otro: s.data() };
        const rev = (m.rev || 0) + 1;
        tx.set(ref, { json, rev, updatedAt: new Date().toISOString() });
        return { rev };
      });
      this.ocupado = false;
      if (ref !== this.ref) return;
      if (res.otro) { this.aplicar(res.otro); return; }
      const ahora = this.meta(), masCambios = ahora.n !== m.n;
      this.setMeta(Object.assign(ahora, { rev: res.rev, dirty: masCambios }));
      if (masCambios) this.subir(); else this.marcar("Sincronizado");
    } catch (e) {
      this.ocupado = false; logWarn(e);
      this.marcar("Pendiente de subir (revisa tu conexión)");
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.subir(), 15000);
    }
  },

  pintar() {
    const a = document.activeElement;
    if (a && a.matches && a.matches("input, textarea, select")) { this.pendienteRender = true; return; }
    this.pendienteRender = false;
    render();
  },

  marcar(texto) {
    this.estado = texto;
    const el = document.getElementById("sync-estado");
    if (el) el.textContent = texto;
    if (AppState.data && AppState.activeTab === "cuenta") this.pintar();
  },

  async entrar() {
    const correo = document.getElementById("sync-correo").value.trim();
    const clave = document.getElementById("sync-clave").value;
    if (!correo || !clave) return notifyToast("Escribe tu correo y contraseña", "warn");
    try { await this.auth.signInWithEmailAndPassword(correo, clave); document.activeElement.blur(); this.pintar(); }
    catch (e) { logWarn(e); notifyToast("No se pudo entrar: revisa correo, contraseña e internet", "warn"); }
  },

  salir() { this.auth.signOut(); }
};
