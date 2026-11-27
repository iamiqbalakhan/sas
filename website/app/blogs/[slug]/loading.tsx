export default function BlogDetailLoading() {
  return (
    <main className="bg-white">
      <article className="mx-auto max-w-5xl px-6 py-14 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-4xl animate-pulse">
          {/* Meta */}
          <div className="flex items-center gap-3">
            <div className="h-4 w-20 rounded bg-gray-200" />
            <div className="h-3 w-3 rounded-full bg-gray-200" />
            <div className="h-4 w-28 rounded bg-gray-200" />
            <div className="h-3 w-3 rounded-full bg-gray-200" />
            <div className="h-4 w-32 rounded bg-gray-200" />
          </div>

          {/* Title */}
          <div className="mt-7 space-y-3">
            <div className="h-12 w-full rounded-lg bg-gray-200 sm:h-14" />
            <div className="h-12 w-4/5 rounded-lg bg-gray-200 sm:h-14" />
          </div>

          {/* Excerpt */}
          <div className="mt-7 max-w-3xl space-y-3">
            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-11/12 rounded bg-gray-100" />
            <div className="h-5 w-4/5 rounded bg-gray-100" />
          </div>

          {/* Featured image */}
          <div className="mt-10 aspect-[16/8] w-full rounded-3xl bg-gray-200" />

          {/* Content */}
          <div className="mt-12 space-y-5">
            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-11/12 rounded bg-gray-100" />
            <div className="h-5 w-4/5 rounded bg-gray-100" />

            <div className="h-8 w-2/5 rounded-lg bg-gray-200" />

            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-10/12 rounded bg-gray-100" />

            {/* Fake table */}
            <div className="mt-8 overflow-hidden rounded-xl border border-gray-200">
              <div className="grid grid-cols-2">
                <div className="h-14 border-b border-r border-gray-200 bg-gray-100" />
                <div className="h-14 border-b border-gray-200 bg-gray-100" />

                <div className="h-20 border-b border-r border-gray-200 bg-gray-50" />
                <div className="h-20 border-b border-gray-200 bg-gray-50" />

                <div className="h-20 border-r border-gray-200 bg-gray-50" />
                <div className="h-20 bg-gray-50" />
              </div>
            </div>

            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-11/12 rounded bg-gray-100" />
            <div className="h-5 w-3/4 rounded bg-gray-100" />

            <div className="h-8 w-1/3 rounded-lg bg-gray-200" />

            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-5 w-5/6 rounded bg-gray-100" />
          </div>
        </div>
      </article>

      {/* Related blogs skeleton */}
      <section className="border-t border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="animate-pulse">
            <div className="h-4 w-32 rounded bg-gray-200" />

            <div className="mt-4 h-10 w-64 rounded-lg bg-gray-200" />

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
                >
                  <div className="aspect-[16/10] bg-gray-200" />

                  <div className="space-y-4 p-6">
                    <div className="h-3 w-24 rounded bg-gray-200" />

                    <div className="h-6 w-full rounded bg-gray-200" />

                    <div className="h-6 w-4/5 rounded bg-gray-200" />

                    <div className="space-y-2">
                      <div className="h-4 w-full rounded bg-gray-100" />
                      <div className="h-4 w-5/6 rounded bg-gray-100" />
                    </div>

                    <div className="h-4 w-28 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
