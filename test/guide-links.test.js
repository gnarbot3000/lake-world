const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const GUIDES = [
  "slalom-pass-log", "slalom-score-calculator", "water-ski-rope-lengths", "slalom-course-dimensions",
  "how-to-log-a-slalom-set", "trick-ski-log", "trick-ski-point-values", "water-ski-club-board",
];
function moreList(slug) {
  const html = fs.readFileSync(path.join(root, slug + ".html"), "utf8");
  const m = html.match(/<nav class="g-more"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(m, slug + " has a More guides nav");
  return [...m[1].matchAll(/href="\/([a-z-]+)"/g)].map((x) => x[1]);
}

test("every guide's More list links every other guide once and never itself", () => {
  for (const slug of GUIDES) {
    const links = moreList(slug);
    assert.deepEqual([...links].sort(), GUIDES.filter((g) => g !== slug).sort(), slug);
  }
});
test("every guide in the More lists is in the sitemap", () => {
  const sm = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  for (const slug of GUIDES) assert.match(sm, new RegExp("<loc>https://lake.world/" + slug + "</loc>"));
});
test("guide pages still load GA once", () => {
  for (const slug of GUIDES) {
    const html = fs.readFileSync(path.join(root, slug + ".html"), "utf8");
    assert.equal((html.match(/js\/ga\.js/g) || []).length, 1, slug);
  }
});
