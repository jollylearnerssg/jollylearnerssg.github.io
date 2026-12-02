# Jolly Learners website

Plain HTML/CSS/JS — no build step. Open `index.html` through any static server.

**Going live:** see `setup/publish-on-github.md`. **Shared feedback:** see `setup/supabase-setup.md`.

## Pages
- `index.html` — Home
- `about.html` — About (Instagram QR code card)
- `resources.html` — Resource library
- `fun-pack-1.html`, `fun-pack-2.html` — resource pages, each with a feedback section
- `art.html` — Art Catalogue. Full-size artwork is in `images/art/` (each with a `-small` thumbnail).

## Editing text on the page (Edit mode)
1. Double-click **Start Jolly Learners Editor.command** in this folder. The site opens in your browser with an **✏️ Edit page** button at the bottom. (The first time, macOS may ask you to confirm opening it: right-click the file → Open.)
2. Go to any page, press **Edit page**, and click any outlined text to change it. Cmd+B makes text bold.
3. Choose how to keep your changes:
   - **Save draft** (or Cmd+S): keeps your changes on this computer only. The page file isn't changed. Next time you press Edit page, your draft comes back.
   - **Save to page**: writes your changes into the page file. The previous version is copied into the `backups` folder first, so nothing is ever lost.
   - **Discard draft**: throws away your unsaved changes.
4. Press **Done** to stop editing.

The Edit button only appears when the site is opened this way on your own computer. Visitors to the live website never see it.

Edit mode changes the text on each page. The menu tabs and the footer are in `js/site.js`.

## Common edits
- **Instagram QR code:** the picture is `images/ig-qr.png`.
- **Add a tab:** add one line to `NAV_ITEMS` at the top of `js/site.js`.
- **Add a resource page:** copy `fun-pack-2.html`, change the text, and give the feedback section a new id:
  `<section data-comments="fun-pack-3"></section>`. Then add a card for it on `resources.html`.
- **Printable PDFs:** the files visitors download are in `pdfs/`, and each one's preview picture is in `images/` (named `…-preview.jpg`). To replace one with a new version, keep the same file name. Ask Claude to add new ones, since each also needs a preview picture made.
- **Illustrations:** replace a `<div class="illustration-slot">…</div>` with `<img src="images/your-picture.png" alt="describe the picture">`.

## Fonts
Century Gothic is used when the visitor's computer has it (most Windows PCs and Macs with Microsoft Office). Otherwise the site falls back to Didact Gothic, a free Google font with the same rounded, single-storey letters, designed for learners.

## Feedback / comments (Supabase)
Until it is connected, the feedback section runs in **preview**: feedback is saved only in the visitor's own browser.

**Full step-by-step guide: `setup/supabase-setup.md`.** In short (about 10 minutes, free):
1. Sign up at https://supabase.com and create a **New project** (any name, e.g. `jolly-learners`; pick the region nearest you).
2. Open **SQL Editor → New query**, paste everything from `setup/feedback-table.sql`, and press **Run**.
3. Open **Project Settings → API Keys** (or **Connect**). Copy the **Project URL** and the **publishable** key (older projects call it the **anon public** key). Never use the *secret* / *service_role* key.
4. Paste them into the top of `js/site.js`:
   ```js
   const SUPABASE_URL = "https://xxxx.supabase.co";
   const SUPABASE_KEY = "sb_publishable_...";
   ```
   The "Preview mode" note under the form disappears once both are filled in.

**Approving feedback:** new feedback arrives hidden, so spam never shows on your site. In Supabase open **Table Editor → feedback**, tick `approved` on a row, and it appears on the page. To remove one, delete the row.

Note: free Supabase projects pause after about a week with no activity. If feedback stops loading, log in and press **Restore project**.
