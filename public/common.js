const ICONS = {
  Classroom:  '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 21l4-5 4 5M3 8h18"/>',
  Laboratory: '<path d="M9 3h6M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3M7.5 15h9"/>',
  Furniture:  '<path d="M7 3h10v9H7zM5 12h14v3H5zM7 15v6M17 15v6"/>',
  Electricity:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  Internet:   '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
  Inbox:      '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5"/>',
  Building:   '<path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6M8 11h2M14 11h2"/>',
  Dash:       '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'
};
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function brandHTML() {
  return `<div class="brand"><img class="logo" src="/img/logo.webp" alt="COMSATS University Islamabad logo"><div><b>CampusCare</b><small>COMSATS University Islamabad, Sahiwal Campus</small></div></div>`;
}
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
function esc(s) { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
const slug = s => String(s).toLowerCase().replace(/\s+/g, '-');
const pill = s => `<span class="pill ${slug(s)}">${esc(s)}</span>`;
const fmtDate = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
function show(el, text, ok) { el.textContent = text; el.className = 'msg ' + (ok ? 'ok' : 'err'); }
function toast(text, isErr) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = text; t.className = 'toast show' + (isErr ? ' err' : '');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}
async function requireRole(role) {
  try { const u = await api('GET', '/api/auth/me'); if (u.role !== role) throw 0; return u; }
  catch { location.href = '/'; }
}
async function logout() { await api('POST', '/api/auth/logout'); location.href = '/'; }
