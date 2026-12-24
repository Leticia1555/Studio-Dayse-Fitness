// ===== Área do Dono: dados salvos neste navegador (localStorage) =====
const SDF_KEY = 'sdf_data';
const MODALITIES = ['Hidro','Natação','Pilates','Jiu-Jitsu','Muay-Thai','Funcional','Musculação'];
const DAYS = ['Seg','Ter','Qua','Qui','Sex','Sáb'];
const WEEK = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtDate = iso => iso ? iso.split('-').reverse().join('/') : '';

function loadData() {
  const d = Object.assign({ students: [], teachers: [], classes: [], plans: [], payments: [], attendance: [], notices: [], bookings: [] }, sdfLoad());
  d.stats = Object.assign({ freq: 0, goal: 0 }, d.stats);
  return d;
}
function saveData(d) {
  try { localStorage.setItem(SDF_KEY, JSON.stringify(d)); }
  catch (e) { notify('Não foi possível salvar neste navegador.'); return false; }
  return true;
}
const monthKey = (offset = 0) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const revenueOf = (d, ym) => d.payments.filter(p => p.paid && (p.date || '').slice(0, 7) === ym).reduce((s, p) => s + Number(p.amount || 0), 0);

// ---------- Painel (cartões) ----------
function renderDashboard() {
  const d = loadData();
  const set = (k, v) => { const e = document.querySelector(`[data-stat="${k}"] b`); if (e) e.textContent = v; };
  set('alunos', d.students.length);
  set('professores', d.teachers.length);
  set('aulas', d.classes.filter(c => c.day === WEEK[new Date().getDay()]).length);
  set('receita', brl(revenueOf(d, monthKey())));
  set('freq', d.stats.freq + '%');
  set('metas', d.stats.goal + '%');
}
function statTap(k) {
  if (k === 'freq' || k === 'metas') return editValue(k);
  const msg = {
    alunos: 'O total de alunos vem de "Cadastrar Alunos".',
    professores: 'O total de professores vem de "Gerenciar Professores".',
    aulas: 'As aulas de hoje vêm de "Horários e Modalidades".',
    receita: 'A receita é a soma dos pagamentos marcados como pagos neste mês.'
  }[k];
  notify(msg);
}
function editValue(k) {
  const d = loadData(), key = k === 'freq' ? 'freq' : 'goal';
  openSheet(k === 'freq' ? 'Frequência média' : 'Metas', () => `
    <form class="sheet-form" data-form="value">
      <label>Valor (%)<input name="v" type="number" min="0" max="100" step="1" value="${d.stats[key]}" required></label>
      <div class="sheet-btns"><button class="primary" type="submit">Salvar</button></div>
    </form>`, e => {
      e.preventDefault();
      const v = Math.max(0, Math.min(100, Number(new FormData(e.target).get('v')) || 0));
      const dd = loadData(); dd.stats[key] = v; saveData(dd); renderDashboard(); closeSheet(); notify('Valor atualizado.');
    });
}

// ---------- Janela (sheet) ----------
let sheetSubmit = null, sheetRender = null, sheetChange = null;
function ensureSheet() {
  if (document.getElementById('sheet')) return;
  const w = document.createElement('div');
  w.id = 'sheet'; w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet-backdrop" onclick="closeSheet()"></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle"><header><h2 id="sheetTitle"></h2><button type="button" class="sheet-close" onclick="closeSheet()" aria-label="Fechar">×</button></header><div class="sheet-body" id="sheetBody"></div></section>`;
  document.body.appendChild(w);
  w.addEventListener('submit', e => { if (sheetSubmit) sheetSubmit(e); });
  w.addEventListener('change', e => { if (sheetChange) sheetChange(e); });
  w.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && sheetClick) sheetClick(b); });
}
let sheetClick = null;
function openSheet(title, render, onSubmit, onClick, onChange) {
  ensureSheet();
  sheetRender = render; sheetSubmit = onSubmit || null; sheetClick = onClick || null; sheetChange = onChange || null;
  document.getElementById('sheetTitle').textContent = title;
  document.getElementById('sheetBody').innerHTML = render();
  document.getElementById('sheet').classList.add('open');
  document.body.style.overflow = 'hidden';
  const first = document.querySelector('#sheetBody input, #sheetBody select'); if (first) first.focus();
}
function rerenderSheet() { if (sheetRender) document.getElementById('sheetBody').innerHTML = sheetRender(); }
function closeSheet() { const w = document.getElementById('sheet'); if (w) w.classList.remove('open'); document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

// ---------- Fotos ----------
function avatar(p, size) {
  const cls = 'avatar' + (size ? ' ' + size : '');
  if (p && p.photo && p.photo.startsWith('data:image/')) return `<img class="${cls}" src="${esc(p.photo)}" alt="">`;
  return `<span class="${cls}">${esc(((p && p.name) || '?').charAt(0).toUpperCase())}</span>`;
}
// recorta em quadrado e reduz, para caber no armazenamento do navegador
function onPhoto(e) {
  const input = e.target;
  if (!input.matches('[data-photo]') || !input.files[0]) return;
  const row = input.closest('form').querySelector('.photo-row');
  const url = URL.createObjectURL(input.files[0]), img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), side = Math.min(img.width, img.height);
    c.width = c.height = 240;
    c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 240, 240);
    URL.revokeObjectURL(url);
    const data = c.toDataURL('image/jpeg', 0.75);
    row.querySelector('input').value = data;
    row.querySelector('.avatar').outerHTML = avatar({ photo: data }, 'big');
  };
  img.onerror = () => { URL.revokeObjectURL(url); notify('Não foi possível ler essa imagem.'); };
  img.src = url;
}

function setPhoto(titleId, p) {
  const h = document.getElementById(titleId);
  if (h && p && p.photo && !h.parentNode.querySelector('.avatar')) h.insertAdjacentHTML('beforebegin', avatar(p, 'big'));
}

// ---------- Mensalidades ----------
const refOf = p => p.ref || (p.date || '').slice(0, 7);
const monthLabel = ym => `${MONTHS[Number(ym.slice(5)) - 1]}/${ym.slice(0, 4)}`;
function feeOf(d, s, ym) {
  const price = Number(((d.modInfo || {})[s.modality] || {}).price) || 0;
  const pays = d.payments.filter(p => p.studentId === s.id && refOf(p) === ym);
  const paid = pays.filter(p => p.paid).reduce((t, p) => t + Number(p.amount || 0), 0);
  const due = `${ym}-${pad(Math.min(28, Math.max(1, Number(s.dueDay) || 10)))}`;
  const settled = pays.some(p => p.paid && p.settled), status = settled || (paid > 0 && paid >= price) ? 'Pago' : !price ? 'Sem valor' : due < todayISO() ? 'Atrasado' : 'Pendente';
  return { price, paid, due, status, owed: settled ? 0 : Math.max(0, price - paid) };
}
const badge = st => `<span class="fee-badge ${st === 'Pago' ? 'ok' : st === 'Atrasado' ? 'late' : ''}">${st}</span>`;
function openFees() {
  let offset = 0;
  openSheet('Mensalidades', () => {
    const d = loadData(), ym = monthKey(offset);
    const list = d.students.map(s => [s, feeOf(d, s, ym)]);
    const sum = fn => brl(list.reduce((t, [, f]) => t + fn(f), 0));
    return `<div class="month-nav"><button type="button" class="ghost" data-act="prev">‹</button><b>${monthLabel(ym)}</b><button type="button" class="ghost" data-act="next">›</button></div>
      <div class="pay-line"><span>Recebido</span><b>${sum(f => f.paid)}</b></div><div class="pay-line"><span>A receber</span><b>${sum(f => f.owed)}</b></div>
      <div class="items">${list.length ? list.map(([s, f]) => `<div class="item">${avatar(s)}<div><b>${esc(s.name)}</b><small>${f.price ? brl(f.price) + ' · vence ' + fmtDate(f.due) : 'Defina o valor da modalidade'}</small>${badge(f.status)}</div><div class="item-actions">${f.owed ? `<button type="button" data-act="pay" data-id="${s.id}">Marcar pago</button>` : ''}</div></div>`).join('') : '<p class="empty">Nenhum aluno cadastrado ainda.</p>'}</div>
      <p class="empty">Para desfazer um pagamento, use "Pagamentos".</p>`;
  }, null, b => {
    if (b.dataset.act === 'prev') offset--;
    if (b.dataset.act === 'next') offset++;
    if (b.dataset.act === 'pay') {
      const d = loadData(), s = d.students.find(x => x.id === b.dataset.id), ym = monthKey(offset), f = s && feeOf(d, s, ym);
      if (!f || !f.owed || !confirm(`Confirmar ${brl(f.owed)} de ${s.name} (${monthLabel(ym)})?`)) return;
      // aproveita lançamentos pendentes do mês para não duplicar
      d.payments = d.payments.filter(p => !(p.studentId === s.id && !p.paid && refOf(p) === ym));
      d.payments.push({ id: uid(), studentId: s.id, amount: f.owed, date: todayISO(), ref: ym, paid: true, settled: true });
      if (!saveData(d)) return;
      renderDashboard(); renderReport(); notify('Pagamento registrado.');
    }
    rerenderSheet();
  });
}

// ---------- Modalidades: valor e descrição ----------
function openModalities() {
  openSheet('Modalidades e valores', () => {
    return MODALITIES.map(m => { const i = sdfModInfo(m); return `<form class="sheet-form" data-form="mod" data-mod="${m}"><h4>${m}</h4>
      <label>Mensalidade (R$)<input name="price" type="number" step="0.01" min="0" value="${esc(i.price || '')}"></label>
      <label>Descrição<textarea name="desc" rows="4">${esc(i.desc || SDF_MOD_DESC[m])}</textarea></label>
      <div class="sheet-btns"><button class="primary" type="submit">Salvar ${m}</button></div></form>`; }).join('<hr>');
  }, e => {
    e.preventDefault();
    const fd = new FormData(e.target), d = loadData(), name = e.target.dataset.mod;
    d.modInfo = d.modInfo || {};
    d.modInfo[name] = { price: Math.max(0, Number(fd.get('price')) || 0), desc: String(fd.get('desc')).trim() };
    if (saveData(d)) notify(name + ' salvo!');
  });
}

// ---------- Cadastros (CRUD genérico) ----------
const opt = (list, blank) => (blank ? [['', blank]] : []).concat(list.map(x => [x, x]));
const CFG = {
  students: { key: 'students', title: 'Alunos', add: 'Novo aluno', empty: 'Nenhum aluno cadastrado ainda.',
    fields: [
      { n: 'photo', l: 'Foto', t: 'photo' },
      { n: 'name', l: 'Nome', t: 'text', req: 1 },
      { n: 'email', l: 'E-mail de login (opcional)', t: 'email' },
      { n: 'password', l: 'Senha de acesso (opcional)', t: 'password' },
      { n: 'phone', l: 'Telefone', t: 'tel' },
      { n: 'modality', l: 'Modalidade', t: 'select', req: 1, options: () => opt(MODALITIES, 'Selecione') },
      { n: 'dueDay', l: 'Dia do vencimento (1 a 28)', t: 'number', step: '1', min: '1', max: '28', def: () => 10 }],
    item: (x) => [x.name, [x.email, x.modality].filter(Boolean).join(' · ')] },
  teachers: { key: 'teachers', title: 'Professores', add: 'Novo professor', empty: 'Nenhum professor cadastrado ainda.',
    fields: [
      { n: 'photo', l: 'Foto', t: 'photo' },
      { n: 'name', l: 'Nome', t: 'text', req: 1 },
      { n: 'email', l: 'E-mail de login (opcional)', t: 'email' },
      { n: 'password', l: 'Senha de acesso (opcional)', t: 'password' },
      { n: 'phone', l: 'Telefone', t: 'tel' },
      { n: 'modalities', l: 'Modalidades (marque uma ou mais)', t: 'multi' }],
    item: (x) => [x.name, [x.email, x.modality].filter(Boolean).join(' · ')] },
  classes: { key: 'classes', title: 'Aulas da semana', add: 'Nova aula', empty: 'Nenhuma aula cadastrada. Enquanto não houver aulas aqui, o site mostra a grade de exemplo.',
    fields: [
      { n: 'modality', l: 'Modalidade', t: 'select', req: 1, options: () => opt(MODALITIES, 'Selecione') },
      { n: 'day', l: 'Dia', t: 'select', req: 1, options: () => opt(DAYS, 'Selecione') },
      { n: 'start', l: 'Início', t: 'time', req: 1 },
      { n: 'end', l: 'Fim', t: 'time', req: 1 },
      { n: 'teacher', l: 'Professor', t: 'select', options: d => opt(d.teachers.map(p => p.name), 'Sem professor') }],
    sort: (a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start),
    item: (x) => [x.modality, `${x.day} · ${x.start} às ${x.end}${x.teacher ? ' · ' + x.teacher : ''}`] },
  notices: { key: 'notices', title: 'Avisos', add: 'Novo aviso', empty: 'Nenhum aviso publicado ainda.',
    fields: [{ n: 'text', l: 'Aviso', t: 'text', req: 1 }, { n: 'date', l: 'Data', t: 'date', req: 1, def: todayISO }],
    sort: (a, b) => (b.date || '').localeCompare(a.date || ''), item: x => [x.text, fmtDate(x.date)] },
  payments: { key: 'payments', title: 'Pagamentos', add: 'Novo pagamento', empty: 'Nenhum pagamento registrado ainda.',
    fields: [
      { n: 'studentId', l: 'Aluno', t: 'select', req: 1, options: d => [['', d.students.length ? 'Selecione' : 'Cadastre um aluno primeiro']].concat(d.students.map(s => [s.id, s.name])) },
      { n: 'amount', l: 'Valor (R$)', t: 'number', req: 1, step: '0.01', min: '0' },
      { n: 'date', l: 'Data', t: 'date', req: 1, def: todayISO },
      { n: 'paid', l: 'Pagamento já recebido', t: 'checkbox', def: () => true }],
    sort: (a, b) => (b.date || '').localeCompare(a.date || ''),
    toggle: 'paid',
    item: (x, d) => [(d.students.find(s => s.id === x.studentId) || {}).name || 'Aluno removido', `${brl(x.amount)} · ${fmtDate(x.date)} · ${x.paid ? 'Pago' : 'Pendente'}`] }
};
let editing = {};
function sectionHtml(cfg, d) {
  const list = (d[cfg.key] || []).slice(); if (cfg.sort) list.sort(cfg.sort);
  const cur = editing[cfg.key] ? d[cfg.key].find(x => x.id === editing[cfg.key]) : null;
  const rows = list.length ? list.map(x => {
    const [t, s] = cfg.item(x, d);
    return `<div class="item${cur && cur.id === x.id ? ' editing' : ''}">${cfg.fields.some(f => f.t === 'photo') ? avatar(x) : ''}<div><b>${esc(t)}</b><small>${esc(s)}</small></div><div class="item-actions">${cfg.toggle ? `<button type="button" data-act="toggle" data-k="${cfg.key}" data-id="${x.id}">${x[cfg.toggle] ? 'Marcar pendente' : 'Marcar pago'}</button>` : ''}<button type="button" data-act="edit" data-k="${cfg.key}" data-id="${x.id}">Editar</button><button type="button" class="danger" data-act="del" data-k="${cfg.key}" data-id="${x.id}">Excluir</button></div></div>`;
  }).join('') : `<p class="empty">${esc(cfg.empty)}</p>`;
  const fields = cfg.fields.map(f => {
    const v = cur ? cur[f.n] : (f.def ? f.def() : '');
    if (f.t === 'select') return `<label>${f.l}<select name="${f.n}"${f.req ? ' required' : ''}>${f.options(d).map(([val, lab]) => `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`).join('')}</select></label>`;
    if (f.t === 'multi') { const sel = cur ? (cur.modalities || [cur.modality]) : []; return `<fieldset class="chips"><legend>${f.l}</legend>${MODALITIES.map(m => `<label class="check"><input type="checkbox" name="${f.n}" value="${esc(m)}"${sel.includes(m) ? ' checked' : ''}> ${esc(m)}</label>`).join('')}</fieldset>`; }
    if (f.t === 'photo') return `<label>${f.l} (opcional)<input type="file" accept="image/*" data-photo></label><div class="photo-row">${avatar({ name: cur ? cur.name : '', photo: v }, 'big')}<input type="hidden" name="${f.n}" value="${esc(v)}"></div>`;
    if (f.t === 'checkbox') return `<label class="check"><input type="checkbox" name="${f.n}"${v ? ' checked' : ''}> ${f.l}</label>`;
    if (f.t === 'password') return `<label>${f.l}<input name="${f.n}" type="password" autocomplete="new-password" minlength="6"${cur ? ' placeholder="Deixe em branco para manter"' : ' placeholder="Mínimo 6 caracteres"'}></label>`;
    return `<label>${f.l}<input name="${f.n}" type="${f.t}" value="${esc(v)}"${f.req ? ' required' : ''}${f.step ? ` step="${f.step}"` : ''}${f.min ? ` min="${f.min}"` : ''}${f.max ? ` max="${f.max}"` : ''}></label>`;
  }).join('');
  return `<h3>${cfg.title} <span class="count">${list.length}</span></h3><div class="items">${rows}</div>
  <form class="sheet-form" data-form="${cfg.key}"><h4>${cur ? 'Editar' : cfg.add}</h4>${fields}<div class="sheet-btns"><button class="primary" type="submit">${cur ? 'Salvar alterações' : 'Adicionar'}</button>${cur ? `<button type="button" class="ghost" data-act="cancel" data-k="${cfg.key}">Cancelar</button>` : ''}</div></form>`;
}
function openOwnerSheet(which) {
  const map = { alunos: ['Cadastrar Alunos', ['students']], professores: ['Gerenciar Professores', ['teachers']], horarios: ['Horários e Modalidades', ['classes']], planos: ['Pagamentos', ['payments']], avisos: ['Avisos do Studio', ['notices']] };
  const [title, keys] = map[which];
  editing = {};
  openSheet(title, () => { const d = loadData(); return keys.map(k => sectionHtml(CFG[k], d)).join('<hr>'); },
    async e => {
      e.preventDefault();
      const key = e.target.dataset.form, cfg = CFG[key]; if (!cfg) return;
      const d = loadData(), fd = new FormData(e.target), item = {};
      for (const f of cfg.fields) {
        if (f.t === 'password') { const pw = String(fd.get(f.n) || ''); if (pw) { if (pw.length < 6) { notify('A senha precisa ter pelo menos 6 caracteres.'); return; } item.password = pw; } continue; }
        if (f.t === 'multi') { item[f.n] = fd.getAll(f.n); if (!item[f.n].length) { notify('Marque pelo menos uma modalidade.'); return; } item.modality = item[f.n].join(', '); continue; }
        if (f.t === 'checkbox') item[f.n] = fd.has(f.n);
        else if (f.t === 'number') item[f.n] = Number(fd.get(f.n)) || 0;
        else item[f.n] = String(fd.get(f.n) || '').trim();
        if (f.req && f.t !== 'number' && !item[f.n]) { notify(`Preencha: ${f.l}.`); return; }
      }
      const cloud = key === 'students' || key === 'teachers';
      if (cloud && (!item.email || (!editing[key] && !item.password))) { notify('Informe o e-mail e a senha de acesso.'); return; }
      if (item.email) { item.email = item.email.toLowerCase(); const ow = sdfOwner(); if ([...d.students, ...d.teachers].some(x => x.email === item.email && x.id !== editing[key]) || (ow && ow.email === item.email)) { notify('Esse e-mail já está em uso.'); return; } }
      if (key === 'classes' && item.end <= item.start) { notify('O fim da aula precisa ser depois do início.'); return; }
      if (cloud) {
        const password = item.password; delete item.password;
        const prev = d[key].find(x => x.id === editing[key]);
        const { id, name, email, salt, hash, ...data } = { ...prev, ...item };
        const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
        try {
          const r = await sdfUsuarios({ action: 'salvar', id: editing[key], role: key === 'students' ? 'aluno' : 'professor', name, email, password, data });
          item.id = r.id;
        } catch (err) { notify(err.message); btn.disabled = false; return; }
      }
      if (editing[key]) { const i = d[key].findIndex(x => x.id === editing[key]); if (i >= 0) d[key][i] = Object.assign({}, d[key][i], item); }
      else d[key].push(Object.assign({ id: item.id || uid() }, item));
      editing[key] = null; if (!saveData(d)) return; rerenderSheet(); renderDashboard(); notify('Salvo!');
    },
    async b => {
      const k = b.dataset.k, id = b.dataset.id, d = loadData(), act = b.dataset.act;
      if (act === 'edit') { editing[k] = id; rerenderSheet(); document.getElementById('sheetBody').querySelector(`form[data-form="${k}"]`).scrollIntoView({ block: 'center' }); }
      if (act === 'cancel') { editing[k] = null; rerenderSheet(); }
      if (act === 'toggle') { const x = d[k].find(y => y.id === id); if (x) { x.paid = !x.paid; saveData(d); rerenderSheet(); renderDashboard(); } }
      if (act === 'del') {
        const extra = k === 'students' ? ' Os pagamentos dele também serão excluídos.' : '';
        if (!confirm('Excluir este registro?' + extra)) return;
        if (k === 'students' || k === 'teachers') {
          try { await sdfUsuarios({ action: 'excluir', id }); } catch (err) { notify(err.message); return; }
        }
        d[k] = d[k].filter(x => x.id !== id);
        if (k === 'students') { d.payments = d.payments.filter(p => p.studentId !== id); d.attendance = (d.attendance || []).filter(a => a.studentId !== id); d.bookings = (d.bookings || []).filter(a => a.studentId !== id); }
        if (k === 'classes') { d.attendance = (d.attendance || []).filter(a => a.classId !== id); d.bookings = (d.bookings || []).filter(a => a.classId !== id); }
        if (editing[k] === id) editing[k] = null;
        saveData(d); rerenderSheet(); renderDashboard();
      }
    },
    onPhoto);
}
function resetOwnerData() {
  if (!confirm('Zerar TODOS os dados (alunos, professores, aulas, mensalidades, pagamentos e valores)? Isso não pode ser desfeito.')) return;
  try { localStorage.removeItem(SDF_KEY); localStorage.removeItem('sdf_session'); } catch (e) {}
  if (!sdfSession()) { location.href = 'login.html'; return; }
  renderDashboard(); renderReport(); if (typeof renderProfessor === 'function') renderProfessor(); notify('Tudo zerado.');
}

// ---------- Relatórios ----------
function barsHtml(rows, max, wide) {
  return `<div class="bars${wide ? ' wide' : ''}">` + rows.map(([n, v, lab]) => `<div class="bar-row"><span>${esc(n)}</span><div class="bar-track"><i style="width:${max ? Math.round(v / max * 100) : 0}%"></i></div><b>${esc(lab)}</b></div>`).join('') + '</div>';
}
function renderReport() {
  if (!document.getElementById('repRevenue')) return;
  const d = loadData();
  const set = (k, v) => { const e = document.querySelector(`[data-stat="${k}"] b`); if (e) e.textContent = v; };
  set('receita', brl(revenueOf(d, monthKey()))); set('alunos', d.students.length); set('freq', d.stats.freq + '%');
  const months = [-5, -4, -3, -2, -1, 0].map(o => { const k = monthKey(o); return [MONTHS[Number(k.slice(5)) - 1], revenueOf(d, k)]; });
  const maxR = Math.max(...months.map(m => m[1]));
  document.getElementById('repRevenue').innerHTML = barsHtml(months.map(([m, v]) => [m, v, brl(v)]), maxR, true);
  const counts = MODALITIES.map(m => [m, d.students.filter(s => s.modality === m).length]);
  const maxC = Math.max(...counts.map(c => c[1]));
  document.getElementById('repModalities').innerHTML = barsHtml(counts.map(([m, c]) => [m, c, String(c)]), maxC);
  const ym = monthKey(), mp = d.payments.filter(p => (p.date || '').slice(0, 7) === ym);
  const rec = mp.filter(p => p.paid).reduce((s, p) => s + p.amount, 0), pen = mp.filter(p => !p.paid).reduce((s, p) => s + p.amount, 0);
  document.getElementById('repPayments').innerHTML = `<div class="pay-line"><span>Recebido</span><b>${brl(rec)}</b></div><div class="pay-line"><span>Pendente</span><b>${brl(pen)}</b></div>`;
}
renderDashboard();
renderReport();

// ---------- Perfil (todas as áreas) ----------
function openProfile() {
  const me = sdfSession(); if (!me) { location.href = 'login.html'; return; }
  const label = { aluno: 'Aluno', professor: 'Professor', dono: 'Dono' }[me.role];
  openSheet('Meu Perfil', () => `<div class="items" style="margin-top:14px"><div class="item">${avatar(me.role === 'dono' ? me : (me.role === 'aluno' ? loadData().students : loadData().teachers).find(x => x.id === me.id) || me)}<div><b>${esc(me.name)}</b><small>${label} · ${esc(me.email || '')}</small></div></div></div>
    <form class="sheet-form" data-form="pw"><h4>Alterar senha</h4>
    <label>Senha atual<input type="password" name="cur" required autocomplete="current-password"></label>
    <label>Nova senha<input type="password" name="n1" minlength="6" required autocomplete="new-password"></label>
    <label>Repita a nova senha<input type="password" name="n2" minlength="6" required autocomplete="new-password"></label>
    <div class="sheet-btns"><button class="primary" type="submit">Salvar senha</button></div></form>
    <button type="button" class="danger-btn" data-act="logout" style="margin-top:16px"><span>↪</span>Sair da conta</button>`,
    async e => {
      e.preventDefault(); const f = e.target, fd = new FormData(f), cur = fd.get('cur'), n1 = fd.get('n1');
      if (n1 !== fd.get('n2')) { notify('As senhas novas não são iguais.'); return; }
      try {
        const a = await sdfSignIn(me.email, cur);
        await sdfApi('/auth/v1/user', { method: 'PUT', body: { password: n1 }, token: a.access_token });
        closeSheet(); notify('Senha alterada.');
      } catch (err) { notify(err.message === 'Invalid login credentials' ? 'Senha atual incorreta.' : err.message); }
    },
    b => { if (b.dataset.act === 'logout') sdfLogout(); });
}

// O dono vê em qualquer celular os alunos e professores do banco.
(async () => {
  const me = sdfSession(); if (!me || me.role !== 'dono') return;
  try {
    const rows = await sdfApi('/rest/v1/perfis?select=*&role=neq.dono', { token: await sdfToken() });
    const d = loadData(), pick = r => rows.filter(p => p.role === r).map(p => ({ ...p.data, id: p.id, name: p.name, email: p.email }));
    d.students = pick('aluno'); d.teachers = pick('professor');
    saveData(d); renderDashboard();
  } catch (err) { notify(err.message); }
})();
