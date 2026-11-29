// Cálculo del informe mensual (lógica pura, sin dependencias: se usa en la
// Edge Function y se puede probar con Node). Mismas reglas que la app.
export const RULES = { greenMax: 1, redMin: 3 };      // visitas por semana
export const LIMITS = { bar: 100, rest: 250 };        // € al mes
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
const perWk = n => fmtNum(Math.floor(n * 10 + 1e-9) / 10, 1).replace(/,0$/, '');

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
  const vs = visits.filter(v => +String(v.date).slice(8, 10) <= period.days);
  const count = vs.length;
  const perWeek = count / Math.max(1, period.days / 7);
  const spend = { bar: 0, rest: 0 };
  for (const v of vs) spend[v.type === 'rest' ? 'rest' : 'bar'] += +v.amount || 0;
  const color = perWeek < RULES.greenMax ? 'green' : perWeek <= RULES.redMin ? 'amber' : 'red';
  const emoji = { green: '🟢', amber: '🟠', red: '🔴' }[color];
  const verdict = { green: 'muy bien, sigue así 💪', amber: 'ojo, hay que controlarlo ⚠️', red: 'modo adicto activado 🚨' }[color];
  const month = MONTHS[period.m];
  const title = period.partial ? `${emoji} Tu ${month} hasta hoy: ${verdict}` : `${emoji} ${cap(month)}: ${verdict}`;
  const over = ['bar', 'rest'].filter(t => spend[t] > LIMITS[t]).map(t => t === 'bar' ? 'bares' : 'restaurantes');
  const lines = [
    `${perWk(perWeek)} visitas/semana · ${count} ${count === 1 ? 'visita' : 'visitas'} en total`,
    `🍺 ${eur(spend.bar)} de ${eur(LIMITS.bar)} · 🍽️ ${eur(spend.rest)} de ${eur(LIMITS.rest)}`
  ];
  if (over.length) lines.push(`💸 Te has pasado del límite en ${over.join(' y ')}`);
  return { title, body: lines.join('\n'), color, perWeek, count, spend, over, url: './' };
}
