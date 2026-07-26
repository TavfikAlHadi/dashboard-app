// Admin-only user management: list / invite / set role / deactivate.
// Runs server-side so the service role key never reaches the browser.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const ROLES = ['admin', 'user', 'viewer'];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const callerClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: callerData, error: callerErr } = await callerClient.auth.getUser();
  if (callerErr || !callerData.user) return json({ error: 'Unauthorized' }, 401);
  if (callerData.user.app_metadata?.role !== 'admin') return json({ error: 'Forbidden — admin only' }, 403);

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const { action, email, role, userId } = await req.json();

  if (action === 'list') {
    const { data, error } = await admin.auth.admin.listUsers();
    if (error) return json({ error: error.message }, 400);
    const users = data.users.map((u) => ({
      id: u.id,
      email: u.email,
      role: (u.app_metadata?.role as string) ?? 'viewer',
      status: u.banned_until ? 'Deactivated' : u.email_confirmed_at ? 'Active' : 'Pending',
    }));
    return json({ users });
  }

  if (action === 'invite') {
    if (!email || !ROLES.includes(role)) return json({ error: 'email and valid role required' }, 400);
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { role_pending: true }, });
    if (error) return json({ error: error.message }, 400);
    const { error: roleErr } = await admin.auth.admin.updateUserById(data.user.id, { app_metadata: { role } });
    if (roleErr) return json({ error: roleErr.message }, 400);
    return json({ ok: true });
  }

  if (action === 'setRole') {
    if (!userId || !ROLES.includes(role)) return json({ error: 'userId and valid role required' }, 400);
    const { error } = await admin.auth.admin.updateUserById(userId, { app_metadata: { role } });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === 'deactivate') {
    if (!userId) return json({ error: 'userId required' }, 400);
    if (userId === callerData.user.id) return json({ error: "Can't deactivate your own account" }, 400);
    const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: 'Unknown action' }, 400);
});
