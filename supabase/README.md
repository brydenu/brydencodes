# Supabase setup for blog branch

## 1. Environment variables

Add to `.env.local` (create if missing):

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
ACCESS_KEY=<secret-you-type-in-the-login-form>
SUPABASE_ADMIN_EMAIL=<the-email-of-your-single-supabase-user>
SUPABASE_ADMIN_PASSWORD=<the-password-for-that-user>
```

Login uses a **single field**: you type the **access key** (value of `ACCESS_KEY`). The server checks it; if it matches, it signs you in to Supabase using `SUPABASE_ADMIN_EMAIL` and `SUPABASE_ADMIN_PASSWORD` (never shown or typed by you). So the access key and the Supabase password are separate. This login is **site-wide**: same session from hub (`/login`) or blog (`/blog/login`).

**Where to find them:**

1. Open the [Supabase Dashboard](https://supabase.com/dashboard) and select your project (or create one).
2. In the left sidebar, click the **gear icon** → **Project Settings**.
3. Go to the **API** section.
4. Copy:
   - **Project URL** → use as `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API keys** → **anon public** → use as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Using RLS:** The app is built to work with Row Level Security (RLS). The **anon** key is the right key to use in the browser and in server code. It is safe to expose in the client. RLS policies on the `posts` table (and storage) enforce access: the anon key only lets the client talk to Supabase; who can read or write which rows is determined by your RLS rules and the authenticated user’s JWT (`auth.uid()`). The migration defines those policies (e.g. public read for published posts, write only when `auth.uid() = author_id`).

## 2. Run migrations

- **Supabase CLI**: From project root, run `supabase db push` (or link and push).
- **Manual**: In the Supabase dashboard, go to SQL Editor and run the contents of `migrations/20250305000000_create_blog_posts.sql`.

## 3. Storage bucket

The migration creates the `blog-covers` bucket and RLS policies. If you prefer to create it in the dashboard: Storage → New bucket → name `blog-covers`, set Public.

## 4. Single admin user (access key + Supabase credentials)

1. In Supabase: **Authentication** → **Users** → **Add user**. Create one user with an **email** and **password**. This is the account the server uses to sign you in; you never type these in the UI.
2. In `.env.local`, set:
   - `ACCESS_KEY` = the secret you will type in the login form (can be anything you like).
   - `SUPABASE_ADMIN_EMAIL` = that Supabase user’s email.
   - `SUPABASE_ADMIN_PASSWORD` = that Supabase user’s password.
3. At `/login` (or `/blog/login`) you only enter the **access key**. If it matches `ACCESS_KEY`, the server signs in to Supabase with `SUPABASE_ADMIN_EMAIL` and `SUPABASE_ADMIN_PASSWORD` and establishes your session. RLS and `auth.uid()` are unchanged.

**Optional:** Under **Authentication** → **Providers** → **Email**, turn off **Enable email signups** so no one can create another account.
