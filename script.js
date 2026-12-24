// Navegação entre as páginas.
function go(id) {
  const page = document.getElementById(id);
  if (!page) {
    const pages = {
      home: 'index.html', student: 'aluno.html', teacher: 'professor.html',
      owner: 'dono.html', schedule: 'horarios.html',
      modalities: 'modalidades.html', about: 'sobre.html', contact: 'contato.html'
    };
    if (pages[id]) window.location.href = pages[id];
    return;
  }
  document.querySelectorAll('.page').forEach(item => item.classList.remove('active'));
  page.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function notify(message) {
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role','status'); toast.textContent = message;
  document.body.appendChild(toast); setTimeout(() => toast.remove(), 2600);
}
function sdfLoad() { try { return JSON.parse(localStorage.getItem('sdf_data')) || {}; } catch (e) { return {}; } }
function escHtml(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function selectDay(day, button) {
  document.querySelectorAll('.day-tab').forEach(tab => tab.classList.remove('active'));
  button.classList.add('active');
  const data = {
    Seg:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['17h00 às 18h00','Musculação'],['18h00 às 19h00','Muay-Thai'],['19h00 às 20h00','Jiu-Jitsu'],['20h00 às 21h00','Funcional']],
    Ter:[['07h00 às 08h00','Natação'],['09h00 às 10h00','Pilates'],['16h00 às 17h00','Hidro'],['18h00 às 19h00','Funcional'],['19h00 às 20h00','Muay-Thai']],
    Qua:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['17h00 às 18h00','Musculação'],['19h00 às 20h00','Jiu-Jitsu']],
    Qui:[['07h00 às 08h00','Natação'],['09h00 às 10h00','Pilates'],['16h00 às 17h00','Hidro'],['18h00 às 19h00','Funcional'],['20h00 às 21h00','Muay-Thai']],
    Sex:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['18h00 às 19h00','Muay-Thai'],['19h00 às 20h00','Jiu-Jitsu']],
    'Sáb':[['08h00 às 09h00','Natação'],['09h00 às 10h00','Funcional'],['10h00 às 11h00','Pilates'],['11h00 às 12h00','Hidro']]
  };
  const custom = sdfLoad().classes || [];
  const t = h => h.replace(':', 'h');
  const rows = custom.length
    ? custom.filter(c => c.day === day).sort((a, b) => a.start.localeCompare(b.start)).map(c => [`${t(c.start)} às ${t(c.end)}`, c.modality + (c.teacher ? ' · ' + c.teacher : '')])
    : data[day];
  if (!rows.length) { document.getElementById('scheduleList').innerHTML = '<p class="empty-day">Nenhuma aula neste dia.</p>'; return; }
  document.getElementById('scheduleList').innerHTML = rows.map(([time,name]) => `<button class="schedule-row" data-t="${escHtml(time)}" data-n="${escHtml(name)}" onclick="scheduleInfo(this.dataset.t,this.dataset.n)"><span class="clock">◷</span><b>${time}</b><span>${name}</span><i>›</i></button>`).join('');
}
function scheduleInfo(time, activity) { openModal('Aula de ' + activity); document.getElementById('modalText').textContent = `Horário: ${time}. Consulte a recepção para confirmar a disponibilidade.`; sdfModalFields(false); }
const SDF_MOD_DESC = {
  'Hidro': 'Exercícios dentro da piscina, usando a resistência da água para trabalhar força e fôlego com pouco impacto nas articulações. Indicada para várias idades e para quem está começando ou voltando a se exercitar.',
  'Natação': 'Aulas para aprender ou aperfeiçoar os estilos de nado, a respiração e a segurança na água. Trabalha o corpo todo e melhora o condicionamento.',
  'Pilates': 'Exercícios controlados, coordenados com a respiração, que fortalecem o abdômen e as costas e melhoram postura, flexibilidade e equilíbrio.',
  'Jiu-Jitsu': 'Arte marcial de luta no solo, com alavancas e imobilizações. Desenvolve defesa pessoal, disciplina, respeito e condicionamento.',
  'Muay-Thai': 'Arte marcial tailandesa que usa punhos, cotovelos, joelhos e pernas. O treino melhora força, resistência, coordenação e confiança.',
  'Funcional': 'Circuitos com movimentos do dia a dia, como agachar, puxar e empurrar. Trabalha força, agilidade e resistência.',
  'Musculação': 'Treino com pesos e aparelhos para ganhar força e massa muscular e proteger as articulações, com progressão no seu ritmo.'
};
const sdfModInfo = name => (sdfLoad().modInfo || {})[name] || {};
function modalityInfo(name) {
  openModal(name);
  const m = sdfModInfo(name), text = document.getElementById('modalText');
  text.style.whiteSpace = 'pre-line';
  text.textContent = (m.desc || SDF_MOD_DESC[name] || '') + (m.price ? '\n\nMensalidade: ' + Number(m.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '');
  sdfModalFields(false);
}
function sdfModalFields(show) {
  document.querySelectorAll('#modal label, #modal input, #modal select, #modal .primary').forEach(e => e.style.display = show ? '' : 'none');
}
function openModal(title) { sdfModalFields(true); document.getElementById('modalTitle').textContent = title; document.getElementById('modalText').textContent = 'Esta é uma demonstração interativa do sistema Studio Dayse Fitness.'; document.getElementById('modal').classList.add('show'); const f = document.getElementById('name'); if (f) f.focus(); }
function closeModal() { document.getElementById('modal').classList.remove('show'); }
function submitModal() { const name = document.getElementById('name').value.trim(); if (!name) { notify('Informe seu nome para continuar.'); return; } closeModal(); notify(`Solicitação registrada para ${name}! (modo demonstração)`); document.getElementById('name').value = ''; }

document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); closeMenu(); } });

// ===== Menu lateral =====
const MENU_ICONS = {
  chart:'<path d="M4 20h16"/><path d="M6 16v-4M11 16V8M16 16v-6M20 7l-5 3-4-4-5 4"/>',
  flame:'<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 2 2-.5-3 0-6 1-8z"/>',
  home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-6h4v6"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
  dumb:'<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  phone:'<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2L19 14.5V18a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.700 2 7.500 6z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 14a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.900-.3 1.700 1.700 0 0 0-1 1.500V20a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.900.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.900 1.700 1.700 0 0 0-1.500-1H4a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.900l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.900.3H10a1.700 1.700 0 0 0 1-1.500V4a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.900-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.900V10a1.700 1.700 0 0 0 1.500 1H20a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/>',
  bell:'<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 21h4"/>',
  out:'<path d="M10 4H5.500A1.500 1.500 0 0 0 4 5.500v13A1.500 1.500 0 0 0 5.500 20H10"/><path d="M9 12h11M16.500 8.500 20 12l-3.500 3.500"/>',
  chev:'<path d="m9 5 7 7-7 7"/>'
};
function menuIcon(n){ return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MENU_ICONS[n]}</svg>`; }
function menuItem(icon, label, attrs, badge) {
  return `<a ${attrs}>${menuIcon(icon)}<span>${label}</span>${badge ? `<em class="side-badge">${badge}</em>` : ''}<i class="side-chev">${menuIcon('chev')}</i></a>`;
}
function buildMenu() {
  if (document.getElementById('sideMenu')) return;
  const current = location.pathname.split('/').pop() || 'index.html';
  const nav = (icon, label, file) => menuItem(icon, label, `class="side-item${current === file ? ' active" aria-current="page' : ''}" href="${file}"`);
  const act = (icon, label, fn, badge) => menuItem(icon, label, `class="side-item" href="#" onclick="event.preventDefault();${fn}"`, badge);
  const me = sdfSession();
  const wrap = document.createElement('div');
  wrap.id = 'sideMenu'; wrap.className = 'side-wrap';
  wrap.innerHTML = `
  <div class="side-backdrop" onclick="closeMenu()"></div>
  <aside class="side-drawer" role="dialog" aria-modal="true" aria-label="Menu principal">
    <button class="side-close" type="button" onclick="closeMenu()" aria-label="Fechar menu">×</button>
    <div class="side-top">
      <img class="side-photo" src="menu-atleta.jpg" alt="">
      <div class="side-brand"><img class="logo" src="logo.png" alt="Studio Dayse Fitness"><div class="brandname">STUDIO <b>DAYSE</b> FITNESS</div></div>
      <div class="side-user"><div class="side-avatar">${menuIcon('user')}</div><div><b>Olá, ${me ? escHtml(me.name.split(' ')[0]) : 'visitante'}!</b><small>${me ? 'Bem-vindo ao seu<br>Studio Dayse Fitness!' : 'Entre para acessar<br>a sua área.'}</small></div></div>
    </div>
    <nav class="side-nav">
      ${nav('home','Início','index.html')}${nav('cal','Horários','horarios.html')}${nav('dumb','Modalidades','modalidades.html')}${nav('info','Sobre','sobre.html')}${nav('phone','Contato','contato.html')}
      <hr>
      ${me ? (typeof openProfile === 'function' ? act('user','Meu Perfil',"closeMenu();openProfile()") : nav('user','Meu Perfil',SDF_ROLE_HOME[me.role])) : nav('user','Entrar','login.html')}
      ${act('bell','Notificações',"closeMenu();notifyBell()",((document.querySelector('header .dot')||{}).textContent||'').replace(/^0$/,''))}
      ${me ? '<hr>' + act('out','Sair',"sdfLogout()") : ''}
    </nav>
    <div class="side-foot">
      <p class="side-slogan">Cuidar de você,<br><span>é o nosso propósito!</span></p>
      <div class="social-links"><a href="https://www.instagram.com/studiodaysefitness" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img class="ic" src="data:image/png;base64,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" alt="" style="width:1.3em;height:1.3em;vertical-align:middle;object-fit:contain"></a><a href="#" aria-label="Facebook"><img class="ic" src="data:image/png;base64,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" alt="" style="width:1.3em;height:1.3em;vertical-align:middle;object-fit:contain"></a><a href="#" aria-label="YouTube"><img class="ic" src="data:image/png;base64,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" alt="" style="width:1.3em;height:1.3em;vertical-align:middle;object-fit:contain"></a><a href="#" aria-label="TikTok"><img class="ic" src="data:image/png;base64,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" alt="" style="width:1.3em;height:1.3em;vertical-align:middle;object-fit:contain"></a></div>
    </div>
  </aside>`;
  document.body.appendChild(wrap);
}
function openMenu() { const b = document.querySelector('header .menu'); if (b) b.setAttribute('aria-expanded','true'); buildMenu(); const w = document.getElementById('sideMenu'); w.classList.add('open'); document.body.style.overflow = 'hidden'; w.querySelector('.side-close').focus(); }
function closeMenu() { const b = document.querySelector('header .menu'); if (b) b.setAttribute('aria-expanded','false'); const w = document.getElementById('sideMenu'); if (w) w.classList.remove('open'); document.body.style.overflow = ''; }

// ===== Sino e rodapé das áreas =====
function notifyBell() { const n = (document.querySelector('header .dot') || {}).textContent || '0'; if (n === '0') { notify('Você não tem novas notificações.'); return; } notify(n === '1' ? 'Você tem 1 nova notificação.' : `Você tem ${n} novas notificações.`); }
const AREA_NAV = {
  aluno: [['home','Início','aluno.html'],['cal','Minhas Aulas',"openMyClasses()"],['chart','Minha Evolução',"openEvolution()"],['user','Meu Perfil',"openProfile()"]],
  professor: [['home','Início','professor.html'],['cal','Agenda','agenda.html'],['chart','Relatórios','relatorio-professor.html'],['user','Meu Perfil',"openProfile()"]],
  dono: [['home','Início','dono.html'],['gear','Gestão','dono.html#gestao'],['chart','Relatórios','relatorio-dono.html'],['user','Perfil',"openProfile()"]]
};
function buildAreaNav() {
  const el = document.querySelector('.area-nav'); if (!el) return;
  const cur = location.pathname.split('/').pop() || 'index.html';
  el.innerHTML = AREA_NAV[el.dataset.area].map(([ic, label, to]) => {
    const link = /\.html/.test(to);
    const active = link && to === cur && !to.includes('#') && !(to === 'dono.html' && location.hash === '#gestao') || (to === 'dono.html#gestao' && cur === 'dono.html' && location.hash === '#gestao');
    return `<a${link ? ` href="${to}"` : ` href="#" onclick="event.preventDefault();${to}"`}${active ? ' class="active" aria-current="page"' : ''}><strong>${menuIcon(ic)}</strong>${label}</a>`;
  }).join('');
}
window.addEventListener('hashchange', buildAreaNav);
buildAreaNav();

// Sino sem notificações: esconde a bolinha. Horários: usa as aulas do dono, se houver.
document.querySelectorAll('header .dot').forEach(d => { if (d.textContent.trim() === '0') d.style.display = 'none'; });
if (document.getElementById('scheduleList') && (sdfLoad().classes || []).length) selectDay('Seg', document.querySelector('.day-tab'));

// ===== Login (feito só no navegador — veja o LEIA-ME) =====
const SDF_K = []; const SDF_H0 = [];
(function () { let n = 2, c = 0; while (c < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (c < 8) SDF_H0[c] = (Math.pow(n, 0.5) % 1) * 4294967296 | 0; SDF_K[c] = (Math.pow(n, 1 / 3) % 1) * 4294967296 | 0; c++; } n++; } })();
function sha256(str) {
  const s = unescape(encodeURIComponent(str)), l = s.length, w = [], H = SDF_H0.slice(), W = [];
  const rr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < l; i++) w[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
  w[l >> 2] |= 0x80 << (24 - (l % 4) * 8); w[(((l + 8) >> 6) + 1) * 16 - 1] = l * 8;
  for (let j = 0; j < w.length; j += 16) {
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      if (i < 16) W[i] = w[j + i] | 0; else { const g0 = W[i - 15], g1 = W[i - 2]; W[i] = (W[i - 16] + (rr(g0, 7) ^ rr(g0, 18) ^ (g0 >>> 3)) + W[i - 7] + (rr(g1, 17) ^ rr(g1, 19) ^ (g1 >>> 10))) | 0; }
      const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + SDF_K[i] + W[i]) | 0;
      const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => H[i] = (H[i] + v) | 0);
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const sdfHash = (pw, salt) => sha256(salt + '|' + pw);
const SDF_ROLE_HOME = { aluno: 'aluno.html', professor: 'professor.html', dono: 'dono.html' };
const SDF_GUARD = { 'aluno.html': 'aluno', 'professor.html': 'professor', 'agenda.html': 'professor', 'relatorio-professor.html': 'professor', 'dono.html': 'dono', 'relatorio-dono.html': 'dono' };
function sdfOwner() { try { return JSON.parse(localStorage.getItem('sdf_owner') || 'null'); } catch (e) { return null; } }
function sdfSession() {
  try {
    const s = JSON.parse(localStorage.getItem('sdf_session') || 'null'); if (!s) return null;
    if (s.role === 'dono') { const o = sdfOwner(); return o ? { role: 'dono', id: 'owner', name: o.name || 'Administrador', email: o.email } : null; }
    const d = sdfLoad(), list = s.role === 'aluno' ? d.students : s.role === 'professor' ? d.teachers : null;
    const u = list && list.find(x => x.id === s.id);
    return u ? { role: s.role, id: u.id, name: u.name, email: u.email } : null;
  } catch (e) { return null; }
}
function sdfLogin(role, id) { try { localStorage.setItem('sdf_session', JSON.stringify({ role, id })); } catch (e) {} }
function sdfLogout() { try { localStorage.removeItem('sdf_session'); } catch (e) {} location.href = 'login.html'; }
// MODO TESTE: com true, a Área do Dono abre sem e-mail e senha. Troque para false antes de publicar.
const SDF_TEST_MODE = false;
try { if (!localStorage.getItem('sdf_reset_1')) { localStorage.removeItem('sdf_owner'); localStorage.removeItem('sdf_session'); localStorage.setItem('sdf_reset_1', '1'); } } catch (e) {}
function sdfTestOwner() {
  if (!sdfOwner()) { const salt = Date.now().toString(36); try { localStorage.setItem('sdf_owner', JSON.stringify({ email: 'teste@studio.local', name: 'Administrador', salt, hash: sdfHash(Math.random().toString(36), salt) })); } catch (e) {} }
  sdfLogin('dono', 'owner');
}
(function () {
  const need = SDF_GUARD[location.pathname.split('/').pop()]; if (!need) return;
  if (SDF_TEST_MODE && need === 'dono') {
    sdfTestOwner();
    document.addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.className = 'test-banner'; b.textContent = 'Modo teste: login do dono desativado'; document.body.appendChild(b); });
  }
  const s = sdfSession(); if (!s || s.role !== need) location.replace('login.html?role=' + need + '&next=' + encodeURIComponent(location.pathname.split('/').pop()));
})();

// ---------- Sino: avisos publicados pelo dono ----------
function sdfRead(key, def) { try { return JSON.parse(localStorage.getItem(key)) || def; } catch (e) { return def; } }
function sdfNotices() { return (sdfRead('sdf_data', {}).notices || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))); }
function sdfNoticeKey(x) { return `${x.id || ''}|${x.date}|${x.text}`; }
function sdfUnread() { const seen = sdfRead('sdf_seen', []); return sdfNotices().filter(x => !seen.includes(sdfNoticeKey(x))); }
function sdfBell() {
  const n = sdfUnread().length;
  document.querySelectorAll('header .dot').forEach(d => { d.textContent = n; d.style.display = n ? '' : 'none'; });
}
notifyBell = function () {
  const list = sdfNotices();
  if (!list.length) { notify('Você não tem avisos no momento.'); return; }
  openModal('Avisos do Studio');
  sdfModalFields(false);
  const t = document.getElementById('modalText');
  t.style.whiteSpace = 'pre-line';
  t.textContent = list.map(x => `${String(x.date).split('-').reverse().join('/')}\n${x.text}`).join('\n\n');
  try { localStorage.setItem('sdf_seen', JSON.stringify(list.map(sdfNoticeKey))); } catch (e) {}
  sdfBell();
};
sdfBell();
if (sdfUnread().length) notify('Você tem um novo aviso do Studio. Toque no sino.');
window.addEventListener('storage', sdfBell);
window.addEventListener('pageshow', sdfBell);
setInterval(sdfBell, 3000);
