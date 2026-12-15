const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function read(file) {
  return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

function compile(file, imports = {}) {
  const exports = {};
  const { outputText } = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  new Function("exports", "require", outputText)(exports, id => imports[id]);
  return exports;
}

test("sitemap and public metadata agree on unique production URLs", () => {
  const seo = compile("lib/public-seo.ts");
  const sitemap = compile("app/sitemap.ts", { "@/lib/public-seo": seo }).default();
  const titles = new Set();
  const descriptions = new Set();
  const routes = new Set();
  for (const { url } of sitemap) {
    const route = new URL(url).pathname;
    assert.equal(url, "https://www.umprompt.com" + route);
    const metadata = seo.publicMetadata(route);
    assert.equal(metadata.alternates.canonical, url);
    assert.equal(metadata.openGraph.url, url);
    assert.ok(metadata.title && metadata.description);
    const dir = route === "/" ? "app" : "app" + route;
    const file = ["/developers.html", "/plan"].includes(route) ? "layout" : "page";
    assert.ok(read(dir + "/" + file + ".tsx").includes('publicMetadata("' + route + '")'));
    routes.add(route);
    titles.add(metadata.title);
    descriptions.add(metadata.description);
  }
  for (const set of [routes, titles, descriptions]) assert.equal(set.size, sitemap.length);
  for (const route of ["/", "/plan", "/help", "/developers.html", "/write-a-message"]) assert.ok(routes.has(route));
  assert.ok(!routes.has("/login"));
  assert.match(read("app/login/page.tsx"), /index:\s*false/);
});
