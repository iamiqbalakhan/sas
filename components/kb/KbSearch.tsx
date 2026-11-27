export default function KbSearch({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/knowledge-base" method="get" role="search" className="flex w-full max-w-2xl gap-2">
      <label htmlFor="kb-search" className="sr-only">Search the knowledge base</label>
      <input
        id="kb-search"
        name="search"
        defaultValue={defaultValue}
        placeholder="Search a question, e.g. fasting before a blood test"
        className="w-full rounded-full border border-sage bg-white px-5 py-3 text-ink shadow-sm outline-none focus:border-gold"
      />
      <button className="rounded-full bg-gold px-6 py-3 font-semibold text-teal-dark hover:bg-gold-light">Search</button>
    </form>
  );
}
