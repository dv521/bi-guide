import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import test from "node:test";

const articlePages = [
  { path: "dist/excel-vs-bi/index.html", title: "Power BI 和 Excel 到底差在哪" },
  { path: "dist/merged-cells/index.html", title: "合并单元格，是数据处理的毒" },
  { path: "dist/date-as-text/index.html", title: "日期变成文本，最坑的一步" },
];

const read = (path) => readFile(path, "utf8");

test("all three articles expose dataset metadata from frontmatter", async () => {
  const expected = new Map([
    ["dist/excel-vs-bi/index.html", ["字段 4", "坑 3", "难度 入门"]],
    ["dist/merged-cells/index.html", ["字段 5", "坑 3", "难度 入门"]],
    ["dist/date-as-text/index.html", ["字段 3", "坑 4", "难度 进阶"]],
  ]);

  for (const page of articlePages) {
    const html = await read(page.path);
    assert.match(html, /数据集信息/);
    for (const value of expected.get(page.path)) {
      assert.ok(html.includes(value), `${page.path} is missing ${value}`);
    }
  }
});

test("article order drives previous and next navigation", async () => {
  const first = await read("dist/excel-vs-bi/index.html");
  const middle = await read("dist/merged-cells/index.html");
  const last = await read("dist/date-as-text/index.html");

  assert.match(first, /上一篇[\s\S]*下一篇[\s\S]*合并单元格/);
  assert.match(middle, /上一篇[\s\S]*Power BI 和 Excel 到底差在哪/);
  assert.match(middle, /下一篇[\s\S]*日期变成文本/);
  assert.match(last, /上一篇[\s\S]*合并单元格/);
});

test("home page shows publication progress for every volume", async () => {
  const html = await read("dist/index.html");

  assert.match(html, /认知[\s\S]*1\s*\/\s*6/);
  assert.match(html, /清洗[\s\S]*2\s*\/\s*10/);
  assert.match(html, /建模[\s\S]*待更新/);
  assert.match(html, /可视化[\s\S]*待更新/);
  assert.match(html, /落地[\s\S]*待更新/);
});

test("SEO artifacts and the 404 page are generated", async () => {
  const article = await read("dist/excel-vs-bi/index.html");
  const sitemap = await read("dist/sitemap.xml");
  const rss = await read("dist/rss.xml");
  const notFound = await read("dist/404.html");

  assert.match(article, /property="og:title"/);
  assert.match(article, /property="og:description"/);
  assert.match(article, /property="og:type" content="article"/);
  assert.match(article, /property="og:url"/);
  assert.match(sitemap, /https:\/\/dv521\.github\.io\/bi-guide\//);
  assert.match(sitemap, /https:\/\/dv521\.github\.io\/bi-guide\/date-as-text\//);
  assert.match(rss, /<rss version="2\.0">/);
  assert.match(rss, /https:\/\/dv521\.github\.io\/bi-guide\/excel-vs-bi\//);
  assert.match(notFound, /404/);
  assert.match(notFound, /回到教程目录/);
});

test("analysis theme keeps one accent, tabular numbers and subtle grids", async () => {
  const cssFiles = (await readdir("dist/_astro")).filter((file) =>
    file.endsWith(".css"),
  );
  const css = (
    await Promise.all(cssFiles.map((file) => read(`dist/_astro/${file}`)))
  ).join("\n");

  assert.match(css, /font-variant-numeric:\s*tabular-nums/);
  assert.match(css, /\.catalog[\s\S]*background-image:\s*linear-gradient/);
  assert.match(css, /\.site-footer[\s\S]*background-image:\s*linear-gradient/);
  assert.match(css, /--color-grid-subtle:/);
  assert.doesNotMatch(css, /@keyframes/);
});

test("P2 screenshots are readable PNG files", async () => {
  const screenshots = [
    "out-shots/home-mobile-375.png",
    "out-shots/home-desktop-1280.png",
    "out-shots/article-mobile-375.png",
    "out-shots/article-desktop-1280.png",
  ];

  for (const screenshot of screenshots) {
    const png = await readFile(screenshot);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.ok((await stat(screenshot)).size > 10_000);
  }
});
