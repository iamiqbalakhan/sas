import Link from "next/link";
import KbHero from "@/components/kb/KbHero";
import KbSearch from "@/components/kb/KbSearch";
import KbAnswerList from "@/components/kb/KbAnswerList";
import { getKbIndex } from "@/lib/kb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({
    path: "/knowledge-base",
    title: "Home Healthcare Knowledge Base & FAQs",
    description: "Answers from DHA-licensed doctors and nurses about lab tests at home, IV therapy, home nursing, booking and costs in Dubai.",
  });
}

export default async function KnowledgeBasePage(props: { searchParams: Promise<{ search?: string }> }) {
  const searchParams = await props.searchParams;
  const search = searchParams?.search?.trim() || "";
  const data = await getKbIndex(search || undefined);
  const categories = data?.categories ?? [];

  return (
    <>
      <KbHero
        title="Knowledge Base"
        intro="Clear answers about home healthcare in Dubai: lab tests, IV therapy, doctor and nurse visits, booking and payments."
        crumbs={[{ label: "Home", href: "/" }, { label: "Knowledge Base" }]}
      />
      <section className="bg-cream">
        <div className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
          <KbSearch defaultValue={search} />

          {search && (
            <div className="mt-10">
              <h2 className="mb-4 font-display text-2xl text-teal">
                {data?.results?.length ? `Results for “${search}”` : `No answers found for “${search}”`}
              </h2>
              {data?.results?.length ? <KbAnswerList items={data.results} /> : (
                <p className="text-gray-600">Try other words, or <Link href="/contact" className="font-semibold text-teal underline">ask our team</Link>.</p>
              )}
            </div>
          )}

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/knowledge-base/${c.slug}`} className="group rounded-card border border-sage bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-soft">
                <h2 className="font-display text-xl text-teal group-hover:text-teal-light">{c.name}</h2>
                {c.description && <p className="mt-2 text-sm text-gray-600">{c.description}</p>}
                <p className="mt-4 text-sm font-semibold text-gold-dark">{c.articleCount} {c.articleCount === 1 ? "answer" : "answers"} →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
