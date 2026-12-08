import type { APIRoute } from "astro";
import { getPublishedArticles } from "../lib/site";

/** 构建时生成全站检索索引：标题 + 摘要 + 正文纯文本。 */
export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();

  const payload = articles.map((article) => {
    const body = (article.body ?? "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/[*_>`|-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1200);

    return {
      t: article.data.title.replace(/^\d+\s+/, ""),
      s: article.data.slug,
      c: article.data.category,
      o: article.data.order,
      m: article.data.summary,
      b: body,
    };
  });

  return new Response(JSON.stringify(payload), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
};
