/* =======================================================================
   Storage layer.
   Two modes, decided at runtime by js/config.js:
     supabase  — a real Postgres database, shared by everyone on the plant
     local     — this browser only, used when no database is configured
   The app above this file never needs to know which one is running.
   ======================================================================= */
(function () {
  const CFG = window.SWATCHAM_CONFIG || {};
  const LOCAL_KEY = 'swatcham-plant-v2';

  /* ---- table shapes: js object <-> database row ---- */
  const TABLES = {
    stages: {
      key: 'stages',
      toRow: o => ({ id: o.id, name: o.name, note: o.note || '', ord: o.order }),
      toObj: r => ({ id: r.id, name: r.name, note: r.note || '', order: r.ord })
    },
    machines: {
      key: 'machines',
      toRow: o => ({
        id: o.id, tag: o.tag, name: o.name, stage: o.stage || null, zone: o.zone,
        line: o.line, detail: o.detail || '', status: o.status, notes: o.notes || '',
        x: Math.round(o.x), y: Math.round(o.y)
      }),
      toObj: r => ({
        id: r.id, tag: r.tag, name: r.name, stage: r.stage || '', zone: r.zone,
        line: r.line, detail: r.detail || '', status: r.status, notes: r.notes || '',
        x: r.x, y: r.y
      })
    },
    cameras: {
      key: 'cameras',
      toRow: o => ({
        id: o.id, tag: o.tag, name: o.name, model: o.model || '',
        machine: o.machine || null, stage: o.stage || null, zone: o.zone,
        purpose: o.purpose || '', status: o.status, dir: Math.round(o.dir || 0),
        x: Math.round(o.x), y: Math.round(o.y), notes: o.notes || ''
      }),
      toObj: r => ({
        id: r.id, tag: r.tag, name: r.name, model: r.model || '',
        machine: r.machine || '', stage: r.stage || '', zone: r.zone,
        purpose: r.purpose || '', status: r.status, dir: r.dir || 0,
        x: r.x, y: r.y, notes: r.notes || ''
      })
    },
    tasks: {
      key: 'tasks',
      toRow: o => ({
        id: o.id, title: o.title, detail: o.detail || '', type: o.type, pri: o.pri,
        stage: o.stage || null, status: o.status, owner: o.owner || '', created: o.created
      }),
      toObj: r => ({
        id: r.id, title: r.title, detail: r.detail || '', type: r.type, pri: r.pri,
        stage: r.stage || '', status: r.status, owner: r.owner || '', created: r.created
      })
    },
    roles: {
      key: 'roles',
      toRow: o => ({ id: o.id, name: o.name, line: o.line || '', note: o.note || '' }),
      toObj: r => ({ id: r.id, name: r.name, line: r.line || '', note: r.note || '' })
    },
    assignments: {
      key: 'assignments',
      toRow: o => ({
        id: o.id, person: o.person, role: o.role || null, day: o.day, shift: o.shift,
        line: o.line || '', status: o.status, notes: o.notes || ''
      }),
      toObj: r => ({
        id: r.id, person: r.person, role: r.role || '', day: r.day, shift: r.shift,
        line: r.line || '', status: r.status, notes: r.notes || ''
      })
    }
  };
  // Written parent-first, deleted child-first, so foreign keys stay happy.
  const WRITE_ORDER = ['stages', 'machines', 'cameras', 'tasks', 'roles', 'assignments'];
  // Kept only in this browser's local storage, never in the deployed bundle
  // (unlike the anon key) — that's what makes it worth having.
  const TOKEN_KEY = 'swatcham-plant-token';

  const DB = {
    mode: 'local',
    requireAuth: false,
    client: null,
    session: null,
    token: '',
    _url: '', _key: '',
    _known: {},          // ids last seen in the database, to work out deletions

    async init() {
      this.requireAuth = !!CFG.requireAuth;
      this._url = (CFG.supabaseUrl || '').trim();
      this._key = (CFG.supabaseAnonKey || '').trim();
      if (!this._url || !this._key || this._url.indexOf('YOUR-') === 0 || !window.supabase) {
        this.mode = 'local';
        return this.mode;
      }
      this.token = localStorage.getItem(TOKEN_KEY) || '';
      this._makeClient();
      this.mode = 'supabase';
      const { data } = await this.client.auth.getSession();
      this.session = data.session || null;
      return this.mode;
    },

    _makeClient() {
      this.client = window.supabase.createClient(this._url, this._key, {
        auth: { persistSession: true, autoRefreshToken: true },
        global: { headers: this.token ? { 'x-plant-token': this.token } : {} }
      });
    },

    /* ---------------- shared access token ---------------- */
    hasToken() { return !!this.token; },
    async checkAccess() {
      if (!this.token) return false;
      try {
        const { data, error } = await this.client.rpc('check_plant_access');
        return !error && data === true;
      } catch (e) { return false; }
    },
    async trySetToken(candidate) {
      const prev = this.token;
      this.token = (candidate || '').trim();
      this._makeClient();
      const ok = await this.checkAccess();
      if (!ok) {
        this.token = prev;
        this._makeClient();
        throw new Error('That access token was not accepted.');
      }
      localStorage.setItem(TOKEN_KEY, this.token);
      return true;
    },
    forgetToken() {
      this.token = '';
      localStorage.removeItem(TOKEN_KEY);
      this._makeClient();
    },

    async signIn(email, password) {
      const { data, error } = await this.client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      this.session = data.session;
      return this.session;
    },
    async signOut() {
      if (this.client) await this.client.auth.signOut();
      this.session = null;
    },
    who() {
      return this.session && this.session.user ? this.session.user.email : '';
    },

    /* ---------------- read ---------------- */
    async loadAll() {
      if (this.mode === 'local') {
        const raw = localStorage.getItem(LOCAL_KEY);
        return raw ? JSON.parse(raw) : null;
      }
      const out = { pestFlags: {}, rev: 1 };
      for (const t of WRITE_ORDER) {
        const { data, error } = await this.client.from(t).select('*');
        if (error) throw error;
        out[t] = data.map(TABLES[t].toObj);
        this._known[t] = new Set(data.map(r => r.id));
      }
      const flags = await this.client.from('pest_flags').select('*');
      if (flags.error) throw flags.error;
      flags.data.forEach(r => { if (r.flagged) out.pestFlags[r.id] = true; });
      this._known.pest_flags = new Set(flags.data.map(r => r.id));

      out.stages.sort((a, b) => a.order - b.order);
      const meta = await this.client.from('plant_meta').select('*').eq('id', 1).maybeSingle();
      if (!meta.error && meta.data) out.rev = meta.data.rev || 1;

      return out.stages.length ? out : null;   // nothing there yet -> let the app seed it
    },

    /* ---------------- write ---------------- */
    async saveAll(state) {
      if (this.mode === 'local') {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
        return;
      }
      // 1. upsert everything, parents first
      for (const t of WRITE_ORDER) {
        const rows = (state[t] || []).map(TABLES[t].toRow);
        if (rows.length) {
          const { error } = await this.client.from(t).upsert(rows);
          if (error) throw error;
        }
      }
      const flagRows = Object.keys(state.pestFlags || {}).map(id => ({ id, flagged: !!state.pestFlags[id] }));
      if (flagRows.length) {
        const { error } = await this.client.from('pest_flags').upsert(flagRows);
        if (error) throw error;
      }

      // 2. remove rows deleted in the browser, children first
      for (const t of [...WRITE_ORDER].reverse()) {
        const live = new Set((state[t] || []).map(o => o.id));
        const gone = [...(this._known[t] || [])].filter(id => !live.has(id));
        if (gone.length) {
          const { error } = await this.client.from(t).delete().in('id', gone);
          if (error) throw error;
        }
        this._known[t] = live;
      }
      this._known.pest_flags = new Set(flagRows.map(r => r.id));

      await this.client.from('plant_meta').upsert({
        id: 1, rev: state.rev || 1, updated_at: new Date().toISOString(),
        updated_by: this.who() || 'anonymous'
      });
    }
  };

  window.DB = DB;
})();
