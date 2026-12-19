// ===== Tela de login =====
const params = new URLSearchParams(location.search);
let role = ['aluno', 'professor', 'dono'].includes(params.get('role')) ? params.get('role') : 'aluno';
const form = document.getElementById('loginForm'), hint = document.getElementById('loginHint');
const rnd = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function go(r, id) {
  sdfLogin(r, id);
  const next = params.get('next');
  location.href = next && SDF_GUARD[next] === r ? next : SDF_ROLE_HOME[r];
}
function render() {
  document.querySelectorAll('.role-tabs button').forEach(b => b.classList.toggle('on', b.dataset.role === role));
  const setup = role === 'dono' && !sdfOwner();
  form.dataset.mode = setup ? 'setup' : 'login';
  form.innerHTML = (setup ? '<h4>Primeiro acesso do dono</h4>' : '') +
    '<label>E-mail<input name="email" type="email" required autocomplete="username"></label>' +
    '<label>Senha<input name="pw" type="password" required minlength="' + (setup ? 6 : 1) + '" autocomplete="' + (setup ? 'new-password' : 'current-password') + '"></label>' +
    (setup ? '<label>Repita a senha<input name="pw2" type="password" required minlength="6" autocomplete="new-password"></label>' : '') +
    '<div class="sheet-btns"><button class="primary" type="submit">' + (setup ? 'Criar acesso do dono' : 'Entrar') + '</button></div>';
  if (role === 'dono' && SDF_TEST_MODE) { form.insertAdjacentHTML('beforeend', '<button type="button" class="ghost" id="testBtn" style="margin-top:6px;padding:12px">Entrar sem senha (modo teste)</button>'); document.getElementById('testBtn').onclick = () => { sdfTestOwner(); go('dono', 'owner'); }; }
  hint.textContent = setup ? 'Defina o e-mail e a senha do dono. Com eles você cadastra alunos e professores.'
    : role === 'dono' ? 'Esqueceu a senha do dono? Nesta versão não há recuperação.'
    : 'Seu acesso é criado pelo dono do Studio. Esqueceu a senha? Peça para o dono redefinir.';
}
document.querySelectorAll('.role-tabs button').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; render(); }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(form), email = String(fd.get('email')).trim().toLowerCase(), pw = String(fd.get('pw'));
  if (form.dataset.mode === 'setup') {
    if (pw !== fd.get('pw2')) { notify('As senhas não são iguais.'); return; }
    const salt = rnd();
    try { localStorage.setItem('sdf_owner', JSON.stringify({ email, name: 'Administrador', salt, hash: sdfHash(pw, salt) })); } catch (err) { notify('Não foi possível salvar neste navegador.'); return; }
    go('dono', 'owner'); return;
  }
  let rec = null;
  if (role === 'dono') { const o = sdfOwner(); rec = o && o.email === email ? o : null; }
  else { const d = sdfLoad(); rec = ((role === 'aluno' ? d.students : d.teachers) || []).find(x => x.email === email) || null; }
  if (!rec || !rec.hash || sdfHash(pw, rec.salt) !== rec.hash) { notify('E-mail ou senha incorretos.'); return; }
  go(role, role === 'dono' ? 'owner' : rec.id);
});
render();
