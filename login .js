// ===== Tela de login =====
const params = new URLSearchParams(location.search);
let role = ['aluno', 'professor', 'dono'].includes(params.get('role')) ? params.get('role') : 'aluno';
const form = document.getElementById('loginForm'), hint = document.getElementById('loginHint');
function go(r, id) {
  sdfLogin(r, id);
  const next = params.get('next');
  location.href = next && SDF_GUARD[next] === r ? next : SDF_ROLE_HOME[r];
}
function render() {
  document.querySelectorAll('.role-tabs button').forEach(b => b.classList.toggle('on', b.dataset.role === role));
  form.innerHTML =
    '<label>E-mail<input name="email" type="email" required autocomplete="username"></label>' +
    '<label>Senha<input name="pw" type="password" required autocomplete="current-password"></label>' +
    '<div class="sheet-btns"><button class="primary" type="submit">Entrar</button></div>';
  if (role === 'dono' && SDF_TEST_MODE) { form.insertAdjacentHTML('beforeend', '<button type="button" class="ghost" id="testBtn" style="margin-top:6px;padding:12px">Entrar sem senha (modo teste)</button>'); document.getElementById('testBtn').onclick = () => { sdfTestOwner(); go('dono', 'owner'); }; }
  hint.textContent = role === 'dono' ? 'Use o e-mail e a senha do dono cadastrados no sistema.'
    : 'Seu acesso é criado pelo dono do Studio. Esqueceu a senha? Peça para o dono redefinir.';
}
document.querySelectorAll('.role-tabs button').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; render(); }));
form.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(form), email = String(fd.get('email')).trim().toLowerCase(), pw = String(fd.get('pw'));
  const btn = form.querySelector('[type=submit]'), wanted = role; btn.disabled = true;
  try {
    const a = await sdfSignIn(email, pw);
    const [p] = await sdfApi('/rest/v1/perfis?select=*&id=eq.' + a.user.id, { token: a.access_token });
    if (!p || p.role !== wanted) { notify('Essa conta não é desta área.'); return; }
    if (wanted === 'dono') { localStorage.setItem('sdf_owner', JSON.stringify({ email: p.email, name: p.name })); go('dono', 'owner'); return; }
    const d = sdfLoad(), key = wanted === 'aluno' ? 'students' : 'teachers';
    d[key] = (d[key] || []).filter(x => x.id !== p.id && x.email !== p.email).concat({ ...p.data, id: p.id, name: p.name, email: p.email });
    localStorage.setItem('sdf_data', JSON.stringify(d));
    go(wanted, p.id);
  } catch (err) { notify(err.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : err.message); }
  finally { btn.disabled = false; }
});

render();
