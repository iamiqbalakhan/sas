import Link from "next/link";

export default function KbHero({ title, intro, crumbs }: { title: string; intro?: string | null; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="bg-teal text-white">
      <div className="mx-auto max-w-5xl px-6 py-14 lg:px-10 lg:py-20">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-white/70">
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {c.href ? <Link href={c.href} className="hover:text-gold-light">{c.label}</Link> : <span className="text-white">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="font-display text-3xl leading-tight md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-white/80">{intro}</p>}
      </div>
    </section>
  );
}
