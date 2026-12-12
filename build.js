// Creates one folder per piece (e.g. /fw16-rick-owens-mastodon-raw-selvedge-denim/)
// so each piece has a readable web address. Run after editing pieces.js:
//   node build.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = __dirname;
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "pieces.js"), "utf8") + "\nthis.SITE = SITE; this.PIECES = PIECES;", ctx);
const { pieceSlugs } = require("./slug.js");

// Stamp a fresh version on style/script links so browsers don't keep old copies.
const v = Date.now().toString(36);
for (const f of ["index.html", "piece-template.html", "piece.html"]) {
  const file = path.join(root, f);
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/\?v=[a-z0-9]+"/g, "?v=" + v + '"'));
}

const template = fs.readFileSync(path.join(root, "piece-template.html"), "utf8");
const listFile = path.join(root, ".generated-pages");
const old = fs.existsSync(listFile) ? fs.readFileSync(listFile, "utf8").split("\n").filter(Boolean) : [];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Picture used when a piece's link is shared: its square grid photo, else the full photo, else the FW00 card.
const SITE_URL = "https://fw00.ca/";
function previewImage(p) {
  if (p.image) {
    const thumb = "images/thumbs/" + path.basename(p.image);
    if (fs.existsSync(path.join(root, thumb))) return SITE_URL + thumb;
    if (fs.existsSync(path.join(root, p.image))) return SITE_URL + p.image.replace(/^\/+/, "");
  }
  return SITE_URL + "images/og-card.jpg";
}
const slugs = pieceSlugs(ctx.PIECES);
const made = [];

for (const p of ctx.PIECES) {
  const slug = slugs[p.id];
  if (!slug) continue;
  const html = template
    .replace(/{{TITLE}}/g, esc(p.title + " — " + ctx.SITE.title))
    .replace(/{{SLUG}}/g, esc(slug))
    .replace(/{{IMAGE}}/g, esc(previewImage(p)));
  fs.mkdirSync(path.join(root, slug), { recursive: true });
  fs.writeFileSync(path.join(root, slug, "index.html"), html);
  made.push(slug);
}

// Remove folders for pieces that were renamed or removed.
for (const s of old) {
  if (!made.includes(s) && /^[a-z0-9-]+$/.test(s)) {
    fs.rmSync(path.join(root, s), { recursive: true, force: true });
  }
}
fs.writeFileSync(listFile, made.join("\n") + "\n");
console.log("Pages:\n" + made.map(s => "  /" + s + "/").join("\n"));
