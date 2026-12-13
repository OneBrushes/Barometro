/* =========================================================
   Barómetro · Versión «Reels»: el inicio con Momentos y el feed de tus amigos.
   index.html lo carga solo con prefs.ui === 'reels' y sesión, y llama a
   Reels.mount(#reelsView) / Reels.unmount(). Los datos de amigos salen de window.Amigos
   (amigos.js) y lo de la app de window.Barometro (si falta, se usan valores por defecto).
   ========================================================= */
(() => {
'use strict';
if (window.Reels && window.Reels.__rl) return;
const W = window, D = document;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (id, cls = '') => `<svg class="rl-i ${cls}" aria-hidden="true"><use href="#rl-${id}"/></svg>`;
const RMQ = matchMedia('(prefers-reduced-motion: reduce)'), rm = () => RMQ.matches;
const TYPE = { bar: 'Bar', rest: 'Restaurante', club: 'Discoteca', event: 'Evento', cafe: 'Cafetería' };
const tkey = t => TYPE[t] ? t : 'bar', tvar = t => `var(--s-${tkey(t)})`;
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const fmt = (n, d) => (+n || 0).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = n => fmt(n, 2) + ' €';
const dec = n => fmt(Math.round((+n || 0) * 10) / 10, 1).replace(/,0$/, '');
const normS = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const ymdOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function fday(k) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k || ''))) return '';
  const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)), t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((d - t) / 864e5);
  return diff === 0 ? 'hoy' : diff === -1 ? 'ayer' : diff === 1 ? 'mañana' : `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
}
const ago = iso => { const s = (Date.now() - Date.parse(iso)) / 1000; if (!isFinite(s)) return ''; if (s < 3600) return `hace ${Math.max(1, Math.round(s / 60))} min`; if (s < 86400) return `hace ${Math.round(s / 3600)} h`; const d = Math.round(s / 86400); return d === 1 ? 'ayer' : d < 7 ? `hace ${d} días` : fday(String(iso).slice(0, 10)); };
const join = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : (a[0] || '');

/* ---------- La app (window.Barometro), con valores por defecto si aún no está ---------- */
const BP = () => W.Barometro || null;
const B = {
  sem() { try { const b = BP(); if (b && b.sem) { const s = b.sem(); if (s) return s; } } catch (e) {} return { w: 0, level: 0, color: '#34D399', label: 'Vas bien', limit: 3 }; },
  prefs() { try { const b = BP(); if (b && b.prefs) return b.prefs() || {}; } catch (e) {} return LS.get('barometro:prefs', {}) || {}; },
  setPref(k, v) { try { const b = BP(); if (b && b.setPref) { b.setPref(k, v); return; } } catch (e) {} const p = LS.get('barometro:prefs', {}) || {}; p[k] = v; LS.set('barometro:prefs', p); },
  setTab(t) { try { const b = BP(); if (b && b.setTab) { b.setTab(t); return; } } catch (e) {} if (typeof W.setTab === 'function') W.setTab(t); },
  toast(m) { try { const b = BP(); if (b && b.toast) { b.toast(m); return; } } catch (e) {} if (typeof W.toast === 'function') W.toast(m); },
  openNewVisit(k) { try { const b = BP(); if (b && b.openNewVisit) { b.openNewVisit(k); return; } } catch (e) {} if (typeof W.openDay === 'function') W.openDay(ymdOf(new Date()), { focus: true }); },
  openSettings() { try { const b = BP(); if (b && b.openSettings) { b.openSettings(); return; } } catch (e) {} const a = AM(); if (a) a.openMe(); },
  user() { try { const b = BP(); if (b && b.user) return b.user(); } catch (e) {} return null; },
  on(evt, fn) { try { const b = BP(); if (b && b.on) return b.on(evt, fn); } catch (e) {} return null; }
};
const AM = () => (W.Amigos && W.Amigos.onChange ? W.Amigos : null);
const sheetOpen = () => D.body.classList.contains('locked');

/* ---------- Iconos ---------- */
const SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" id="rlSprite" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
<symbol id="rl-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.3 3.9 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4c3.4 0 5.7 3.3 4.5 6.7C19.5 15.4 12 20 12 20z"/></symbol>
<symbol id="rl-msg" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/></symbol>
<symbol id="rl-send" viewBox="0 0 24 24"><path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></symbol>
<symbol id="rl-save" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></symbol>
<symbol id="rl-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
<symbol id="rl-cam" viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></symbol>
<symbol id="rl-img" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8.5 8.5"/></symbol>
<symbol id="rl-bell" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></symbol>
<symbol id="rl-map" viewBox="0 0 24 24"><path d="M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></symbol>
<symbol id="rl-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
<symbol id="rl-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="rl-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></symbol>
<symbol id="rl-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></symbol>
<symbol id="rl-reel" viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/></symbol>
<symbol id="rl-cards" viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M6.5 6h11M9 3h6"/></symbol>
<symbol id="rl-link" viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></symbol>
<symbol id="rl-phone" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c0 3.5 2.5 6.5 6.5 6.8l1-1.6-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/></symbol>
<symbol id="rl-dots" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></symbol>
<symbol id="rl-plane" viewBox="0 0 24 24"><path d="M21 3L3 10.5l7 2.5 2.5 7z"/><path d="M21 3L10 13"/></symbol>
<symbol id="rl-trash" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></symbol>
<symbol id="rl-text" viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></symbol>
<symbol id="rl-near" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></symbol>
<symbol id="rl-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/></symbol>
<symbol id="rl-chart" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></symbol>
<symbol id="rl-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
<symbol id="rl-left" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>
<symbol id="rl-arr" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="rl-pal" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.6-4-8.2-9-8.2z"/><circle cx="7.5" cy="11.5" r="1.3"/><circle cx="10.5" cy="7.5" r="1.3"/><circle cx="15.5" cy="8.5" r="1.3"/></symbol>
<symbol id="rl-uplus" viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></symbol>
<symbol id="rl-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M17.5 14.5a6 6 0 0 1 4 5.5"/></symbol>
<symbol id="rl-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
<symbol id="rl-edit" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></symbol>
<symbol id="rl-lock" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></symbol>
<symbol id="rl-star" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></symbol>
<symbol id="rl-bar" viewBox="0 0 24 24"><path d="M6 9h9v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M15 11.5h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M6 9a3 3 0 0 1 3.5-4 3 3 0 0 1 4.8 1A2.5 2.5 0 0 1 15 9"/></symbol>
<symbol id="rl-beer" viewBox="0 0 24 24" style="stroke-width:1.8"><path style="fill:#FBBF24;stroke:none" d="M6 10.5h9V18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 8h9v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M15 10.5h1.5a2.5 2.5 0 0 1 0 5H15"/><path d="M6 8a2.3 2.3 0 0 1 1.6-3.8 3.2 3.2 0 0 1 5.6-.2A2.2 2.2 0 0 1 15 8"/><path style="stroke:#2A1900" d="M9 13v4M12 13v4"/></symbol>
<symbol id="rl-cafe"viewBox="0 0 24 24"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5v3M12 3.5v3"/></symbol>
<symbol id="rl-rest" viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/></symbol>
<symbol id="rl-club" viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></symbol>
<symbol id="rl-event" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M14.5 6v12" stroke-dasharray="2 2.6"/></symbol>
</svg>`;
function injectSprite() { if (!D.getElementById('rlSprite')) D.body.insertAdjacentHTML('afterbegin', SPRITE); }

/* ---------- Estado ---------- */
const S = { el: null, root: null, on: false, view: 'reels', tab: 'amigos', cmp: false, items: [], byK: {}, sig: '', feed: null,
  moms: [], momSig: '', ph: {}, vis: new Map(), active: null, hold: null, shrinkK: null, lastTop: 0, anchor: 0, dir: 0, lock: 0, scT: 0,
  offs: [], unsub: null, ioL: null, ioA: null, layer: null, shEl: null, tipT: 0, amFail: false, near: null, momLoaded: false, noClick: 0 };
const T = {};  // temporizadores
const later = (k, fn, ms) => { clearTimeout(T[k]); T[k] = setTimeout(fn, ms); };
function listen(t, type, fn, opts) { t.addEventListener(type, fn, opts); S.offs.push(() => t.removeEventListener(type, fn, opts)); }
const visible = () => !!(S.root && S.root.getClientRects().length && S.root.offsetWidth > 0);

/* ---------- Montar y desmontar ---------- */
function mount(el) {
  if (!el) return;
  if (S.on) unmount();
  S.el = el; S.on = true; injectSprite();
  const p = B.prefs(); S.view = p.reelsView === 'social' ? 'social' : 'reels'; S.tab = 'amigos'; S.sig = ''; S.momSig = ''; S.cmp = false; S.momLoaded = false; S.head = hv();
  PG.idx = 0; PG.drag = null; BR.last = 0; BR.down = false;
  el.innerHTML = `<div class="rl intro" data-view="${S.view}" data-head="${S.head}"><div class="rl-fw"></div>${headHTML()}</div>`;
  S.root = el.firstElementChild;
  later('intro', () => { if (S.root) S.root.classList.remove('intro'); }, rm() ? 0 : 1400);
  listen(S.root, 'click', onClick);
  listen(S.root, 'pointerdown', onDown);
  listen(S.root, 'pointermove', onMove, { passive: true });
  listen(D, 'pointerup', onUp); listen(D, 'pointercancel', onUp);
  listen(S.root, 'contextmenu', e => { const t = e.target.closest('.rl-ph,.rl-sec,[data-r="brand"]'); if (!t) return; e.preventDefault(); if (t.dataset.r === 'brand' && !BR.long) { BR.long = true; showTip(); } });
  listen(S.root, 'selectstart', e => { if (!e.target.closest || !e.target.closest('input,textarea')) e.preventDefault(); });
  listen(S.root, 'scroll', onScroll, { capture: true, passive: true });
  listen(S.root, 'wheel', onWheel, { passive: false });
  listen(S.root, 'focusin', onFocusIn);
  listen(D, 'visibilitychange', () => apTick());
  listen(W, 'keydown', onKey, true);  // en captura: así Escape cierra antes la hoja de encima (Ajustes) y no también tu perfil
  listen(W, 'resize', () => { if (S.layer && S.layer.dataset.kind === 'view') setK(S.layer, S.layer.clientWidth); if (S.layer && S.layer.dataset.kind === 'mc') fitFrame(); if (S.view === 'reels') pgSet(0, 0); });
  const off1 = B.on('sem', () => { updateSem(); renderProf(); }); if (typeof off1 === 'function') S.offs.push(off1);
  const off2 = B.on('prefs', () => { if (hv() !== S.head) rebuildHead(); const v = B.prefs().reelsView; if ((v === 'social' || v === 'reels') && v !== S.view) setView(v, false); }); if (typeof off2 === 'function') S.offs.push(off2);
  updateSem(); renderMoms(); renderFeed(true); attachAmigos();
  T.mom = setInterval(() => { if (visible() && !D.hidden) loadMoms(); }, 120000);
  later('coach', maybeCoach, 1600);
  later('swh', swHint, 3200);
}
function unmount() {
  if (!S.on) return;
  S.on = false;
  S.offs.splice(0).forEach(f => { try { f(); } catch (e) {} });
  if (S.unsub) { try { S.unsub(); } catch (e) {} S.unsub = null; }
  Object.keys(T).forEach(k => { clearTimeout(T[k]); clearInterval(T[k]); delete T[k]; });
  clearInterval(AP.iv); AP.iv = 0; AP.k = null; clearInterval(V.iv);
  if (S.ioL) S.ioL.disconnect(); if (S.ioA) S.ioA.disconnect(); S.ioL = S.ioA = null;
  if (S.layer) { S.layer.remove(); S.layer = null; }
  if (S.shEl) { if (typeof W.closeModal === 'function') W.closeModal(S.shEl); const x = S.shEl; setTimeout(() => x.remove(), 300); S.shEl = null; }
  if (MC && MC.url) URL.revokeObjectURL(MC.url); MC = null;
  if (S.el) S.el.innerHTML = '';
  if (PG.raf) cancelAnimationFrame(PG.raf); if (S.raf) cancelAnimationFrame(S.raf);
  PG.raf = S.raf = 0; PG.drag = null; PG.secs = []; PRE.clear(); BR.down = false;
  setBarCmp(false); S.cmp = false;
  S.root = S.feed = null; S.vis.clear(); S.active = null; S.shrinkK = null; S.hold = null; S.tipOpen = false;
}

/* ---------- Datos de amigos ---------- */
function attachAmigos() {
  const go = () => {
    const a = AM(); if (!a || !S.on || S.unsub) return;
    // Los momentos se piden en cuanto hay cuenta lista (antes solo se pedían al montar y, si aún no estaba, a los 2 minutos)
    S.unsub = a.onChange(() => { if (!S.on) return; updateHead(); renderFeed(); if (!S.momLoaded) loadMoms(); else renderMoms(); renderProf(); });
    updateHead(); renderFeed(); a.refresh(false); loadMoms();
    setTimeout(() => { try { a.moments.purge(); } catch (e) {} }, 5000);
  };
  if (AM()) go();
  else if (typeof W.loadAmigos === 'function') W.loadAmigos().then(go).catch(() => { S.amFail = true; renderFeed(true); });
  else { S.amFail = true; renderFeed(true); }
}
function loadMoms() {
  const a = AM(); if (!a || !a.ready() || S.momBusy) return;
  S.momLoaded = true; S.momBusy = true;
  a.moments.list().then(list => {
    S.momBusy = false; if (!S.on) return;
    // El estilo de la pegatina viaja como marca invisible al final del sitio: se separa aquí
    S.moms = (Array.isArray(list) ? list : []).map(m => { const k = stkOf(m.place); m.place = k.n; m.sst = k.st; return m; });
    const need = S.moms.map(m => m.photo);
    return a.signed('moments', need).then(u => { S.momUrls = Object.assign(S.momUrls || {}, u); renderMoms(); if (S.layer && S.layer.dataset.kind === 'view') renderV(); renderProf(); });
  }).catch(e => { S.momBusy = false; S.momLoaded = false; console.warn('momentos', e); });
}

/* ---------- Cabecera ----------
   Se elige en Ajustes › Cabecera: A «Píldora», B «Pestañas» (por defecto), C «Cápsula», D «Mi momento» u O (la original). */
const HEADS = ['A', 'B', 'C', 'D', 'O'];
const hv = () => { const h = B.prefs().reelsHead; return HEADS.includes(h) ? h : 'B'; };
const COACH_TXT = {
  O: ['Toca dos veces el icono para cambiar entre Reels y Social', 'Mantén pulsado para ver tu semana'],
  A: ['Toca Reels o Social para cambiar de vista', 'Toca la píldora para ver tu semana'],
  B: ['Toca «Barómetro» para elegir Reels o Social', 'Doble toque: cambia de vista al momento'],
  C: ['Cambia entre Reels y Social aquí', 'Toca el punto de color para ver tu semana'],
  D: ['Cambia entre Reels y Social aquí', 'Mantén pulsado tu momento para ver tu semana']
};
function rebuildHead() {
  if (!S.root) return;
  hideTip(); hideCoach();
  S.head = hv(); S.root.dataset.head = S.head; S.momSig = '';
  const old = $('.rl-top', S.root); if (old) old.outerHTML = headHTML();
  updateSem(); updateHead(); renderMoms();
}
function headHTML() {
  const h = S.head || 'B', soc = S.view === 'social', cer = S.tab === 'cerca';
  const vseg = cls => `<div class="rl-vseg ${cls || ''}" role="tablist" aria-label="Vista: Reels o Social" data-i="${soc ? 1 : 0}" data-coach><b></b><button type="button" role="tab" data-r="view" data-v="reels" aria-label="Vista Reels" aria-selected="${!soc}">${ic('reel')}</button><button type="button" role="tab" data-r="view" data-v="social" aria-label="Vista Social" aria-selected="${soc}">${ic('cards')}</button></div>`;
  const tabs = cls => `<div class="rl-tabs ${cls}" role="tablist" aria-label="Qué ver" data-i="${cer ? 1 : 0}"><button type="button" role="tab" data-r="tab" data-v="amigos" aria-selected="${!cer}">Amigos<i></i></button><button type="button" role="tab" data-r="tab" data-v="cerca" aria-selected="${cer}">Cerca de ti<i></i></button><b></b></div>`;
  const bell = `<button type="button" class="rl-bell rl-pr" data-r="bell" aria-label="Avisos">${ic('bell')}<em></em></button>`;
  const me = `<button type="button" class="rl-me rl-pr" data-r="me" aria-label="Tu perfil"><span>·</span></button>`;
  const mbox = `<div class="rl-mbox"><div class="rl-mrow rl-sc" role="list" aria-label="Momentos"></div></div>`;
  const strip = `<button type="button" class="rl-strip" data-r="expand" aria-label="Ver momentos"></button>`;
  const dot = '<i class="rl-dot"></i>';
  if (h === 'A') return `<div class="rl-top">
  <div class="rl-bar rl-ha"><button type="button" class="rl-hw" data-r="brand" aria-label="Barómetro. Toca dos veces para cambiar de vista; mantén pulsado para ver tu semana">Barómetro</button><button type="button" class="rl-pill rl-pr" data-r="week" aria-label="Tu semana"><span>${dot}<em data-wk="full"></em></span></button><span class="rl-fl"></span>${vseg()}${bell}${me}</div>
  ${mbox}
  <div class="rl-row3">${tabs('u')}${strip}</div>
</div>`;
  if (h === 'B') return `<div class="rl-top">
  <div class="rl-bar rl-hb"><button type="button" class="rl-hw" data-r="brand" data-coach aria-haspopup="menu" aria-expanded="false" aria-label="Barómetro: menú con la vista y tu semana. Doble toque para cambiar entre Reels y Social"><span>Barómetro</span><svg class="rl-i rl-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button><button type="button" class="rl-gauge rl-pr" data-r="week" aria-label="Tu semana"><span class="rl-gbars"><i></i><i></i><i></i></span><em data-wk="num"></em></button><span class="rl-fl"></span>${bell}${me}</div>
  <div class="rl-row2">${tabs('f')}${strip}<button type="button" class="rl-me rl-cme rl-pr" data-r="me" aria-label="Tu perfil" tabindex="-1"><span>·</span></button></div>
  ${mbox}
</div>`;
  if (h === 'C') return `<div class="rl-top"><i class="rl-cbg"></i>
  <div class="rl-bar rl-hc">${vseg('rl-gl')}<div class="rl-cap rl-gl"><button type="button" class="rl-csem" data-r="week" aria-label="Tu semana">${dot}<em data-wk="num"></em></button><i class="rl-cdiv"></i>${tabs('p')}</div><div class="rl-cright rl-gl">${bell}${me}</div></div>
  ${mbox}${strip}
</div>`;
  if (h === 'D') return `<div class="rl-top">
  <div class="rl-bar rl-hd"><div class="rl-dmw"><button type="button" class="rl-dmini" data-r="brand" data-d="me" aria-label="Tu perfil. Mantén pulsado para ver tu semana"><span class="rl-dring"><span class="rl-dav">·</span></span></button></div>${tabs('d')}<span class="rl-fl"></span>${vseg()}${bell}</div>
  ${mbox}
</div>`;
  return `<div class="rl-top">
  <div class="rl-bar">
    <div class="rl-seg" role="tablist" aria-label="Qué ver" data-i="0"><i></i><b></b>
      <button type="button" role="tab" data-r="tab" data-v="amigos" aria-selected="true">Amigos</button>
      <button type="button" role="tab" data-r="tab" data-v="cerca" aria-selected="false">Cerca de ti</button></div>
    <div class="rl-right"><button type="button" class="rl-bell rl-pr" data-r="bell" aria-label="Avisos">${ic('bell')}<em></em></button><button type="button" class="rl-me rl-pr" data-r="me" aria-label="Tu perfil"><span>·</span></button></div>
    <div class="rl-brand"><span class="rl-word" aria-hidden="true">Barómetro</span><button type="button" class="rl-bbtn" data-r="brand" data-coach aria-label="Tu semana"><i class="rl-halo"></i><span class="rl-bico">${brandIco()}</span></button></div>
  </div>
  <div class="rl-mbox"><div class="rl-mrow rl-sc" role="list" aria-label="Momentos"></div><button type="button" class="rl-strip" data-r="expand" aria-label="Ver momentos"></button></div>
</div>`;
}
// La jarra del centro: en «Barómetro» la de la maqueta (rellena), en «Cristal» la de trazo
const brandIco = () => `<svg class="rl-i rl-bA" aria-hidden="true"><use href="#rl-beer"/></svg><svg class="rl-i rl-bI" aria-hidden="true"><use href="#rl-bar"/></svg>`;
function updateSem() {
  if (!S.root) return;
  const s = B.sem(), c = /^#[0-9a-f]{3,8}$/i.test(String(s.color || '')) || /^(rgb|hsl|var)\(/.test(String(s.color || '')) ? s.color : '#34D399';
  S.root.style.setProperty('--rl-sem', c);
  S.root.classList.toggle('sem3', (s.level | 0) >= 3);
  const b = $('.rl-bbtn', S.root);
  if (b) b.setAttribute('aria-label', `Tu semana: ${dec(s.w)} de ${s.limit || 3}, ${s.label || ''}. Mantén pulsado para el detalle; toca dos veces para cambiar de vista`);
  const ico = $('.rl-bico', S.root); if (ico && !ico.classList.contains('flip')) { ico.style.animation = 'none'; void ico.offsetWidth; ico.style.animation = ''; }
  const tip = $('.rl-tip b', S.root); if (tip) tip.innerHTML = tipTxt();
  // Cabeceras nuevas: la píldora, el medidor de tres barras y el anillo de «Mi momento»
  const lim = s.limit || 3, w = Math.max(0, +s.w || 0), f = Math.min(1, w / lim) * 3;
  S.root.style.setProperty('--rl-deg', Math.round(Math.min(1, w / lim) * 360) + 'deg');
  [0, 1, 2].forEach(k => S.root.style.setProperty('--rl-p' + k, Math.round(Math.max(0, Math.min(1, f - k)) * 100) + '%'));
  $$('[data-wk]', S.root).forEach(n => { n.textContent = n.dataset.wk === 'full' ? `${dec(w)} de ${lim}` : dec(w); });
  $$('[data-r="week"]', S.root).forEach(n => n.setAttribute('aria-label', `Tu semana: ${dec(w)} de ${lim}, ${s.label || ''}. Toca para ver el detalle`));
  const dl = $('.rl-dlab em', S.root); if (dl) dl.textContent = `${dec(w)} de ${lim}`;
}
const tipTxt = () => { const s = B.sem(); return `${esc(dec(s.w))} de ${s.limit || 3} · ${esc(s.label || '')}`; };
function updateHead() {
  if (!S.root) return;
  const a = AM(), n = a ? a.notifCount() : 0, me = a && a.me();
  const em = $('.rl-bell em', S.root); if (em) em.textContent = n ? (n > 9 ? '9+' : String(n)) : '';
  const bell = $('.rl-bell', S.root); if (bell) bell.setAttribute('aria-label', n ? `Avisos, ${n} ${n === 1 ? 'nuevo' : 'nuevos'}` : 'Avisos');
  const url = me && a.avatar(me.u), h = url ? `<img src="${esc(url)}" alt="">` : esc(String((me && me.u) || '·')[0]);
  $$('.rl-me span, .rl-dmini .rl-dav', S.root).forEach(sp => { if (sp.__h !== h) { sp.__h = h; sp.innerHTML = h; } });
}
function setTab(t) {
  if (t === S.tab) { toTop(); return; }
  S.tab = t;
  $$('.rl-seg, .rl-tabs', S.root).forEach(n => { n.dataset.i = t === 'cerca' ? '1' : '0'; });
  $$('[data-r="tab"]', S.root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === t)));
  setCompact(false); renderFeed(true);
}
function toTop() {
  if (S.view === 'reels') { if (PG.idx) go(0, 380); }
  else if (S.feed) S.feed.scrollTo({ top: 0, behavior: rm() ? 'auto' : 'smooth' });
  S.lastTop = S.anchor = 0; setCompact(false);
}

/* Icono del centro: mantener = semana, doble toque = cambiar de vista, un toque = arriba.
   Va con eventos de puntero (no con click): así el doble toque no se pierde ni hace zoom,
   y el primer toque no hace nada hasta saber que no viene el segundo. */
const BR = { down: false, long: false, last: 0, x: 0, y: 0, used: 0 };
function brandDown(e) {
  if (e.button > 0) return;
  const now = Date.now();
  BR.down = true; BR.long = false; BR.x = e.clientX; BR.y = e.clientY; BR.el = e.target.closest('[data-r="brand"]');
  // segundo toque: si llega a menos de 380 ms de soltar el primero (como el doble toque de Android/iOS)
  BR.second = !!BR.last && now - BR.last < 380;
  if (BR.second) clearTimeout(T.bt);
  later('bl', () => { if (BR.down) { BR.long = true; BR.last = 0; BR.second = false; clearTimeout(T.bt); showTip(); } }, 450);
}
function brandMove(e) { if (BR.down && Math.abs(e.clientX - BR.x) + Math.abs(e.clientY - BR.y) > 14) { BR.down = false; BR.second = false; clearTimeout(T.bl); } }
function brandUp() {
  if (!BR.down) return;
  BR.down = false; clearTimeout(T.bl); BR.used = Date.now();
  if (BR.long) return;
  if (BR.second) { BR.second = false; BR.last = 0; clearTimeout(T.bt); toggleView(); return; }
  BR.last = Date.now();
  later('bt', () => { BR.last = 0; if (S.tipOpen) { hideTip(); return; } brandTap(); }, 380);
}
// Un toque: en «Pestañas» abre el menú; en «Mi momento» (tu foto) abre tu perfil; en las demás sube arriba
function brandTap() {
  if (BR.el && BR.el.dataset.d === 'me') { openProf(); return; }
  if (S.head === 'B') { showTip(); return; }
  toTop();
}
function showTip() {
  hideCoach(true);
  const top = $('.rl-top', S.root); if (!top) return;
  let t = $('.rl-tip', S.root);
  const s = B.sem(), pct = Math.round(Math.min(1, Math.max(0, +s.w || 0) / (s.limit || 3)) * 100);
  const bar = `<i class="rl-wbar" aria-hidden="true"><i style="width:${pct}%"></i></i>`;
  if (S.head === 'B') {
    // «Pestañas»: el menú de «Barómetro» con tu semana y la vista para elegir
    if (!t) { top.insertAdjacentHTML('beforeend', '<div class="rl-tip rl-menu" role="menu" aria-label="Barómetro"></div>'); t = $('.rl-tip', S.root); }
    const it = (v, n, sub, i) => `<button type="button" role="menuitemradio" class="rl-mi" data-r="view" data-v="${v}" aria-checked="${S.view === v}"><span class="bx">${ic(i)}</span><span><b>${n}</b><small>${sub}</small></span></button>`;
    t.innerHTML = `<div class="rl-mwk"><b>${tipTxt()}</b>${bar}</div>${it('reels', 'Reels', 'Pantalla completa, foto a foto', 'reel')}${it('social', 'Social', 'Tarjetas con comentarios', 'cards')}<button type="button" class="rl-mi rl-msal" data-r="salidas" role="menuitem">Ver Mis salidas</button>`;
    const w = $('.rl-hb .rl-hw', S.root); if (w) w.setAttribute('aria-expanded', 'true');
    S.tipOpen = true; clearTimeout(T.tip); return;
  }
  const other = S.view === 'social' ? ['reel', 'Cambiar a vista Reels'] : ['cards', 'Cambiar a vista Social'];
  if (!t) { top.insertAdjacentHTML('beforeend', '<div class="rl-tip" role="status"></div>'); t = $('.rl-tip', S.root); }
  t.innerHTML = `<b>${tipTxt()}</b>${S.head !== 'O' ? bar : ''}<button type="button" class="pri rl-pr" data-r="salidas">Ver Mis salidas</button>${S.head === 'O' ? `<button type="button" class="sec rl-pr" data-r="toggle">${ic(other[0])}${other[1]}</button>` : ''}`;
  S.tipOpen = true; later('tip', hideTip, 4000);
}
function hideTip() {
  const t = S.root && $('.rl-tip', S.root); if (t) t.remove(); S.tipOpen = false; clearTimeout(T.tip);
  const w = S.root && $('.rl-hb .rl-hw', S.root); if (w) w.setAttribute('aria-expanded', 'false');
}
// El click solo cuenta si no vino de un dedo o un ratón (teclado: Intro/Espacio hace lo mismo que un toque; en la original cambia de vista)
function brandClick(t) {
  if (Date.now() - BR.used < 800) return;
  if (t && t.dataset.d === 'me') { openProf(); return; }
  if (S.head === 'B') { if (S.tipOpen) hideTip(); else showTip(); return; }
  toggleView();
}
function toggleView() { setView(S.view === 'reels' ? 'social' : 'reels', true); }
function setView(v, anim) {
  if ((v !== 'reels' && v !== 'social') || !S.root) return;
  if (v === S.view && !anim) return;
  const from = S.view; S.view = v; S.root.dataset.view = v;
  if (B.prefs().reelsView !== v) B.setPref('reelsView', v);
  hideTip(); coachDone(); setCompact(false);
  $$('.rl-vseg', S.root).forEach(n => { n.dataset.i = v === 'social' ? '1' : '0'; });
  $$('.rl-vseg [data-r="view"]', S.root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === v)));
  const hw = $('.rl-hw', S.root); if (hw && !rm()) { hw.classList.remove('pop'); void hw.offsetWidth; hw.classList.add('pop'); }
  const ico = $('.rl-bico', S.root), btn = $('.rl-bbtn', S.root);
  if (ico && btn && !rm()) {
    ico.classList.add('flip'); ico.innerHTML = `<span class="rl-flip"><span>${ic(from === 'social' ? 'cards' : 'reel')}</span><span>${ic(from === 'social' ? 'reel' : 'cards')}</span></span>`;
    btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash');
    later('flip', () => { ico.classList.remove('flip'); ico.innerHTML = brandIco(); btn.classList.remove('flash'); }, 950);
  }
  renderFeed(true, true);
  if (anim) B.toast(v === 'social' ? 'Vista Social: tarjetas' : 'Vista Reels: pantalla completa');
}
/* Consejo de la primera vez */
const COACH = 'barometro:reels:coach';
function maybeCoach() {
  if (!S.on || LS.get(COACH, false)) return;
  if (!visible() || S.layer || sheetOpen()) { later('coach', maybeCoach, 3000); return; }
  S.root.insertAdjacentHTML('beforeend', `<div class="rl-coach" aria-hidden="true"></div><div class="rl-cfin" aria-hidden="true"><i></i><i></i></div><div class="rl-cbox" role="dialog" aria-label="Consejo"><b>${COACH_TXT[S.head || 'O'][0]}</b><small>${COACH_TXT[S.head || 'O'][1]}</small><div><button type="button" class="pri rl-pr" data-r="coachTry">Probar</button><button type="button" class="rl-pr" data-r="coachOk">Entendido</button></div></div>`);
  const c = $('[data-coach]', S.root); if (c) c.classList.add('beat');
}
function hideCoach() { if (!S.root) return; $$('.rl-coach,.rl-cbox,.rl-cfin', S.root).forEach(n => n.remove()); $$('.beat', S.root).forEach(b => b.classList.remove('beat')); }
function coachDone() { if (S.root && $('.rl-cbox', S.root)) LS.set(COACH, true); hideCoach(); clearTimeout(T.coach); LS.set(COACH, true); later('swh', swHint, 1500); }

/* ---------- Momentos: la fila de arriba ---------- */
function momGroups() {
  const a = AM(), uid = a && a.uid(), by = {};
  S.moms.forEach(m => { (by[m.owner] || (by[m.owner] = { owner: m.owner, u: m.u, avatar: m.avatar, items: [] })).items.push(m); });
  const mine = by[uid] || null; delete by[uid];
  const others = Object.values(by).map(g => ({ ...g, nu: g.items.some(m => !m.seen), last: g.items[g.items.length - 1].at }))
    .sort((x, y) => (y.nu - x.nu) || String(y.last).localeCompare(String(x.last)));
  return { mine, others };
}
function ringCls(g, nu) {
  const its = g.items, c1 = tvar(its[0].place_type), c2 = tvar(its[its.length - 1].place_type);
  return { cls: nu ? 'new' : 'seen', st: `--rl-c1:${c1};--rl-c2:${c2}` };
}
function renderMoms() {
  if (!S.root) return;
  const a = AM(), me = a && a.me(), G = momGroups(), urls = S.momUrls || {};
  const fr = a && a.ready() ? a.friends().length : 0;
  const thumb = g => { const m = g.items[g.items.length - 1], u = urls[m.photo]; return u ? `<img src="${esc(u)}" alt="">` : ''; };
  const avc = u => a ? a.color(u) : 'var(--accent)';
  let h = '';
  const meU = (me && me.u) || 'tú';
  if (S.head === 'D') {
    // «Mi momento»: tú vas primero, en grande, con el anillo del semáforo (toque = tu perfil, mantener = tu semana, + = subir)
    const s = B.sem(), img = G.mine ? thumb(G.mine) : (a && me && a.avatar(me.u) ? `<img src="${esc(a.avatar(me.u))}" alt="">` : '');
    h += `<div class="rl-dme" role="listitem"><button type="button" class="rl-dbtn" data-r="brand" data-d="me" aria-label="Tu perfil. Mantén pulsado para ver tu semana"><span class="rl-dring"><span class="rl-dav">${esc(meU[0])}${img}</span></span></button><button type="button" class="rl-dadd" data-r="mc" aria-label="Subir un momento"><span>${ic('plus')}</span></button><small class="rl-dlab"><i></i><em>${esc(dec(Math.max(0, +s.w || 0)))} de ${s.limit || 3}</em></small></div>`;
  } else if (G.mine) { const r = ringCls(G.mine, true); h += `<button type="button" role="listitem" class="rl-mom nu rl-pr" data-r="mom" data-o="me" aria-label="Ver tus momentos"><span class="rl-ring ${r.cls}" style="${r.st}"><span style="--avc:${avc(meU)}">${esc(meU[0])}${thumb(G.mine)}</span><span class="add" data-r="mc" aria-label="Subir otro momento">${ic('plus')}</span></span><small>Tú</small></button>`; }
  else h += `<button type="button" role="listitem" class="rl-mom rl-pr" data-r="mc" aria-label="Subir un momento"><span class="rl-ring"><span style="--avc:${avc(meU)}">${a && me && a.avatar(me.u) ? `<img src="${esc(a.avatar(me.u))}" alt="">` : esc(meU[0])}</span><span class="add">${ic('plus')}</span></span><small>Tú</small></button>`;
  G.others.forEach((g, i) => { const r = ringCls(g, g.nu); h += `<button type="button" role="listitem" class="rl-mom${g.nu ? ' nu' : ''} rl-pr" data-r="mom" data-o="${esc(g.owner)}" aria-label="Momentos de @${esc(g.u)}${g.nu ? ', nuevos' : ', vistos'}"><span class="rl-ring ${r.cls}" style="${r.st}"><span style="--avc:${avc(g.u)}">${esc(String(g.u || '?')[0])}${thumb(g)}</span></span><small>${esc(g.u)}</small></button>`; });
  if (a && a.ready() && !fr) h += `<button type="button" role="listitem" class="rl-mom rl-pr" data-r="add" aria-label="Añadir amigos"><span class="rl-ring"><span style="--avc:var(--surface-3);color:inherit">${ic('users')}</span></span><small>Añadir</small></button>`;
  const fresh = G.others.filter(g => g.nu);
  const strip = fresh.slice(0, 5).map(g => { const r = ringCls(g, true); return `<span style="${r.st}"><i style="--avc:${avc(g.u)}">${thumb(g) || esc(String(g.u || '?')[0])}</i></span>`; }).join('')
    + `<b>${fresh.length > 5 ? '+' + (fresh.length - 5) + ' · ' : ''}${fresh.length ? 'Momentos' : 'Momentos · todo visto'}</b>`;
  const sig = h + strip;
  if (sig === S.momSig) return; S.momSig = sig;
  const row = $('.rl-mrow', S.root); if (row) row.innerHTML = h;
  const st = $('.rl-strip', S.root); if (st) st.innerHTML = strip;
  S.root.classList.toggle('rl-sf', fresh.length > 0);  // con la cabecera encogida, la tira de caras solo sale si hay momentos nuevos
}

/* ---------- Feed: qué se enseña ---------- */
function buildItems() {
  const a = AM();
  if (S.tab === 'cerca') return [{ kind: 'near', k: 'near' }];
  if (!a) return [S.amFail ? msg('fail', 'No se pudo cargar', 'Comprueba la conexión y vuelve a intentarlo.', [['retry', 'Reintentar']]) : msg('load', 'Cargando…', '', [], true)];
  if (!a.uid()) return [msg('nouser', 'Entra con tu cuenta', 'El feed de tus amigos necesita tu cuenta.', [])];
  const st = a.st(), uid = a.uid();
  if (!st) return [msg('load', 'Cargando…', 'Trayendo lo último de tus amigos', [], true)];
  if (!st.me) return [msg('noname', 'Elige tu usuario', 'Así te encuentran tus amigos.', [['amme', 'Elegir usuario']])];
  const fr = st.friends || [], fname = {}; fr.forEach(f => { fname[f.id] = f.u; });
  const posts = (st.posts || []).map(p => ({ kind: 'post', k: 'p' + p.id, id: p.id, owner: p.owner, mine: p.owner === uid, u: p.u, place: p.place || '', type: tkey(p.type), stars: p.stars || 0,
    note: p.note || '', amount: p.amount != null ? +p.amount : null, at: p.at, photos: (p.photos || []).slice(0, 6), likes: p.likes || 0, liked: !!p.liked, comments: p.comments || 0,
    saved: !!p.saved, lat: p.lat, lon: p.lon, address: p.address || '', ts: Date.parse(p.at) || 0 }));
  const cut = ymdOf(new Date(Date.now() - 60 * 864e5));
  const outs = (st.outings || []).filter(o => o.date >= cut).map(o => {
    const mem = (o.members || []).filter(m => m.status !== 'declined');
    const ids = [o.owner].concat(mem.map(m => m.id)).filter((x, i, arr) => arr.indexOf(x) === i);
    if (ids.length < 2) return null;
    const nm = id => id === uid ? 'tú' : '@' + (fname[id] || (mem.find(m => m.id === id) || {}).u || 'alguien');
    const mm = mem.find(m => m.id === uid), pending = !!mm && mm.status === 'pending' && o.owner !== uid;
    let share = mm && mm.share != null ? +mm.share : null;
    if (share == null && o.owner === uid && o.total && o.split === 'equal') share = +o.total / ids.length;
    return { kind: 'out', k: 'o' + o.id, id: o.id, place: o.place || TYPE[tkey(o.type)], type: tkey(o.type), date: o.date, total: o.total != null ? +o.total : null,
      ppl: ids.map(nm), pplU: ids.map(id => id === uid ? st.me.u : (fname[id] || (mem.find(m => m.id === id) || {}).u || '?')), share, pending, payer: o.paid ? nm(o.owner) : '', ts: Date.parse(o.at) || Date.parse(o.date) || 0 };
  }).filter(Boolean);
  const items = posts.concat(outs).sort((x, y) => y.ts - x.ts);
  if (!items.length) return [fr.length
    ? msg('noposts', 'Aún no hay nada de tus amigos', 'Cuando recomienden un sitio o compartáis una salida, saldrá aquí. Empieza tú.', [['recommend', 'Recomendar un sitio'], ['mc', 'Subir un momento', 1]])
    : msg('nofriends', 'Tus amigos, aquí', 'Añade a tus amigos para ver dónde salen, sus fotos y sus momentos.', [['add', 'Añadir amigos'], ['invite', 'Invitar', 1]])];
  items.push(fr.length ? msg('end', 'Estás al día', 'Ya lo has visto todo de tus amigos.', [['cerca', 'Ver Cerca de ti'], ['mc', 'Subir un momento', 1]])
    : msg('end', 'Faltan tus amigos', 'Añádelos para ver aquí lo suyo.', [['add', 'Añadir amigos']]));
  return items;
}
function msg(k, title, sub, btns, spin) { return { kind: 'msg', k: 'm-' + k, title, sub, btns, spin: !!spin, sig: title + sub }; }

/* ---------- Feed: HTML ---------- */
const avHTML = (u, url) => { const a = AM(); url = url || (a && a.avatar(u)); return `<span class="rl-av" style="--avc:${a ? a.color(u) : 'var(--accent)'}">${url ? `<img src="${esc(url)}" alt="" loading="lazy">` : esc(String(u || '?')[0])}</span>`; };
const starsHTML = n => n ? `<span class="rl-stars" aria-label="${n} de 5 estrellas">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>` : '';
const segsHTML = (it, run) => { const n = it.photos.length, cur = S.ph[it.k] || 0; let h = ''; for (let i = 0; i < n; i++) h += `<i class="${i < cur || (i === cur && rm()) ? 'done' : i === cur && run ? 'run' : ''}"><b></b></i>`; return h; };
const HINT = 'barometro:reels:hint';
function titleOf(it) { const short = it.note && it.note.length <= 38; return { ttl: short ? it.note : it.place, note: short ? '' : it.note }; }
function postReel(it, first) {
  const n = it.photos.length, cur = S.ph[it.k] || 0, t = titleOf(it), who = it.mine ? 'Tú' : '@' + it.u;
  const hint = first && !LS.get(HINT, false);
  return `<section class="rl-sec rl-dark${it.liked ? ' on-like' : ''}${it.saved ? ' on-save' : ''}" data-k="${it.k}" style="--t:${tvar(it.type)}" aria-label="Publicación de ${esc(who)} en ${esc(it.place)}">
  <div class="rl-ph" data-r="ph" data-k="${it.k}" data-n="${n}">${n ? `<img alt="Foto de ${esc(who)} en ${esc(it.place)}" decoding="async" data-p="${esc(it.photos[cur])}"${PURL[it.photos[cur]] ? ` src="${esc(PURL[it.photos[cur]])}"` : ''}>` : it.mine ? `<button type="button" class="rl-addph rl-pr" data-am="postedit" data-id="${esc(it.id)}">${ic('img')}<span>Añadir foto</span></button>` : ''}</div>
  ${n ? '<i class="rl-gt"></i>' : ''}<i class="rl-gb"></i>
  ${n > 1 ? `<div class="rl-segs" aria-hidden="true">${segsHTML(it, false)}</div><span class="rl-cnt" aria-live="polite">${cur + 1}/${n}</span>` : ''}
  ${hint ? `<span class="rl-hint">${ic('cam')}<span>${n > 1 ? 'Toca a los lados para ver más fotos' : 'Dos toques: me gusta'}</span></span>` : ''}
  <div class="rl-info">
    <div class="rl-ttl${t.ttl.length > 22 ? ' sm' : ''}">${esc(t.ttl)}</div>
    <button type="button" class="rl-stk rl-pr" data-r="map" data-k="${it.k}" aria-label="Ver ${esc(it.place)} en el mapa">${ic('pin')}<span>${esc(it.place)}</span></button>
    ${whoBtn(it)}
    <div class="rl-chips">${starsHTML(it.stars)}${it.amount ? `<span class="rl-chip">${it.mine ? 'Gastaste' : 'Gastó'} ${eur(it.amount)}</span>` : ''}<span class="rl-chip">${ic(it.type)}${TYPE[it.type]}</span></div>
    ${t.note ? `<p class="rl-note">${esc(t.note)}</p>` : ''}
  </div>
  <div class="rl-col">
    <button type="button" class="rl-like rl-pr" data-r="like" data-k="${it.k}" aria-label="Me gusta" aria-pressed="${it.liked}"><span>${ic('heart', 'hz')}</span><small class="n-like">${it.likes}</small></button>
    <button type="button" class="rl-pr" data-r="cmt" data-k="${it.k}" aria-label="Comentarios"><span>${ic('msg', 'mz')}</span><small class="n-cmt">${it.comments}</small></button>
    ${saveBtn(it, 'col')}
    <button type="button" class="rl-pr" data-r="share" data-k="${it.k}" aria-label="Enviar"><span>${ic('send', 'sz')}</span><small>Enviar</small></button>
    <button type="button" class="rl-pr" data-r="map" data-k="${it.k}" aria-label="Ver en el mapa"><span>${ic('map', 'sz')}</span><small>Mapa</small></button>
    ${it.mine ? `<button type="button" class="rl-pr rl-delp" data-r="delp" data-k="${it.k}" aria-label="Eliminar publicación"><span>${ic('trash', 'sz')}</span><small>Eliminar</small></button>` : ''}
  </div>
</section>`;
}
const whoBtn = it => `<button type="button" class="rl-who rl-pr" ${it.mine ? 'data-r="amme"' : `data-am="friend" data-id="${esc(it.owner)}"`} aria-label="Ver perfil de ${it.mine ? 'ti' : '@' + esc(it.u)}">${avHTML(it.u)}<span style="min-width:0"><b>${it.mine ? 'Tú' : '@' + esc(it.u)}</b><small>${esc(ago(it.at))}${it.address ? ' · ' + esc(it.address) : ''}</small></span></button>`;
function saveBtn(it, where) {
  const lbl = it.mine ? 'Editar' : it.saved ? 'Guardado' : 'Quiero ir', attrs = it.mine ? `data-am="postedit" data-id="${esc(it.id)}"` : `data-am="want" data-id="${esc(it.id)}" data-r="save" data-k="${it.k}"`;
  const icn = ic(it.mine ? 'edit' : 'save', 'sz');
  return where === 'col' ? `<button type="button" class="rl-save rl-pr" ${attrs} aria-pressed="${!it.mine && it.saved}"><span>${icn}</span><small class="n-save">${lbl}</small></button>`
    : `<button type="button" class="rl-save rl-pr" ${attrs} aria-pressed="${!it.mine && it.saved}">${icn}<span class="n-save">${lbl}</span></button>`;
}
function postCard(it, first) {
  const n = it.photos.length, cur = S.ph[it.k] || 0, t = titleOf(it), who = it.mine ? 'Tú' : '@' + it.u, hint = first && n > 1 && !LS.get(HINT, false);
  return `<article class="rl-card${it.liked ? ' on-like' : ''}${it.saved ? ' on-save' : ''}" data-k="${it.k}" style="--t:${tvar(it.type)}" aria-label="Publicación de ${esc(who)} en ${esc(it.place)}">
  <div class="rl-chead">${whoBtn(it)}</div>
  <div class="rl-cph${n ? '' : ' nop'}">
    <div class="rl-ph" data-r="ph" data-k="${it.k}" data-n="${n}">${n ? `<img alt="Foto de ${esc(who)} en ${esc(it.place)}" decoding="async" data-p="${esc(it.photos[cur])}"${PURL[it.photos[cur]] ? ` src="${esc(PURL[it.photos[cur]])}"` : ''}>` : it.mine ? `<button type="button" class="rl-addph rl-pr" data-am="postedit" data-id="${esc(it.id)}">${ic('img')}<span>Añadir foto</span></button>` : ''}</div>
    <i class="rl-gb"></i>
    ${n > 1 ? `<div class="rl-segs" aria-hidden="true">${segsHTML(it, false)}</div><span class="rl-cnt" aria-live="polite">${cur + 1}/${n}</span>` : ''}
    ${hint ? `<span class="rl-hint">${ic('cam')}<span>Toca a los lados para ver más fotos</span></span>` : ''}
    <button type="button" class="rl-stk rl-pr" data-r="map" data-k="${it.k}" aria-label="Ver ${esc(it.place)} en el mapa">${ic('pin')}<span>${esc(it.place)}</span></button>
  </div>
  <div class="rl-cbar">
    <button type="button" class="rl-like rl-pr" data-r="like" data-k="${it.k}" aria-label="Me gusta" aria-pressed="${it.liked}">${ic('heart', 'hz')}<span class="n-like">${it.likes}</span></button>
    <button type="button" class="rl-pr" data-r="cmt" data-k="${it.k}" aria-label="Comentarios">${ic('msg', 'mz')}<span class="n-cmt">${it.comments}</span></button>
    <button type="button" class="rl-pr" data-r="share" data-k="${it.k}" aria-label="Enviar">${ic('send', 'sz')}</button>
    <button type="button" class="rl-pr" data-r="map" data-k="${it.k}" aria-label="Ver en el mapa">${ic('map', 'sz')}</button>
    ${it.mine ? `<button type="button" class="rl-pr rl-delp" data-r="delp" data-k="${it.k}" aria-label="Eliminar publicación">${ic('trash', 'sz')}</button>` : ''}
    <i></i>${saveBtn(it, 'bar')}
  </div>
  <div class="rl-cbody"><h3>${esc(t.ttl)}</h3><div class="rl-chips">${starsHTML(it.stars)}${it.amount ? `<span class="rl-chip">${it.mine ? 'Gastaste' : 'Gastó'} ${eur(it.amount)}</span>` : ''}<span class="rl-chip">${ic(it.type)}${TYPE[it.type]}</span></div>
    ${t.note ? `<p>${esc(t.note)}</p>` : ''}<button type="button" class="rl-more" data-r="cmt" data-k="${it.k}">${cmtTxt(it)}</button></div>
</article>`;
}
const cmtTxt = it => it.comments ? `Ver ${it.comments === 1 ? 'el comentario' : `los ${it.comments} comentarios`}` : 'Añadir un comentario';
function outInner(it) {
  const others = it.ppl.filter(x => x !== 'tú');
  return `<div class="rl-blk"><div class="rl-kick">Salida con amigos · ${esc(fday(it.date))}</div><div class="rl-ttl">${esc(it.place)}</div>
    <div class="rl-sub">Con ${esc(join(others))} y tú${it.total ? ' · ' + eur(it.total) : ''}${it.payer && it.payer !== 'tú' ? ' · pagó ' + esc(it.payer) : it.payer === 'tú' ? ' · pagaste tú' : ''}</div>
    <div class="rl-ppl">${it.pplU.slice(0, 6).map(u => avHTML(u)).join('')}</div>
    <button type="button" class="rl-act rl-pr" data-r="${it.pending ? 'bell' : 'quedadas'}"><span><small>${it.share != null ? 'Tu parte' : it.pending ? 'Te la han compartido' : 'Fuisteis juntos'}</small><b>${it.share != null ? eur(it.share) : esc(cap(fday(it.date)))}</b></span><em>${it.pending ? 'Revisar' : 'Ver en Quedadas'}</em></button></div>`;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function msgInner(it) {
  return `<div class="rl-mid">${it.spin ? '<div class="rl-spin" role="progressbar" aria-label="Cargando"></div>' : ''}<div class="rl-ttl">${esc(it.title)}</div>${it.sub ? `<p>${esc(it.sub)}</p>` : ''}
    ${it.btns.length ? `<div class="rl-btns">${it.btns.map(b => `<button type="button" class="rl-cta${b[2] ? ' sec' : ''} rl-pr" ${b[0] === 'recommend' || b[0] === 'invite' ? `data-am="${b[0]}"` : `data-r="${b[0]}"`}>${esc(b[1])}</button>`).join('')}</div>` : ''}</div>`;
}
function nearPlaces() {
  let st = null; try { st = typeof state !== 'undefined' ? state : null; } catch (e) {}  // eslint-disable-line no-undef
  if (!st) return { list: [], pos: null };
  const pos = LS.get('barometro:lastPos', null), cnt = {};
  (st.visits || []).forEach(v => { const k = v.placeId || normS(v.place); if (k) cnt[k] = (cnt[k] || 0) + 1; });
  const R = 6371000, r = x => x * Math.PI / 180;
  const dist = p => { const a = Math.sin(r(p.lat - pos.lat) / 2) ** 2 + Math.cos(r(pos.lat)) * Math.cos(r(p.lat)) * Math.sin(r(p.lon - pos.lon) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
  let list = (st.places || []).filter(p => p && p.name).map(p => ({ p, n: cnt[p.id] || cnt[normS(p.name)] || 0 }));
  if (pos && pos.lat != null) list = list.filter(x => x.p.lat != null && x.p.lon != null).map(x => ({ ...x, d: dist(x.p) })).filter(x => x.d <= 3000).sort((x, y) => x.d - y.d);
  else list = list.filter(x => x.n).sort((x, y) => y.n - x.n);
  return { list: list.slice(0, 8), pos };
}
function nearInner() {
  const { list, pos } = nearPlaces();
  const fd = m => m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${dec(m / 1000)} km`;
  return `<div class="rl-near rl-sc"><h2>Cerca de ti</h2>
    <div class="rl-soon">${ic('star')}<span><b>Pronto: valoraciones de gente cerca de ti</b><small>De momento solo ves lo de tus amigos. Cuando llegue, aquí saldrán las opiniones públicas de los sitios de tu zona.</small></span></div>
    <div class="rl-lbl">${pos ? 'Tus sitios cerca' : 'Tus sitios de siempre'}</div>
    ${list.length ? list.map(x => `<button type="button" class="rl-site rl-pr" data-r="place" data-id="${esc(x.p.id)}" style="--t:${tvar(x.p.type)}"><i>${ic(tkey(x.p.type))}</i><span><b>${esc(x.p.name)}</b><small>${TYPE[tkey(x.p.type)]}${x.n ? ` · has ido ${x.n} ${x.n === 1 ? 'vez' : 'veces'}` : ''}${x.p.want ? ' · en «Quiero ir»' : ''}</small></span>${x.d != null ? `<em>${fd(x.d)}</em>` : ''}</button>`).join('')
      : `<p style="font-size:14px;opacity:.8;margin:4px 2px 10px">${pos ? 'No tienes sitios guardados a menos de 3 km.' : 'Aún no tienes sitios guardados.'}</p>`}
    <div class="rl-btns" style="justify-content:flex-start;margin-top:10px">${pos ? '' : `<button type="button" class="rl-cta rl-pr" data-r="loc">${ic('near')} Usar mi ubicación</button>`}<button type="button" class="rl-cta sec rl-pr" data-r="explore">${ic('map')} Abrir el mapa</button></div></div>`;
}
function itemHTML(it, i, firstPost) {
  const R = S.view === 'reels';
  if (it.kind === 'post') return R ? postReel(it, firstPost) : postCard(it, firstPost);
  const inner = it.kind === 'out' ? outInner(it) : it.kind === 'near' ? nearInner() : msgInner(it);
  if (R) return `<section class="rl-sec rl-dark" data-k="${it.k}" style="--t:${it.kind === 'out' ? tvar(it.type) : 'var(--accent)'}"><div class="rl-ph${it.kind === 'out' ? '' : ' soft'}"></div>${it.kind === 'out' ? '<i class="rl-gb"></i>' : ''}${inner}</section>`;
  return `<article class="rl-card" data-k="${it.k}" style="--t:${it.kind === 'out' ? tvar(it.type) : 'var(--accent)'}">${inner}</article>`;
}

/* ---------- Feed: pintar y actualizar sin saltos ---------- */
function renderFeed(force, anim) {
  if (!S.root) return;
  const items = buildItems();
  const sig = S.view + '|' + S.tab + '|' + items.map(it => it.k + (it.photos ? ':' + it.photos.join(',') : '') + (it.sig ? ':' + it.sig : '') + (it.kind === 'out' ? ':' + it.pending + it.share : '')).join('|');
  S.items = items; S.byK = {}; items.forEach(it => { S.byK[it.k] = it; });
  if (!force && sig === S.sig) { patchFeed(); return; }
  S.sig = sig;
  const old = S.feed, keepK = old && S.active && S.byK[S.active] ? S.active : null, R = S.view === 'reels';
  let firstPost = true;
  const html = items.map((it, i) => { const h = itemHTML(it, i, it.kind === 'post' && firstPost); if (it.kind === 'post') firstPost = false; return h; }).join('');
  const fw = $('.rl-fw', S.root);
  if (PG.raf) { cancelAnimationFrame(PG.raf); PG.raf = 0; } PG.drag = null;
  fw.innerHTML = `<div class="rl-feed ${R ? 'rl-reels' : 'rl-social'} rl-sc${anim ? ' rl-in' : ''}" role="feed" aria-label="${S.tab === 'cerca' ? 'Cerca de ti' : 'Publicaciones de tus amigos'}">${R ? `<div class="rl-track">${html}</div>` : html}</div>`;
  S.feed = fw.firstElementChild;
  if (R) {
    PG.secs = [...S.feed.firstElementChild.children];
    PG.secs.forEach((n, j) => { n.style.top = j * 100 + '%'; n.__far = null; });
    const j = keepK && !anim ? items.findIndex(it => it.k === keepK) : -1;
    PG.idx = j >= 0 ? j : anim || force ? 0 : Math.min(PG.idx, items.length - 1);
    pgSet(0, 0); pgFar();
    if (anim) setCompact(false);
  } else {
    PG.secs = [];
    if (keepK && !anim) { const n = S.feed.querySelector(`[data-k="${keepK}"]`); if (n) S.feed.scrollTop = n.offsetTop - 150; }
    // Solo entran con animación las tarjetas que se ven al pintar de cero; al repintar por datos nuevos, nada parpadea
    if ((!old || anim) && !rm()) { const top = S.feed.scrollTop, bot = top + (S.feed.clientHeight || 844); [...S.feed.children].forEach(c => { if (c.offsetTop < bot && c.offsetTop + c.offsetHeight > top) c.classList.add('rl-zin'); }); }
    // y la animación no se queda puesta: el contenedor que se desplaza acaba sin transform ni capa propia
    S.feed.addEventListener('animationend', e => { const t = e.target; if (t === S.feed) t.classList.remove('rl-in'); else if (t.parentNode === S.feed) t.classList.remove('rl-zin'); });
  }
  S.lastTop = S.anchor = S.feed.scrollTop;
  observe();
}
function patchFeed() {
  if (!S.feed) return;
  S.items.forEach(it => {
    if (it.kind !== 'post') return;
    const n = S.feed.querySelector(`[data-k="${it.k}"]`); if (!n) return;
    n.classList.toggle('on-like', it.liked); n.classList.toggle('on-save', it.saved && !it.mine);
    $$('.n-like', n).forEach(x => { x.textContent = it.likes; });
    $$('.n-cmt', n).forEach(x => { x.textContent = it.comments; });
    $$('.rl-like', n).forEach(x => x.setAttribute('aria-pressed', String(it.liked)));
    if (!it.mine) $$('.n-save', n).forEach(x => { x.textContent = it.saved ? 'Guardado' : 'Quiero ir'; });
    const m = $('.rl-more', n); if (m) m.textContent = cmtTxt(it);
  });
}
function observe() {
  if (S.ioL) S.ioL.disconnect(); if (S.ioA) S.ioA.disconnect(); S.ioL = S.ioA = null; S.vis.clear(); S.active = null;
  if (S.view === 'reels') {   // en Reels manda el paginador: el activo es el reel en pantalla
    S.active = S.items[PG.idx] ? S.items[PG.idx].k : null; apSync(); preload(); return;
  }
  if (!('IntersectionObserver' in W)) { $$('.rl-feed > [data-k]', S.root).forEach(loadImgs); return; }
  S.ioL = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loadImgs(e.target); }), { root: S.feed, rootMargin: '120% 0px' });
  S.ioA = new IntersectionObserver(es => { es.forEach(e => S.vis.set(e.target.dataset.k, e.intersectionRatio)); pickActive(); },
    { root: S.feed, rootMargin: '-150px 0px -90px 0px', threshold: [0, .25, .5, .6, .75, 1] });
  $$('.rl-feed > [data-k]', S.root).forEach(n => { S.ioL.observe(n); S.ioA.observe(n); });
}
function pickActive() {
  let best = null, bv = 0;
  S.vis.forEach((v, k) => { if (v >= .45 && v > bv) { bv = v; best = k; } });
  if (best !== S.active) { S.active = best; apSync(); }
}
// Los enlaces firmados caducan en una hora: se piden siempre a Amigos.signed, que los guarda y renueva
function loadImgs(node) {
  const a = AM(); if (!a || !node || !node.dataset) return;
  const it = S.byK[node.dataset.k]; if (!it || !it.photos || !it.photos.length) return;
  a.signed('post-photos', it.photos).then(u => {
    Object.assign(PURL, u);
    $$('img[data-p]', node).forEach(img => setImg(img, u[img.dataset.p]));
  }).catch(() => {});
}
function setImg(img, url) {
  if (!url) return;
  const same = img.getAttribute('src') === url;
  if (same && img.__on) return;
  img.__on = true;
  img.onload = () => { img.classList.add('ok'); fitImg(img); };
  img.onerror = () => img.classList.remove('ok');
  if (!same) img.src = url;
  else if (img.complete && img.naturalWidth) img.onload();
}
/* Fotos que no son verticales como la pantalla: enteras (contain) sobre una copia desenfocada y oscurecida
   que llena el hueco, como Instagram. Las verticales parecidas a la pantalla llenan (cover). */
function fitImg(img) {
  const box = img.parentElement; if (!box || !img.naturalWidth) return;
  const r = img.naturalWidth / img.naturalHeight;
  let cr = box.clientWidth && box.clientHeight ? box.clientWidth / box.clientHeight : 0;
  if (!cr) cr = box.closest('.rl-cph') ? .8 : S.feed && S.feed.clientHeight ? S.feed.clientWidth / S.feed.clientHeight : .46;
  // En Reels, las fotos verticales (3:4, 4:5…) llenan la pantalla como en Instagram; solo las anchas se ven enteras con fondo
  const lim = box.closest('.rl-cph') ? 1.32 : r < 1 ? 1.8 : 1.32;
  const fit = Math.abs(Math.log(r / cr)) > Math.log(lim);
  box.classList.toggle('fit', fit);
  // Borde de arriba y de abajo de la foto ancha difuminado con el fondo (sin corte brusco)
  if (fit && r > cr) box.style.setProperty('--e', ((1 - cr / r) / 2 * 100).toFixed(1) + '%'); else box.style.removeProperty('--e');
  let c = $('canvas.rl-bg', box);
  if (!fit) { if (c) c.hidden = true; return; }
  if (!c) { c = D.createElement('canvas'); c.className = 'rl-bg'; c.width = 36; c.height = 64; c.setAttribute('aria-hidden', 'true'); box.insertBefore(c, box.firstChild); }
  c.hidden = false;
  const W0 = img.naturalWidth, H0 = img.naturalHeight, k = 36 / 64;
  let sw = W0, sh = W0 / k; if (sh > H0) { sh = H0; sw = H0 * k; }
  const sx = Math.round((W0 - sw) / 2), sy = Math.round((H0 - sh) / 2), src = img.currentSrc || img.src, job = c.__job = (c.__job || 0) + 1;
  const paint = bm => { if (c.__job !== job) return; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.clearRect(0, 0, 36, 64); x.drawImage(bm, 0, 0, 9, 16, 0, 0, 36, 64); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, 36, 64); };
  // Fotos grandes: se reducen fuera del hilo principal (el archivo ya está en la caché), así pasar de reel no da tirones
  if (BGC.has(src)) { paint(BGC.get(src)); return; }
  if (W.createImageBitmap && W.fetch && /^https?:/.test(src)) {
    fetch(src).then(r => r.ok ? r.blob() : Promise.reject(r.status))
      .then(bl => createImageBitmap(bl, sx, sy, Math.max(1, Math.round(sw)), Math.max(1, Math.round(sh)), { resizeWidth: 9, resizeHeight: 16, resizeQuality: 'medium' }))
      .then(bm => { BGC.set(src, bm); while (BGC.size > 60) { const o = BGC.keys().next().value; const v = BGC.get(o); BGC.delete(o); if (v && v.close) v.close(); } paint(bm); })
      .catch(() => { if (c.__job === job) bgSync(c, img, sx, sy, sw, sh); });
    return;
  }
  bgSync(c, img, sx, sy, sw, sh);
}
const BGC = new Map();   // fondo difuminado ya hecho, por foto
function bgSync(c, img, sx, sy, sw, sh) {
  try {   // un recorte del centro con la forma del hueco, a 36×64: el desenfoque lo pone el CSS y no cuesta nada al mover
    const x = c.getContext('2d');
    // se reduce a 9×16 y se vuelve a ampliar (eso ya difumina), y se oscurece: así no hace falta filter en el CSS
    const m = SOFT || (SOFT = D.createElement('canvas')); m.width = 9; m.height = 16;
    const mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high';
    mx.drawImage(img, sx, sy, sw, sh, 0, 0, 9, 16);
    x.imageSmoothingQuality = 'high'; x.clearRect(0, 0, 36, 64); x.drawImage(m, 0, 0, 9, 16, 0, 0, 36, 64);
    x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, 36, 64);
  } catch (e) {}
}

/* ---------- Varias fotos: tercios, avance cada 4 s y barra abajo ---------- */
let SOFT = null;  // lienzo pequeño para el fondo difuminado
const PURL = {};  // enlaces firmados ya conocidos (ruta → url)
const AP = { k: null, acc: 0, t0: 0, run: false, iv: 0 };
function nodeOf(k) { return S.feed && S.feed.querySelector(`[data-k="${k}"]`); }
function apCan() { return !!AP.k && !rm() && !D.hidden && visible() && S.hold !== AP.k && S.shrinkK !== AP.k && !S.layer && !sheetOpen() && !S.tipOpen && !fabOpen() && !W.__pinch && Date.now() - S.scT > 160; }
const fabOpen = () => { const f = D.getElementById('fabs'); return !!(f && f.classList.contains('open')); };  // el menú del «+» de la app
function setSegs(k, run) { const it = S.byK[k], n = nodeOf(k); if (!it || !n) return; const sg = $('.rl-segs', n); if (!sg) return; sg.innerHTML = segsHTML(it, run); sg.classList.toggle('pause', !AP.run); }
function apSync() {
  const it = S.active && S.byK[S.active], k = it && it.photos && it.photos.length > 1 ? S.active : null;
  if (k !== AP.k) {
    const prev = AP.k; AP.k = k; AP.acc = 0; AP.t0 = Date.now(); AP.run = false;
    if (prev) setSegs(prev, false);
    if (k) setSegs(k, true);
  }
  if (AP.k && !AP.iv) AP.iv = setInterval(apTick, 200);
  if (!AP.k && AP.iv) { clearInterval(AP.iv); AP.iv = 0; }
  apTick();
}
function apTick() {
  if (!AP.k) return;
  const can = apCan(), now = Date.now();
  if (can !== AP.run) { if (can) AP.t0 = now; else AP.acc += now - AP.t0; AP.run = can; const n = nodeOf(AP.k), sg = n && $('.rl-segs', n); if (sg) sg.classList.toggle('pause', !can); }
  if (AP.run && AP.acc + (now - AP.t0) >= 4000) { AP.acc = 0; AP.t0 = now; step(AP.k, 1, false); }
}
function step(k, d, manual) {
  const it = S.byK[k], node = nodeOf(k); if (!it || !node) return;
  const n = it.photos.length, cur = S.ph[k] || 0, nx = manual ? cur + d : (cur + 1) % n;
  if (manual && (nx < 0 || nx >= n)) return;
  S.ph[k] = nx;
  const img = $('img[data-p]', node);
  if (img) { img.dataset.p = it.photos[nx]; img.classList.remove('r', 'l'); void img.offsetWidth; if (!rm()) img.classList.add(d > 0 ? 'r' : 'l'); const u = PURL[it.photos[nx]]; if (u) setImg(img, u); loadImgs(node); }
  const c = $('.rl-cnt', node); if (c) { c.setAttribute('aria-live', manual ? 'polite' : 'off'); c.textContent = `${nx + 1}/${n}`; }
  AP.acc = 0; AP.t0 = Date.now();
  if (manual) {
    LS.set(HINT, true); $$('.rl-hint', S.root).forEach(h => h.remove());
    S.shrinkK = k; node.classList.add('shr');
    later('shr', () => { S.shrinkK = null; node.classList.remove('shr'); apTick(); }, 3000);
    AP.run = false;
  }
  setSegs(k, AP.k === k);
}
function photoTap(e, k, box) {
  const it = S.byK[k]; if (!it) return;
  const now = Date.now(), n = it.photos ? it.photos.length : 0;
  let zone = 0;
  if (n > 1) { const b = box.getBoundingClientRect(), fx = (e.clientX - b.left) / (b.width || 1); zone = fx < 1 / 3 ? -1 : fx > 2 / 3 ? 1 : 0; }
  if (S.lastTap && S.lastTap.k === k && now - S.lastTap.t < 260) { S.lastTap = null; clearTimeout(T.tap); like(it, true, true); return; }
  S.lastTap = { k, t: now }; clearTimeout(T.tap);
  if (zone) T.tap = setTimeout(() => step(k, zone, true), 220);
}

/* ---------- Me gusta, comentarios, guardar, mapa ---------- */
function like(it, on, burst) {
  const a = AM(); if (!a || it.kind !== 'post') return;
  if (on === undefined) on = !it.liked;
  const p = a.likePost(it.id, on);
  if (p) { it.liked = !!p.liked; it.likes = p.likes || 0; } else { it.liked = !!on; }
  LS.set(HINT, true);
  const n = nodeOf(it.k); if (!n) return;
  patchFeed();
  const lb = $('.rl-like', n); if (lb && it.liked) { lb.classList.remove('bump'); void lb.offsetWidth; lb.classList.add('bump'); }
  if (burst && !rm()) {
    const host = S.view === 'reels' ? n : $('.rl-cph', n) || n;
    $$('.rl-big,.rl-burst', host).forEach(x => x.remove());
    const cols = ['var(--accent)', 'var(--acc-d)', '#FFFFFF'];
    host.insertAdjacentHTML('beforeend', `<div class="rl-burst">${Array.from({ length: 12 }, (_, i) => `<span style="transform:rotate(${i * 30}deg)"><i style="background:${cols[i % 3]};${i % 2 ? 'width:8px;height:8px' : ''}"></i></span>`).join('')}</div><svg class="rl-i rl-big" aria-hidden="true"><use href="#rl-heart"/></svg>`);
    later('big' + it.k, () => $$('.rl-big,.rl-burst', host).forEach(x => x.remove()), 1000);
  }
}
function goMap(it) {
  if (!it) return;
  if (it.lat != null && it.lon != null) {
    LS.set('barometro:amigos:mapfr', true); B.setTab('explorar');
    setTimeout(() => { try { if (typeof lmap !== 'undefined' && lmap) lmap.setView([it.lat, it.lon], 16); } catch (e) {} }, 700); // eslint-disable-line no-undef
  } else W.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((it.place || '') + (it.address ? ', ' + it.address : ''))}`, '_blank', 'noopener');
}

/* ---------- Toques ---------- */
function onClick(e) {
  if (W.__pinch || Date.now() - (W.__pinchEnd || 0) < 450) { e.preventDefault(); e.stopPropagation(); return; }   // al soltar después de ampliar una foto
  if (Date.now() < S.noClick) { e.preventDefault(); e.stopPropagation(); return; }   // el click que deja un arrastre
  const t = e.target.closest('[data-r]'); if (!t || !S.root.contains(t)) return;
  const r = t.dataset.r, it = t.dataset.k ? S.byK[t.dataset.k] : null, a = AM();
  if (S.tipOpen && r !== 'brand' && r !== 'week' && !t.closest('.rl-tip')) hideTip();
  switch (r) {
    case 'tab': setTab(t.dataset.v); break;
    case 'brand': brandClick(t); break;
    case 'view': hideTip(); if (t.dataset.v !== S.view) setView(t.dataset.v, true); break;
    case 'week': if (S.tipOpen) hideTip(); else showTip(); break;
    case 'bell': if (a) a.openNotifs(); else B.toast('Cargando amigos…'); break;
    case 'me': openProf(); break;
    case 'amme': if (a) a.openMe(); break;
    case 'expand': setCompact(false); break;
    case 'salidas': hideTip(); B.setTab('salidas'); break;
    case 'toggle': toggleView(); break;
    case 'coachTry': coachDone(); toggleView(); break;
    case 'coachOk': coachDone(); break;
    case 'mom': e.stopPropagation(); openMoms(t.dataset.o); break;
    case 'mc': e.stopPropagation(); newMoment(); break;
    case 'add': if (a) a.openAdd(); break;
    case 'cerca': setTab('cerca'); break;
    case 'quedadas': B.setTab('quedadas'); break;
    case 'explore': B.setTab('explorar'); break;
    case 'retry': S.amFail = false; renderFeed(true); attachAmigos(); break;
    case 'place': if (typeof W.openPlace === 'function') W.openPlace(t.dataset.id); break;
    case 'loc':
      if (typeof W.getPosition !== 'function') { B.toast('No se puede saber dónde estás'); break; }
      t.disabled = true; W.getPosition().then(() => renderFeed(true)).catch(() => { t.disabled = false; B.toast('Sin permiso de ubicación'); });
      break;
    case 'ph': photoTap(e, t.dataset.k, t); break;
    case 'like': if (it) like(it); break;
    case 'cmt': if (a && it) a.openPost(it.id); break;
    case 'save': if (it && !it.mine && !it.saved) { it.saved = true; setTimeout(patchFeed, 0); } break;  // amigos.js lo guarda en «Quiero ir»
    case 'share': if (it) openShare(it); break;
    case 'map': if (it) goMap(it); break;
    case 'delp': if (it && it.mine && a && a.deletePost) delPost(it, t); break;
  }
}
// Eliminar una publicación tuya: primer toque pregunta, el segundo la borra
function delPost(it, t) {
  if (t.dataset.ask !== '1') {
    t.dataset.ask = '1'; t.classList.add('on-ask'); const sm = $('small', t); if (sm) sm.textContent = '¿Seguro?';
    if (!sm) B.toast('Toca otra vez la papelera para eliminarla');
    later('delp', () => { t.dataset.ask = ''; t.classList.remove('on-ask'); if (sm) sm.textContent = 'Eliminar'; }, 3500); return;
  }
  clearTimeout(T.delp); t.disabled = true;
  const card = t.closest('.rl-card,.rl-sec');
  if (card && !rm()) card.classList.add('rl-gone');
  AM().deletePost(it.id).catch(() => { t.disabled = false; t.dataset.ask = ''; t.classList.remove('on-ask'); if (card) card.classList.remove('rl-gone'); B.toast('⚠️ No se pudo eliminar'); });
}
function onDown(e) {
  hideSwHint();
  const br = e.target.closest('[data-r="brand"]'); if (br) { brandDown(e); return; }
  swDown(e);
  const ph = e.target.closest('.rl-ph[data-k]'); if (ph) { S.hold = ph.dataset.k; apTick(); }
  pgDown(e);
}
function onMove(e) { if (BR.down) brandMove(e); if (SW.d) swMove(e); if (PG.drag) pgMove(e); }
function onUp(e) {
  if (BR.down) brandUp(e);
  if (SW.d) swUp(e);
  if (PG.drag) pgUp(e);
  if (S.hold) { S.hold = null; apTick(); }
}

/* ---------- Momentos que se encogen al bajar (en las dos vistas) ---------- */
function setCompact(on) {
  if (S.cmp === on || !S.root) return;
  S.cmp = on; S.lock = Date.now() + 450; S.anchor = S.lastTop;
  S.root.classList.toggle('rl-cmp', on); setBarCmp(on);  // la barra de abajo también se encoge
  if (on) hideTip();
}
// Solo la barra y el «+» (no todo el documento: cambiar una clase del body recalculaba la página entera)
function setBarCmp(on) { ['rbar', 'fabs'].forEach(id => { const el = D.getElementById(id); if (el) el.classList.toggle('rv-cmp', on); }); }
function unshrink() { if (!S.shrinkK) return; const n = nodeOf(S.shrinkK); if (n) n.classList.remove('shr'); S.shrinkK = null; clearTimeout(T.shr); }
function feedAt(top) {
  if (S.lock && Date.now() < S.lock) { S.anchor = top; S.lastTop = top; return; }
  if (S.shrinkK && Math.abs(top - S.lastTop) > 6) unshrink();
  const last = S.lastTop, dir = top > last ? 1 : top < last ? -1 : S.dir;
  if (dir !== S.dir) { S.dir = dir; S.anchor = last; }
  S.lastTop = top;
  if (top < 20) { setCompact(false); return; }
  if (dir > 0 && top - S.anchor > 40 && top > 80) setCompact(true);
  else if (dir < 0 && S.anchor - top > 30) setCompact(false);
}
function onScroll(e) {
  const el = e.target; if (el !== S.feed) return;
  // Reels no se desplaza con scroll: si el navegador lo mueve (p. ej. al enfocar con el teclado), se deja en su sitio
  if (S.view === 'reels') { if (el.scrollTop) el.scrollTop = 0; return; }
  S.scT = Date.now();
  if (!S.raf) S.raf = requestAnimationFrame(() => { S.raf = 0; if (S.feed) feedAt(S.feed.scrollTop); });
  if (S.tipOpen) hideTip();
}

/* ---------- Deslizar el Inicio hacia la derecha: historia nueva ----------
   La pantalla de la historia entra desde la izquierda pegada al dedo; al soltar
   (más de un tercio, o un gesto rápido) se queda y se abre la galería en ese mismo toque. */
const SW = { d: null, raf: 0 };
const SWHINT = 'barometro:reels:swipeHint';
function swDown(e) {
  if (!e.isPrimary) { if (SW.d) swBack(); return; }   // segundo dedo: es para ampliar la foto
  if (S.layer || e.button > 0 || !S.feed || !S.feed.contains(e.target) || sheetOpen()) return;
  if (e.target.closest('input,textarea,select,.rl-mrow,.rl-strip,.rl-tabs,.leaflet-container')) return;
  const a = AM(); if (!a || !a.ready()) return;
  SW.d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, dx: 0, w: W.innerWidth || 1, s: [[e.timeStamp, e.clientX]], el: null };
}
function swMove(e) {
  const d = SW.d; if (!d || e.pointerId !== d.id) return;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  if (!d.on) {
    if ((PG.drag && PG.drag.on) || Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { SW.d = null; return; }
    if (dx < -14) { SW.d = null; return; }
    if (dx < 14 || dx < Math.abs(dy) * 1.3) return;
    d.on = true; d.x0 += 14; PG.drag = null;
    try { S.feed.setPointerCapture(e.pointerId); } catch (er) {}
    clearTimeout(T.tap); S.lastTap = null; S.hold = null; if (S.tipOpen) hideTip();
    newMoment(true);   // la pantalla, sin abrir aún la galería
    const el = S.layer; if (!el || el.dataset.kind !== 'mc') { SW.d = null; return; }
    d.el = el; el.classList.remove('in'); el.classList.add('rl-swp'); el.style.transition = 'none'; el.style.transform = 'translate3d(-100%,0,0)';
  }
  d.dx = Math.max(0, e.clientX - d.x0);
  d.s.push([e.timeStamp, e.clientX]); if (d.s.length > 8) d.s.shift();
  if (!SW.raf) SW.raf = requestAnimationFrame(() => { SW.raf = 0; const z = SW.d; if (z && z.el) z.el.style.transform = `translate3d(${Math.round(z.dx - z.w)}px,0,0)`; });
}
function swUp(e) {
  const d = SW.d; if (!d || (e.pointerId != null && e.pointerId !== d.id)) return;
  SW.d = null; if (!d.on) return;
  if (SW.raf) { cancelAnimationFrame(SW.raf); SW.raf = 0; }
  S.noClick = Date.now() + 400;
  const el = d.el; if (!el || S.layer !== el) return;
  const t = e.timeStamp || performance.now(), a = d.s.find(p => t - p[0] < 90) || d.s[0], b = d.s[d.s.length - 1];
  const v = a === b ? 0 : (b[1] - a[1]) / Math.max(8, b[0] - a[0]);
  const ok = e.type !== 'pointercancel' && (v > 0.35 || (v > -0.2 && d.dx > d.w * 0.33));
  const rest = ok ? d.w - d.dx : d.dx, dur = rm() ? 0 : Math.round(Math.max(170, Math.min(320, rest * 0.5 / Math.max(Math.abs(v), 1) + 90)));
  el.style.transition = `transform ${dur}ms cubic-bezier(.2,.8,.2,1)`;
  el.style.transform = ok ? 'translate3d(0,0,0)' : 'translate3d(-100%,0,0)';
  if (ok) {
    LS.set(SWHINT, true);
    setTimeout(() => { if (el.isConnected) { el.style.transition = ''; el.style.transform = ''; el.classList.remove('rl-swp'); } }, dur + 30);
    const i = $('#rlMcPick', el); if (i) try { i.click(); } catch (er) {}   // en este mismo toque, o el navegador no deja abrir la galería
  } else setTimeout(() => { if (S.layer === el) closeLayer(true); }, dur + 20);
}
function swBack() { const d = SW.d; SW.d = null; if (d && d.on && d.el && S.layer === d.el) { d.el.style.transition = 'transform .2s ease-in'; d.el.style.transform = 'translate3d(-100%,0,0)'; setTimeout(() => { if (S.layer === d.el) closeLayer(true); }, 220); } }
// Una vez: «Tu círculo = historia · o desliza a la derecha»
function swHint() {
  if (!S.on || LS.get(SWHINT, false) || !LS.get(COACH, false)) return;
  if (!visible() || S.layer || sheetOpen() || S.cmp || $('.rl-cbox', S.root)) { later('swh', swHint, 4000); return; }
  const me = $('.rl-top [data-r="mc"], .rl-top .rl-mom[data-o="me"], .rl-top .rl-dbtn', S.root) || $('.rl [data-r="mc"]', S.root);
  if (!me) return;
  const r = me.getBoundingClientRect(), R = S.root.getBoundingClientRect(); if (!r.width) return;
  LS.set(SWHINT, true);
  S.root.insertAdjacentHTML('beforeend', `<div class="rl-swh" style="left:${Math.round(r.left - R.left + r.width / 2)}px;top:${Math.round(r.bottom - R.top + 8)}px" role="status"><b>Tu círculo = historia</b><small>o desliza la pantalla hacia la derecha →</small></div>`);
  me.classList.add('rl-swpulse');
  later('swhx', hideSwHint, 6500);
}
function hideSwHint() { if (!S.root) return; const h = $('.rl-swh', S.root); if (!h) return; h.classList.add('out'); setTimeout(() => h.remove(), 260); $$('.rl-swpulse', S.root).forEach(n => n.classList.remove('rl-swpulse')); }

/* ---------- Reels: paginador propio, un reel por gesto ----------
   El reel sigue al dedo 1:1 (transform en una sola capa, sin scroll del navegador ni layout),
   y al soltar va al siguiente o al anterior según lo arrastrado o la velocidad del gesto.
   Nunca se queda a medias ni salta dos. */
const PG = { idx: 0, drag: null, raf: 0, secs: [], wheelT: 0, wheelLock: false };
const pgTrack = () => S.feed && S.view === 'reels' ? S.feed.firstElementChild : null;
function pgSet(off, dur) {
  const tr = pgTrack(); if (!tr) return;
  tr.style.transition = dur ? `transform ${dur}ms cubic-bezier(.2,.75,.3,1)` : 'none';
  tr.style.transform = `translate3d(0,calc(${-PG.idx * 100}% + ${Math.round(off || 0)}px),0)`;
}
function go(i, dur) {
  const n = S.items.length; if (!n) return;
  i = Math.max(0, Math.min(n - 1, i));
  const prev = PG.idx; PG.idx = i;
  const d = rm() ? 0 : dur == null ? 300 : dur;
  pgSet(0, d);
  S.scT = Date.now() + d;   // el avance automático de fotos espera a que se asiente
  if (i !== prev) pgChanged(prev);
}
function pgChanged(prev) {
  const i = PG.idx;
  if (i === 0 || i < prev) setCompact(false); else setCompact(true);
  unshrink(); if (S.tipOpen) hideTip();
  pgFar(); preload();
  S.active = S.items[i] ? S.items[i].k : null; apSync();
}
// Los reels lejanos no se pintan (content-visibility), los cercanos sí
function pgFar() { PG.secs.forEach((n, j) => { const far = Math.abs(j - PG.idx) > 2; if (n.__far !== far) { n.__far = far; n.classList.toggle('far', far); n.setAttribute('aria-hidden', String(j !== PG.idx)); } else if (!far) n.setAttribute('aria-hidden', String(j !== PG.idx)); }); }
function pgDown(e) {
  if (!e.isPrimary && PG.drag) { const d = PG.drag; PG.drag = null; if (d.on) pgSet(0, 220); S.noClick = Date.now() + 500; return; }   // segundo dedo: es para ampliar la foto, no para pasar de reel
  if (S.view !== 'reels' || !S.feed || !e.isPrimary || e.button > 0 || !S.feed.contains(e.target)) return;
  if (e.target.closest('.rl-near,input,textarea')) return;
  PG.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, off: 0, s: [[e.timeStamp, e.clientY]], h: S.feed.clientHeight || 1 };
}
function pgMove(e) {
  const d = PG.drag; if (!d || e.pointerId !== d.id) return;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  if (!d.on) {
    if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) { if (Math.abs(dx) > 14) PG.drag = null; return; }
    d.on = true; d.y0 += dy > 0 ? 8 : -8;   // sin salto al empezar
    try { S.feed.setPointerCapture(e.pointerId); } catch (er) {}
    clearTimeout(T.tap); S.lastTap = null; S.hold = null; S.scT = Date.now() + 9e9;
    if (S.tipOpen) hideTip();
  }
  d.s.push([e.timeStamp, e.clientY]); if (d.s.length > 8) d.s.shift();
  let off = e.clientY - d.y0; const last = S.items.length - 1;
  if ((PG.idx <= 0 && off > 0) || (PG.idx >= last && off < 0)) off *= 0.3;   // tope elástico en los extremos
  d.off = off;
  if (!PG.raf) PG.raf = requestAnimationFrame(() => { PG.raf = 0; if (PG.drag && PG.drag.on) pgSet(PG.drag.off, 0); });
}
function pgUp(e) {
  const d = PG.drag; if (!d || (e.pointerId != null && e.pointerId !== d.id)) return;
  PG.drag = null;
  if (!d.on) return;
  if (PG.raf) { cancelAnimationFrame(PG.raf); PG.raf = 0; }
  S.noClick = Date.now() + 400;
  const t = e.timeStamp || performance.now(), s = d.s, a = s.find(p => t - p[0] < 90) || s[s.length - 2] || s[0], b = s[s.length - 1];
  const v = a === b ? 0 : (b[1] - a[1]) / Math.max(8, b[0] - a[0]);   // px/ms; positivo = el dedo baja = reel anterior
  const off = d.off, h = d.h, n = S.items.length;
  let dir = 0;
  if (Math.abs(v) > 0.3) dir = v < 0 ? 1 : -1;
  else if (Math.abs(off) > h * 0.2) dir = off < 0 ? 1 : -1;
  const to = Math.max(0, Math.min(n - 1, PG.idx + dir));
  const remain = Math.abs((PG.idx - to) * h - off);
  const dur = Math.round(Math.max(190, Math.min(340, remain * 0.45 / Math.max(Math.abs(v), 1) + 110)));
  // se parte de donde está el dedo y se anima hasta el reel elegido
  const cur = PG.idx; PG.idx = to;
  const tr = pgTrack();
  if (tr) { tr.style.transition = 'none'; tr.style.transform = `translate3d(0,calc(${-cur * 100}% + ${Math.round(off)}px),0)`; void tr.offsetHeight; }
  pgSet(0, rm() ? 0 : dur);
  S.scT = Date.now() + dur;
  if (to !== cur) pgChanged(cur); else apTick();
}
// Ratón o trackpad: un reel por gesto (la inercia del trackpad no salta varios)
function onWheel(e) {
  if (S.view !== 'reels' || !S.feed || !S.feed.contains(e.target) || e.ctrlKey || S.layer) return;
  if (e.target.closest('.rl-near')) return;
  e.preventDefault();
  const now = Date.now(), quiet = now - PG.wheelT > 240; PG.wheelT = now;
  if (PG.wheelLock && !quiet) return;
  if (Math.abs(e.deltaY) < 6) return;
  PG.wheelLock = true; later('wl', () => { PG.wheelLock = false; }, 420);
  go(PG.idx + (e.deltaY > 0 ? 1 : -1));
}
function onKey(e) {
  if (e.key === 'Escape' && S.layer && !sheetOpen()) { e.preventDefault(); if (S.layer.dataset.kind === 'mc' && mcEscape()) return; closeLayer(); return; }
  if (S.view !== 'reels' || S.layer || sheetOpen() || !visible() || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
  const k = e.key, d = k === 'ArrowDown' || k === 'PageDown' ? 1 : k === 'ArrowUp' || k === 'PageUp' ? -1 : 0;
  if (d) { e.preventDefault(); go(PG.idx + d); } else if (k === 'Home') { e.preventDefault(); go(0); }
}
// Con el teclado (Tab) se va al reel que tiene el foco
function onFocusIn(e) {
  if (S.view !== 'reels' || !S.feed || !S.feed.contains(e.target)) return;
  const sec = e.target.closest('.rl-sec'); const j = sec ? PG.secs.indexOf(sec) : -1;
  if (j >= 0 && j !== PG.idx) go(j, 0);
  S.feed.scrollTop = 0;
}
// Fotos del reel actual, el siguiente y el anterior: enlaces firmados y decodificadas antes de llegar
const PRE = new Map();
function preload() {
  const a = AM(); if (!a || S.view !== 'reels') return;
  const near = [PG.idx, PG.idx + 1, PG.idx - 1, PG.idx + 2].map(i => S.items[i]).filter(it => it && it.kind === 'post' && it.photos.length);
  near.forEach(it => { const n = nodeOf(it.k); if (n) loadImgs(n); });
  const paths = near.slice(0, 3).flatMap(it => it.photos);
  if (!paths.length) return;
  a.signed('post-photos', paths).then(u => {
    Object.assign(PURL, u);
    paths.forEach(p => { const url = u[p]; if (!url || PRE.has(url) || !S.on) return; const im = new Image(); im.decoding = 'async'; im.src = url; if (im.decode) im.decode().catch(() => {}); PRE.set(url, im); });
    while (PRE.size > 24) PRE.delete(PRE.keys().next().value);
  }).catch(() => {});
}

/* ---------- Compartir ---------- */
let SH = null;
const postUrl = id => `${location.origin}${location.pathname.replace(/index\.html$/, '')}?post=${encodeURIComponent(id)}`;
function openShare(it) {
  const a = AM(); if (!a || !a.ready()) { B.toast('Compartir necesita tu cuenta'); return; }
  SH = { it, sel: new Set(), q: '', msg: '' };
  if (!S.shEl) {
    const el = D.createElement('div'); el.className = 'backdrop rl-sh'; el.hidden = true;
    el.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="Compartir"><div class="grabber"></div><div class="sheet-body"></div></div>';
    D.body.appendChild(el); S.shEl = el;
    el.addEventListener('mousedown', ev => { if (ev.target === el) closeShare(); });
    el.addEventListener('click', onShareClick);
    el.addEventListener('input', ev => { if (!SH) return; if (ev.target.id === 'rlShQ') { SH.q = ev.target.value; $('.rl-shf', el).innerHTML = shFriends(); } if (ev.target.id === 'rlShM') SH.msg = ev.target.value; });
  }
  renderShare();
  if (typeof W.openModal === 'function') W.openModal(S.shEl); else { S.shEl.hidden = false; S.shEl.classList.add('open'); }
  apTick();
}
function closeShare() { if (!S.shEl) return; if (typeof W.closeModal === 'function') W.closeModal(S.shEl); else { S.shEl.classList.remove('open'); S.shEl.hidden = true; } setTimeout(apTick, 300); }
function shFriends() {
  const a = AM(), q = normS(SH.q).replace(/^@/, '');
  const list = a.friends().filter(f => f.id !== SH.it.owner && (!q || normS(f.u).includes(q)));
  if (!list.length) return `<p style="grid-column:1/-1;padding:12px 0;text-align:center;color:var(--muted);font-size:13px">${a.friends().length ? 'Nadie con ese nombre' : 'Aún no tienes amigos en Barómetro'}</p>`;
  return list.map(f => `<button type="button" class="rl-pr" data-sh="pick" data-id="${esc(f.id)}" aria-pressed="${SH.sel.has(f.id)}" aria-label="@${esc(f.u)}"><span class="rl-av" style="--avc:${a.color(f.u)}">${a.avatar(f.u) ? `<img src="${esc(a.avatar(f.u))}" alt="">` : esc(f.u[0])}<span class="ck">${ic('check')}</span></span><small>@${esc(f.u)}</small></button>`).join('');
}
function renderShare() {
  const it = SH.it, u = it.photos && PURL[it.photos[S.ph[it.k] || 0]], n = SH.sel.size;
  $('.sheet-body', S.shEl).innerHTML = `<div class="rl-shh"><span class="rl-thumb" style="--t:${tvar(it.type)}">${u ? `<img src="${esc(u)}" alt="">` : ''}</span><div><b>Compartir</b><small>${esc(it.place)}${it.mine ? '' : ' · de @' + esc(it.u)}</small></div><button type="button" class="rl-shx" data-sh="close" aria-label="Cerrar">${ic('x')}</button></div>
    <div class="rl-shl">Enviar a tus amigos</div>
    <label class="rl-field">${ic('search')}<span class="rl-vh">Buscar amigos</span><input id="rlShQ" value="${esc(SH.q)}" placeholder="Buscar" autocomplete="off" autocapitalize="none"></label>
    <div class="rl-shf">${shFriends()}</div>
    <div class="rl-shsend"><label class="rl-field"><span class="rl-vh">Mensaje</span><input id="rlShM" value="${esc(SH.msg)}" maxlength="140" placeholder="Añade un mensaje…" autocomplete="off"></label><button type="button" class="rl-pr" data-sh="send" aria-disabled="${!n}">${ic('send')}Enviar${n > 1 ? ' (' + n + ')' : ''}</button></div>
    <div class="rl-shl">Compartir fuera</div>
    <div class="rl-shout"><button type="button" class="rl-pr" data-sh="copy"><span>${ic('link')}</span>Copiar enlace</button><button type="button" class="rl-pr" data-sh="wa"><span>${ic('phone')}</span>WhatsApp</button><button type="button" class="rl-pr" data-sh="more"><span>${ic('dots')}</span>Más…</button></div>
    <p style="font-size:12px;color:var(--muted);line-height:1.4">El enlace solo lo abren tus amigos que ya pueden ver esta publicación.</p>`;
}
async function onShareClick(e) {
  const b = e.target.closest('[data-sh]'); if (!b || !SH) return;
  const a = AM(), it = SH.it, url = postUrl(it.id), text = `${it.place} · ${it.mine ? 'te lo recomiendo' : 'lo recomienda @' + it.u} en Barómetro`;
  switch (b.dataset.sh) {
    case 'close': closeShare(); break;
    case 'pick': { const id = b.dataset.id; SH.sel.has(id) ? SH.sel.delete(id) : SH.sel.add(id); b.setAttribute('aria-pressed', String(SH.sel.has(id))); const s = $('[data-sh="send"]', S.shEl), n = SH.sel.size; s.setAttribute('aria-disabled', String(!n)); s.innerHTML = `${ic('send')}Enviar${n > 1 ? ' (' + n + ')' : ''}`; break; }
    case 'send': {
      if (!SH.sel.size) { B.toast('Elige al menos a un amigo'); break; }
      const ids = [...SH.sel], names = a.friends().filter(f => SH.sel.has(f.id)).map(f => '@' + f.u);
      b.setAttribute('aria-disabled', 'true');
      try { const n = await a.sharePost(it.id, ids, SH.msg.trim()); closeShare(); plane(); B.toast(n ? `Enviado a ${join(names)}` : 'No le llega a nadie: la publicación es solo para algunos amigos'); }
      catch (er) { console.warn(er); b.setAttribute('aria-disabled', 'false'); B.toast(navigator.onLine === false ? '📴 Sin conexión: inténtalo cuando vuelva' : '⚠️ No se pudo enviar. Inténtalo de nuevo'); }
      break;
    }
    case 'copy': try { await navigator.clipboard.writeText(url); B.toast('🔗 Enlace copiado'); } catch (er) { B.toast(url); } break;
    case 'wa': W.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); break;
    case 'more':
      try { if (navigator.share) { await navigator.share({ title: 'Barómetro', text, url }); break; } } catch (er) { if (er && er.name === 'AbortError') break; }
      try { await navigator.clipboard.writeText(text + ' ' + url); B.toast('🔗 Enlace copiado'); } catch (er) {}
      break;
  }
}
function plane() { if (rm()) return; D.body.insertAdjacentHTML('beforeend', `<span class="rl-plane" aria-hidden="true">${ic('plane')}</span>`); const p = D.body.lastElementChild; setTimeout(() => p.remove(), 1200); }

/* ---------- Capas a pantalla completa ---------- */
function openLayer(kind, cls, anim) {
  closeLayer(true);
  const el = D.createElement('section'); el.className = `rl-layer ${cls} ${anim || 'in'}`; el.dataset.kind = kind;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  D.body.appendChild(el); S.layer = el; apTick();
  return el;
}
function closeLayer(now) {
  const el = S.layer; if (!el) return;
  S.layer = null; clearInterval(V.iv); V.iv = 0;
  if (el.dataset.kind === 'mc' && MC && MC.url) { URL.revokeObjectURL(MC.url); }
  if (el.dataset.kind === 'mc') MC = null;
  if (now || rm()) el.remove(); else { el.classList.remove('in', 'zin', 'rl-pushin'); el.classList.add(el.dataset.kind === 'prof' ? 'rl-pushout' : 'out'); setTimeout(() => el.remove(), 320); }
  renderMoms(); setTimeout(apTick, 50);
}
const setK = (el, w) => el.style.setProperty('--k', String(Math.max(.3, (w || 390) / 390)));
function tSt(sty, col, size) {
  col = /^#[0-9A-Fa-f]{6}$/.test(col || '') ? col : '#FFFFFF';
  const f = n => `calc(var(--k,1) * ${Math.round(n)}px)`, dark = col === '#111111' || col === '#B794FF';
  if (sty === 1) return `font-weight:800;font-size:${f(size * .74)};line-height:.95;color:${col === '#111111' ? '#FFFFFF' : col};text-shadow:0 0 10px ${col},0 0 26px ${col}`;
  if (sty === 2) return `display:inline-block;font-weight:800;font-size:${f(size * .6)};line-height:1.1;padding:.15em .4em .2em;border-radius:.2em;background:${col};color:${dark ? '#FFFFFF' : '#13100D'};transform:translate(-50%,-50%) rotate(-2deg)`;
  if (sty === 3) return `font-weight:600;font-style:italic;font-size:${f(size * .62)};line-height:1.15;color:${col};text-shadow:0 2px 12px rgba(0,0,0,.6)`;
  return `font-weight:800;font-size:${f(size * .74)};line-height:.9;letter-spacing:-.01em;color:${col};text-shadow:0 3px 18px rgba(0,0,0,.45)`;
}

/* ---------- Tu perfil (el avatar de arriba): como en la maqueta, con tus datos de verdad ---------- */
const PF = { tab: 'posts', urls: {} };
function stateOf() { try { return typeof state !== 'undefined' ? state : null; } catch (e) { return null; } } // eslint-disable-line no-undef
function openProf() {
  const a = AM();
  if (!a) { if (typeof W.loadAmigos === 'function') W.loadAmigos().then(() => openProf()).catch(() => B.toast('⚠️ Sin conexión')); return; }
  if (!a.ready() || !a.me()) { a.openMe(); return; }
  PF.tab = 'posts';
  const el = openLayer('prof', 'rl-prof', 'rl-pushin');
  el.setAttribute('aria-label', 'Tu perfil');
  el.addEventListener('click', onPfClick);
  renderProf();
  setTimeout(() => { const b = S.layer === el && $('[data-p="back"]', el); if (b) b.focus({ preventScroll: true }); }, 60);
}
function pfNums() {
  const st = stateOf(), vs = st ? (st.visits || []).filter(v => !v.pending) : [], today = ymdOf(new Date()), mk = today.slice(0, 7), yk = today.slice(0, 4);
  const places = new Set(); vs.forEach(v => { const k = normS(v.place); if (k) places.add(k); });
  const month = vs.filter(v => v.date.slice(0, 7) === mk).reduce((s, v) => s + (+v.amount || 0), 0);
  const days = [...new Set(vs.map(v => v.date).filter(d => d <= today))].sort();
  const dd = (x, y) => Math.round((Date.parse(y + 'T12:00:00') - Date.parse(x + 'T12:00:00')) / 864e5);
  const last = days[days.length - 1], streak = last ? Math.max(0, dd(last, today)) : null;
  let rec = 0; const yd = days.filter(d => d.slice(0, 4) === yk); for (let i = 1; i < yd.length; i++) rec = Math.max(rec, dd(yd[i - 1], yd[i]) - 1);
  if (streak != null && last && last.slice(0, 4) === yk) rec = Math.max(rec, streak);
  let owed = 0, owedWho = ''; vs.forEach(v => (v.debts || []).forEach(d => { if (!d.paid && +d.amount > 0) { owed += +d.amount; if (!owedWho) owedWho = String(d.who || '').replace(/^@/, '@') + (v.place ? ' · ' + v.place : ''); } }));
  const wants = st ? (st.places || []).filter(p => p && p.want && p.name) : [];
  return { sal: vs.length, sit: places.size, month, mName: new Date().toLocaleDateString('es-ES', { month: 'long' }), streak, rec, owed, owedWho, wants, yCount: vs.filter(v => v.date.slice(0, 4) === yk).length };
}
function renderProf() {
  const el = S.layer; if (!el || el.dataset.kind !== 'prof') return;
  const a = AM(), me = a && a.me(); if (!a || !me) { closeLayer(); return; }
  const uid = a.uid(), st = a.st() || {}, N = pfNums(), s = B.sem(), adm = B.user() && B.user().isAdmin;
  const posts = (st.posts || []).filter(p => p.owner === uid).sort((x, y) => String(y.at).localeCompare(String(x.at)));
  const fr = a.friends().length, likes = posts.reduce((n, p) => n + (p.likes || 0), 0);
  const G = momGroups(), mine = G.mine ? G.mine.items : [], murls = S.momUrls || {};
  const url = a.avatar(me.u), cols = mine.map(m => tvar(m.place_type));
  const ring = cols.length ? `conic-gradient(from -45deg,${cols.map((c, k) => `${c} ${k * 360 / cols.length}deg ${(k + 1) * 360 / cols.length}deg`).join(',')})` : 'var(--border)';
  const sc = $('.rl-pf-sc', el), keep = sc ? sc.scrollTop : 0;
  const need = posts.map(p => (p.photos || [])[0]).filter(x => x && !PF.urls[x]);
  if (need.length) a.signed('post-photos', need).then(u => { Object.assign(PF.urls, u); Object.assign(PURL, u); if (S.layer === el) $$('[data-ph]', el).forEach(t => { const v = PF.urls[t.dataset.ph]; if (v && !t.style.backgroundImage) t.style.backgroundImage = `url("${v}")`; }); }).catch(() => {});
  const tabs = [['posts', 'grid', 'Publicaciones'], ['wants', 'save', 'Quiero ir'], ['nums', 'chart', 'Mis números']];
  const tile = p => { const ph = (p.photos || [])[0], u = ph && PF.urls[ph], t = tkey(p.type);
    return `<button type="button" class="rl-pf-tile" data-p="post" data-id="${esc(p.id)}" style="--t:${tvar(t)}${u ? `;background-image:url(&quot;${esc(u)}&quot;)` : ''}"${ph ? ` data-ph="${esc(ph)}"` : ''} aria-label="${esc(p.place)}, ${esc(ago(p.at))}">${ic(t, 'rl-pf-ti')}${(p.photos || []).length > 1 ? `<em>${p.photos.length}</em>` : ''}<span><b>${esc(p.place)}</b><small>${p.stars ? p.stars + ' estrellas' : p.amount != null ? eur(+p.amount) : TYPE[t]} · ${esc(ago(p.at))}</small></span></button>`; };
  const want = p => `<div class="rl-pf-row"><button type="button" class="rl-pf-rl" data-p="place" data-id="${esc(p.id)}"><i style="--t:${tvar(tkey(p.type))}">${ic(tkey(p.type))}</i><span><b>${esc(p.name)}</b><small>${TYPE[tkey(p.type)]}${p.address ? ' · ' + esc(p.address) : ''}</small></span></button><button type="button" class="rl-pf-q rl-pr" data-p="quedar" data-id="${esc(p.id)}">Quedar</button></div>`;
  const lv = Math.max(0, Math.min(3, s.level | 0));
  let body = '';
  if (PF.tab === 'posts') body = `<div class="rl-pf-grid">${posts.map(tile).join('')}<button type="button" class="rl-pf-new" data-am="recommend">${ic('star')}<span>Recomendar un sitio</span></button></div>${posts.length ? '' : '<p class="rl-pf-empty">Aún no has recomendado nada. Lo que publiques en el tablón saldrá aquí.</p>'}`;
  else if (PF.tab === 'wants') body = `<div class="rl-pf-list">${N.wants.map(want).join('') || '<p class="rl-pf-empty">Nada guardado todavía. Toca «Quiero ir» en lo que recomiendan tus amigos.</p>'}</div>`;
  else body = `<div class="rl-pf-nums">
    <div><small>Semana</small><b>${esc(dec(s.w))} <span>de ${s.limit || 3}</span></b><em class="rl-pf-pill" style="--c:${esc(s.color || '#34D399')}" data-l="${lv}">${esc(s.label || '')}</em></div>
    <div><small>${esc(cap(N.mName))}</small><b>${eur(N.month)}</b><span>${esc(dec(s.w))} de ${s.limit || 3} esta semana</span></div>
    <div><small>Racha sin salir</small><b>${N.streak == null ? '—' : N.streak + (N.streak === 1 ? ' día' : ' días')}</b><span>${N.rec ? 'Récord del año: ' + N.rec : N.yCount ? N.yCount + (N.yCount === 1 ? ' salida' : ' salidas') + ' este año' : 'Aún no hay salidas'}</span></div>
    <div><small>Te deben</small><b>${eur(N.owed)}</b><span>${N.owed ? esc(N.owedWho) : 'Nadie te debe nada'}</span></div>
    <button type="button" class="rl-pf-cta rl-pr" data-p="salidas">Abrir Mis salidas</button></div>`;
  el.innerHTML = `<div class="rl-pf-sc rl-sc">
  <div class="rl-pf-top"><button type="button" class="rl-pf-ib rl-pr" data-p="back" aria-label="Volver">${ic('left')}</button>
    <div class="rl-pf-h"><b>@${esc(me.u)}</b>${adm ? '<em>ADMIN</em>' : ''}</div>
    <button type="button" class="rl-pf-ib rl-pr" data-p="settings" aria-label="Ajustes">${ic('menu')}</button></div>
  <div class="rl-pf-hd"><button type="button" class="rl-pf-ring rl-pr" data-p="ring" aria-label="${mine.length ? 'Ver tus momentos' : 'Subir un momento'}" style="--ring:${ring}"><span class="rl-pf-av" style="--avc:${a.color(me.u)}">${url ? `<img src="${esc(url)}" alt="">` : esc(String(me.u)[0])}</span></button>
    <div class="rl-pf-st"><div><b>${N.sal}</b><small>${N.sal === 1 ? 'salida' : 'salidas'}</small></div><div><b>${N.sit}</b><small>${N.sit === 1 ? 'sitio' : 'sitios'}</small></div><button type="button" data-p="friends"><b>${fr}</b><small>${fr === 1 ? 'amigo' : 'amigos'}</small></button></div></div>
  <div class="rl-pf-nm"><b>${esc(me.u)}</b><p>${posts.length ? `${posts.length} ${posts.length === 1 ? 'recomendación' : 'recomendaciones'} en el tablón${likes ? ` · ${likes} me gusta` : ''}` : 'Tus amigos ven lo que recomiendas y tus momentos. Tus salidas y lo que gastas, no.'}</p></div>
  <div class="rl-pf-bt"><button type="button" class="rl-pr" data-p="edit">Editar perfil</button><button type="button" class="rl-pr" data-am="invite">Compartir perfil</button><button type="button" class="rl-pr rl-pf-sq" data-p="add" aria-label="Buscar amigos">${ic('uplus')}</button></div>
  <div class="rl-pf-lb"><span>MOMENTOS</span><small>${mine.length ? 'Toca uno para verlo' : 'Duran una semana'}</small></div>
  <div class="rl-pf-hl rl-sc"><button type="button" class="rl-pr" data-p="newm"><span class="rl-pf-nw">${ic('plus')}</span><small>Nuevo</small></button>${mine.map((m, k) => { const u = murls[m.photo]; return `<button type="button" class="rl-pr" data-p="mom" data-i="${k}" aria-label="Tu momento${m.place ? ' en ' + esc(m.place) : ''}"><span class="rl-pf-hr" style="--c:${tvar(m.place_type)}"><span style="--t:${tvar(m.place_type)}${u ? `;background-image:url(&quot;${esc(u)}&quot;)` : ''}">${u ? '' : ic(tkey(m.place_type))}</span></span><small>${esc(m.place || ago(m.at))}</small></button>`; }).join('')}</div>
  <div class="rl-pf-tabs" role="tablist" aria-label="Perfil">${tabs.map(t => `<button type="button" role="tab" data-p="tab" data-v="${t[0]}" aria-selected="${PF.tab === t[0]}">${ic(t[1])}${t[2]}</button>`).join('')}</div>
  <div class="rl-pf-body${PF.anim ? ' in' : ''}">${body}</div>
</div>`;
  PF.anim = false;
  const nsc = $('.rl-pf-sc', el); if (nsc && keep) nsc.scrollTop = keep;
}
function onPfClick(e) {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const a = AM(), el = S.layer;
  switch (b.dataset.p) {
    case 'back': closeLayer(); break;
    case 'settings': B.openSettings(); break;
    case 'edit': if (a && a.openEdit) a.openEdit(); else B.openSettings(); break;
    case 'add': if (a) a.openAdd(); break;
    case 'friends': closeLayer(); B.setTab('quedadas'); break;
    case 'ring': case 'mom': { const G = momGroups(); if (!G.mine) { closeLayer(true); newMoment(); break; } closeLayer(true); openMoms('me'); V.ii = Math.min(+b.dataset.i || 0, V.groups[0].items.length - 1); renderV(true); break; }
    case 'newm': closeLayer(true); newMoment(); break;
    case 'tab': if (PF.tab !== b.dataset.v) { PF.tab = b.dataset.v; PF.anim = !rm(); renderProf(); const t = el && $('.rl-pf-tabs', el), sc = el && $('.rl-pf-sc', el); if (t && sc && sc.scrollTop > t.offsetTop) sc.scrollTop = t.offsetTop; } break;
    case 'post': if (a) a.openPost(b.dataset.id); break;
    case 'place': { const p = (stateOf() || {}).places && stateOf().places.find(x => x.id === b.dataset.id); if (p && typeof W.openPlace === 'function') W.openPlace(p.id); else if (p) goMap(p); break; }
    case 'quedar': { const p = (stateOf() || {}).places && stateOf().places.find(x => x.id === b.dataset.id); if (a && a.openQuedar) a.openQuedar({ place: p ? { name: p.name, type: p.type, lat: p.lat, lon: p.lon, address: p.address || '' } : null }); break; }
    case 'salidas': closeLayer(); B.setTab('salidas'); break;
  }
}

/* ---------- Visor de momentos: toques a los lados, barra de progreso y avance solo ---------- */
const V = { groups: [], gi: 0, ii: 0, acc: 0, t0: 0, run: false, iv: 0, hold: false, typing: false, delAsk: null };
function openMoms(o) {
  const a = AM(), G = momGroups();
  if (o === 'me') { if (!G.mine) { newMoment(); return; } V.groups = [G.mine]; V.gi = 0; V.ii = 0; }
  else { V.groups = G.others; V.gi = Math.max(0, G.others.findIndex(g => g.owner === o)); const g = V.groups[V.gi]; if (!g) return; const k = g.items.findIndex(m => !m.seen); V.ii = k >= 0 ? k : 0; }
  if (!a) return;
  const el = openLayer('view', 'rl-view rl-dark', 'zin');
  el.setAttribute('aria-label', 'Momentos');
  el.addEventListener('click', onVClick);
  el.addEventListener('pointerdown', ev => { if (!ev.target.closest('button,input,label')) { V.hold = true; } });
  el.addEventListener('pointerup', () => { V.hold = false; }); el.addEventListener('pointercancel', () => { V.hold = false; });
  el.addEventListener('focusin', ev => { if (ev.target.tagName === 'INPUT') V.typing = true; });
  el.addEventListener('focusout', ev => { if (ev.target.tagName === 'INPUT') V.typing = false; });
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'rlReply') { ev.preventDefault(); sendReply(); } });
  renderV(true);
  V.iv = setInterval(vTick, 100);
}
const curM = () => { const g = V.groups[V.gi]; return g ? g.items[V.ii] : null; };
function renderV(restart) {
  const el = S.layer; if (!el || el.dataset.kind !== 'view') return;
  const a = AM(), g = V.groups[V.gi], m = curM(); if (!g || !m) { closeLayer(); return; }
  const mine = a && m.owner === a.uid(), url = (S.momUrls || {})[m.photo];
  if (restart) { V.acc = 0; V.t0 = Date.now(); V.delAsk = null; }
  if (!url && a) a.signed('moments', [m.photo]).then(u => { S.momUrls = Object.assign(S.momUrls || {}, u); if (u[m.photo] && curM() === m) { const im = $('.rl-ph img', el); if (im) setImg(im, u[m.photo]); } });
  if (!mine && !m.seen && a) { m.seen = true; a.moments.seen(m.id).catch(() => {}); }
  setK(el, el.clientWidth);
  el.setAttribute('aria-label', `Momento de ${mine ? 'ti' : '@' + m.u}`);
  const typing = V.typing && $('#rlReply', el) ? $('#rlReply', el).value : null;
  el.innerHTML = `<div class="rl-ph" style="--t:${tvar(m.place_type)}">${`<img alt="Foto del momento${m.place ? ' en ' + esc(m.place) : ''}" decoding="async">`}</div>
    <i class="rl-gt" style="height:170px"></i><i class="rl-gb" style="height:360px"></i>
    <button type="button" class="rl-vnav p" data-v="prev" aria-label="Anterior"></button><button type="button" class="rl-vnav n" data-v="next" aria-label="Siguiente"></button>
    ${m.body ? `<div class="rl-mtxt" style="left:${+m.tx}%;top:${+m.ty}%;${tSt(+m.tstyle, m.tcolor, +m.tsize)}">${esc(m.body)}</div>` : ''}
    ${m.place ? `<button type="button" class="rl-stk rl-mstk rl-pr${stkCls(m.sst)}" data-v="place" style="left:${+m.sx}%;top:${+m.sy}%">${ic('pin')}<span>${esc(m.place)}</span></button>` : ''}
    <div class="rl-vbars${V.run ? '' : ' pause'}" aria-hidden="true">${g.items.map((x, i) => `<i class="${i < V.ii ? 'done' : i === V.ii ? (rm() ? 'done' : 'run') : ''}"><b></b></i>`).join('')}</div>
    <div class="rl-vhead"><button type="button" class="rl-who" ${mine ? 'data-v="me"' : `data-am="friend" data-id="${esc(m.owner)}"`}>${avHTML(m.u, m.avatar && a ? a.avatar(m.u) : '')}<span style="min-width:0"><b>${mine ? 'Tú' : '@' + esc(m.u)}</b><small>${esc(ago(m.at))}${m.place ? ' · ' + TYPE[tkey(m.place_type)] : ''}</small></span></button><button type="button" class="rl-vx rl-pr" data-v="close" aria-label="Cerrar">${ic('x')}</button></div>
    ${mine ? `<div class="rl-vrep" aria-live="polite"></div><div class="rl-vfoot"><span class="rl-seen">${m.views ? `Lo han visto ${m.views}${(m.viewers || []).length ? ': ' + esc(join(m.viewers.map(u => '@' + u))) : ''}` : 'Aún no lo ha visto nadie'}${m.likes ? ` · ${m.likes} ♥` : ''}</span><button type="button" class="rl-del rl-pr" data-v="del" aria-label="Borrar este momento">${ic('trash')}</button><button type="button" class="rl-cta rl-pr" data-v="new">${ic('plus')}Subir otro</button></div>`
      : `<div class="rl-vfoot${m.liked ? ' on-like' : ''}"><label><span class="rl-vh">Responder</span><input id="rlReply" maxlength="300" placeholder="Responder a @${esc(m.u)}…" autocomplete="off"><button type="button" class="rl-pr" data-v="send" aria-label="Enviar respuesta">${ic('send')}</button></label><button type="button" class="rl-vlike rl-pr" data-v="like" aria-label="Me gusta" aria-pressed="${!!m.liked}">${ic('heart')}</button></div>`}`;
  const im = $('.rl-ph img', el); if (url) setImg(im, url);
  if (typing != null) { const i = $('#rlReply', el); i.value = typing; i.focus(); }
  if (mine && a) a.moments.replies(m.id).then(list => { const box = curM() === m && S.layer && $('.rl-vrep', S.layer); if (box && list && list.length) box.innerHTML = list.slice(-5).map(x => `<div><b>@${esc(x.u || 'alguien')}</b>${esc(x.body)}</div>`).join(''); }).catch(() => {});
}
function vTick() {
  if (!S.layer || S.layer.dataset.kind !== 'view') return;
  const can = !V.hold && !V.typing && !D.hidden && !sheetOpen() && !rm(), now = Date.now();
  if (can !== V.run) { if (can) V.t0 = now; else V.acc += now - V.t0; V.run = can; const b = $('.rl-vbars', S.layer); if (b) b.classList.toggle('pause', !can); }
  if (V.run && V.acc + (now - V.t0) >= 5000) vNext();
}
function vNext() { const g = V.groups[V.gi]; if (!g) return closeLayer(); if (V.ii + 1 < g.items.length) V.ii++; else if (V.gi + 1 < V.groups.length) { V.gi++; V.ii = 0; } else { closeLayer(); return; } renderV(true); }
function vPrev() { if (V.ii > 0) V.ii--; else if (V.gi > 0) { V.gi--; V.ii = V.groups[V.gi].items.length - 1; } renderV(true); }
async function sendReply() {
  const a = AM(), m = curM(), i = S.layer && $('#rlReply', S.layer); if (!a || !m || !i) return;
  const body = i.value.trim(); if (!body) { B.toast('Escribe algo'); return; }
  i.value = ''; i.blur(); V.typing = false;
  try { await a.moments.reply(m.id, body); B.toast(`Enviado a @${m.u}`); } catch (e) { i.value = body; B.toast(navigator.onLine === false ? '📴 Sin conexión' : '⚠️ No se pudo enviar'); }
}
async function onVClick(e) {
  const b = e.target.closest('[data-v]'); if (!b) return;
  const a = AM(), m = curM();
  switch (b.dataset.v) {
    case 'close': closeLayer(); break;
    case 'prev': vPrev(); break;
    case 'next': vNext(); break;
    case 'me': closeLayer(true); openProf(); break;
    case 'place': if (m) { const it = { place: m.place }; let st = null; try { st = typeof state !== 'undefined' ? state : null; } catch (er) {} const p = st && (st.places || []).find(x => normS(x.name) === normS(m.place)); if (p && typeof W.openPlace === 'function') { V.hold = true; W.openPlace(p.id); setTimeout(() => { V.hold = false; }, 400); } else goMap(it); } break; // eslint-disable-line no-undef
    case 'send': sendReply(); break;
    case 'like': if (m && a) { m.liked = !m.liked; b.setAttribute('aria-pressed', String(m.liked)); b.closest('.rl-vfoot').classList.toggle('on-like', m.liked); a.moments.like(m.id, m.liked).catch(() => { m.liked = !m.liked; }); } break;
    case 'new': closeLayer(true); newMoment(); break;
    case 'del':
      if (!m || !a) break;
      if (V.delAsk !== m.id) { V.delAsk = m.id; V.hold = true; B.toast('Toca otra vez la papelera para borrarlo'); setTimeout(() => { V.hold = false; }, 2500); break; }
      try { await a.moments.remove(m.id); S.moms = S.moms.filter(x => x.id !== m.id); const g = V.groups[V.gi]; g.items.splice(V.ii, 1); B.toast('Momento borrado'); if (!g.items.length) closeLayer(); else { V.ii = Math.min(V.ii, g.items.length - 1); renderV(true); } }
      catch (er) { B.toast('⚠️ No se pudo borrar'); }
      break;
  }
}

/* ---------- Subir un momento: un solo editor a pantalla completa, como las historias de Instagram ----------
   Al tocar «Tú +» se abre en el mismo toque el selector de fotos del sistema (galería o cámara). Si se cancela
   queda una pantalla oscura con «Cámara» y «Galería». Con la foto: Aa (texto), sitio (pegatina) y color arriba,
   y «Compartir» abajo. El editor ocupa la capa entera, igual que el visor: lo que ves es lo que verán. */
let MC = null;
const TC = [['#FFFFFF', 'Blanco'], ['#111111', 'Negro'], ['#FFD24A', 'Amarillo'], ['#FF8A5B', 'Coral'], ['#5CC8FF', 'Celeste'], ['#B794FF', 'Violeta']];
const TSN = ['Gruesa', 'Neón', 'Etiqueta', 'Fina'];
// Estilo de la pegatina del sitio: blanca, del color de acento u oscura. Viaja como una marca invisible al final
// del nombre del sitio (sin marca = color de acento, como eran todas antes), así no hace falta tocar la base de datos.
const SST = ['w', 'a', 'g'], SSTN = { w: 'Blanca', a: 'De color', g: 'Oscura' }, ZWS = { w: '​', g: '‌' };
const stkOf = p => { const s = String(p || ''), c = s.slice(-1); return { n: s.replace(/[​‌]+$/, ''), st: c === '​' ? 'w' : c === '‌' ? 'g' : 'a' }; };
const stkCls = st => (st === 'w' || st === 'g' ? ' s' + st : '');
function newMoment(late) {
  const a = AM();
  // Sin amigos.js aún: se carga y se abre después, ya sin el toque (el selector no puede abrirse solo: queda la pantalla con Cámara y Galería)
  if (!a) { if (typeof W.loadAmigos === 'function') W.loadAmigos().then(() => newMoment(true)).catch(() => B.toast('⚠️ Sin conexión')); return; }
  if (!a.ready()) { a.openMe(); return; }
  MC = { blob: null, url: '', txt: '', sty: 0, col: '#FFFFFF', size: 48, tx: 50, ty: 34, place: '', t: 'bar', sx: 50, sy: 62, sst: 'w', q: '', also: false, sel: 'txt', ov: '', busy: false, done: false, tipped: false, ign: 0 };
  const el = openLayer('mc', 'rl-mc rl-dark');
  el.setAttribute('aria-label', 'Subir momento');
  el.addEventListener('click', onMcClick);
  el.addEventListener('input', onMcInput);
  el.addEventListener('change', onMcChange);
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && ev.target.id === 'rlMcTxt') { ev.preventDefault(); closeOv(); } });
  el.addEventListener('pointerdown', dragStart);
  el.addEventListener('pointermove', dragMove);
  el.addEventListener('pointerup', dragEnd); el.addEventListener('pointercancel', dragEnd);
  renderMC();
  // En el mismo toque: el selector de fotos del sistema (en iPhone ofrece también la cámara)
  if (late !== true) { const i = $('#rlMcPick', el); if (i) try { i.click(); } catch (e) {} }
}
function myPlaces() {
  let st = null; try { st = typeof state !== 'undefined' ? state : null; } catch (e) {} // eslint-disable-line no-undef
  if (!st) return [];
  const cnt = {}, out = [], seen = new Set();
  (st.visits || []).forEach(v => { const k = normS(v.place); if (k) cnt[k] = (cnt[k] || 0) + 1; });
  (st.places || []).forEach(p => { const k = normS(p.name); if (p.name && !seen.has(k)) { seen.add(k); out.push({ n: p.name, t: tkey(p.type), c: cnt[k] || 0, lat: p.lat, lon: p.lon }); } });
  (st.visits || []).forEach(v => { const k = normS(v.place); if (v.place && !seen.has(k)) { seen.add(k); out.push({ n: v.place, t: tkey(v.type), c: cnt[k] || 0 }); } });
  return out.sort((x, y) => y.c - x.c);
}
function placeChips() {
  const q = normS(MC.q), all = myPlaces(), list = (q ? all.filter(p => normS(p.n).includes(q)) : all).slice(0, 8);
  let h = list.map(p => `<button type="button" class="rl-pr" data-m="place" data-n="${esc(p.n)}" data-t="${p.t}" aria-pressed="${MC.place === p.n}">${esc(p.n)}</button>`).join('');
  if (MC.q.trim() && !list.some(p => normS(p.n) === q)) h += `<button type="button" class="rl-pr" data-m="place" data-n="${esc(MC.q.trim().slice(0, 59))}" data-t="${MC.t}" aria-pressed="false">Usar «${esc(MC.q.trim().slice(0, 59))}»</button>`;
  return h || '<span style="font-size:13px;color:var(--muted);padding:8px 2px">Escribe el nombre del sitio</span>';
}
// Estilo del texto para el cuadro donde se escribe: el mismo que en la foto, sin la posición
const taSt = () => tSt(MC.sty, MC.col, MC.size).replace(/(^|;)(display|transform):[^;]*/g, '');
// ¿A qué le da color 🎨? A lo último que tocaste; si no hay texto, a la pegatina
const palTarget = () => { const M = MC; if (M.sel === 'stk' && M.place) return 'stk'; if (M.txt) return 'txt'; return M.place ? 'stk' : ''; };
function palHTML() {
  const M = MC, k = palTarget(); if (!k) return '';
  const items = k === 'txt'
    ? TC.map(c => `<button type="button" class="rl-pr" data-m="col" data-c="${c[0]}" aria-label="Texto ${c[1].toLowerCase()}" aria-pressed="${M.col === c[0]}" style="--c:${c[0]}"></button>`).join('')
    : SST.map(s => `<button type="button" class="rl-pr st" data-m="sst" data-s="${s}" aria-label="Pegatina ${SSTN[s].toLowerCase()}" aria-pressed="${M.sst === s}"><span class="rl-mcss s${s}">${ic('pin')}</span></button>`).join('');
  return `<div class="rl-mcpal rl-sc" role="group" aria-label="${k === 'txt' ? 'Color del texto' : 'Estilo de la pegatina'}"><small>${k === 'txt' ? 'Texto' : 'Sitio'}</small>${items}</div>`;
}
function txtEdHTML() {
  const M = MC;
  return `<div class="rl-mctx" role="dialog" aria-label="Escribir texto">
    <div class="rl-mctx-top"><div class="rl-mcsty rl-sc" role="group" aria-label="Letra">${TSN.map((n, k) => `<button type="button" class="rl-pr" data-m="sty" data-i="${k}" aria-pressed="${M.sty === k}" style="${k === 0 ? 'font-weight:900' : k === 1 ? 'font-weight:800;text-shadow:0 0 8px currentColor' : k === 2 ? 'font-weight:800' : 'font-weight:600;font-style:italic'}">${n}</button>`).join('')}</div>
      <button type="button" class="rl-mcok rl-pr" data-m="txtok">Listo</button></div>
    <div class="rl-mccols" role="group" aria-label="Color">${TC.map(c => `<button type="button" class="rl-pr" data-m="col" data-c="${c[0]}" aria-label="${c[1]}" aria-pressed="${M.col === c[0]}" style="--c:${c[0]}"></button>`).join('')}</div>
    <label class="rl-mcsz"><span class="rl-vh">Tamaño del texto</span><small aria-hidden="true">A</small><input type="range" min="22" max="80" value="${M.size}" data-m="size"><b aria-hidden="true">A</b></label>
    <div class="rl-mctx-w" data-m="txtok"><textarea id="rlMcTxt" data-m="txt" maxlength="120" rows="1" placeholder="Escribe algo…" aria-label="Texto del momento" autocomplete="off" enterkeyhint="done" style="${taSt()}">${esc(M.txt)}</textarea></div>
  </div>`;
}
function placeHTML() {
  const M = MC;
  return `<div class="rl-mcshb" data-m="shx" aria-hidden="true"></div>
  <div class="rl-mcsh" role="dialog" aria-label="Elegir el sitio"><i class="rl-mcgr" aria-hidden="true"></i>
    <div class="rl-mcsh-h"><b>¿Dónde estás?</b><button type="button" class="rl-cb rl-pr" data-m="shx" aria-label="Cerrar">${ic('x')}</button></div>
    <label class="rl-field">${ic('search')}<span class="rl-vh">Buscar sitio</span><input id="rlMcQ" data-m="q" value="${esc(M.q)}" placeholder="Busca el sitio" autocomplete="off"><button type="button" class="rl-pr" data-m="near">${ic('near')}Cerca de mí</button></label>
    <div class="rl-chipset" id="rlMcPl">${placeChips()}</div>
    ${M.place ? '<button type="button" class="rl-mcun rl-pr" data-m="unstk">Quitar la pegatina</button>' : ''}
  </div>`;
}
function renderMC() {
  const el = S.layer; if (!el || el.dataset.kind !== 'mc' || !MC) return;
  const M = MC;
  fitFrame();
  if (!M.blob) {   // sin foto: el selector del sistema está abierto encima, o se canceló
    el.innerHTML = `<div class="rl-mce">
      <div class="rl-mctop"><button type="button" class="rl-cb rl-pr" data-m="close" aria-label="Cerrar">${ic('x')}</button></div>
      <div class="rl-mce-c"><span class="rl-mce-i" aria-hidden="true">${ic('img')}</span><h2>Nuevo momento</h2><p>Haz una foto o elige una de tu galería. Tus amigos la verán durante una semana.</p>
        <div class="rl-mce-b"><label class="rl-pr">${ic('cam')}<b>Cámara</b><input type="file" accept="image/*" capture="environment" data-m="file" aria-label="Cámara: hacer una foto"></label><label class="rl-pr">${ic('img')}<b>Galería</b><input type="file" accept="image/*" data-m="file" aria-label="Galería: elegir una foto"></label></div></div>
      <input type="file" accept="image/*" data-m="file" id="rlMcPick" class="rl-vh" tabindex="-1" aria-hidden="true">
    </div>`;
    return;
  }
  const pal = M.ov === 'pal' ? palHTML() : '';
  el.innerHTML = `<div class="rl-frame${M.ov === 'txt' ? ' editing' : ''}" data-m="frame">
      <img src="${esc(M.url)}" alt="Tu foto">
      <i class="rl-guide"></i>
      ${M.txt ? `<div class="rl-mtxt${M.ov === 'pal' && palTarget() === 'txt' ? ' sel' : ''}" data-drag="txt" role="button" tabindex="0" aria-label="Texto: toca para editarlo o arrástralo" style="left:${M.tx}%;top:${M.ty}%;${tSt(M.sty, M.col, M.size)}">${esc(M.txt)}</div>` : ''}
      ${M.place ? `<div class="rl-stk rl-mstk${stkCls(M.sst)}${M.ov === 'pal' && palTarget() === 'stk' ? ' sel' : ''}" data-drag="stk" role="button" tabindex="0" aria-label="Pegatina de ${esc(M.place)}: toca para cambiar el estilo o arrástrala" style="left:${M.sx}%;top:${M.sy}%">${ic('pin')}<span>${esc(M.place)}</span></div>` : ''}
      <span class="rl-trash" aria-hidden="true">${ic('trash')}</span>
    </div>
    <i class="rl-mcgt" aria-hidden="true"></i><i class="rl-mcgb" aria-hidden="true"></i>
    <div class="rl-mctop"><button type="button" class="rl-cb rl-pr" data-m="close" aria-label="Cerrar">${ic('x')}</button><span></span>
      <button type="button" class="rl-cb rl-pr rl-cbt" data-m="txt" aria-label="Escribir texto">Aa</button>
      <button type="button" class="rl-cb rl-pr${M.place ? ' on' : ''}" data-m="stk" aria-label="${M.place ? 'Cambiar el sitio' : 'Añadir el sitio'}">${ic('pin')}</button>
      <button type="button" class="rl-cb rl-pr${pal ? ' on' : ''}" data-m="pal" aria-label="Color y estilo" aria-expanded="${!!pal}">${ic('pal')}</button></div>
    ${pal}
    ${!M.txt && !M.place ? '<div class="rl-mchint" aria-hidden="true">Aa para escribir · arrastra para mover</div>' : ''}
    <div class="rl-mcbar">
      <div class="rl-mcbr"><button type="button" class="rl-mcalso rl-pr" data-m="also" aria-pressed="${M.also}">${ic('bar')}<span>Apuntar también la salida</span><i>${ic('check')}</i></button>
        <button type="button" class="rl-mcsend rl-pr" data-m="send" aria-disabled="${M.busy}" aria-label="Compartir momento">${M.busy ? 'Compartiendo…' : `Compartir${ic('arr')}`}</button></div>
      <p>Dura una semana · luego desaparece</p>
    </div>
    ${M.ov === 'txt' ? txtEdHTML() : ''}
    ${M.ov === 'place' ? placeHTML() : ''}
    ${M.done ? `<div class="rl-mcdone" role="status"><span class="rl-mcdr"><img src="${esc(M.url)}" alt=""><i>${ic('check')}</i></span><h2>¡Momento compartido!</h2><p>Tus amigos lo verán durante una semana.</p></div>` : ''}`;
  const fi = $('.rl-frame>img', el); if (fi) { if (fi.complete && fi.naturalWidth) fitImg(fi); else fi.onload = () => fitImg(fi); }
  if (M.ov === 'txt') { const t = $('#rlMcTxt', el); if (t) { autoTa(t); t.focus(); try { t.setSelectionRange(t.value.length, t.value.length); } catch (e) {} } }
}
// El editor ocupa la capa entera, como el visor: la misma escala (--k) para el texto y la pegatina
function fitFrame() { if (S.layer) setK(S.layer, S.layer.clientWidth); }
function autoTa(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function syncTx() {   // cambia letra, color o tamaño sin volver a pintar (no se pierde el teclado)
  const el = S.layer, M = MC; if (!el || !M) return;
  const t = $('#rlMcTxt', el); if (t) { t.style.cssText = taSt(); autoTa(t); }
  $$('[data-m="sty"]', el).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === M.sty)));
  $$('[data-m="col"]', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === M.col)));
}
// Cierra lo que haya abierto encima (texto, sitio o colores). Devuelve true si había algo
function closeOv() {
  const M = MC; if (!M || !M.ov) return false;
  if (M.ov === 'txt') { const t = S.layer && $('#rlMcTxt', S.layer); M.txt = (t ? t.value : M.txt).replace(/\s+/g, ' ').trim().slice(0, 120); if (M.txt) M.sel = 'txt'; }
  M.ov = ''; renderMC();
  return true;
}
function openTxt() {
  const M = MC; if (!M) return;
  if (!M.txt) { M.tx = 50; M.ty = 34; }
  M.sel = 'txt'; M.ov = 'txt'; renderMC();
}
function onMcInput(e) {
  const m = e.target.dataset.m; if (!MC) return;
  if (m === 'txt') { MC.txt = e.target.value.slice(0, 120); autoTa(e.target); }
  if (m === 'q') { MC.q = e.target.value; const pl = $('#rlMcPl', S.layer); if (pl) pl.innerHTML = placeChips(); }
  if (m === 'size') { MC.size = Math.max(22, Math.min(80, +e.target.value || 48)); syncTx(); }
}
function onMcChange(e) {
  if (e.target.dataset.m !== 'file' || !MC) return;
  const f = e.target.files && e.target.files[0]; if (!f) return;
  if (!/^image\//.test(f.type || 'image/')) { B.toast('Elige una foto'); return; }
  if (MC.url) URL.revokeObjectURL(MC.url);
  MC.blob = f; MC.url = URL.createObjectURL(f); MC.ov = ''; renderMC();
}
function onMcClick(e) {
  const b = e.target.closest('[data-m]'); if (!b || !MC) return;
  const M = MC, m = b.dataset.m;
  if (Date.now() - M.ign < 350 && m !== 'close') return;   // el clic que sigue a tocar el texto o la pegatina
  if (M.done || (M.busy && m !== 'also')) return;
  switch (m) {
    case 'close': closeLayer(); break;
    case 'frame': if (M.ov === 'pal') { M.ov = ''; renderMC(); } break;
    case 'txt': if (e.target.tagName !== 'TEXTAREA') openTxt(); break;
    case 'txtok': if (e.target.tagName !== 'TEXTAREA') closeOv(); break;
    case 'sty': M.sty = +b.dataset.i; syncTx(); break;
    case 'col': M.col = b.dataset.c; if (M.ov === 'txt') syncTx(); else renderMC(); break;
    case 'sst': M.sst = b.dataset.s; M.sel = 'stk'; renderMC(); break;
    case 'stk': M.ov = 'place'; M.q = ''; renderMC(); break;
    case 'shx': M.ov = ''; renderMC(); break;
    case 'unstk': M.place = ''; M.sst = 'w'; M.ov = ''; M.sx = 50; M.sy = 62; renderMC(); B.toast('Pegatina quitada'); break;
    case 'pal':
      if (M.ov === 'pal') { M.ov = ''; renderMC(); break; }
      if (!palTarget()) { B.toast('Escribe algo con Aa o añade el sitio primero'); break; }
      M.ov = 'pal'; renderMC(); break;
    case 'place': {
      const first = !M.place;
      M.place = b.dataset.n; M.t = tkey(b.dataset.t); M.sel = 'stk'; M.ov = '';
      if (first) { M.sx = 50; M.sy = 62; }
      renderMC();
      if (!M.tipped) { M.tipped = true; B.toast('Toca la pegatina para cambiar su estilo'); }
      break;
    }
    case 'also': M.also = !M.also; b.setAttribute('aria-pressed', String(M.also)); break;
    case 'send': publish(); break;
    case 'near':
      if (typeof W.getPosition !== 'function') { B.toast('No se puede saber dónde estás'); break; }
      W.getPosition().then(pos => {
        const R = 6371000, r = x => x * Math.PI / 180, d = p => { const a = Math.sin(r(p.lat - pos.lat) / 2) ** 2 + Math.cos(r(pos.lat)) * Math.cos(r(p.lat)) * Math.sin(r(p.lon - pos.lon) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
        const best = myPlaces().filter(p => p.lat != null && p.lon != null).map(p => ({ p, d: d(p) })).sort((x, y) => x.d - y.d)[0];
        if (!MC) return;
        if (best && best.d < 400) { const first = !MC.place; MC.place = best.p.n; MC.t = best.p.t; MC.sel = 'stk'; MC.ov = ''; if (first) { MC.sx = 50; MC.sy = 62; } renderMC(); B.toast('Estás en ' + best.p.n); }
        else B.toast('No tienes ningún sitio guardado aquí: escríbelo');
      }).catch(() => B.toast('Sin permiso de ubicación'));
      break;
  }
}
// Escape: primero lo que haya encima (texto, sitio, colores); mientras se publica no se cierra
function mcEscape() { if (!MC) return false; if (MC.busy || MC.done) return true; return closeOv(); }
// Arrastrar el texto y la pegatina dentro de la foto; soltarlos en la papelera los quita
let DR = null;
function dragStart(e) {
  const n = e.target.closest('[data-drag]'); if (!n || !MC || MC.ov === 'txt' || MC.ov === 'place' || MC.busy) return;
  const f = n.parentElement, b = f.getBoundingClientRect(); if (!b.width) return;
  try { n.setPointerCapture(e.pointerId); } catch (er) {}
  const k = n.dataset.drag;
  DR = { k, n, f, x0: e.clientX, y0: e.clientY, ox: k === 'txt' ? MC.tx : MC.sx, oy: k === 'txt' ? MC.ty : MC.sy, w: b.width, h: b.height, moved: false, x: 0, y: 0, trash: false };
  e.preventDefault();
}
function dragMove(e) {
  if (!DR) return;
  const dx = (e.clientX - DR.x0) / DR.w * 100, dy = (e.clientY - DR.y0) / DR.h * 100;
  if (!DR.moved && Math.abs(dx) + Math.abs(dy) < 2) return;
  if (!DR.moved) { DR.moved = true; DR.f.classList.add('dragging'); DR.n.classList.add('drag'); }
  let x = Math.max(8, Math.min(92, DR.ox + dx)); const y = Math.max(5, Math.min(95, DR.oy + dy)), guide = Math.abs(x - 50) < 3;
  if (guide) x = 50;
  DR.x = x; DR.y = y; DR.trash = y > 84;
  DR.n.style.left = x + '%'; DR.n.style.top = y + '%';
  DR.f.classList.toggle('guide', guide); DR.n.classList.toggle('trash-on', DR.trash);
  $('.rl-trash', DR.f).classList.toggle('hot', DR.trash);
}
function dragEnd() {
  if (!DR) return; const d = DR; DR = null;
  d.f.classList.remove('dragging', 'guide'); d.n.classList.remove('drag');
  if (!MC) return;
  if (!d.moved) {   // un toque: el texto se edita; la pegatina cambia de estilo (blanca → color → oscura)
    MC.ign = Date.now();
    if (d.k === 'txt') openTxt();
    else { MC.sst = SST[(SST.indexOf(MC.sst) + 1) % SST.length]; MC.sel = 'stk'; renderMC(); }
    return;
  }
  if (d.trash) {
    if (d.k === 'txt') { MC.txt = ''; MC.tx = 50; MC.ty = 34; B.toast('Texto quitado'); } else { MC.place = ''; MC.sst = 'w'; MC.sx = 50; MC.sy = 62; B.toast('Pegatina quitada'); }
    if (MC.ov === 'pal' && !palTarget()) MC.ov = '';
    renderMC(); return;
  }
  MC.sel = d.k;
  if (d.k === 'txt') { MC.tx = d.x; MC.ty = d.y; } else { MC.sx = d.x; MC.sy = d.y; }
  if (MC.ov === 'pal') renderMC();
}
async function publish() {
  const a = AM(), M = MC; if (!a || !M || M.busy || M.done || !M.blob) return;
  if (M.ov === 'txt') { const t = S.layer && $('#rlMcTxt', S.layer); if (t) M.txt = t.value.replace(/\s+/g, ' ').trim().slice(0, 120); }
  M.ov = ''; M.busy = true; renderMC();
  try {
    const up = await a.moments.upload(M.blob);
    const body = M.txt.trim(), place = M.place ? M.place.slice(0, 59) + (ZWS[M.sst] || '') : '';
    await a.moments.create({ id: up.id, photo: up.path, body, tx: Math.round(M.tx), ty: Math.round(M.ty), tstyle: M.sty, tcolor: M.col, tsize: M.size,
      place, place_type: M.t, sx: Math.round(M.sx), sy: Math.round(M.sy) });
    loadMoms();
    if (MC !== M) { if (M.also) B.openNewVisit(); return; }
    M.busy = false; M.done = true; renderMC();
    setTimeout(() => { if (MC === M) closeLayer(); if (M.also) setTimeout(() => B.openNewVisit(), 350); }, 1500);
  } catch (e) {
    console.warn('momento', e);
    if (MC === M) { M.busy = false; renderMC(); }
    B.toast(navigator.onLine === false ? '📴 Sin conexión: inténtalo cuando vuelva' : '⚠️ No se pudo publicar. Inténtalo de nuevo');
  }
}

W.Reels = { __rl: true, mount, unmount, newMoment, setView: v => setView(v, false) };
})();
