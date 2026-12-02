/* =========================================================
   Jolly Learners — shared header, footer and comments
   To add a new tab: add one line to NAV_ITEMS below.
   ========================================================= */

const NAV_ITEMS = [
  { label: "Home", href: "index.html", key: "home" },
  { label: "About", href: "about.html", key: "about" },
  { label: "Resources", href: "resources.html", key: "resources" },
  { label: "Art Catalogue", href: "art.html", key: "art" },
];

/* Your work email. Change it here and it updates everywhere on the site. */
const CONTACT_EMAIL = "jollylearnerssg@gmail.com";

/* Shared feedback (Supabase). Paste your Project URL and your
   publishable (anon) key here — see README.md. Both are safe to
   be public. While either is empty, the site runs in "preview":
   feedback is saved only in the visitor's own browser. */
const SUPABASE_URL = "https://mizqtzsbwfwiqejpcrth.supabase.co";
const SUPABASE_KEY = "sb_publishable_TmWnBbnppK-vgHm4XUCwmg_QMcfHNyn";
const COMMENTS_MODE = SUPABASE_URL && SUPABASE_KEY ? "live" : "preview";

const LOGO = `<img class="brand-logo" src="images/logo-main.png" alt="">`;

function buildHeader() {
  const page = document.body.dataset.page;
  const links = NAV_ITEMS.map(
    (n) => `<a href="${n.href}"${n.key === page ? ' aria-current="page"' : ""}>${n.label}</a>`
  ).join("");
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap">
      <a class="brand" href="index.html">${LOGO}Jolly Learners</a>
      <nav class="nav" aria-label="Main">${links}</nav>
    </div>`;
  const skip = document.createElement("a");
  skip.className = "skip";
  skip.href = "#main";
  skip.textContent = "Skip to content";
  document.body.prepend(header);
  document.body.prepend(skip);
}

function buildFooter() {
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap">
      <span>© ${new Date().getFullYear()} Jolly Learners · Made with care by Joyce</span>
      <span>Need support for your child? <a href="about.html#contact">Get in touch</a></span>
    </div>`;
  document.body.append(footer);
}

/* Fills every <a data-email> with the email address above */
function fillEmail() {
  const ready = CONTACT_EMAIL.includes("@");
  document.querySelectorAll("a[data-email]").forEach((a) => {
    a.textContent = CONTACT_EMAIL;
    if (ready) a.href = `mailto:${CONTACT_EMAIL}`;
    else a.removeAttribute("href");
  });
}

/* ---------------- Comments ---------------- */

/* Feedback is private: it is sent to Joyce and never shown on the page. */

/* Preview store: this browser only (used while Supabase is not set up) */
const localStore = {
  async add(id, c) {
    const key = `jl-comments-${id}`;
    let list = [];
    try { list = JSON.parse(localStorage.getItem(key)) || []; } catch {}
    list.push({ ...c, date: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(list));
  },
};

/* Live store: Supabase table "feedback" (see setup/feedback-table.sql) */
const supabaseStore = {
  async add(id, c) {
    const res = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/feedback`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ page_id: id, name: c.name, helpful: c.helpful, message: c.text }),
    });
    if (!res.ok) throw new Error(`Send failed (${res.status})`);
  },
};

const store = COMMENTS_MODE === "live" ? supabaseStore : localStore;

function buildComments() {
  const section = document.querySelector("[data-comments]");
  if (!section) return;
  const id = section.dataset.comments;
  section.classList.add("comments");
  section.innerHTML = `
    <h2 id="comments-title">${LOGO} Your feedback</h2>
    <p class="reading">I would love to hear how this resource worked for you and your learners. Was it helpful, or not quite? Please tell me why, so I can keep improving it. Your feedback is private and is only read by me.</p>
    <form class="comment-form" novalidate>
      <div class="field">
        <label for="c-name-${id}">Your name <span style="font-weight:400">(optional)</span></label>
        <input type="text" id="c-name-${id}" name="name" maxlength="60" autocomplete="name" placeholder="e.g. Ms Tan, parent of a 7 year old">
      </div>
      <fieldset class="field">
        <legend>Was this resource helpful?</legend>
        <div class="helpful-choices">
          <input type="radio" name="helpful" id="h-yes-${id}" value="yes"><label for="h-yes-${id}">Yes</label>
          <input type="radio" name="helpful" id="h-some-${id}" value="some"><label for="h-some-${id}">Somewhat</label>
          <input type="radio" name="helpful" id="h-no-${id}" value="no"><label for="h-no-${id}">Not really</label>
        </div>
      </fieldset>
      <div class="field">
        <label for="c-text-${id}">Why? Tell me a little more</label>
        <p class="hint">What worked, what didn't, or how you adapted it.</p>
        <textarea id="c-text-${id}" name="text" maxlength="1500" required></textarea>
      </div>
      <button class="btn" type="submit">Send feedback</button>
      <p class="form-msg" role="status" aria-live="polite"></p>
      ${COMMENTS_MODE === "preview" ? '<p class="preview-note">Preview mode: feedback is saved on this device only until the site goes live.</p>' : ""}
    </form>`;

  const form = section.querySelector("form");
  const msg = section.querySelector(".form-msg");
  const button = form.querySelector("button");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const text = (data.get("text") || "").trim();
    if (!text) {
      msg.style.color = "var(--coral-deep)";
      msg.textContent = "Please write a few words about your experience first.";
      form.querySelector("textarea").focus();
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
    try {
      await store.add(id, {
        name: (data.get("name") || "").trim().slice(0, 60),
        helpful: data.get("helpful") || "",
        text: text.slice(0, 1500),
      });
      form.reset();
      msg.style.color = "";
      msg.textContent = "Thank you so much for your feedback! 💛 It goes straight to Joyce.";
    } catch (err) {
      console.warn(err);
      msg.style.color = "var(--coral-deep)";
      msg.textContent = "Sorry, your feedback couldn't be sent. Please try again in a moment.";
    } finally {
      button.disabled = false;
      button.textContent = "Send feedback";
    }
  });

}

/* Edit mode: only offered when the site is opened through
   edit-server.js on your own computer (see README.md). */
function maybeLoadEditor() {
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) return;
  fetch("/__editor", { cache: "no-store" })
    .then((r) => {
      if (!r.ok) return;
      const s = document.createElement("script");
      s.src = "js/editor.js";
      document.body.append(s);
    })
    .catch(() => {});
}

buildHeader();
buildFooter();
fillEmail();
buildComments();
maybeLoadEditor();
