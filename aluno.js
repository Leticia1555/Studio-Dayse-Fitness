// ===== Área do Aluno: dados vêm dos cadastros do dono =====
const MOD_IMG = {"Hidro": "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=400&q=75", "Natação": "https://images.unsplash.com/photo-1560090995-01632a28895b?auto=format&fit=crop&w=400&q=75", "Pilates": "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=75", "Jiu-Jitsu": "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=400&q=75", "Muay-Thai": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=400&q=75"};
const hLabel = t => t.slice(0, 2) + 'h' + (t.slice(3) === '00' ? '' : t.slice(3));
const nowHHMM = () => { const n = new Date(); return pad(n.getHours()) + ':' + pad(n.getMinutes()); };
function alunoCtx() { const d = loadData(), me = sdfSession(); return { d, s: me && me.role === 'aluno' ? d.students.find(x => x.id === me.id) || null : null }; }
function dayLabel(i, dt) { return i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : `${WEEK[dt.getDay()]} ${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}`; }
function occurrences(c, days = 14) {
  if (!c.s) return [];
  const out = [], now = new Date();
  for (let i = 0; i < days; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), iso = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    c.d.classes.filter(x => x.modality === c.s.modality && x.day === WEEK[dt.getDay()]).forEach(x => { if (i === 0 && x.start <= nowHHMM()) return; out.push({ cls: x, date: iso, label: dayLabel(i, dt) }); });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.cls.start.localeCompare(b.cls.start));
}
const myRecs = c => (c.d.attendance || []).filter(a => a.studentId === (c.s || {}).id);
const pct = r => r.length ? Math.round(r.filter(x => x.present).length / r.length * 100) : 0;
function renderAluno() {
  const box = document.getElementById('alunoMods'); if (!box) return;
  const c = alunoCtx(), set = (k, v, small) => { const e = document.querySelector(`[data-astat="${k}"]`); if (!e) return; e.querySelector('b').textContent = v; if (small) e.querySelector('small').textContent = small; };
  document.getElementById('alunoName').textContent = c.s ? `Olá, ${c.s.name.split(' ')[0]}!` : 'Olá!';
  const next = occurrences(c)[0];
  set('next', next ? `${next.label}, ${hLabel(next.cls.start)}` : '—', 'Próxima aula' + (c.s ? ' · ' + c.s.modality : ''));
  const recs = myRecs(c); set('freq', pct(recs) + '%');
  const m0 = monthKey(0), m1 = monthKey(-1), r0 = recs.filter(r => r.date.slice(0, 7) === m0), r1 = recs.filter(r => r.date.slice(0, 7) === m1);
  const diff = r0.length && r1.length ? pct(r0) - pct(r1) : 0; set('prog', (diff >= 0 ? '+' : '') + diff + '%');
  box.innerHTML = c.s ? `<div class="activity"><img src="${MOD_IMG[c.s.modality] || 'menu-atleta.jpg'}" alt=""><div class="activity-label">${esc(c.s.modality)}</div></div>` : '<p class="empty">Sem modalidade.</p>';
  const notices = (c.d.notices || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('alunoNotice').innerHTML = notices.length ? `<b>◉ Avisos do Studio</b><p>${esc(notices[0].text)}</p><small>${fmtDate(notices[0].date)}</small>` : '<b>◉ Avisos do Studio</b><p>Nenhum aviso no momento.</p>';
  const limit = new Date(); limit.setDate(limit.getDate() - 7); const lim = `${limit.getFullYear()}-${pad(limit.getMonth() + 1)}-${pad(limit.getDate())}`;
  const n = notices.filter(x => x.date >= lim).length, dot = document.querySelector('header .dot'); if (dot) { dot.textContent = n; dot.style.display = n ? '' : 'none'; }
}
const isBooked = (c, cls, date) => (c.d.bookings || []).find(b => b.studentId === c.s.id && b.classId === cls.id && b.date === date);
function openReserve() {
  const c = alunoCtx(); if (!c.s) return;
  openSheet('Reservar aula', () => {
    const cc = alunoCtx(), occ = occurrences(cc);
    if (!occ.length) return `<p class="empty" style="margin-top:14px">Nenhuma aula de ${esc(cc.s.modality)} nos próximos dias. O dono cadastra as aulas em "Horários e Modalidades".</p>`;
    return '<div class="items" style="margin-top:14px">' + occ.map(o => { const bk = isBooked(cc, o.cls, o.date); return `<div class="item${bk ? ' editing' : ''}"><div><b>${esc(o.cls.modality)}</b><small>${o.label} · ${o.cls.start} às ${o.cls.end}${o.cls.teacher ? ' · ' + esc(o.cls.teacher) : ''}</small></div><div class="item-actions"><button type="button" data-act="bk" data-id="${o.cls.id}" data-date="${o.date}">${bk ? 'Cancelar reserva' : 'Reservar'}</button></div></div>`; }).join('') + '</div>';
  }, null, b => {
    const d = loadData(), s = sdfSession(), ex = d.bookings.findIndex(x => x.studentId === s.id && x.classId === b.dataset.id && x.date === b.dataset.date);
    if (ex >= 0) d.bookings.splice(ex, 1); else d.bookings.push({ id: uid(), studentId: s.id, classId: b.dataset.id, date: b.dataset.date });
    saveData(d); rerenderSheet(); notify(ex >= 0 ? 'Reserva cancelada.' : 'Aula reservada!');
  });
}
function openMyClasses() {
  const c = alunoCtx(); if (!c.s) return;
  openSheet('Minhas aulas', () => {
    const cc = alunoCtx(), today = todayISO();
    const list = (cc.d.bookings || []).filter(b => b.studentId === cc.s.id && b.date >= today).map(b => ({ b, cls: cc.d.classes.find(x => x.id === b.classId) })).filter(x => x.cls).sort((a, b) => a.b.date.localeCompare(b.b.date) || a.cls.start.localeCompare(b.cls.start));
    return (list.length ? '<h3>Reservadas</h3><div class="items">' + list.map(({ b, cls }) => `<div class="item"><div><b>${esc(cls.modality)}</b><small>${fmtDate(b.date)} · ${cls.start} às ${cls.end}</small></div><div class="item-actions"><button type="button" class="danger" data-act="cancel" data-id="${b.id}">Cancelar</button></div></div>`).join('') + '</div>' : '<p class="empty" style="margin-top:14px">Você não tem aulas reservadas.</p>') + '<div class="sheet-btns" style="margin-top:16px"><button type="button" class="primary" data-act="reserve">Reservar aula</button></div>';
  }, null, b => {
    if (b.dataset.act === 'reserve') return openReserve();
    const d = loadData(); d.bookings = d.bookings.filter(x => x.id !== b.dataset.id); saveData(d); rerenderSheet(); notify('Reserva cancelada.');
  });
}
function openEvolution() {
  const c = alunoCtx(); if (!c.s) return;
  openSheet('Minha evolução', () => {
    const cc = alunoCtx(), recs = myRecs(cc);
    if (!recs.length) return '<p class="empty" style="margin-top:14px">Ainda não há presenças registradas. Depois das aulas, o professor faz a chamada e sua evolução aparece aqui.</p>';
    const rows = [0, -1, -2].map(o => { const k = monthKey(o), r = recs.filter(x => x.date.slice(0, 7) === k); return `<div class="pay-line"><span>${MONTHS[Number(k.slice(5)) - 1]}/${k.slice(0, 4)}</span><b>${r.length ? `${r.filter(x => x.present).length} de ${r.length} aulas (${pct(r)}%)` : 'Sem chamadas'}</b></div>`; }).join('');
    return `<div class="pay-line"><span>Frequência geral</span><b>${pct(recs)}%</b></div>${rows}`;
  });
}
renderAluno();
