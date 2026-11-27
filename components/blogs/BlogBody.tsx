import type { BlogBlock } from "@/lib/blogs";

export default function BlogBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="mt-10 flex flex-col gap-10">
      {blocks.map((block, i) => {
        if (block.type === "paragraph") {
          return (
            <p key={i} className="leading-relaxed text-[var(--text-body)]">
              {block.text}
            </p>
          );
        }

        if (block.type === "heading") {
          return (
            <h2
              key={i}
              className="font-display text-2xl text-[var(--text-primary)]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === "factGrid") {
          return (
            <div key={i} className="grid gap-4 sm:grid-cols-3">
              {block.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[var(--ba-line)] bg-white p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          );
        }

        if (block.type === "categoryList") {
          return (
            <div key={i} className="grid gap-5 sm:grid-cols-2">
              {block.categories.map((cat) => (
                <div
                  key={cat.title}
                  className="rounded-2xl border border-[var(--ba-line)] bg-white p-6"
                >
                  <h3 className="font-semibold text-[var(--text-primary)]">
                    {cat.title}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {cat.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-relaxed text-[var(--text-body)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          );
        }

        if (block.type === "compareGrid") {
          return (
            <div key={i} className="grid gap-5 sm:grid-cols-2">
              {block.columns.map((col) => (
                <div
                  key={col.title}
                  className="rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)] p-6"
                >
                  <h3 className="font-semibold text-[var(--ba-navy-deep)]">
                    {col.title}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {col.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-relaxed text-[var(--text-body)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ba-navy-deep)]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          );
        }

        if (block.type === "steps") {
          return (
            <div key={i} className="flex flex-col gap-4">
              {block.items.map((step, idx) => (
                <div
                  key={step.title}
                  className="flex gap-4 rounded-2xl border border-[var(--ba-line)] bg-white p-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ba-navy-deep)] text-sm font-semibold text-[var(--text-white)]">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-[var(--text-primary)]">
                      {step.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-body)]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          );
        }

        if (block.type === "cta") {
          return (
            <div
              key={i}
              className="rounded-[24px] bg-[var(--ba-navy-deep)] p-8 text-[var(--text-white)]"
            >
              <h3 className="font-display text-xl">{block.heading}</h3>
              <div className="mt-4 grid gap-2 text-sm text-[var(--text-white)]/85">
                <p>
                  Phone / WhatsApp:{" "}
                  <a href={`tel:${block.phone.replace(/\s/g, "")}`} className="focus-ring font-semibold underline">
                    {block.phone}
                  </a>
                </p>
                <p>Website: {block.website}</p>
                <p>Address: {block.address}</p>
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}