// ===== Área do Professor: usa os cadastros feitos pelo dono (dono.js) =====
const EMOJI = { 'Hidro': '<i class="ic ic-hidro" aria-hidden="true"></i>', 'Natação': '<i class="ic ic-natacao" aria-hidden="true"></i>', 'Pilates': '<i class="ic ic-pilates" aria-hidden="true"></i>', 'Jiu-Jitsu': '<i class="ic ic-jiu" aria-hidden="true"></i>', 'Muay-Thai': '<i class="ic ic-muay" aria-hidden="true"></i>', 'Funcional': '<i class="ic ic-peso" aria-hidden="true"></i>', 'Musculação': '<i class="ic ic-peso" aria-hidden="true"></i>' };
const getProfId = () => { const s = sdfSession(); return s && s.role === 'professor' ? s.id : ''; };
const byTime = (a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start);

function profCtx() {
  const d = loadData();
  const t = d.teachers.find(x => x.id === getProfId()) || null;
  const own = t ? d.classes.filter(c => String(c.teacher || '').trim() === t.name.trim()).sort(byTime) : [];
  const mods = t ? [...new Set([...own.map(c => c.modality), ...(t.modalities || [t.modality])].filter(Boolean))] : [];
  // modalidade do professor sem aula na grade: libera a chamada do dia mesmo assim
  const free = mods.filter(m => !own.some(c => c.modality === m)).map(m => ({ id: 'mod:' + m, modality: m, day: '', start: '', end: '' }));
  const classes = own.concat(free);
  const students = d.students.filter(s => mods.includes(s.modality));
  const ids = new Set(classes.map(c => c.id));
  const recs = (d.attendance || []).filter(a => ids.has(a.classId));
  const rate = recs => recs.length ? Math.round(recs.filter(r => r.present).length / recs.length * 100) : 0;
  return { d, t, classes, mods, students, recs, rate };
}
const todayClasses = c => c.classes.filter(x => !x.day || x.day === WEEK[new Date().getDay()]);
const hours = x => x.start ? `${x.start} às ${x.end}` : 'Chamada do dia';
const when = x => x.day ? `${x.day} · ${hours(x)}` : hours(x);

function renderProfessor() {
  const el = document.getElementById('profClasses'); if (!el) return;
  const c = profCtx(), today = todayClasses(c);
  const set = (k, v) => { const e = document.querySelector(`[data-pstat="${k}"] b`); if (e) e.textContent = v; };
  set('turmas', today.length + (today.length === 1 ? ' turma' : ' turmas'));
  set('alunos', c.students.length);
  set('presencas', c.rate(c.recs) + '%');
  setPhoto('profName', c.t);
  document.getElementById('profName').textContent = c.t ? `Olá, ${c.t.name.split(' ')[0]}!` : 'Olá, Professor!';
  document.getElementById('profSub').textContent = !c.t ? 'Faça login para começar.' : c.mods.length ? `Professor(a) de ${c.mods.join(', ')}` : 'Peça ao dono para definir sua modalidade.';
  if (c.t && today.length && !renderProfessor.greeted) {
    renderProfessor.greeted = true;
    notify(`Aula de hoje: ${today.map(x => x.modality + (x.start ? ' às ' + x.start : '')).join(', ')}`);
  }
  if (!c.t) el.innerHTML = '<p class="empty">Faça login para ver suas turmas.</p>';
  else if (!today.length) el.innerHTML = '<p class="empty">Você não tem aulas hoje. Toque em "Ver todas" para ver a semana.</p>';
  else el.innerHTML = today.map(x => `<div class="listrow"><span class="em">${EMOJI[x.modality] || '•'}</span><div class="details">${esc(x.modality)}<small>${hours(x)}</small></div><button type="button" onclick="openAttendance('${x.id}')" aria-label="Registrar presença de ${esc(x.modality)}">›</button></div>`).join('');
}

function needProfile() {
  const c = profCtx();
  if (!c.t) { notify('Faça login novamente.'); return null; }
  return c;
}

function agendaSheet(title) {
  const c = needProfile(); if (!c) return;
  openSheet(title, () => {
    const cc = profCtx();
    return cc.classes.length ? '<div class="items">' + cc.classes.map(x => `<div class="item"><div><b>${esc(x.modality)}</b><small>${when(x)}</small></div><div class="item-actions"><button type="button" data-act="att" data-id="${x.id}">Presença</button></div></div>`).join('') + '</div>' : '<p class="empty">Você ainda não tem aulas. O dono cadastra as aulas em "Horários e Modalidades".</p>';
  }, null, b => { if (b.dataset.act === 'att') openAttendance(b.dataset.id); });
}
const profAllClasses = () => agendaSheet('Minhas aulas da semana');
const profAgenda = () => agendaSheet('Minha agenda');

function pickAttendance() {
  const c = needProfile(); if (!c) return;
  const today = todayClasses(c);
  if (!today.length) { notify('Você não tem aulas hoje. Abra "Ver todas" para escolher outra aula.'); return; }
  if (today.length === 1) return openAttendance(today[0].id);
  openSheet('Registrar presenças', () => '<p class="empty">Escolha a aula de hoje:</p><div class="items">' + todayClasses(profCtx()).map(x => `<div class="item"><div><b>${esc(x.modality)}</b><small>${hours(x)}</small></div><div class="item-actions"><button type="button" data-act="att" data-id="${x.id}">Abrir</button></div></div>`).join('') + '</div>', null, b => openAttendance(b.dataset.id));
}

let attDate = todayISO();
function openAttendance(classId) {
  const c = profCtx(), cls = c.classes.find(x => x.id === classId); if (!cls) return;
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
  openSheet(`Aula de ${cls.modality}${cls.day ? ` · ${cls.day} ${cls.start}` : ''}`, render,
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
    return '<div class="items">' + cc.students.map(s => { const r = (cc.d.attendance || []).filter(a => a.studentId === s.id && cc.classes.some(x => x.id === a.classId)); return `<div class="item">${avatar(s)}<div><b>${esc(s.name)}</b><small>${esc([s.modality, s.phone].filter(Boolean).join(' · '))}</small></div><small>${r.length ? 'Presença ' + cc.rate(r) + '%' : 'Sem chamadas'}</small></div>`; }).join('') + '</div>';
  });
}

// ---- Relatório do professor ----
function renderProfReport() {
  if (!document.getElementById('repPresence')) return;
  const c = profCtx();
  const set = (k, v) => { const e = document.querySelector(`[data-pstat="${k}"] b`); if (e) e.textContent = v; };
  set('presencas', c.rate(c.recs) + '%'); set('alunos', c.students.length); set('turmas', todayClasses(c).length);
  const rep = document.getElementById('repPresence'), st = document.getElementById('repStudents');
  if (!c.t) { const m = '<p class="empty">' + 'Faça login novamente.' + '</p>'; rep.innerHTML = m; st.innerHTML = m; return; }
  if (!c.classes.length) { const m = '<p class="empty">Você ainda não tem aulas cadastradas.</p>'; rep.innerHTML = m; st.innerHTML = m; return; }
  const bars = rows => '<div class="bars mid">' + rows.map(([n, v, lab, max]) => `<div class="bar-row"><span>${esc(n)}</span><div class="bar-track"><i style="width:${max ? Math.round(v / max * 100) : 0}%"></i></div><b>${esc(lab)}</b></div>`).join('') + '</div>';
  rep.innerHTML = bars(c.classes.map(x => { const r = (c.d.attendance || []).filter(a => a.classId === x.id), p = c.rate(r); return [`${x.modality} ${x.day}`.trim(), p, r.length ? p + '%' : '—', 100]; }));
  const counts = c.mods.map(m => [m, c.d.students.filter(s => s.modality === m).length]), mx = Math.max(...counts.map(x => x[1]));
  st.innerHTML = bars(counts.map(([m, n]) => [m, n, String(n), mx]));
}
renderProfessor();
renderProfReport();

// ---- Página da agenda (agenda.html) ----
function renderAgenda() {
  const box = document.getElementById('agenda'); if (!box) return;
  const c = profCtx(), now = WEEK[new Date().getDay()];
  if (!c.t) { box.innerHTML = '<p class="empty">Faça login para ver sua agenda.</p>'; return; }
  if (!c.classes.length) { box.innerHTML = '<p class="empty">Sua modalidade ainda não foi definida. Fale com o dono.</p>'; return; }
  const card = (title, list) => `<div class="panel" style="margin-bottom:14px"><h2>${title}</h2><div class="items">${list.map(x => `<div class="item"><span>${EMOJI[x.modality] || '•'}</span><div><b>Aula de ${esc(x.modality)}</b><small>${x.start ? hours(x) : 'Horário ainda não cadastrado'}</small></div><div class="item-actions"><button type="button" onclick="openAttendance('${x.id}')">Chamada</button></div></div>`).join('')}</div></div>`;
  const names = { Seg: 'Segunda', Ter: 'Terça', Qua: 'Quarta', Qui: 'Quinta', Sex: 'Sexta', 'Sáb': 'Sábado' };
  const free = c.classes.filter(x => !x.day);
  box.innerHTML = DAYS.map(d => { const l = c.classes.filter(x => x.day === d); return l.length ? card(names[d] + (d === now ? ' · Hoje' : ''), l) : ''; }).join('') + (free.length ? card('Sem horário na grade', free) : '');
}
renderAgenda();
