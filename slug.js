// Turns a piece title into a web address, e.g.
// "F/W16 RICK OWENS MASTODON" -> "fw16-rick-owens-mastodon"
// Used by the home page and by build.js, so both always agree.
function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’\/.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// One unique address per piece that has a photo (adds -2, -3 if two titles match).
function pieceSlugs(pieces) {
  const used = {}, out = {};
  for (const p of pieces) {
    if (!p.image) continue;
    let base = slugify(p.title) || slugify(p.id) || "piece";
    let s = base, n = 2;
    while (used[s]) s = base + "-" + n++;
    used[s] = true;
    out[p.id] = s;
  }
  return out;
}

if (typeof module !== "undefined") module.exports = { slugify, pieceSlugs };
