// Jolly Learners — local editing server.
// Serves the website on your own computer AND lets the "Edit page"
// button save your text changes back into the .html files.
// Every save first copies the old page into the "backups" folder.
//
// Start it by double-clicking "Start Jolly Learners Editor.command",
// or run:  node edit-server.js
// Only reachable from this computer (127.0.0.1).

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const BACKUPS = path.join(ROOT, "backups");
const PORT = parseInt(process.env.PORT, 10) || parseInt(process.argv[2], 10) || 8140;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".md": "text/plain; charset=utf-8",
};

function send(res, status, body, type = "application/json") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}

function handleSave(req, res) {
  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk;
    if (raw.length > 2_000_000) req.destroy();
  });
  req.on("end", () => {
    let data;
    try { data = JSON.parse(raw); } catch { return send(res, 400, { error: "Bad request" }); }
    const file = String(data.file || "");
    const html = String(data.html || "");
    // Only top-level pages of this website can be saved.
    if (!/^[a-z0-9][a-z0-9-]*\.html$/i.test(file)) return send(res, 400, { error: "Not a page" });
    const target = path.join(ROOT, file);
    if (!fs.existsSync(target)) return send(res, 404, { error: "Page not found" });
    if (!/^<!doctype html>/i.test(html.trim()) || !html.includes("</html>")) {
      return send(res, 400, { error: "Page looks incomplete, not saved" });
    }
    try {
      fs.mkdirSync(BACKUPS, { recursive: true });
      const backup = path.join(BACKUPS, `${path.basename(file, ".html")}_${stamp()}.html`);
      fs.copyFileSync(target, backup);
      fs.writeFileSync(target, html, "utf8");
      send(res, 200, { ok: true, backup: path.relative(ROOT, backup) });
    } catch (err) {
      send(res, 500, { error: err.message });
    }
  });
}

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);

    if (urlPath === "/__editor") return send(res, 200, { ok: true });
    if (urlPath === "/__save" && req.method === "POST") {
      // Only accept saves from pages served by this same server.
      const origin = req.headers.origin || "";
      if (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return send(res, 403, { error: "Forbidden" });
      }
      return handleSave(req, res);
    }

    const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    const filePath = path.join(ROOT, rel);
    if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) return send(res, 403, "Forbidden", "text/plain");
    fs.readFile(filePath, (err, body) => {
      if (err) return send(res, 404, "Not found", "text/plain");
      send(res, 200, body, TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream");
    });
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Jolly Learners editor running at http://localhost:${PORT}/`);
  })
  .on("error", (err) => {
    if (err.code === "EADDRINUSE") console.log(`Already running on port ${PORT}.`);
    else console.error(err);
  });
