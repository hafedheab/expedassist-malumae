// ============ ExpedAssist – Admin Dashboard Logic ============
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const DAY = 864e5;

const ROLES = {
  explorer:   { label: 'مستكشف',   group: 'مستكشفون', color: '#ff8a1f' },
  support:    { label: 'فريق دعم', group: 'فرق دعم',  color: '#38a8ff' },
  researcher: { label: 'باحث',     group: 'باحثون',   color: '#b46cff' },
  observer:   { label: 'مراقب',    group: 'مراقبون',  color: '#2fcf63' }
};
const roleLabel = r => ROLES[r]?.label || 'غير محدد';
const TITLES = {
  home: 'لوحة التحكم – إدارة منصة ExpedAssist', users: 'المستخدمون', missions: 'المهام والبعثات',
  robots: 'الروبوتات والمعدات', alerts: 'الإشعارات', reports: 'التقارير والإحصائيات',
  content: 'محتوى التطبيق', settings: 'الإعدادات'
};
const ACT_ICON = {
  signup: ['i-useradd', 'usr'], login: ['i-user', 'blu'], profile: ['i-check', 'ok'], task: ['i-check', 'ok'],
  'task-add': ['i-plus', 'add'], robot: ['i-check', 'ok'], report: ['i-doc', 'blu'], sos: ['i-alert', 'warn']
};

/* ---------- helpers ---------- */
const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const fmtTime = t => {
  const d = new Date(t);
  return t >= startOfDay() ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};
const fmtDate = t => t ? new Date(t).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }) : 'غير متاح';
const hashNum = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const avColor = s => `hsl(${hashNum(s) % 360} 55% 42%)`;
const initial = n => (n || '?').trim().charAt(0);
const ucell = u => `<div class="ucell"><span class="av" style="background:${avColor(u.id)}">${esc(initial(u.name))}</span>${esc(u.name)}</div>`;
const status = u => DB.isOnline(u) ? '<span class="status on">نشط</span>' : '<span class="status off">غير متصل</span>';
const change = (recent, prior) => prior > 0
  ? `<span class="chg">▲ +${Math.round(recent / prior * 100)}%</span>`
  : recent > 0 ? '<span class="chg">▲ جديد</span>' : '<span class="chg flat">—</span>';
const activeUsersOn = (day0, acts, users) => {
  const ids = new Set(acts.filter(a => a.userId && a.time >= day0 && a.time < day0 + DAY).map(a => a.userId));
  users.forEach(u => { if (u.lastSeen >= day0 && u.lastSeen < day0 + DAY) ids.add(u.id); });
  return ids.size;
};
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + text], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function twoStep(btn, label, fn) { // زر يحتاج ضغطتين للتأكيد
  if (!btn.dataset.arm) {
    btn.dataset.arm = 1; const old = btn.innerHTML; btn.textContent = 'اضغط مرة أخرى للتأكيد';
    btn._t = setTimeout(() => { delete btn.dataset.arm; btn.innerHTML = old; }, 3500); return;
  }
  clearTimeout(btn._t); delete btn.dataset.arm; fn();
}

/* ================= الرئيسية ================= */
function renderHome() {
  const users = DB.users(), acts = DB.activity(), tasks = DB.tasks(), alerts = DB.alerts();
  const now = Date.now(), d0 = startOfDay();
  const week = now - 7 * DAY;

  // --- KPIs ---
  const newWeek = users.filter(u => u.created >= week).length;
  const activeToday = activeUsersOn(d0, acts, users), activeYest = activeUsersOn(d0 - DAY, acts, users);
  const openTasks = tasks.filter(t => !t.done);
  const newTasks = openTasks.filter(t => t.created >= week).length;
  const robots = DB.robots().filter(r => now - r.time < DAY);
  const unread = alerts.filter(a => !a.read).length;
  const kpi = (cls, ic, label, val, chg, extra = '') =>
    `<div class="kpi ${cls}"><svg class="ic"><use href="#${ic}"/></svg><div class="k-body"><small>${label}</small><b>${val}</b>${chg}${extra}</div></div>`;
  $('#kpis').innerHTML =
    kpi('base', 'i-users', 'المستخدمون المسجلون', users.length.toLocaleString('en'), change(newWeek, users.length - newWeek)) +
    kpi('blue', 'i-pulse', 'المستخدمون النشطون اليوم', activeToday, change(Math.max(activeToday - activeYest, 0), activeYest)) +
    kpi('orange', 'i-flag', 'المهام النشطة', openTasks.length, change(newTasks, openTasks.length - newTasks)) +
    kpi('base', 'i-robot', 'الروبوتات المتصلة', robots.length, '<span class="chg flat">آخر 24 ساعة</span>') +
    kpi('red', 'i-alert', 'التنبيهات الحرجة', unread, '', `<br><a class="more" href="#alerts">عرض التفاصيل <svg class="ic"><use href="#i-arrow"/></svg></a>`);

  // --- Donut ---
  const withRole = users.filter(u => ROLES[u.role]);
  const tot = withRole.length;
  let acc = 0;
  const stops = Object.entries(ROLES).map(([k, r]) => {
    const n = withRole.filter(u => u.role === k).length, p = tot ? n / tot * 100 : 0;
    const s = `${r.color} ${acc}% ${acc + p}%`; acc += p; return { r, p, s };
  });
  $('#donut').style.background = tot ? `conic-gradient(${stops.map(x => x.s).join(',')})` : '#232c3e';
  $('#donutTotal').textContent = users.length.toLocaleString('en');
  $('#legend').innerHTML = stops.map(x => `<li><i style="background:${x.r.color}"></i><span class="pct">${Math.round(x.p)}%</span>${x.r.group}</li>`).join('');

  // --- Field map: المستخدمون المتصلون الآن ---
  const online = users.filter(u => DB.isOnline(u));
  $('#pins').innerHTML = online.length
    ? online.slice(0, 8).map(u => { const h = hashNum(u.id);
        return `<div class="pin" style="left:${15 + h % 70}%;top:${30 + (h >> 8) % 55}%"><span><i></i>${esc(u.name.split(' ')[0])}</span><svg class="ic"><use href="#i-pin"/></svg></div>`; }).join('')
    : '<div class="map-empty">لا يوجد مستخدمون في الميدان حالياً</div>';

  // --- Activities ---
  $('#acts').innerHTML = actItems(acts.slice(0, 5)) || '<li class="empty">لا توجد أنشطة بعد — ستظهر هنا عند تسجيل أول مستخدم</li>';

  // --- Resources (لا يوجد مصدر بيانات بعد) ---
  $('#res').innerHTML = [['i-drop', 'المياه', '#38a8ff'], ['i-battery', 'الطاقة', '#2fcf63'], ['i-kit', 'المعدات', '#ff8a1f']]
    .map(([ic, n, c]) => `<li><svg class="ic" style="color:${c}"><use href="#${ic}"/></svg>${n}<span class="bar"><i style="background:${c};width:0%"></i></span><span class="p muted">—</span></li>`).join('') +
    '<li class="empty" style="display:block;padding:4px">لا توجد بيانات استهلاك بعد</li>';

  // --- Task status ---
  const done = tasks.filter(t => t.done).length, late = tasks.filter(DB.isLate).length, prog = tasks.length - done - late;
  const rate = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  $('#taskRing').style.background = `conic-gradient(var(--or) ${rate}%,#232c3e 0)`;
  $('#taskRate').textContent = rate + '%';
  $('#tlist').innerHTML =
    `<li><svg class="ic ok"><use href="#i-check"/></svg>مكتملة<b>${done}</b></li>` +
    `<li><svg class="ic"><use href="#i-clock"/></svg>قيد التنفيذ<b>${prog}</b></li>` +
    `<li><svg class="ic warn"><use href="#i-alert"/></svg>متأخرة<b>${late}</b></li>`;

  // --- Quick summary ---
  const missions = users.filter(u => u.goal).length;
  const zones = new Set(users.map(u => u.goal).filter(Boolean)).size;
  const reportsWeek = DB.reports().filter(r => r.time >= week).length;
  const q = (cls, ic, n, l) => `<div class="q ${cls}"><svg class="ic"><use href="#${ic}"/></svg><b>${n}</b><small>${l}</small></div>`;
  $('#quick').innerHTML = q('o', 'i-mount', missions, 'بعثة نشطة') + q('g', 'i-layers', zones, 'مناطق استكشاف') +
    q('r', 'i-alert', alerts.length, 'تنبيهات حرجة') + q('b', 'i-doc', reportsWeek, 'تقرير جديد');

  // --- Last users ---
  const last = [...users].sort((a, b) => b.created - a.created).slice(0, 4);
  $('#lastUsers').innerHTML = last.map(u => `<tr><td>${ucell(u)}</td><td>${roleLabel(u.role)}</td><td>${status(u)}</td></tr>`).join('')
    || '<tr><td colspan="3" class="empty">لا يوجد مستخدمون مسجلون بعد</td></tr>';

  drawLine();
}

function actItems(list) {
  return list.map(a => { const [ic, c] = ACT_ICON[a.type] || ['i-check', 'ok'];
    return `<li><svg class="ic ${c}"><use href="#${ic}"/></svg>${esc(a.text)}<span class="t">${fmtTime(a.time)}</span></li>`; }).join('');
}

/* ---------- Line chart: نشاط المستخدمين آخر 7 أيام ---------- */
const lineSvg = $('#lineChart');
function drawLine() {
  const W = lineSvg.clientWidth, H = lineSvg.clientHeight; if (!W) return;
  const users = DB.users(), acts = DB.activity(), d0 = startOfDay();
  const days = [...Array(7)].map((_, i) => d0 - (6 - i) * DAY);
  const vals = days.map(d => activeUsersOn(d, acts, users));
  const top = Math.max(5, Math.ceil(Math.max(...vals) * 1.2 / 5) * 5);
  const L = 44, R = 14, T = 12, B = H - 30;
  const xr = i => L + (W - L - R) * i / 6;
  const y = v => B - (v / top) * (B - T);
  const small = W < 420;
  let g = '';
  for (let k = 0; k <= 5; k++) { const v = top * k / 5;
    g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#232c3e"/><text x="${L - 10}" y="${y(v) + 4}" fill="#cfd4de" font-size="12" text-anchor="end" font-family="Poppins">${Math.round(v)}</text>`; }
  days.forEach((d, i) => { if (small && i % 2) return;
    g += `<text x="${xr(i)}" y="${H - 8}" fill="#cfd4de" font-size="11" text-anchor="${i === 6 ? 'end' : i === 0 ? 'start' : 'middle'}">${new Date(d).toLocaleDateString('ar', { day: 'numeric', month: 'long' })}</text>`; });
  const pts = vals.map((v, i) => [xr(i), y(v)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  g += `<path d="${line} L${xr(6)} ${B} L${xr(0)} ${B}Z" fill="url(#gArea)"/>`;
  g += `<path d="${line}" fill="none" stroke="#ff8a1f" stroke-width="3" stroke-linejoin="round"/>`;
  g += pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#ffd27a" stroke="#ff8a1f" stroke-width="2"/>`).join('');
  lineSvg.innerHTML = g;
}
const lineObs = new ResizeObserver(drawLine); lineObs.observe(lineSvg);

/* ================= المستخدمون ================= */
function renderUsers() {
  const q = $('#uSearch').value.trim().toLowerCase();
  const users = DB.users().filter(u => !q || u.name.toLowerCase().includes(q) || u.email.includes(q)).sort((a, b) => b.created - a.created);
  $('#uCount').textContent = `(${DB.users().length})`;
  $('#allUsers').innerHTML = users.map(u => `<tr><td>${ucell(u)}</td><td dir="ltr" style="text-align:right">${esc(u.email)}</td><td>${roleLabel(u.role)}</td><td>${esc(u.goal || '—')}</td><td>${esc(u.duration || '—')}</td><td>${fmtDate(u.created)}</td><td>${status(u)}</td><td><button class="del" data-del="${esc(u.id)}" title="حذف"><svg class="ic"><use href="#i-trash"/></svg></button></td></tr>`).join('')
    || `<tr><td colspan="8" class="empty">${q ? 'لا توجد نتائج' : 'لا يوجد مستخدمون مسجلون بعد'}</td></tr>`;
}
$('#uSearch').addEventListener('input', renderUsers);
$('#allUsers').addEventListener('click', e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  twoStep(b, '', () => { DB.deleteUser(b.dataset.del); toast('تم حذف المستخدم'); renderAll(); });
});

/* ================= المهام ================= */
let taskF = 'all';
function renderMissions() {
  const users = Object.fromEntries(DB.users().map(u => [u.id, u]));
  const list = DB.tasks().filter(t => users[t.userId]).filter(t =>
    taskF === 'all' || (taskF === 'done' && t.done) || (taskF === 'late' && DB.isLate(t)) || (taskF === 'open' && !t.done && !DB.isLate(t)))
    .sort((a, b) => b.created - a.created);
  $('#allTasks').innerHTML = list.map(t => `<tr><td>${esc(t.title)}</td><td>${ucell(users[t.userId])}</td><td>${esc(t.date)}</td><td>${
    t.done ? '<span class="status on">مكتملة</span>' : DB.isLate(t) ? '<span class="status late">متأخرة</span>' : '<span class="status off">قيد التنفيذ</span>'}</td></tr>`).join('')
    || '<tr><td colspan="4" class="empty">لا توجد مهام</td></tr>';
}
$('#taskFilter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#taskFilter button').forEach(x => x.classList.toggle('on', x === b)); taskF = b.dataset.f; renderMissions();
});

/* ================= الروبوتات / التنبيهات / التقارير ================= */
function renderRobots() {
  const users = Object.fromEntries(DB.users().map(u => [u.id, u]));
  $('#allRobots').innerHTML = DB.robots().filter(r => users[r.userId]).map(r =>
    `<tr><td><b>${esc(r.robot)}</b></td><td>${ucell(users[r.userId])}</td><td>${fmtTime(r.time)}</td></tr>`).join('')
    || '<tr><td colspan="3" class="empty">لم يتصل أي روبوت بعد</td></tr>';
}
function renderAlerts() {
  $('#allAlerts').innerHTML = DB.alerts().map(a =>
    `<li style="${a.read ? 'opacity:.6' : ''}"><svg class="ic warn"><use href="#i-alert"/></svg>${esc(a.text)}<span class="t">${fmtTime(a.time)}</span></li>`).join('')
    || '<li class="empty">لا توجد تنبيهات حرجة</li>';
}
$('#markRead').addEventListener('click', () => { DB.markAlertsRead(); renderAll(); });
function renderReports() {
  $('#allActs').innerHTML = actItems(DB.activity()) || '<li class="empty">لا توجد أنشطة بعد</li>';
}
$('#csvBtn').addEventListener('click', () => {
  const rows = [['الاسم', 'البريد', 'الدور', 'هدف المهمة', 'المدة', 'تاريخ التسجيل']]
    .concat(DB.users().map(u => [u.name, u.email, roleLabel(u.role), u.goal || '', u.duration || '', u.created ? new Date(u.created).toISOString().slice(0, 10) : '']));
  download('expedassist-users.csv', rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
});

/* ================= المحتوى والإعدادات ================= */
function fillForms() {
  const s = DB.settings();
  $('#contentForm').elements.mission.value = s.mission;
  $('#contentForm').elements.tasks.value = s.tasks.join('\n');
  $('#adminForm').elements.email.value = s.adminEmail;
  renderAdmins();
}
function renderAdmins() {
  const list = DB.admins();
  $('#adminList').innerHTML = list.map(admin =>
    `<li><b>${esc(admin.name)}</b><span class="admin-email">${esc(admin.email)}</span></li>`
  ).join('') || '<li class="empty">لم تتم إضافة مشرفين بعد</li>';
}
$('#contentForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  DB.saveSettings({ mission: f.elements.mission.value.trim(), tasks: f.elements.tasks.value.split('\n').map(s => s.trim()).filter(Boolean) });
  toast('تم حفظ المحتوى');
});
$('#adminForm').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, email = f.elements.email.value.trim().toLowerCase();
  if (DB.findByEmail(email) || DB.admins().some(admin => admin.email === email)) { toast('هذا البريد مستخدم لحساب آخر'); return; }
  const patch = { adminEmail: email };
  if (f.elements.pass.value) patch.adminPass = await DB.hash(f.elements.pass.value);
  DB.saveSettings(patch); f.elements.pass.value = ''; toast('تم حفظ بيانات المدير');
});
$('#addAdminForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.pass.value;
  const settings = DB.settings();
  if (!name) { toast('أدخل اسم المشرف'); return; }
  if (email === settings.adminEmail || DB.findByEmail(email) || DB.admins().some(admin => admin.email === email)) {
    toast('هذا البريد مستخدم بالفعل'); return;
  }
  try {
    const passwordHash = await DB.hash(password);
    DB.addAdmin({ name, email, passwordHash });
    form.reset();
    renderAdmins();
    toast('تمت إضافة المشرف بنجاح');
  } catch (error) {
    console.error('Unable to add admin:', error);
    toast('تعذرت إضافة المشرف. تحقق من التخزين وحاول مجددًا.');
  }
});
$('#exportBtn').addEventListener('click', () => download('expedassist-backup.json', JSON.stringify(DB.exportAll(), null, 2), 'application/json'));

/* ================= التنقل ================= */
function badges() {
  const n = DB.alerts().filter(a => !a.read).length;
  [$('#navBadge'), $('#bellBadge')].forEach(b => { b.hidden = !n; b.textContent = n; });
}
function renderAll() {
  badges(); renderHome(); renderUsers(); renderMissions(); renderRobots(); renderAlerts(); renderReports();
}
function route() {
  let v = location.hash.slice(1) || 'home'; if (!TITLES[v]) v = 'home';
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
  $('#pageTitle').textContent = TITLES[v];
  $('#side').classList.remove('open'); $('#scrim').classList.remove('on');
  if (v === 'home') requestAnimationFrame(drawLine);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$('#menuBtn').addEventListener('click', () => { $('#side').classList.add('open'); $('#scrim').classList.add('on'); });
$('#scrim').addEventListener('click', () => { $('#side').classList.remove('open'); $('#scrim').classList.remove('on'); });
$('#logout').addEventListener('click', () => { try { sessionStorage.removeItem('ea_admin'); } catch {} location.href = 'index.html#login'; });

// تحديث مباشر: إذا سجّل أحدهم في تبويب آخر تتحدث اللوحة فوراً
window.addEventListener('storage', e => {
  if (e.key && (e.key.startsWith('ea_') || e.key.startsWith('expedassist-emergency-events:'))) {
    renderAll();
    if (e.key === 'ea_admins') renderAdmins();
  }
});
const tick = setInterval(renderAll, 30000);

$('#today').textContent = new Date().toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
fillForms(); renderAll(); route();
}
