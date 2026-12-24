// ===== Tela de login =====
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
  if (role === 'dono') {
    form.insertAdjacentHTML('beforeend',
      '<button type="button" class="ghost" id="ownerFirstAccess" style="margin-top:10px;width:100%">Primeiro acesso do dono / recuperar senha</button>' +
      '<p class="help">O cadastro inicial do dono precisa existir em Supabase &gt; Authentication &gt; Users e estar vinculado como dono pelo banco.sql.</p>');
    document.getElementById('ownerFirstAccess').onclick = async () => {
      const email = String(form.elements.email.value || '').trim().toLowerCase();
      if (!email) { notify('Informe o e-mail do dono primeiro.'); form.elements.email.focus(); return; }
      const b = document.getElementById('ownerFirstAccess'); b.disabled = true;
      try {
        await sdfApi('/auth/v1/recover', { method: 'POST', body: { email } });
        notify('Se o e-mail estiver cadastrado, você receberá um link para criar ou redefinir sua senha.');
      } catch (err) { notify(err.message || 'Não foi possível enviar o link.'); }
      finally { b.disabled = false; }
    };
  }
  hint.textContent = role === 'dono'
    ? 'Entre com o e-mail e a senha do administrador do Studio.'
    : 'O dono cria seu e-mail e senha no cadastro. Use essas credenciais para entrar.';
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
