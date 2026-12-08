/* Перевірки всього сайту перед деплоєм: сторінки, SEO/Open Graph, локальні файли, data.json, секрети.
   Запуск: npm test. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const pages = [
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")),
  ...fs.readdirSync(path.join(ROOT, "en")).filter((f) => f.endsWith(".html")).map((f) => `en/${f}`),
];

test("сайт має щонайменше 4 сторінки кожною мовою", () => {
  assert.ok(pages.filter((p) => !p.startsWith("en/")).length >= 4);
  assert.ok(pages.filter((p) => p.startsWith("en/")).length >= 4);
});

for (const page of pages) {
  test(`${page}: HTML5-каркас, SEO і Open Graph`, () => {
    const html = read(page);
    // assert.ok замість assert.match: при помилці друкується лише назва перевірки, а не вся сторінка
    const has = (re, what) => assert.ok(re.test(html), `${page}: ${what}`);
    has(/^<!DOCTYPE html>/i, "doctype");
    has(/<html lang="(uk|en)"/, "lang");
    has(/<meta charset="utf-8">/i, "charset");
    has(/<meta\s+name="viewport"/, "viewport");
    has(/<title>[^<]{5,}<\/title>/, "title");
    has(/<meta\s+name="description"\s+content="[^"]{20,}"/, "description");
    has(/<link\s+rel="canonical"\s+href="https:\/\//, "canonical");
    for (const prop of ["og:title", "og:description", "og:image", "og:url", "og:type"]) {
      has(new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`), prop);
    }
    has(/<meta\s+name="twitter:card"/, "twitter:card");
    has(/<main\b/, "<main>");
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: рівно один h1`);
    has(/_vercel\/insights\/script\.js/, "Vercel Analytics");
  });

  test(`${page}: локальні файли (src/href) існують`, () => {
    const html = read(page).replace(/<!--[\s\S]*?-->/g, "");
    const dir = path.dirname(page);
    const refs = [...html.matchAll(/\s(?:src|href)="([^"#?]+)(?:[?#][^"]*)?"/g)].map((m) => m[1]);
    const local = refs.filter((ref) => !/^(https?:|mailto:|tel:|data:|\/_vercel\/|javascript:)/.test(ref) && ref !== "/");
    const missing = local.filter((ref) => !fs.existsSync(path.join(ROOT, dir, ref)));
    assert.deepEqual(missing, [], `немає файлів: ${missing.join(", ")}`);
  });
}

test("data.json: валідний JSON, кожен відгук має uk і en", () => {
  const data = JSON.parse(read("data.json"));
  assert.ok(Array.isArray(data.reviews) && data.reviews.length > 0);
  for (const r of data.reviews) {
    assert.ok(Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5, `${r.id}: rating`);
    assert.ok(Number.isFinite(r.protectedUsdt), `${r.id}: protectedUsdt`);
    for (const lang of ["uk", "en"]) {
      for (const key of ["name", "role", "text"]) {
        assert.ok(typeof r[lang]?.[key] === "string" && r[lang][key].trim(), `${r.id}.${lang}.${key}`);
      }
    }
  }
});

test("тема: Tailwind darkMode налаштовано, у розмітці є dark: варіанти", () => {
  const config = require("../tailwind.config.js");
  assert.ok(config.darkMode, "darkMode у tailwind.config.js");
  assert.match(read("index.html"), /\bdark:[a-z]/);
  assert.match(read("js/theme.js"), /localStorage\.setItem/);
});

// Секрети не мають потрапляти в клієнтський код: усе з цих файлів бачить будь-хто в DevTools
test("у клієнтському коді немає секретних ключів", () => {
  const files = [...pages, "data.json", ...fs.readdirSync(path.join(ROOT, "js")).map((f) => `js/${f}`)];
  const SECRET_PATTERNS = [
    /AKIA[0-9A-Z]{16}/, // AWS access key
    /AIza[0-9A-Za-z_-]{35}/, // Google API key
    /\bsk-[A-Za-z0-9_-]{20,}/, // OpenAI / Stripe secret key
    /\bgh[pousr]_[A-Za-z0-9]{30,}/, // GitHub token
    /xox[abpr]-[A-Za-z0-9-]{10,}/, // Slack token
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /(api[_-]?key|secret|token|password)\s*[:=]\s*["'][A-Za-z0-9_\-]{12,}["']/i,
  ];
  const leaks = [];
  for (const file of files) {
    const text = read(file);
    for (const pattern of SECRET_PATTERNS) if (pattern.test(text)) leaks.push(`${file}: ${pattern}`);
  }
  assert.deepEqual(leaks, []);
});
