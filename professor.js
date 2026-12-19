// ===== Área do Professor: usa os cadastros feitos pelo dono (dono.js) =====
const PROF_KEY = 'sdf_prof_id';
const EMOJI = { 'Hidro': '〰', 'Natação': '〰', 'Pilates': '🧘', 'Jiu-Jitsu': '🥋', 'Muay-Thai': '🥊', 'Funcional': '🏋', 'Musculação': '🏋' };
const getProfId = () => { try { return localStorage.getItem(PROF_KEY) || ''; } catch (e) { return ''; } };
const setProfId = id => { try { localStorage.setItem(PROF_KEY, id); } catch (e) {} };
const byTime = (a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start);

function profCtx() {
  const d = loadData();
  const t = d.teachers.find(x => x.id === getProfId()) || null;
  const classes = t ? d.classes.filter(c => c.teacher === t.name).sort(byTime) : [];
  const mods = [...new Set(classes.map(c => c.modality))];
  const students = d.students.filter(s => mods.includes(s.modality));
  const ids = new Set(classes.map(c => c.id));
  const recs = (d.attendance || []).filter(a => ids.has(a.classId));
  const rate = recs => recs.length ? Math.round(recs.filter(r => r.present).length / recs.length * 100) : 0;
  return { d, t, classes, mods, students, recs, rate };
}
const todayClasses = c => c.classes.filter(x => x.day === WEEK[new Date().getDay()]);

function renderProfessor() {
  const el = document.getElementById('profClasses'); if (!el) return;
  const c = profCtx(), today = todayClasses(c);
  const set = (k, v) => { const e = document.querySelector(`[data-pstat="${k}"] b`); if (e) e.textContent = v; };
  set('turmas', today.length + (today.length === 1 ? ' turma' : ' turmas'));
  set('alunos', c.students.length);
  set('presencas', c.rate(c.recs) + '%');
  document.getElementById('profName').textContent = c.t ? `Olá, ${c.t.name.split(' ')[0]}!` : 'Olá, Professor!';
  document.getElementById('profSub').textContent = c.t ? 'Bem-vindo à sua área, professor!' : 'Escolha quem é você para começar.';
  const sw = document.getElementById('profSwitch'); sw.style.display = c.d.teachers.length ? '' : 'none'; sw.textContent = c.t ? 'Trocar professor ›' : 'Escolher meu perfil ›';
  if (!c.d.teachers.length) el.innerHTML = '<p class="empty">Nenhum professor cadastrado ainda. Peça ao dono para cadastrar você na Área do Dono.</p>';
  else if (!c.t) el.innerHTML = '<p class="empty">Toque em "Escolher meu perfil" para ver suas turmas.</p>';
  else if (!today.length) el.innerHTML = '<p class="empty">Você não tem aulas hoje. Toque em "Ver todas" para ver a semana.</p>';
  else el.innerHTML = today.map(x => `<div class="listrow"><span class="em">${EMOJI[x.modality] || '•'}</span><div class="details">${esc(x.modality)}<small>${x.start} às ${x.end}</small></div><button type="button" onclick="openAttendance('${x.id}')" aria-label="Registrar presença de ${esc(x.modality)}">›</button></div>`).join('');
}

function chooseProfile() {
  openSheet('Quem é você?', () => {
    const d = loadData();
    return d.teachers.length ? '<div class="items">' + d.teachers.map(t => `<div class="item${t.id === getProfId() ? ' editing' : ''}"><div><b>${esc(t.name)}</b><small>${esc(t.modality)}</small></div><div class="item-actions"><button type="button" data-act="pick" data-id="${t.id}">Sou eu</button></div></div>`).join('') + '</div>' : '<p class="empty">Nenhum professor cadastrado ainda.</p>';
  }, null, b => { if (b.dataset.act === 'pick') { setProfId(b.dataset.id); closeSheet(); renderProfessor(); notify('Perfil selecionado.'); } });
}
function needProfile() {
  const c = profCtx();
  if (!c.t) { notify(c.d.teachers.length ? 'Escolha seu perfil primeiro.' : 'Nenhum professor cadastrado ainda.'); if (c.d.teachers.length) chooseProfile(); return null; }
  return c;
}

function agendaSheet(title) {
  const c = needProfile(); if (!c) return;
  openSheet(title, () => {
    const cc = profCtx();
    return cc.classes.length ? '<div class="items">' + cc.classes.map(x => `<div class="item"><div><b>${esc(x.modality)}</b><small>${x.day} · ${x.start} às ${x.end}</small></div><div class="item-actions"><button type="button" data-act="att" data-id="${x.id}">Presença</button></div></div>`).join('') + '</div>' : '<p class="empty">Você ainda não tem aulas. O dono cadastra as aulas em "Horários e Modalidades".</p>';
  }, null, b => { if (b.dataset.act === 'att') openAttendance(b.dataset.id); });
}
const profAllClasses = () => agendaSheet('Minhas aulas da semana');
const profAgenda = () => agendaSheet('Minha agenda');

function pickAttendance() {
  const c = needProfile(); if (!c) return;
  const today = todayClasses(c);
  if (!today.length) { notify('Você não tem aulas hoje. Abra "Ver todas" para escolher outra aula.'); return; }
  if (today.length === 1) return openAttendance(today[0].id);
  openSheet('Registrar presenças', () => '<p class="empty">Escolha a aula de hoje:</p><div class="items">' + todayClasses(profCtx()).map(x => `<div class="item"><div><b>${esc(x.modality)}</b><small>${x.start} às ${x.end}</small></div><div class="item-actions"><button type="button" data-act="att" data-id="${x.id}">Abrir</button></div></div>`).join('') + '</div>', null, b => openAttendance(b.dataset.id));
}

let attDate = todayISO();
function openAttendance(classId) {
  const c = profCtx(), cls = c.d.classes.find(x => x.id === classId); if (!cls) return;
  attDate = todayISO();
  const students = c.d.students.filter(s => s.modality === cls.modality);
  const render = () => {
    const d = loadData(), recs = (d.attendance || []).filter(a => a.classId === classId && a.date === attDate);
    const was = id => { const r = recs.find(x => x.studentId === id); return r ? r.present : false; };
    return `<form class="sheet-form" data-form="att"><label>Data da aula<input type="date" name="date" value="${attDate}" max="${todayISO()}" required></label>
      <h4>${students.length ? 'Marque quem veio' : 'Alunos'}</h4>
      ${students.length ? students.map(s => `<label class="check"><input type="checkbox" name="s_${s.id}"${was(s.id) ? ' checked' : ''}> ${esc(s.name)}</label>`).join('') : '<p class="empty">Nenhum aluno cadastrado em ' + esc(cls.modality) + '. O dono cadastra os alunos na Área do Dono.</p>'}
      <div class="sheet-btns">${students.length ? '<button type="button" class="ghost" data-act="all">Marcar todos</button><button class="primary" type="submit">Salvar presenças</button>' : ''}</div></form>`;
  };
  openSheet(`${cls.modality} · ${cls.day} ${cls.start}`, render,
    e => {
      e.preventDefault();
      const fd = new FormData(e.target), date = fd.get('date') || attDate, d = loadData();
      d.attendance = (d.attendance || []).filter(a => !(a.classId === classId && a.date === date));
      students.forEach(s => d.attendance.push({ id: uid(), classId, date, studentId: s.id, present: fd.has('s_' + s.id) }));
      saveData(d); closeSheet(); renderProfessor(); renderProfReport(); notify('Presenças salvas!');
    },
    b => { if (b.dataset.act === 'all') document.querySelectorAll('#sheetBody input[type=checkbox]').forEach(i => i.checked = true); },
    e => { if (e.target.name === 'date') { attDate = e.target.value || todayISO(); document.getElementById('sheetBody').innerHTML = render(); } });
}

function myStudents() {
  const c = needProfile(); if (!c) return;
  openSheet('Meus alunos', () => {
    const cc = profCtx();
    if (!cc.students.length) return '<p class="empty">Nenhum aluno nas suas modalidades ainda. O dono cadastra os alunos na Área do Dono.</p>';
    return '<div class="items">' + cc.students.map(s => { const r = (cc.d.attendance || []).filter(a => a.studentId === s.id && cc.classes.some(x => x.id === a.classId)); return `<div class="item"><div><b>${esc(s.name)}</b><small>${esc([s.modality, s.phone].filter(Boolean).join(' · '))}</small></div><small>${r.length ? 'Presença ' + cc.rate(r) + '%' : 'Sem chamadas'}</small></div>`; }).join('') + '</div>';
  });
}

// ---- Relatório do professor ----
function renderProfReport() {
  if (!document.getElementById('repPresence')) return;
  const c = profCtx();
  const set = (k, v) => { const e = document.querySelector(`[data-pstat="${k}"] b`); if (e) e.textContent = v; };
  set('presencas', c.rate(c.recs) + '%'); set('alunos', c.students.length); set('turmas', todayClasses(c).length);
  const rep = document.getElementById('repPresence'), st = document.getElementById('repStudents');
  if (!c.t) { const m = '<p class="empty">' + (c.d.teachers.length ? 'Escolha seu perfil na tela inicial do professor.' : 'Nenhum professor cadastrado ainda.') + '</p>'; rep.innerHTML = m; st.innerHTML = m; return; }
  if (!c.classes.length) { const m = '<p class="empty">Você ainda não tem aulas cadastradas.</p>'; rep.innerHTML = m; st.innerHTML = m; return; }
  const bars = rows => '<div class="bars mid">' + rows.map(([n, v, lab, max]) => `<div class="bar-row"><span>${esc(n)}</span><div class="bar-track"><i style="width:${max ? Math.round(v / max * 100) : 0}%"></i></div><b>${esc(lab)}</b></div>`).join('') + '</div>';
  rep.innerHTML = bars(c.classes.map(x => { const r = (c.d.attendance || []).filter(a => a.classId === x.id), p = c.rate(r); return [`${x.modality} ${x.day}`, p, r.length ? p + '%' : '—', 100]; }));
  const counts = c.mods.map(m => [m, c.d.students.filter(s => s.modality === m).length]), mx = Math.max(...counts.map(x => x[1]));
  st.innerHTML = bars(counts.map(([m, n]) => [m, n, String(n), mx]));
}
renderProfessor();
renderProfReport();
