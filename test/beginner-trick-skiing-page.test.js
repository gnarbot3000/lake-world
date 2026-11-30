const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("/beginner-trick-skiing is a complete guide page", () => {
  const html = read("beginner-trick-skiing.html");
  assert.equal((html.match(/<script src="\/js\/ga\.js"><\/script>/g) || []).length, 1);
  assert.match(html, /<link rel="canonical" href="https:\/\/lake\.world\/beginner-trick-skiing">/);
  assert.match(html, /og:url" content="https:\/\/lake\.world\/beginner-trick-skiing"/);
  for (const p of ["/trick-ski-log", "/trick-ski-point-values"]) assert.match(html, new RegExp('href="' + p + '"'));
  assert.match(html, /class="cta-btn" href="\/trick-ski-log"/);
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
});

test("every point value comes from the same IWWF chart the calculator uses", () => {
  const ctx = {};
  vm.runInNewContext(read("js/trick-chart.js"), ctx);
  const html = read("beginner-trick-skiing.html");
  const v = (b, r) => (b == null ? "–" : r == null ? String(b) : b + " / R " + r);
  const rows = [...html.matchAll(/<tr data-code="([^"]+)"><td>[^<]+<\/td><td>[^<]+<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
  assert.equal(rows.length, 6);
  for (const [, code, shown, two, one] of rows) {
    const r = ctx.LakeTricks.byCode[code];
    assert.ok(r, code);
    assert.equal(shown, code);
    assert.deepEqual([two, one], [v(r[3], r[4]), v(r[5], r[6])], code);
  }
  const s = ctx.LakeTricks.byCode;
  assert.match(html, new RegExp("= " + (s.S[3] + s.S[4] + s.B[3] + s.F[3]) + "\\.</p>"));
});

test("the point values page and sitemap link to it", () => {
  assert.match(read("trick-ski-point-values.html"), /href="\/beginner-trick-skiing"/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/lake\.world\/beginner-trick-skiing<\/loc>/);
});
