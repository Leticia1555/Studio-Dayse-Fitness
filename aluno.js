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
  setPhoto('alunoName', c.s);
  renderFee(c);
  const next = occurrences(c)[0];
  set('next', next ? `${next.label}, ${hLabel(next.cls.start)}` : '—', 'Próxima aula' + (c.s ? ' · ' + c.s.modality : ''));
  const recs = myRecs(c); set('freq', pct(recs) + '%');
  const m0 = monthKey(0), m1 = monthKey(-1), r0 = recs.filter(r => r.date.slice(0, 7) === m0), r1 = recs.filter(r => r.date.slice(0, 7) === m1);
  const diff = r0.length && r1.length ? pct(r0) - pct(r1) : 0; set('prog', (diff >= 0 ? '+' : '') + diff + '%');
  box.innerHTML = c.s ? `<div class="activity"><img src="${MOD_IMG[c.s.modality] || 'menu-atleta.jpg'}" alt=""><div class="activity-label">${esc(c.s.modality)}</div></div>` : '<p class="empty">Sem modalidade.</p>';
  const notices = (c.d.notices || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('alunoNotice').innerHTML = notices.length ? `<b><i class="ic ic-aviso" aria-hidden="true"></i> Avisos do Studio</b><p>${esc(notices[0].text)}</p><small>${fmtDate(notices[0].date)}</small>` : '<b><i class="ic ic-aviso" aria-hidden="true"></i> Avisos do Studio</b><p>Nenhum aviso no momento.</p>';
  const limit = new Date(); limit.setDate(limit.getDate() - 7); const lim = `${limit.getFullYear()}-${pad(limit.getMonth() + 1)}-${pad(limit.getDate())}`;
  const n = notices.filter(x => x.date >= lim).length, dot = document.querySelector('header .dot'); if (dot) { dot.textContent = n; dot.style.display = n ? '' : 'none'; }
}
function renderFee(c) {
  const el = document.getElementById('alunoFee'); if (!el) return;
  if (!c.s) { el.innerHTML = '<p class="empty">Faça login para ver sua mensalidade.</p>'; return; }
  const ym = monthKey(), f = feeOf(c.d, c.s, ym);
  const hist = c.d.payments.filter(p => p.studentId === c.s.id && p.paid).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  el.innerHTML = `<div class="pay-line"><span>${monthLabel(ym)}</span><b>${badge(f.status)}</b></div>`
    + (f.price ? `<div class="pay-line"><span>Valor</span><b>${brl(f.price)}</b></div><div class="pay-line"><span>Vencimento</span><b>${fmtDate(f.due)}</b></div>` : '')
    + (hist.length ? '<h4>Últimos pagamentos</h4>' + hist.map(p => `<div class="pay-line"><span>${monthLabel(refOf(p))} · pago em ${fmtDate(p.date)}</span><b>${brl(p.amount)}</b></div>`).join('') : '');
}
function openMyClasses() {
  const c = alunoCtx(); if (!c.s) return;
  openSheet('Minhas aulas', () => {
    const occ = occurrences(alunoCtx());
    if (!occ.length) return `<p class="empty" style="margin-top:14px">Nenhuma aula de ${esc(c.s.modality)} nos próximos dias. O dono cadastra as aulas em "Horários e Modalidades".</p>`;
    return '<h3>Próximas aulas de ' + esc(c.s.modality) + '</h3><div class="items">' + occ.map(o => `<div class="item"><div><b>${o.label}</b><small>${o.cls.start} às ${o.cls.end}${o.cls.teacher ? ' · ' + esc(o.cls.teacher) : ''}</small></div></div>`).join('') + '</div>';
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
