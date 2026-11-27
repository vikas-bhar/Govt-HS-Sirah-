/* Supabase browser adapter. The SDK is loaded only when a project is configured. */
(() => {
  const config = window.SIRAH_SUPABASE_CONFIG || {};
  const hasSettings = !!(String(config.url || '').trim() || String(config.anonKey || '').trim());
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(String(config.url || '')) && (/^eyJ/.test(String(config.anonKey || '')) || /^sb_publishable_/.test(String(config.anonKey || '')));
  let clientPromise = null;

  function loadSdk() {
    if (window.supabase?.createClient) return Promise.resolve(window.supabase);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
      script.async = true;
      script.onload = () => window.supabase?.createClient ? resolve(window.supabase) : reject(new Error('Supabase SDK did not initialize.'));
      script.onerror = () => reject(new Error('Could not load the secure sign-in service.'));
      document.head.appendChild(script);
    });
  }

  async function getClient() {
    if (!configured) throw new Error('Production backend is not configured.');
    if (!clientPromise) clientPromise = loadSdk().then(sdk => sdk.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    }));
    try { return await clientPromise; }
    catch (_) { clientPromise = null; throw new Error('Secure service is unavailable.'); }
  }

  async function requireAdmin() {
    const current = await getClient();
    const { data: { user }, error } = await current.auth.getUser();
    if (error || !user) return false;
    const { data, error: roleError } = await current.from('admin_users')
      .select('user_id').eq('user_id', user.id).maybeSingle();
    if (roleError) throw roleError;
    return !!data;
  }

  async function loadContent() {
    if (!configured) return null;
    const response = await fetch(`${String(config.url).replace(/\/$/, '')}/rest/v1/site_content?id=eq.1&select=content`, {
      headers: { apikey: config.anonKey, ...(String(config.anonKey).startsWith('eyJ') ? { Authorization: `Bearer ${config.anonKey}` } : {}), Accept: 'application/json' },
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`Could not load published site content (${response.status}).`);
    const rows = await response.json();
    return rows[0]?.content || null;
  }

  async function saveContent(content) {
    const current = await getClient();
    const { data: { user }, error: userError } = await current.auth.getUser();
    if (userError || !user) throw new Error('Please sign in again.');
    const { data, error } = await current.from('site_content').update({
      content, updated_at: new Date().toISOString(), updated_by: user.id
    }).eq('id', 1).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Initial site content is missing. Run supabase/seed.sql first.');
  }

  async function uploadImage(blob, originalName) {
    const current = await getClient();
    const { data: { user }, error: userError } = await current.auth.getUser();
    if (userError || !user) throw new Error('Please sign in again.');
    const clean = String(originalName || 'school-photo.jpg').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(-70);
    const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}-${clean}`;
    const { error } = await current.storage.from('school-media').upload(path, blob, {
      contentType: blob.type || 'image/jpeg', cacheControl: '3600', upsert: false
    });
    if (error) throw error;
    return current.storage.from('school-media').getPublicUrl(path).data.publicUrl;
  }

  async function signIn(email, password) {
    const current = await getClient();
    return current.auth.signInWithPassword({ email, password });
  }
  async function signOut() {
    if (!configured) return;
    const current = await getClient();
    await current.auth.signOut();
  }
  async function requestPasswordReset(email) {
    const current = await getClient();
    const redirectTo = new URL('login.html', window.location.href).href;
    return current.auth.resetPasswordForEmail(email, { redirectTo });
  }
  async function setPassword(password) {
    const current = await getClient();
    return current.auth.updateUser({ password });
  }

  window.SirahBackend = { configured, hasSettings, misconfigured: hasSettings && !configured, getClient, requireAdmin, loadContent, saveContent, uploadImage, signIn, signOut, requestPasswordReset, setPassword };
})();
