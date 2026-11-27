import Link from "next/link";
import type { KbArticleSummary } from "@/lib/kb";

// Each question shows its short answer right away (good for readers, Google and AI answers), with a link to the full article.
export default function KbAnswerList({ items }: { items: KbArticleSummary[] }) {
  return (
    <div className="divide-y divide-sage rounded-card border border-sage bg-white">
      {items.map((a) => (
        <details key={a.id} className="group p-5 open:bg-cream/60">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-teal">
            <h3 className="text-base md:text-lg">{a.question}</h3>
            <span className="mt-1 text-gold transition group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-gray-700">{a.answer}</p>
          {a.url && (
            <Link href={a.url} className="mt-3 inline-block text-sm font-semibold text-gold-dark hover:underline">
              Read the full answer →
            </Link>
          )}
        </details>
      ))}
    </div>
  );
}
