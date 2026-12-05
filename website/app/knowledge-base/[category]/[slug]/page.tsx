import Link from "next/link";
import { notFound } from "next/navigation";
import KbHero from "@/components/kb/KbHero";
import JsonLd, { breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { absoluteUrl, getSite } from "@/lib/cms";
import { getKbArticle } from "@/lib/kb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

type Params = { params: Promise<{ category: string; slug: string }> };

export async function generateMetadata(props: Params) {
  const params = await props.params;
  const a = await getKbArticle(params.category, params.slug);
  if (!a) return { title: "Knowledge Base" };
  return buildMetadata({
    path: a.url ?? `/knowledge-base/${params.category}/${params.slug}`,
    title: a.question,
    description: a.answer.slice(0, 160),
    seo: a.seo,
    type: "article",
    publishedTime: a.publishedAt,
    modifiedTime: a.updatedAt,
  });
}

export default async function KbArticlePage(props: Params) {
  const params = await props.params;
  const a = await getKbArticle(params.category, params.slug);
  if (!a || !a.category) notFound();
  const site = await getSite();
  const url = `/knowledge-base/${a.category.slug}/${a.slug}`;

  return (
    <>
      <JsonLd data={[
        faqSchema([{ question: a.question, answer: a.answer }]),
        {
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: a.question,
          url: absoluteUrl(url),
          lastReviewed: a.updatedAt?.slice(0, 10),
          publisher: { "@id": `${site.seo.siteUrl}/#organization` },
          about: { "@type": "MedicalSpecialty", name: "Home healthcare" },
        },
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Knowledge Base", path: "/knowledge-base" },
          { name: a.category.name, path: `/knowledge-base/${a.category.slug}` },
          { name: a.question, path: url },
        ]),
      ]} />
      <KbHero
        title={a.question}
        crumbs={[{ label: "Home", href: "/" }, { label: "Knowledge Base", href: "/knowledge-base" }, { label: a.category.name, href: `/knowledge-base/${a.category.slug}` }, { label: "Answer" }]}
      />
      <section className="bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 lg:grid-cols-[1fr_280px] lg:px-10">
          <article>
            <div className="rounded-card border-l-4 border-gold bg-cream p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">Short answer</p>
              <p className="mt-2 whitespace-pre-line text-lg text-ink">{a.answer}</p>
            </div>
            {a.body && <div className="blog-content mt-10" dangerouslySetInnerHTML={{ __html: a.body }} />}
            <p className="mt-10 text-sm text-gray-500">
              Last updated {new Date(a.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. This information is general guidance; for medical advice, speak to one of our DHA-licensed doctors.
            </p>
          </article>
          <aside className="space-y-6">
            <div className="rounded-card bg-teal p-6 text-white">
              <p className="font-display text-xl">Need care at home?</p>
              <p className="mt-2 text-sm text-white/80">DHA-licensed doctors and nurses, usually with you in 30 minutes.</p>
              <Link href={a.relatedService ? `/services/${a.relatedService}` : "/book-appointment"} className="mt-4 inline-block rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-teal-dark hover:bg-gold-light">
                {a.relatedService ? "See this service" : "Book an appointment"}
              </Link>
            </div>
            {a.related.length > 0 && (
              <div>
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-gold-dark">Related questions</p>
                <ul className="space-y-3">
                  {a.related.map((r) => (
                    <li key={r.id}><Link href={r.url ?? "#"} className="text-teal hover:underline">{r.question}</Link></li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
