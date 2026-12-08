import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import test from "node:test";

const pages = [
  "dist/index.html",
  "dist/excel-vs-bi/index.html",
  "dist/merged-cells/index.html",
  "dist/date-as-text/index.html",
  "dist/about/index.html",
  "dist/404.html",
];
const cssFiles = (await readdir("dist/_astro")).filter((file) =>
  file.endsWith(".css"),
);
const cssPath = `dist/_astro/${cssFiles[0]}`;

test("P1 routes are static HTML", async () => {
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    assert.match(html, /^<!DOCTYPE html>/i);
    assert.match(html, /<html lang="zh-CN">/);
  }
});

test("every root-relative link stays under /bi-guide", async () => {
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);

    for (const href of hrefs) {
      if (
        href.startsWith("#") ||
        href.startsWith("http://") ||
        href.startsWith("https://")
      ) {
        continue;
      }

      assert.ok(
        href === "/bi-guide" || href.startsWith("/bi-guide/"),
        `${page} contains a link outside /bi-guide: ${href}`,
      );
    }
  }
});

test("pages do not load external assets", async () => {
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    assert.doesNotMatch(html, /<(?:script|img)[^>]+src="https?:\/\//i);
    assert.doesNotMatch(
      html,
      /<link(?![^>]*rel="canonical")[^>]+href="https?:\/\//i,
    );
  }

  const css = await readFile(cssPath, "utf8");
  assert.doesNotMatch(css, /url\(\s*["']?https?:\/\//i);
});

test("HTML plus shared CSS stays below 120KB", async () => {
  const cssSize = (await stat(cssPath)).size;

  for (const page of pages) {
    const htmlSize = (await stat(page)).size;
    assert.ok(htmlSize + cssSize < 120 * 1024, `${page} exceeds 120KB`);
  }
});

test("P1 screenshots exist", async () => {
  const screenshots = [
    "out-shots/home-mobile-375.png",
    "out-shots/home-desktop-1280.png",
    "out-shots/article-mobile-375.png",
    "out-shots/article-desktop-1280.png",
  ];

  for (const screenshot of screenshots) {
    const png = await readFile(screenshot);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  }
});
