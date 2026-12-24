// Supabase > Edge Functions: crie uma função chamada "usuarios" e cole este código.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const { data: auth } = await db.auth.getUser(token);
  if (!auth.user) return reply({ error: 'Entre novamente.' }, 401);
  const { data: me } = await db.from('perfis').select('role').eq('id', auth.user.id).single();
  if (me?.role !== 'dono') return reply({ error: 'Somente o dono pode fazer isso.' }, 403);

  const { action, id, role, name, email, password, data } = await req.json();
  if (id) {
    const { data: alvo } = await db.from('perfis').select('role').eq('id', id).single();
    if (!alvo || alvo.role === 'dono') return reply({ error: 'Cadastro não encontrado.' }, 404);
  }
  if (action === 'excluir') {
    const { error } = await db.auth.admin.deleteUser(id);
    return error ? reply({ error: error.message }, 400) : reply({ id });
  }
  if (!['aluno', 'professor'].includes(role) || !name || !email) return reply({ error: 'Dados incompletos.' }, 400);

  const login = { email, email_confirm: true, ...(password ? { password } : {}) };
  const res = id ? await db.auth.admin.updateUserById(id, login) : await db.auth.admin.createUser(login);
  if (res.error) return reply({ error: res.error.message }, 400);
  const uid = res.data.user.id;
  const { error } = await db.from('perfis').upsert({ id: uid, role, name, email, data });
  if (error) {
    if (!id) await db.auth.admin.deleteUser(uid);
    return reply({ error: error.message }, 400);
  }
  return reply({ id: uid });
});
