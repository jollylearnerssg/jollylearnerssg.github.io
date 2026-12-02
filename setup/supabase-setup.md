# Setting up shared feedback (Supabase)

About 10 minutes, free. When it's done, feedback that visitors send reaches you, and the feedback you approve shows on the page for everyone.

You need: an email address (your Jolly Learners Gmail is a good choice) and this folder.

---

## Step 1: Create a Supabase account and project
1. Go to **supabase.com** and click **Start your project**. Sign up with your Jolly Learners Gmail (or "Continue with GitHub").
2. If asked to create an organisation, give it any name (e.g. *Jolly Learners*) and choose the **Free** plan.
3. Click **New project** and fill in:
   - **Project name:** `jolly-learners`
   - **Database password:** click **Generate a password**, and save it in your password manager. You won't need it for the website, but keep it safe.
   - **Region:** **Southeast Asia (Singapore)**
   - Leave any other options as they are.
4. Click **Create new project**. It takes a minute or two to get ready.

## Step 2: Create the feedback table
1. In the left-hand menu, click **SQL Editor** (the icon looks like `>_`).
2. Click **+ New query** (or "New SQL snippet").
3. Open the file **`setup/feedback-table.sql`** from this folder (right-click → Open With → TextEdit), select everything (Cmd+A), copy (Cmd+C), and paste it into the Supabase editor (Cmd+V).
4. Click **Run** (bottom right), or press Cmd+Enter.
   - Supabase may warn that the query has a "destructive operation". That is expected: the file safely replaces its own settings if you ever run it twice. Click **Run this query**.
5. You should see **"Success. No rows returned."**

To check: click **Table Editor** in the left menu. You should see a table called **feedback**.

## Step 3: Copy the two values the website needs
You need the **Project URL** and the **publishable key**. The easiest place to find both is the **Connect** button at the top of your project page. You can also find them under **Project Settings** (the gear icon):
- **Project URL**: looks like `https://abcdefghijkl.supabase.co`. It's under **Data API**.
- **Publishable key**: starts with `sb_publishable_`. It's under **API Keys**. Older projects call it the **anon public** key; that works too.

**Both of these are safe to share.** They are designed to be public, and the table only lets visitors send feedback and read the feedback you've approved.

**Never share or paste the *secret* key** (starts with `sb_secret_`) or the **service_role** key. Those give full control of your data.

## Step 4: Put them into the website
Either:
- **Send them to Claude** and ask it to connect the feedback, or
- Do it yourself: open `js/site.js` in TextEdit and fill in the two lines near the top:
  ```js
  const SUPABASE_URL = "https://abcdefghijkl.supabase.co";
  const SUPABASE_KEY = "sb_publishable_...";
  ```
  Keep the quote marks. Save the file.

To check: open any fun pack page. The grey line "Preview mode: feedback is saved on this device only…" under the feedback form should be gone. Send yourself a test message.

---

## Approving feedback (each time someone writes)
New feedback arrives **hidden**, so spam never appears on your site.
1. Log in to supabase.com → open your project → **Table Editor** → **feedback**.
2. Each row is one piece of feedback. The `page_id` column tells you which page it came from (e.g. `fun-pack-1`).
3. To show it on the website: double-click the **approved** cell, change it to **TRUE**, and click **Save**.
4. To remove feedback: tick the row's checkbox and click **Delete**.

Supabase doesn't email you when feedback arrives, so check the table now and then, for example once a week.

## Good to know
- **Free projects pause after about a week with no activity.** If the feedback section stops loading, log in to supabase.com and click **Restore project** on your project. It comes back with nothing lost.
- Feedback that visitors left while the site was in preview mode was only saved in their own browser, so it won't appear in Supabase.
