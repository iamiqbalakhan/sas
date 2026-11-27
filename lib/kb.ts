import { cmsGet, type Seo } from "./cms";

export type KbCategory = { id: number; name: string; slug: string; description: string | null; icon: string | null; articleCount: number | null; seo: Seo };
export type KbArticleSummary = { id: string; question: string; slug: string; answer: string; category: { name: string; slug: string } | null; url: string | null; updatedAt: string };
export type KbArticle = KbArticleSummary & { body: string | null; relatedService: string | null; publishedAt: string | null; seo: Seo; related: KbArticleSummary[] };

export const getKbIndex = (search?: string) =>
  cmsGet<{ categories: KbCategory[]; results?: KbArticleSummary[] }>(`/knowledge-base${search ? `?search=${encodeURIComponent(search)}` : ""}`, search ? 0 : 300);

export const getKbCategory = (slug: string) =>
  cmsGet<KbCategory & { articles: KbArticleSummary[] }>(`/knowledge-base/${encodeURIComponent(slug)}`);

export const getKbArticle = (category: string, slug: string) =>
  cmsGet<KbArticle>(`/knowledge-base/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`);
