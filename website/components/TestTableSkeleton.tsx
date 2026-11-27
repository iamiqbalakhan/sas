interface Props {
  rows?: number;
}

export default function TestTableSkeleton({ rows = 8 }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--ba-line)] bg-white">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--ba-line)] bg-[var(--ba-cream)]">
            <th className="w-12 px-5 py-3.5"></th>
            <th className="px-2 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Test Name
            </th>
            <th className="hidden px-2 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] lg:table-cell">
              Details
            </th>
            <th className="px-2 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Price
            </th>
            <th className="w-16 px-5 py-3.5"></th>
          </tr>
        </thead>

        <tbody>
          {Array.from({ length: rows }).map((_, index) => (
            <tr
              key={index}
              className="border-b border-[var(--ba-line)] last:border-b-0"
            >
              <td className="px-5 py-4">
                <div className="h-5 w-5 animate-pulse rounded border border-gray-200 bg-gray-100" />
              </td>

              <td className="px-2 py-4">
                <div className="mb-2 h-4 w-64 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-40 animate-pulse rounded bg-gray-100 lg:hidden" />
              </td>

              <td className="hidden px-2 py-4 lg:table-cell">
                <div className="mb-2 h-3 w-full animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100" />
              </td>

              <td className="px-2 py-4">
                <div className="ml-auto h-4 w-20 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 ml-auto h-3 w-12 animate-pulse rounded bg-gray-100" />
              </td>

              <td className="px-5 py-4">
                <div className="ml-auto h-8 w-8 animate-pulse rounded-md bg-gray-200" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
