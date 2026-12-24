// ===== Tela de login =====
// O dono entra pela conta criada no Supabase (Authentication > Users).
const SUPABASE_URL = 'https://qksqbtvfxpkjcvbsajxw.supabase.co';
const SUPABASE_KEY = 'COLE_AQUI_A_CHAVE_PUBLISHABLE'; // nunca use a chave secret / service_role

async function loginDono(email, pw) {
  if (SUPABASE_KEY.startsWith('COLE_')) { notify('Falta colar a chave do Supabase no login.js.'); return; }
  const btn = form.querySelector('[type=submit]'); btn.disabled = true;
  try {
    const res = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pw })
    });
    if (!res.ok) { notify(res.status === 400 ? 'E-mail ou senha incorretos.' : 'Erro no Supabase (' + res.status + '). Confira a chave.'); return; }
    localStorage.setItem('sdf_owner', JSON.stringify({ email, name: 'Administrador' }));
    go('dono', 'owner');
  } catch (err) { notify('Não foi possível entrar. Verifique a internet.'); }
  finally { btn.disabled = false; }
}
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
  form.innerHTML =
    '<label>E-mail<input name="email" type="email" required autocomplete="username"></label>' +
    '<label>Senha<input name="pw" type="password" required autocomplete="current-password"></label>' +
    '<div class="sheet-btns"><button class="primary" type="submit">Entrar</button></div>';
  if (role === 'dono' && SDF_TEST_MODE) { form.insertAdjacentHTML('beforeend', '<button type="button" class="ghost" id="testBtn" style="margin-top:6px;padding:12px">Entrar sem senha (modo teste)</button>'); document.getElementById('testBtn').onclick = () => { sdfTestOwner(); go('dono', 'owner'); }; }
  hint.textContent = role === 'dono' ? 'Use o e-mail e a senha do dono cadastrados no Supabase.'
    : 'Seu acesso é criado pelo dono do Studio. Esqueceu a senha? Peça para o dono redefinir.';
}
document.querySelectorAll('.role-tabs button').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; render(); }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(form), email = String(fd.get('email')).trim().toLowerCase(), pw = String(fd.get('pw'));
  if (role === 'dono') { loginDono(email, pw); return; }
  let rec = null;
  const d = sdfLoad(); rec = ((role === 'aluno' ? d.students : d.teachers) || []).find(x => x.email === email) || null;
  if (!rec || !rec.hash || sdfHash(pw, rec.salt) !== rec.hash) { notify('E-mail ou senha incorretos.'); return; }
  go(role, rec.id);
});
render();
