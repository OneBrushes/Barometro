// Cálculo del informe mensual (lógica pura, sin dependencias: se usa en la
// Edge Function y se puede probar con Node). Mismas reglas que la app.
// Semáforo v7 (la misma fórmula que index.html): cada salida vale entre 0,2 y 1,5 puntos; límite semanal 3
export const SEM = {
  base: { cafe: 0.25, rest: 0.5, bar: 0.6, event: 0.7, club: 1 },
  hora: [[14, 0.6], [19, 0.7], [23, 0.9], [24, 1.25], [26, 1.7], [29, 2.1], [99, 2.4]],
  dur: [[1, 0.85], [2, 1], [4, 1.1], [99, 1.2]],
  sueno: [[4, 1.5], [6, 1.3], [7, 1.1], [99, 1]],
  who: { solo: 0.95, pareja: 0.75, grupo: 1, grande: 1.1, familia: 0.4, trabajo: 0.85 },
  ube: { b25: 1, b33: 1, b50: 1, tinto: 1, blanco: 1, coctel: 1.5, cubata: 2, copa: 2, chupito: 1 },
  defEnd: { cafe: '11:00', bar: '22:00', rest: '23:00', event: '23:30', club: '04:00' },
  defDur: { cafe: 0.75, bar: 2, rest: 2, event: 3, club: 4 },
  estimado: { cafe: 0, bar: 1.5, rest: 1, event: 1.5, club: 2.5 },
  habitual: { cafe: 4, bar: 15, rest: 30, event: 30, club: 25 },
  sinAlcHora: 23, porUBE: 0.12, atracon: 6, atraconExtra: 0.25, sinAlcohol: 0.7, ocasionAlc: 0.6,
  gastoPor: 200, gastoMax: 0.2, seguida2: 0.05, seguida3: 0.15, descansoDias: 3, descanso: 0.85,
  ocasion: 0.4, ocasionMax: 1, limit: 3, pmin: 0.2, pmax: 1.5, wakeW: 7.5
};
const TYPES = ['cafe', 'bar', 'rest', 'club', 'event'];
const MOMENT_FROM = { manana: 10, mediodia: 14, tarde: 18.5, noche: 21.5 };
const hrs = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); if (!m) return null; const x = +m[1] + +m[2] / 60; return x < 8 ? x + 24 : x; };
const band = (arr, x) => arr.find(a => x < a[0]) || arr[arr.length - 1];
const dayNum = d => Math.round(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5);
export const semLevel = (w, L = SEM.limit) => w <= L * 2 / 3 + 1e-9 ? 0 : w <= L + 1e-9 ? 1 : w <= L * 4 / 3 + 1e-9 ? 2 : 3;
// v: fila de visits (type, amount, date, drinks, moment, duration_min, tags, sem); ctx: { streak, rest }
export function visitPoints(v, ctx = { streak: 1, rest: false }) {
  const t = TYPES.includes(v.type) ? v.type : 'bar', sem = v.sem || {}, tags = v.tags || [];
  const durMin = +v.duration_min || 0;
  let end = hrs(sem.end);
  if (end == null) end = v.moment && MOMENT_FROM[v.moment] != null
    ? Math.min(31, (v.moment === 'noche' && t === 'club' ? 24 : MOMENT_FROM[v.moment]) + (durMin ? durMin / 60 : SEM.defDur[t]))
    : hrs(SEM.defEnd[t]);
  const dur = durMin ? durMin / 60 : SEM.defDur[t];
  let f = SEM.base[t] * band(SEM.hora, end)[1] * band(SEM.dur, dur)[1];
  const dow = new Date(dayNum(String(v.date)) * 864e5).getUTCDay();
  if (dow <= 4) f *= band(SEM.sueno, Math.max(0, SEM.wakeW + 24 - end))[1];
  const who = sem.who || (tags.includes('Familia') ? 'familia' : tags.includes('Trabajo') ? 'trabajo' : tags.includes('Cita') ? 'pareja' : 'nd');
  f *= SEM.who[who] || 1;
  if (ctx.rest) f *= SEM.descanso;
  const dr = v.drinks || {}, u = Object.keys(dr).reduce((a, k) => a + (SEM.ube[k] || 0) * (+dr[k] || 0), 0);
  const mode = u > 0 ? 'si' : sem.alc === 'no' ? 'no' : 'na', ube = mode === 'si' ? u : mode === 'no' ? 0 : SEM.estimado[t] || 0;
  if (mode === 'no' && end < SEM.sinAlcHora) f *= SEM.sinAlcohol;
  let alc = ube * SEM.porUBE; if (ube >= SEM.atracon) alc += SEM.atraconExtra;
  const occ = sem.occ === true || (sem.occ == null && tags.some(x => x === 'Cumpleaños' || x === 'Celebración'));
  if (occ) { f *= SEM.ocasion; alc *= SEM.ocasionAlc; }
  f += alc;
  const g = Math.min(SEM.gastoMax, Math.max(0, ((+v.amount || 0) - SEM.habitual[t]) / SEM.gastoPor)); if (g > 0.004) f += g;
  if (!occ) f += ctx.streak >= 3 ? SEM.seguida3 : ctx.streak === 2 ? SEM.seguida2 : 0;
  if (occ && f > SEM.ocasionMax) f = SEM.ocasionMax;
  return Math.max(SEM.pmin, Math.min(SEM.pmax, f));
}
// Suma los puntos de «vs» usando todas las fechas de «all» para las noches seguidas y el descanso
export function semPoints(vs, all = vs) {
  const days = [...new Set(all.map(v => dayNum(String(v.date))))].sort((a, b) => a - b), set = new Set(days);
  return vs.reduce((a, v) => {
    const d = dayNum(String(v.date)); let k = 1; while (set.has(d - k)) k++;
    const prev = days.filter(x => x < d).pop();
    return a + visitPoints(v, { streak: k, rest: prev != null && d - prev >= SEM.descansoDias });
  }, 0);
}
export const LIMITS = { bar: 100, rest: 250, club: 100 }; // € al mes
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pad = n => String(n).padStart(2, '0');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

export function fmtNum(n, dec) {
  let [i, d] = Math.abs(n).toFixed(dec).split('.');
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '-' : '') + i + (dec ? ',' + d : '');
}
export const eur = n => (Number.isInteger(Math.round(n * 100) / 100) ? fmtNum(n, 0) : fmtNum(n, 2)) + ' €';
const pts = n => fmtNum(Math.round(n * 100) / 100, 2).replace(/,?0+$/, '');

// Fecha de hoy en España
export function madridToday(now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(now).split('-').map(Number);
  return { y, m: m - 1, d };
}
// 'monthly' → el mes anterior completo · 'test' → el mes actual hasta hoy
export function periodFor(mode, now = new Date()) {
  const t = madridToday(now);
  if (mode === 'monthly') {
    let y = t.y, m = t.m - 1; if (m < 0) { m = 11; y--; }
    return { y, m, days: daysIn(y, m), partial: false };
  }
  return { y: t.y, m: t.m, days: t.d, partial: true };
}
export function monthRange(y, m) {
  const ny = m === 11 ? y + 1 : y, nm = m === 11 ? 0 : m + 1;
  return { start: `${y}-${pad(m + 1)}-01`, end: `${ny}-${pad(nm + 1)}-01` };
}

export function buildReport(visits, period) {
  // «visits» puede traer también los días anteriores al mes (sirven para las noches seguidas y el descanso)
  const prefix = `${period.y}-${pad(period.m + 1)}-`;
  const vs = visits.filter(v => String(v.date).startsWith(prefix) && +String(v.date).slice(8, 10) <= period.days);
  const count = vs.length;
  const perWeek = semPoints(vs, visits) / Math.max(1, period.days / 7); // puntos del semáforo por semana, de media
  const spend = { bar: 0, rest: 0, club: 0, event: 0, cafe: 0 };
  for (const v of vs) spend[['rest', 'club', 'event', 'cafe'].includes(v.type) ? v.type : 'bar'] += +v.amount || 0;
  const level = semLevel(perWeek), color = ['green', 'amber', 'red', 'maroon'][level];
  const emoji = ['🟢', '🟠', '🔴', '🟥'][level];
  const verdict = ['vas bien, sigue así 💪', 'al límite: hay que controlarlo ⚠️', 'te has pasado del límite 🚨', 'desatado: modo adicto activado 🚨'][level];
  const month = MONTHS[period.m];
  const title = period.partial ? `${emoji} Tu ${month} hasta hoy: ${verdict}` : `${emoji} ${cap(month)}: ${verdict}`;
  const NAMES = { bar: 'bares', rest: 'restaurantes', club: 'discotecas' };
  const over = ['bar', 'rest', 'club'].filter(t => spend[t] > LIMITS[t]).map(t => NAMES[t]);
  const lines = [
    `${pts(perWeek)} de 3 puntos/semana de media · ${count} ${count === 1 ? 'visita' : 'visitas'} en total`,
    `🍺 ${eur(spend.bar)} de ${eur(LIMITS.bar)} · 🍽️ ${eur(spend.rest)} de ${eur(LIMITS.rest)}`,
    `💃 ${eur(spend.club)} de ${eur(LIMITS.club)} · 🎟️ ${eur(spend.event)} en eventos`
  ];
  if (spend.cafe) lines.push(`☕ ${eur(spend.cafe)} en cafeterías`);
  if (over.length) lines.push(`💸 Te has pasado del límite en ${over.join(', ').replace(/, ([^,]*)$/, ' y $1')}`);
  return { title, body: lines.join('\n'), color, level, perWeek, count, spend, over, url: './' };
}

// Aviso diario: "¿Saliste ayer?" (si lo activó y ayer no apuntó nada) y, los lunes, lo que le deben
export function yesterdayMadrid(now = new Date()) {
  const t = madridToday(now), d = new Date(Date.UTC(t.y, t.m, t.d - 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
export function isMondayMadrid(now = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short' }).format(now) === 'Mon';
}
export function buildDaily({ remind, owed, people }) {
  const pp = `${people} ${people === 1 ? 'persona' : 'personas'}`;
  if (remind && owed > 0) return { title: '🍻 ¿Saliste ayer?', body: `Si fuiste a algún sitio, apúntalo en 5 segundos.\n💳 Además, te deben ${eur(owed)} (${pp}).` };
  if (remind) return { title: '🍻 ¿Saliste ayer?', body: 'Si fuiste a algún bar, restaurante, discoteca o evento, apúntalo en 5 segundos.' };
  if (owed > 0) return { title: `💳 Te deben ${eur(owed)}`, body: `Recuérdaselo a ${pp} desde Barómetro.` };
  return null;
}
