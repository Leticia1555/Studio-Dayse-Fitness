// ===== Ligação com o Supabase =====
const SUPABASE_URL = 'https://qksqbtvfxpkjcvbsajxw.supabase.co';
const SUPABASE_KEY = 'COLE_AQUI_A_CHAVE_PUBLISHABLE'; // nunca use a chave secret / service_role

async function sdfApi(path, { method = 'GET', body, token } = {}) {
  if (SUPABASE_KEY.startsWith('COLE_')) throw new Error('Falta colar a chave no nuvem.js.');
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(SUPABASE_URL + path, { method, headers, body: body && JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || json.error_description || json.msg || json.message || 'Erro ' + res.status);
  return json;
}
const sdfSaveAuth = a => localStorage.setItem('sdf_auth', JSON.stringify({ access: a.access_token, refresh: a.refresh_token, until: Date.now() + (a.expires_in - 60) * 1000 }));
async function sdfSignIn(email, password) {
  const a = await sdfApi('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  sdfSaveAuth(a); return a;
}
async function sdfToken() {
  let a = JSON.parse(localStorage.getItem('sdf_auth') || 'null');
  if (!a) throw new Error('Saia e entre novamente.');
  if (Date.now() > a.until) {
    sdfSaveAuth(await sdfApi('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: a.refresh } }));
    a = JSON.parse(localStorage.getItem('sdf_auth'));
  }
  return a.access;
}
const sdfUsuarios = async body => sdfApi('/functions/v1/usuarios', { method: 'POST', body, token: await sdfToken() });
