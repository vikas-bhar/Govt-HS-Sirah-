(() => {
  const backend = window.SirahBackend;
  const form = document.getElementById('login-form');
  const email = document.getElementById('login-email');
  const password = document.getElementById('login-password');
  const status = document.getElementById('login-status');
  const resetLink = document.getElementById('reset-link');
  const resetForm = document.getElementById('reset-form');
  const resetPassword = document.getElementById('reset-password');
  const submit = form.querySelector('button[type="submit"]');
  const say = message => { status.textContent = message; };

  if (!backend?.configured) {
    submit.disabled = true;
    say(backend?.misconfigured ? 'Sign-in configuration is incomplete.' : 'Secure sign-in is not configured yet.');
    resetLink.hidden = true;
    return;
  }

  resetLink.hidden = false;
  if (new URLSearchParams(location.search).get('error') === 'service') say('Secure service is unavailable. Try again later.');

  function showPasswordSetup() {
    form.hidden = true;
    resetLink.hidden = true;
    resetForm.hidden = false;
    say('Choose a password for your invited admin account.');
  }

  const linkType = new URLSearchParams(location.hash.slice(1)).get('type');
  if (linkType === 'invite' || linkType === 'recovery') showPasswordSetup();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    say('Signing in…');
    try {
      const { error } = await backend.signIn(email.value.trim(), password.value);
      if (error) throw error;
      if (!(await backend.requireAdmin())) {
        await backend.signOut();
        throw new Error('This account is not authorized to edit the school website.');
      }
      location.replace('admin.html');
    } catch (error) {
      say(error.message || 'Could not sign in. Check the email and password.');
      submit.disabled = false;
    }
  });

  resetLink.addEventListener('click', async event => {
    event.preventDefault();
    if (!email.value.trim()) { email.focus(); say('Enter your invited email first, then choose Forgot password.'); return; }
    resetLink.setAttribute('aria-disabled', 'true');
    try {
      const { error } = await backend.requestPasswordReset(email.value.trim());
      if (error) throw error;
      say('If that email is registered, a password reset link has been sent.');
    } catch (_) { say('Could not send a reset email. Check the email and Supabase settings.'); }
    resetLink.removeAttribute('aria-disabled');
  });

  resetForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = resetForm.querySelector('button');
    if (resetPassword.value.length < 10) { say('Choose a password with at least 10 characters.'); return; }
    button.disabled = true;
    try {
      await backend.client.auth.getSession();
      const { error } = await backend.setPassword(resetPassword.value);
      if (error) throw error;
      say('Password set. Checking admin access…');
      if (!(await backend.requireAdmin())) throw new Error('This invited account has not been granted site-admin access yet.');
      location.replace('admin.html');
    } catch (error) { say(error.message || 'Could not set the password. Request a new invitation.'); button.disabled = false; }
  });
})();
