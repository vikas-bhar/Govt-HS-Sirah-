# Production admin setup (Supabase)

This site is prepared to use **Supabase Auth + Postgres + Storage**. The browser receives only the public/publishable key; PostgreSQL row-level security (RLS) is the security boundary. The editor remains in local-preview mode until the project URL and public key are added to `../supabase-config.js`.

## 1. Create and configure a Supabase project

1. Create a Supabase project and keep its database password private.
2. In **SQL Editor**, run `schema.sql`, then run `seed.sql` once to publish the current starter content.
3. In **Authentication → URL Configuration**, set the production site URL and add the exact `https://your-domain/login.html` URL to the redirect allow list. Add your local preview URL only while testing.
4. Disable open sign-ups, require verified email, configure a production SMTP sender, and enable MFA for staff where practical. Invite staff from **Authentication → Users → Invite user**. They receive the email invitation and set their own password on the site's sign-in page.
5. After an invited staff member is created, find their UUID in `auth.users` and grant admin access in SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'staff@example.org'
   on conflict (user_id) do nothing;
   ```

   Only add school staff who are authorized to publish. The admin table has no browser-side insert/update/delete policy.

## 2. Configure the website

Edit `supabase-config.js` and set:

```js
window.SIRAH_SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT.supabase.co',
  anonKey: 'YOUR-PUBLIC-ANON-OR-PUBLISHABLE-KEY'
};
```

Use the project's **anon/public/publishable** key only. Never add a service-role key, database password, or SMTP secret to any website file. The public key is protected by the RLS policies from `schema.sql`.

Upload the site files (including `backend.js`, `login.js`, `supabase-config.js`, `supabase/schema.sql`, and `supabase/seed.sql`) to a static host. The `_headers` file contains browser security and caching headers for hosts that support it. Configure the host to serve `index.html` at the site root and HTTPS for the production domain.

## 3. Verify before launch

- Visit `/login.html` and sign in with an invited account that is present in `public.admin_users`.
- Confirm an account not in `admin_users` is rejected and `/admin.html` sends it back to sign-in.
- Publish a harmless test notice, then verify it appears on the public Notice Board in a signed-out/private browser.
- Upload a small test image and confirm it appears publicly; uploads require an admin session.
- Test password reset and invitation redirects on the real HTTPS domain.
- Keep Supabase backups enabled, review invited admin accounts periodically, and do not expose the Supabase service-role key.

## Important current state

No Supabase project URL/key or production domain has been supplied yet, so the live preview cannot authenticate or publish to a shared database. Until configured, the editor is explicitly marked **local preview mode** and changes stay in that browser. The SQL, starter seed, secure client adapter, invite-based sign-in, and RLS rules are provided here; production activation still requires the private project configuration and a deployment target.
