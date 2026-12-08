# Power BI 零基础教程站

Astro 纯静态教程站，内容来自 `content/*.md`。P2 已完成三篇文章接入、阅读导航、SEO 产物、404 页和分析数据集主题表达。

## 本地运行

```bash
npm install
npm test
npx serve dist -l 3000 -c ../serve.json
```

预览入口：`http://localhost:3000/bi-guide/`

重新生成截图时，先保持预览服务运行，再执行：

```bash
node scripts/capture-screenshots.mjs
```

截图输出到 `out-shots/`，包括首页和文章页的 375px、1280px 两个宽度。

## P2 已实现

- 接入 `excel-vs-bi`、`merged-cells`、`date-as-text` 三篇文章，按 `order` 生成上一篇 / 下一篇
- 文章标题下增加“数据集信息”：字段数、坑数、难度和更新日期，读取 `fields`、`pitfalls`、`level`、`updated`
- 首页五辑右侧显示发布进度：认知 `1/6`、清洗 `2/10`，其余辑显示“待更新”
- sticky 目录胶囊随滚动高亮当前章节
- 生成 `sitemap.xml`、`rss.xml`、每页 canonical 与 Open Graph 标签，并提供 `404.html`
- 目录、阅读导航、课程卡和页脚使用极淡坐标网格底纹
- 全站数字统一使用 `tabular-nums`，只保留青色单一强调色，无入场动画和霓虹渐变

## 验收状态

1. `npm run build`：通过，`dist/` 为纯静态产物。
2. 页面与 base 前缀：首页、三篇文章页、about 页和 404 页均已生成；内部链接统一带 `/bi-guide` 前缀。
3. 375px 移动端：首页和文章页均无页面级横向滚动，表格规则保留横向滑动。
4. 外部资源：页面不加载外部字体、图片、脚本或 CDN；canonical/OG 中的绝对 URL 仅为元数据。
5. 单页 HTML + 共享 CSS：小于 120KB；首页 HTML 约 8KB，共享 CSS 约 16KB。
6. `sitemap.xml` 与 `rss.xml`：均已生成，并通过 XML 格式检查。
7. 正文保真：三篇 Markdown 在 frontmatter 结束后的内容 SHA-256 修改前后完全一致。
8. 本地预览与截图：`npx serve dist` 预览通过，`out-shots/` 已重出 4 张截图。

自动化验收命令：

```bash
npm test
```

测试覆盖静态路由、base 前缀、外部资源、体积、文章数据集信息、上一篇 / 下一篇、首页进度、OG、sitemap、RSS、404、tabular-nums、网格与截图文件。
