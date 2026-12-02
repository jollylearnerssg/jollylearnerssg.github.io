/* =========================================================
   Jolly Learners — "Edit page" mode
   Only loads when the site is opened through edit-server.js
   on your own computer. Visitors to the live site never see it.

   - Edit page:      click any text and type
   - Save draft:     keeps your changes in this browser only;
                     the page file is NOT changed yet
   - Save to page:   writes the changes into the .html file
                     (the old version is copied to backups/)
   - Discard draft:  throws away unsaved changes
   ========================================================= */
(() => {
  const FILE = location.pathname.split("/").pop() || "index.html";
  const DRAFT_KEY = `jl-draft-${FILE}`;
  const SELECTOR = "h1,h2,h3,p,li,.story,.chant,.note,.word,.error-pill,.eyebrow,.tag,.interests span,a.btn,.card-foot";

  let editing = false;
  let dirty = false;

  /* Text blocks that can be edited, in page order. The same rule is
     used on the saved file, so block 5 here is block 5 there. */
  function blocks(root) {
    const main = root.querySelector("main");
    if (!main) return [];
    const all = [...main.querySelectorAll(SELECTOR)].filter((el) => !el.closest("[data-comments]"));
    return all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  }

  /* Fingerprint of the page layout, so a draft is never poured into
     a page whose sections have since moved. */
  const shape = (root) => blocks(root).map((el) => el.tagName + "." + [...el.classList].join(".")).join("|");

  /* Pasted or joined paragraphs can leave <div>s inside a paragraph,
     which breaks the saved page. Turn them into line breaks. */
  function tidy(el) {
    const copy = el.cloneNode(true);
    copy.querySelectorAll("[contenteditable],[data-jl-edit]").forEach((n) => {
      n.removeAttribute("contenteditable"); n.removeAttribute("data-jl-edit");
    });
    copy.querySelectorAll("div,p").forEach((d) => {
      const onlyBreak = d.childNodes.length === 1 && d.firstChild.nodeName === "BR";
      if (d.previousSibling) d.before(document.createElement("br"));
      if (onlyBreak) d.remove(); else d.replaceWith(...d.childNodes);
    });
    return copy.innerHTML;
  }

  const draft = {
    read() {
      try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { return null; }
    },
    write() {
      const data = { saved: new Date().toISOString(), shape: shape(document), html: blocks(document).map(tidy) };
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); return true; } catch { return false; }
    },
    clear() {
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
    },
  };

  /* ---------- Toolbar ---------- */
  const style = document.createElement("style");
  style.textContent = `
    .jl-edit-bar {
      position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 1000;
      width: max-content; max-width: calc(100% - 32px);
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px;
      background: #3b3431; color: #fff8ec; padding: 10px 12px; border-radius: 22px;
      box-shadow: 0 10px 30px rgba(0,0,0,.25); font-family: var(--font); font-size: 0.9rem;
    }
    .jl-edit-bar button {
      font: inherit; font-weight: 700; border: 0; cursor: pointer; border-radius: 999px;
      padding: 8px 14px; background: #fff8ec; color: #3b3431;
    }
    .jl-edit-bar button.primary { background: #f6c85f; }
    .jl-edit-bar button.ghost { background: transparent; color: #fff8ec; border: 2px solid rgba(255,248,236,.35); }
    .jl-edit-bar button[hidden] { display: none; }
    .jl-edit-status { padding: 0 6px; min-height: 1.4em; }
    body.jl-editing main [data-jl-edit] { outline: 2px dashed rgba(127,179,213,.7); outline-offset: 3px; border-radius: 4px; cursor: text; }
    body.jl-editing main [data-jl-edit]:hover { background: rgba(127,179,213,.12); }
    body.jl-editing main [data-jl-edit]:focus { outline: 3px solid #7fb3d5; background: #fff; }
    body.jl-editing { padding-bottom: 120px; }
    .jl-edit-banner {
      background: #e2eff8; border-bottom: 2px solid #c3dbeb; padding: 10px 16px;
      text-align: center; font-weight: 700; font-size: 0.95rem;
    }
  `;
  document.head.append(style);

  const bar = document.createElement("div");
  bar.className = "jl-edit-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Page editor");
  bar.innerHTML = `
    <button type="button" class="primary" data-act="start">✏️ Edit page</button>
    <span class="jl-edit-status" role="status" aria-live="polite"></span>
    <button type="button" data-act="draft" hidden>Save draft</button>
    <button type="button" class="primary" data-act="publish" hidden>Save to page</button>
    <button type="button" class="ghost" data-act="discard" hidden>Discard draft</button>
    <button type="button" class="ghost" data-act="done" hidden>Done</button>`;
  document.body.append(bar);

  const statusEl = bar.querySelector(".jl-edit-status");
  const btn = (act) => bar.querySelector(`[data-act="${act}"]`);
  const status = (text) => { statusEl.textContent = text; };

  const banner = document.createElement("div");
  banner.className = "jl-edit-banner";
  banner.textContent = "Editing mode: click any outlined text to change it. Cmd+B makes text bold.";

  function refreshIdle() {
    const d = draft.read();
    status(d ? `Draft from ${new Date(d.saved).toLocaleString()} waiting` : "");
  }

  /* ---------- Edit mode ---------- */
  function start() {
    editing = true;
    document.body.classList.add("jl-editing");
    document.querySelector(".site-header")?.after(banner);
    const els = blocks(document);
    const d = draft.read();
    /* Drafts from before 1 Dec 2026 have no fingerprint */
    const rebuilt = ["about.html", "resources.html", "fun-pack-1.html"].includes(FILE);
    const fits = d && Array.isArray(d.html) && d.html.length === els.length &&
      (d.shape ? d.shape === shape(document) : !rebuilt);
    if (d && !fits) {
      localStorage.setItem(`${DRAFT_KEY}-old-${d.saved}`, JSON.stringify(d));
      draft.clear();
      status("The page has changed since your draft. The draft was set aside, not deleted.");
    } else if (fits) {
      els.forEach((el, i) => { el.innerHTML = d.html[i]; });
      status("Your draft has been loaded");
    } else {
      status("");
    }
    els.forEach((el) => { el.contentEditable = "true"; el.dataset.jlEdit = ""; el.spellcheck = true; });
    btn("start").hidden = true;
    ["draft", "publish", "discard", "done"].forEach((a) => { btn(a).hidden = false; });
  }

  function stop() {
    if (dirty) { draft.write(); dirty = false; }
    editing = false;
    document.body.classList.remove("jl-editing");
    banner.remove();
    blocks(document).forEach((el) => { el.removeAttribute("contenteditable"); delete el.dataset.jlEdit; });
    btn("start").hidden = false;
    ["draft", "publish", "discard", "done"].forEach((a) => { btn(a).hidden = true; });
    refreshIdle();
  }

  function saveDraft() {
    if (draft.write()) { dirty = false; status("Draft saved (only on this computer)"); }
    else status("Sorry, the draft couldn't be saved");
  }

  function discard() {
    if (!confirm("Throw away your draft and unsaved changes on this page?")) return;
    draft.clear();
    dirty = false;
    location.reload();
  }

  async function publish() {
    status("Saving…");
    try {
      const res = await fetch(location.pathname, { cache: "no-store" });
      const source = new DOMParser().parseFromString(await res.text(), "text/html");
      const live = blocks(document);
      const saved = blocks(source);
      if (shape(document) !== shape(source)) throw new Error("The page layout changed. Please reload and try again.");
      live.forEach((el, i) => {
        saved[i].innerHTML = tidy(el);
      });
      const html = "<!doctype html>\n" + source.documentElement.outerHTML + "\n";
      const out = await fetch("/__save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: FILE, html }),
      });
      const result = await out.json();
      if (!out.ok) throw new Error(result.error || "Save failed");
      draft.clear();
      dirty = false;
      status("Saved to the page ✓ (old version kept in backups)");
    } catch (err) {
      console.warn(err);
      status(`Not saved: ${err.message}`);
    }
  }

  bar.addEventListener("click", (e) => {
    const act = e.target.closest("button")?.dataset.act;
    ({ start, draft: saveDraft, publish, discard, done: stop })[act]?.();
  });

  /* Typing behaviour while editing */
  document.addEventListener("input", (e) => {
    if (editing && e.target.closest?.("[data-jl-edit]")) { dirty = true; status("Unsaved changes"); }
  });
  document.addEventListener("keydown", (e) => {
    if (!editing || !e.target.closest?.("[data-jl-edit]")) return;
    if (e.key === "Enter") { e.preventDefault(); document.execCommand("insertLineBreak"); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveDraft(); }
  });
  document.addEventListener("paste", (e) => {
    if (!editing || !e.target.closest?.("[data-jl-edit]")) return;
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  });
  /* Links and cards shouldn't navigate away while you're typing in them */
  document.addEventListener("click", (e) => {
    if (editing && e.target.closest("main a")) e.preventDefault();
  }, true);
  window.addEventListener("beforeunload", (e) => {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  refreshIdle();
})();
