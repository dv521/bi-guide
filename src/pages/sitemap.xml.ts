import type { APIRoute } from "astro";
import { articleUrl, escapeXml, getPublishedArticles, pageUrl } from "../lib/site";
import { volumes } from "../lib/volumes";

export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();
  const latestUpdate = articles.at(-1)?.data.updated ?? "2026-12-08";
  const entries = [
    { loc: pageUrl(), lastmod: latestUpdate },
    { loc: pageUrl("about/"), lastmod: latestUpdate },
    { loc: pageUrl("search/"), lastmod: latestUpdate },
    ...volumes.map((volume) => ({ loc: pageUrl(`v/${volume.id}/`), lastmod: latestUpdate })),
    ...articles.map((article) => ({
      loc: articleUrl(article.data.slug),
      lastmod: article.data.updated,
    })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
