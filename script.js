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
      <div class="social-links"><a href="#" aria-label="Instagram"><i class="ic ic-instagram" aria-hidden="true"></i></a><a href="#" aria-label="Facebook"><i class="ic ic-facebook" aria-hidden="true"></i></a><a href="#" aria-label="YouTube"><i class="ic ic-youtube" aria-hidden="true"></i></a><a href="#" aria-label="TikTok"><i class="ic ic-tiktok" aria-hidden="true"></i></a></div>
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
  professor: [['home','Início','professor.html'],['cal','Agenda','horarios.html'],['chart','Relatórios','relatorio-professor.html'],['user','Meu Perfil',"openProfile()"]],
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
const SDF_GUARD = { 'aluno.html': 'aluno', 'professor.html': 'professor', 'relatorio-professor.html': 'professor', 'dono.html': 'dono', 'relatorio-dono.html': 'dono' };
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
const SDF_TEST_MODE = true;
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
