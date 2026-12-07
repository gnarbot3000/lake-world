const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("/how-to-ski-a-slalom-course is a complete guide page", () => {
  const html = read("how-to-ski-a-slalom-course.html");
  assert.equal((html.match(/<script src="\/js\/ga\.js"><\/script>/g) || []).length, 1);
  assert.match(html, /<link rel="canonical" href="https:\/\/lake\.world\/how-to-ski-a-slalom-course">/);
  assert.match(html, /og:url" content="https:\/\/lake\.world\/how-to-ski-a-slalom-course"/);
  for (const p of ["/slalom-course-dimensions", "/water-ski-rope-lengths", "/slalom-pass-log"]) assert.match(html, new RegExp('href="' + p + '"'));
  assert.match(html, /class="cta-btn" href="\/slalom-pass-log"/);
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
  assert.doesNotMatch(html, /pages\.dev/);
});

test("the course dimensions page and sitemap link to it", () => {
  assert.match(read("slalom-course-dimensions.html"), /href="\/how-to-ski-a-slalom-course"/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/lake\.world\/how-to-ski-a-slalom-course<\/loc>/);
});
