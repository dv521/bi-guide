import { getCollection } from "astro:content";

export const siteOrigin = import.meta.env.SITE ?? "https://dv521.github.io";
export const basePath = import.meta.env.BASE_URL;

export function articleUrl(slug: string) {
  return new URL(`${basePath}${slug}/`, siteOrigin).href;
}

export function pageUrl(path = "") {
  return new URL(`${basePath}${path}`, siteOrigin).href;
}

export async function getPublishedArticles() {
  const articles = await getCollection("articles");
  return articles
    .filter((article) => !article.data.draft)
    .sort((a, b) => a.data.order - b.data.order);
}

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
