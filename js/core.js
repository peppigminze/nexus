/* =====================================================================
   NEXUS core — Konten, Sitzung, Netz-Speicher, Netz-Format
   Alles läuft im Browser (localStorage). Kein Server nötig.
   ===================================================================== */
(function () {
'use strict';

const CFG = Object.assign({
  // Konten mit diesen Namen bekommen das Claude-Chat-Netz automatisch.
  ownerAccounts: ['silvan', 'peppigminze'],
  sessionDays: 30
}, window.NX_CONFIG || {});

const P = 'nexus2.';
const ls = {
  get(k, d) { try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(P + k); } catch (e) {} },
  keys(prefix) { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(P + prefix)) out.push(k.slice(P.length)); } } catch (e) {} return out; }
};

/* ---------------- helpers ---------------- */
const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (v, max = 400) => (v == null ? '' : String(v)).slice(0, max);
const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');
/* Die fünf NEXUS-Farben (Magenta, Cyan, Lime, Orange, Violett) + Zwischentöne für mehr Sektoren */
const PALETTE = ['#ff2bd6', '#00f0ff', '#a8ff1a', '#ff8a1f', '#9d5cff', '#ffe14a', '#2b8cff', '#ff4d6d'];
/* Mint-Farben aus der ersten Version → NEXUS-Farben (Mint gehört peppigminze.com) */
const OLD2NEW = { '#3dffb5': '#ff2bd6', '#3cd7ff': '#00f0ff', '#b18cff': '#a8ff1a', '#ffc857': '#ff8a1f', '#ff6b8b': '#9d5cff', '#00f5a0': '#ffe14a', '#7aa2ff': '#2b8cff', '#ff9f5a': '#ff4d6d' };
const LEGACY = { gaming: '#ff2bd6', tools: '#00f0ff', schule: '#a8ff1a', arbeit: '#ff8a1f', zukunft: '#9d5cff' };

/* ---------------- Passwort-Hash (PBKDF2) ---------------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hashPw(pw, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), c => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  if (!crypto.subtle) throw new Error('Dieser Browser kann hier nicht sicher hashen (HTTPS oder localhost nötig).');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
  return { salt: b64(salt), hash: b64(bits) };
}

/* ---------------- Konten ---------------- */
const Auth = {
  accounts() { return ls.get('accounts', {}); },
  current() {
    const s = ls.get('session', null);
    if (!s || !s.user || s.exp < Date.now() || !this.accounts()[s.user]) return null;
    Nets.migrate(s.user);
    return Object.assign({ user: s.user }, this.accounts()[s.user]);
  },
  isOwner(user) { return CFG.ownerAccounts.includes(String(user || '').toLowerCase()); },
  async register(name, pw, display) {
    const user = String(name || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,24}$/.test(user)) throw new Error('Benutzername: 3–24 Zeichen, nur a–z, 0–9, Punkt, Strich.');
    if (String(pw || '').length < 6) throw new Error('Passwort: mindestens 6 Zeichen.');
    const acc = this.accounts();
    if (acc[user]) throw new Error('Diesen Benutzernamen gibt es auf diesem Gerät schon.');
    const h = await hashPw(pw);
    acc[user] = { display: str(display, 40).trim() || name.trim(), salt: h.salt, hash: h.hash, created: Date.now() };
    ls.set('accounts', acc);
    Nets.seed(user);
    this._start(user);
    return user;
  },
  async login(name, pw) {
    const user = String(name || '').trim().toLowerCase();
    const a = this.accounts()[user];
    if (!a) throw new Error('Benutzername oder Passwort stimmt nicht.');
    const h = await hashPw(pw, a.salt);
    if (h.hash !== a.hash) throw new Error('Benutzername oder Passwort stimmt nicht.');
    if (!Nets.list(user).length) Nets.seed(user);
    Nets.migrate(user);
    this._start(user);
    return user;
  },
  _start(user) { ls.set('session', { user, exp: Date.now() + CFG.sessionDays * 864e5 }); },
  logout() { ls.del('session'); },
  async changePassword(oldPw, newPw) {
    const me = this.current(); if (!me) throw new Error('Nicht angemeldet.');
    const h = await hashPw(oldPw, me.salt); if (h.hash !== me.hash) throw new Error('Altes Passwort stimmt nicht.');
    if (String(newPw || '').length < 6) throw new Error('Neues Passwort: mindestens 6 Zeichen.');
    const n = await hashPw(newPw); const acc = this.accounts();
    Object.assign(acc[me.user], { salt: n.salt, hash: n.hash }); ls.set('accounts', acc);
  },
  setDisplay(d) { const me = this.current(); if (!me) return; const acc = this.accounts(); acc[me.user].display = str(d, 40).trim() || me.user; ls.set('accounts', acc); },
  deleteAccount() {
    const me = this.current(); if (!me) return;
    ls.keys('u.' + me.user + '.').forEach(k => ls.del(k));
    const acc = this.accounts(); delete acc[me.user]; ls.set('accounts', acc); this.logout();
  },
  require(redirect = 'index.html') { const me = this.current(); if (!me) { location.replace(redirect); return null; } return me; }
};

/* ---------------- Netz-Format ---------------- */
const Model = {
  empty(name = 'Neues Netz', rootName = 'ICH') {
    return { format: 'nexus-net', version: 1, id: '', name, description: '',
      root: { name: rootName, sub: 'Zentrale Instanz', status: 'ONLINE', desc: '', tags: [] },
      sectors: [], nodes: [], links: [], github: { user: '', snapshot: null } };
  },
  starter(rootName = 'ICH') {
    const n = this.empty('Mein erstes Netz', rootName);
    n.description = 'Startpunkt: zwei Sektoren mit je einem Projekt. Alles frei anpassbar.';
    n.sectors = [
      { key: 'projekte', name: 'Projekte', color: '#ff2bd6', icon: 'code', sub: 'Sektor · Eigene Projekte', status: 'AKTIV', desc: 'Woran ich gerade baue.', tags: [] },
      { key: 'lernen', name: 'Lernen', color: '#00f0ff', icon: 'book', sub: 'Sektor · Wissen', status: 'LAUFEND', desc: 'Was ich lerne und üben will.', tags: [] }
    ];
    n.nodes = [
      { id: 'erstes-projekt', sector: 'projekte', name: 'ERSTES PROJEKT', sub: 'Idee → Prototyp', status: 'IN ARBEIT', icon: 'bolt', desc: 'Beschreibe hier dein Projekt.', tags: ['Idee'], repo: '' },
      { id: 'kurs', sector: 'lernen', name: 'KURS', sub: 'Aktuelles Thema', status: 'LAUFEND', icon: 'book', desc: 'Was du gerade lernst.', tags: [], repo: '' },
      { id: 'notizen', parent: 'kurs', name: 'NOTIZEN', sub: 'Satellit', status: '', desc: 'Satelliten hängen an einem Projekt.', tags: [] }
    ];
    n.links = [['erstes-projekt', 'kurs']];
    return n;
  },
  /* Bringt beliebige (importierte) Daten in ein sauberes, gültiges Netz. Gibt {net, warnings} zurück. */
  normalize(raw) {
    const w = [];
    if (!raw || typeof raw !== 'object') throw new Error('Keine gültigen Netz-Daten.');
    if (raw.format && raw.format !== 'nexus-net') throw new Error('Unbekanntes Format: ' + raw.format);
    const net = this.empty(str(raw.name, 60) || 'Importiertes Netz');
    net.description = str(raw.description, 400);
    const r = raw.root || {};
    Object.assign(net.root, { name: str(r.name, 24) || 'ICH', sub: str(r.sub, 60) || 'Zentrale Instanz', status: str(r.status, 24) || 'ONLINE', desc: str(r.desc, 800), tags: tagList(r.tags) });

    const keys = new Set();
    (Array.isArray(raw.sectors) ? raw.sectors : []).forEach((s, i) => {
      let k = slug(s.key || s.name) || 'sektor-' + (i + 1);
      while (keys.has(k)) k += '-2';
      keys.add(k);
      net.sectors.push({ key: k, name: str(s.name, 30) || k, label: str(s.label, 24), color: isHex(s.color) ? s.color.toLowerCase() : PALETTE[i % PALETTE.length],
        icon: str(s.icon, 30), sub: str(s.sub, 60), status: str(s.status, 24) || 'AKTIV', desc: str(s.desc, 800), tags: tagList(s.tags) });
    });
    if (net.sectors.length > 12) { w.push('Mehr als 12 Sektoren – nur die ersten 12 übernommen.'); net.sectors.length = 12; keys.clear(); net.sectors.forEach(s => keys.add(s.key)); }

    const ids = new Set(['core']), list = Array.isArray(raw.nodes) ? raw.nodes : [];
    const idMap = {}, idAt = [];
    list.forEach((n, i) => {
      let id = slug(n.id || n.name) || 'node-' + (i + 1);
      if (id.startsWith('cat-')) id = 'n-' + id;
      while (ids.has(id)) id += '-2';
      ids.add(id); idAt[i] = id; if (n.id != null && !(n.id in idMap)) idMap[n.id] = id;
    });
    const tops = new Set();
    list.forEach((n, i) => { if (!n.parent && keys.has(slug(n.sector))) tops.add(idAt[i]); });
    list.forEach((n, i) => {
      const id = idAt[i];
      const o = { id, name: str(n.name, 30) || id.toUpperCase(), sub: str(n.sub, 60), status: str(n.status, 24), icon: str(n.icon, 30), desc: str(n.desc, 1200), tags: tagList(n.tags) };
      const pid = n.parent ? (idMap[n.parent] || n.parent) : '';
      if (pid && tops.has(pid)) o.parent = pid;
      else if (keys.has(slug(n.sector))) { o.sector = slug(n.sector); o.repo = str(n.repo, 100).replace(/[^A-Za-z0-9._-]/g, ''); }
      else if (net.sectors.length) { o.sector = net.sectors[0].key; o.repo = ''; w.push(`„${o.name}“ hatte keinen gültigen Sektor/Parent → ${net.sectors[0].name}.`); }
      else { w.push(`„${o.name}“ übersprungen (es gibt noch keinen Sektor).`); return; }
      net.nodes.push(o);
    });
    if (net.nodes.length > 400) { w.push('Mehr als 400 Knoten – gekürzt.'); net.nodes.length = 400; }
    const valid = new Set(['core', ...net.sectors.map(s => 'cat-' + s.key), ...net.nodes.map(n => n.id)]);
    const seen = new Set();
    (Array.isArray(raw.links) ? raw.links : []).forEach(l => {
      let [a, b] = Array.isArray(l) ? l : [l && l.a, l && l.b];
      a = idMap[a] || a; b = idMap[b] || b;
      if (!valid.has(a) || !valid.has(b) || a === b) return;
      const k = [a, b].sort().join('|'); if (seen.has(k)) return; seen.add(k);
      net.links.push([a, b]);
    });
    const g = raw.github || {};
    net.github = { user: str(g.user, 40).replace(/[^A-Za-z0-9-]/g, ''), snapshot: g.snapshot && typeof g.snapshot === 'object' ? g.snapshot : null };
    return { net, warnings: w };
  },
  /* Wandelt ein Netz in die Struktur, die die 3D-Engine erwartet */
  toGraph(net) {
    const CATS = {}, NODES = [], LINKS = [];
    net.sectors.forEach(s => { CATS[s.key] = { name: s.name, color: s.color }; });
    NODES.push({ id: 'core', type: 'root', name: net.root.name, sub: net.root.sub, status: net.root.status || 'ONLINE', icon: 'core', desc: net.root.desc || net.description || '', tags: net.root.tags || [] });
    net.sectors.forEach(s => {
      NODES.push({ id: 'cat-' + s.key, type: 'hub', cat: s.key, name: (s.label || s.name).toUpperCase(), sub: s.sub || 'Sektor', status: s.status || 'AKTIV', icon: s.icon || s.key, desc: s.desc || '', tags: s.tags || [] });
      LINKS.push(['core', 'cat-' + s.key]);
    });
    const tops = net.nodes.filter(n => !n.parent), sats = net.nodes.filter(n => n.parent);
    tops.forEach(n => { NODES.push({ id: n.id, type: 'node', cat: n.sector, name: n.name, sub: n.sub || '', status: n.status || 'AKTIV', icon: n.icon || 'star', desc: n.desc || '', tags: n.tags || [] }); LINKS.push(['cat-' + n.sector, n.id]); });
    sats.forEach(n => { NODES.push({ id: n.id, pid: n.parent, type: 'sat', name: n.name, sub: n.sub || '', status: n.status || '', desc: n.desc || '', tags: n.tags || [] }); LINKS.push([n.parent, n.id]); });
    net.links.forEach(([a, b]) => LINKS.push([a, b, 'x']));
    const repos = {};
    tops.forEach(n => { if (n.repo) repos[n.id] = n.repo; });
    return { CATS, NODES, LINKS, GH_USER: net.github.user || '', GH_REPOS: net.github.user ? repos : {}, GH_SNAP: net.github.snapshot || { at: '', repos: {} } };
  },
  stats(net) { return { sectors: net.sectors.length, nodes: net.nodes.filter(n => !n.parent).length, sats: net.nodes.filter(n => n.parent).length, links: net.links.length }; }
};
function tagList(t) { return (Array.isArray(t) ? t : String(t || '').split(',')).map(x => str(x, 40).trim()).filter(Boolean).slice(0, 16); }

/* ---------------- Netze pro Konto ---------------- */
const Nets = {
  _k(user, rest) { return 'u.' + user + '.' + rest; },
  list(user) { return ls.get(this._k(user, 'index'), []); },
  _saveIndex(user, idx) { ls.set(this._k(user, 'index'), idx); },
  get(user, id) { return ls.get(this._k(user, 'net.' + id), null); },
  save(user, net) {
    if (!net.id) net.id = uid('n');
    net.updated = Date.now();
    if (!ls.set(this._k(user, 'net.' + net.id), net)) throw new Error('Speicher voll – exportiere und lösche alte Netze.');
    const idx = this.list(user).filter(x => x.id !== net.id);
    idx.push({ id: net.id, name: net.name, updated: net.updated, ...Model.stats(net) });
    idx.sort((a, b) => b.updated - a.updated);
    this._saveIndex(user, idx);
    return net;
  },
  remove(user, id) {
    ls.del(this._k(user, 'net.' + id));
    ls.keys(this._k(user, 'm.' + id + '.')).forEach(k => ls.del(k));
    this._saveIndex(user, this.list(user).filter(x => x.id !== id));
    if (this.activeId(user) === id) ls.del(this._k(user, 'active'));
  },
  activeId(user) { const a = ls.get(this._k(user, 'active'), null); const l = this.list(user); return l.some(x => x.id === a) ? a : (l[0] && l[0].id) || null; },
  setActive(user, id) { ls.set(this._k(user, 'active'), id); },
  create(user, base) {
    const n = JSON.parse(JSON.stringify(base)); n.id = ''; n.created = Date.now();
    return this.save(user, n);
  },
  importData(user, raw) {
    const { net, warnings } = Model.normalize(raw);
    const names = new Set(this.list(user).map(x => x.name));
    let nm = net.name; let i = 2; while (names.has(nm)) nm = net.name + ' (' + i++ + ')';
    net.name = nm;
    return { net: this.create(user, net), warnings };
  },
  exportData(user, id) { const n = this.get(user, id); if (!n) return null; const c = JSON.parse(JSON.stringify(n)); delete c.created; return c; },
  seed(user) {
    if (this.list(user).length) return;
    const acc = Auth.accounts()[user] || {};
    if (Auth.isOwner(user) && window.NX_TEMPLATES && window.NX_TEMPLATES['claude-chat']) {
      const n = this.create(user, Model.normalize(window.NX_TEMPLATES['claude-chat']).net);
      n.name = 'Claude-Chat-Netz'; this.save(user, n); this.setActive(user, n.id);
    } else {
      const n = this.create(user, Model.starter((acc.display || user).toUpperCase().slice(0, 20)));
      this.setActive(user, n.id);
    }
  },
  /* Einmalig: Sektorfarben der Mint-Version auf die NEXUS-Farben umstellen */
  migrate(user) {
    if (ls.get(this._k(user, 'mig.rainbow'), false)) return;
    this.list(user).forEach(x => {
      const n = this.get(user, x.id); if (!n) return; let ch = false;
      (n.sectors || []).forEach(s => { const c = String(s.color || '').toLowerCase(); const to = (LEGACY[s.key] && OLD2NEW[c]) ? LEGACY[s.key] : OLD2NEW[c]; if (to) { s.color = to; ch = true; } });
      if (ch) ls.set(this._k(user, 'net.' + n.id), n);
    });
    ls.set(this._k(user, 'mig.rainbow'), true);
  },
  /* Speicher-Namensraum für Map-Zustand (Besuche, Lesezeichen, FX …) pro Konto & Netz */
  scope(user, id) { return P + this._k(user, 'm.' + id + '.'); }
};

window.NX = { CFG, Auth, Nets, Model, slug, uid, esc, PALETTE, ls };
})();
