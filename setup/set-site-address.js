// Sets the website's public address in every page's link-preview tags,
// and rewrites sitemap.xml and robots.txt. Run it from the website folder
// whenever the address changes (e.g. after adding your own domain):
//   node setup/set-site-address.js . https://jollylearnerssg.github.io/
// (Keep the slash at the end.) Safe to run again: it replaces its own tags.
const fs = require("fs"), path = require("path");
const [dir, BASE] = process.argv.slice(2);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const pages = fs.readdirSync(dir).filter((f) => f.endsWith(".html"));
const urls = [];
for (const f of pages) {
  const file = path.join(dir, f);
  let h = fs.readFileSync(file, "utf8");
  h = h.replace(/\n  <!-- share -->[\s\S]*?<!-- \/share -->/, "");
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const url = BASE + (f === "index.html" ? "" : f);
  urls.push(url);
  const tags = `
  <!-- share -->
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Jolly Learners">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${BASE}images/share.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <!-- /share -->`;
  h = h.replace(/(<meta name="description" content="[^"]*">)/, `$1${tags}`);
  fs.writeFileSync(file, h);
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.sort().map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n") + `\n</urlset>\n`);
fs.writeFileSync(path.join(dir, "robots.txt"), `User-agent: *\nDisallow: /backups/\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(pages.length, "pages tagged");
