import type { APIRoute } from "astro";
import {
  articleUrl,
  escapeXml,
  getPublishedArticles,
  pageUrl,
} from "../lib/site";

export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();
  const items = [...articles].reverse();
  const latestUpdate = articles.at(-1)?.data.updated ?? "2026-12-08";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Power BI 零基础教程</title>
    <link>${escapeXml(pageUrl())}</link>
    <description>一份冷静、克制的 Power BI 中文数据分析入门教程。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date(`${latestUpdate}T00:00:00+08:00`).toUTCString()}</lastBuildDate>
${items
  .map(
    (article) => `    <item>
      <title>${escapeXml(article.data.title)}</title>
      <link>${escapeXml(articleUrl(article.data.slug))}</link>
      <guid isPermaLink="true">${escapeXml(articleUrl(article.data.slug))}</guid>
      <description>${escapeXml(article.data.summary)}</description>
      <category>${escapeXml(article.data.category)}</category>
      <pubDate>${new Date(`${article.data.updated}T00:00:00+08:00`).toUTCString()}</pubDate>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
