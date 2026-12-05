import { notFound } from "next/navigation";
import KbHero from "@/components/kb/KbHero";
import KbSearch from "@/components/kb/KbSearch";
import KbAnswerList from "@/components/kb/KbAnswerList";
import JsonLd, { breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { getKbCategory } from "@/lib/kb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata(props: { params: Promise<{ category: string }> }) {
  const params = await props.params;
  const cat = await getKbCategory(params.category);
  if (!cat) return { title: "Knowledge Base" };
  return buildMetadata({
    path: `/knowledge-base/${cat.slug}`,
    title: `${cat.name}: Questions & Answers`,
    description: cat.description,
    seo: cat.seo,
  });
}

export default async function KbCategoryPage(props: { params: Promise<{ category: string }> }) {
  const params = await props.params;
  const cat = await getKbCategory(params.category);
  if (!cat) notFound();

  return (
    <>
      <JsonLd data={[
        faqSchema(cat.articles),
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Knowledge Base", path: "/knowledge-base" }, { name: cat.name, path: `/knowledge-base/${cat.slug}` }]),
      ]} />
      <KbHero title={cat.name} intro={cat.description} crumbs={[{ label: "Home", href: "/" }, { label: "Knowledge Base", href: "/knowledge-base" }, { label: cat.name }]} />
      <section className="bg-cream">
        <div className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
          <KbSearch />
          <div className="mt-10"><KbAnswerList items={cat.articles} /></div>
        </div>
      </section>
    </>
  );
}
