import { notFound } from "next/navigation";
import Image from "next/image";
import JsonLd, { breadcrumbSchema } from "@/components/seo/JsonLd";
import { cmsGet, stripHtml, type Seo } from "@/lib/cms";
import { buildMetadata } from "@/lib/seo";

// Pages created in Admin → Website → Pages (privacy policy, area landing pages...), served at /<slug>.
export const revalidate = 300;

type CmsPage = { title: string; slug: string; subtitle: string | null; heroImage: string | null; content: string | null; seo: Seo; updatedAt: string };

const getPage = (slug: string) => cmsGet<CmsPage>(`/pages/${encodeURIComponent(slug)}`);

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const page = await getPage(params.slug);
  if (!page) return {};
  return buildMetadata({ path: `/${page.slug}`, title: page.title, description: page.subtitle || stripHtml(page.content, 160), image: page.heroImage, seo: page.seo });
}

export default async function CmsPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const page = await getPage(params.slug);
  if (!page) notFound();

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}` }])} />
      <section className="bg-teal text-white">
        <div className="mx-auto max-w-4xl px-6 py-14 lg:px-10 lg:py-20">
          <h1 className="font-display text-3xl md:text-5xl">{page.title}</h1>
          {page.subtitle && <p className="mt-4 text-lg text-white/80">{page.subtitle}</p>}
        </div>
      </section>
      <article className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
        {page.heroImage && (
          <div className="relative mb-10 aspect-[16/7] overflow-hidden rounded-card">
            <Image src={page.heroImage} alt={page.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 900px" />
          </div>
        )}
        {page.content && <div className="blog-content" dangerouslySetInnerHTML={{ __html: page.content }} />}
      </article>
    </>
  );
}
