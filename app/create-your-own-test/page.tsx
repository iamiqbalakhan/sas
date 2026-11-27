"use client";

import { useEffect, useState } from "react";
import {
  Search,
  X,
  ShieldCheck,
  Clock3,
  ClipboardList,
  Plus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  TestTube2,
  Filter,
} from "lucide-react";
import TestService from "@/services/test.service";
import TestTableSkeleton from "@/components/TestTableSkeleton";
import TestCartDrawer from "@/components/TestCartDrawer";
import Image from "next/image";

export default function CreateYourOwnTestPage() {
  const [loading, setLoading] = useState(true);
  const [testsLoading, setTestsLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [selectedTests, setSelectedTests] = useState<any[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [meta, setMeta] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    limit: 20,
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadTests();
  }, [page, selectedCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadTests();
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Close drawer automatically if the cart becomes empty
  useEffect(() => {
    if (selectedTests.length === 0) setDrawerOpen(false);
  }, [selectedTests.length]);

  async function loadCategories() {
    try {
      const data = await TestService.getCategories();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  }

  async function loadTests() {
    try {
      setTestsLoading(true);

      const res = await TestService.getTests({
        page,
        limit: 20,
        category: selectedCategory || undefined,
        search: search || undefined,
        sortBy: "name",
        sortOrder: "asc",
      });

      setTests(res.data);
      setMeta(res.meta);
    } finally {
      setTestsLoading(false);
    }
  }
  function toggleTest(test: any) {
    const exists = selectedTests.find((t) => t.id === test.id);
    if (exists) {
      setSelectedTests((prev) => prev.filter((t) => t.id !== test.id));
    } else {
      setSelectedTests((prev) => [...prev, test]);
    }
  }

  function removeTest(id: string) {
    setSelectedTests((prev) => prev.filter((t) => t.id !== id));
  }

  const totalAmount = selectedTests.reduce(
    (sum, item) => sum + Number(item.discountPrice),
    0,
  );

  const totalOriginal = selectedTests.reduce(
    (sum, item) => sum + Number(item.price),
    0,
  );

  const totalSavings = totalOriginal - totalAmount;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--ba-paper)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--ba-line)] border-t-[var(--ba-gold)]" />
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Loading tests...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--ba-paper)] text-[var(--text-primary)]">
      {/* ============ HEADER ============ */}

      <section className="relative overflow-hidden bg-[var(--ba-navy-deep)]">
        {/* Desktop Banner */}
        <div className="relative hidden h-[280px] w-full md:block lg:h-[300px]">
          <Image
            src="https://res.cloudinary.com/xci9qwsr/image/upload/v1790578509/bg-test-page.png"
            alt="Healthcare professional providing diagnostic blood testing"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/40" />

          {/* Stronger Left Gradient for Text Visibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#07172e]/95 via-[#07172e]/80 via-50% to-[#07172e]/10" />

          {/* Desktop Content */}
          <div className="relative z-10 mx-auto flex h-full max-w-6xl items-center px-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full border border-[var(--ba-gold)]/50 bg-black/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ba-gold)] backdrop-blur-sm">
                Personalised Diagnostics
              </span>

              <h1 className="mt-4 text-3xl font-bold leading-tight text-white lg:text-4xl">
                Create Your Own Test Package
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-white/90 lg:text-[15px]">
                Select individual lab tests to build a package tailored to your
                needs, with transparent pricing and no hidden costs.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-white">
                <div className="flex items-center gap-2 text-xs font-medium lg:text-sm">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--ba-gold)]" />
                  DHA Licensed Labs
                </div>

                <div className="flex items-center gap-2 text-xs font-medium lg:text-sm">
                  <Clock3 className="h-4 w-4 shrink-0 text-[var(--ba-gold)]" />
                  Report in 24 Hours
                </div>

                <div className="flex items-center gap-2 text-xs font-medium lg:text-sm">
                  <Check className="h-4 w-4 shrink-0 text-[var(--ba-gold)]" />
                  Free Home Collection
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Banner */}
        <div className="relative md:hidden">
          <div className="relative h-[180px] w-full">
            <Image
              src="https://res.cloudinary.com/xci9qwsr/image/upload/v1790578509/bg-test-page.png"
              alt="Healthcare professional providing diagnostic blood testing"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[70%_center]"
            />

            {/* Dark Image Overlay */}
            <div className="absolute inset-0 bg-black/35" />

            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ba-navy-deep)]/90 via-[var(--ba-navy-deep)]/20 to-transparent" />
          </div>

          {/* Mobile Content */}
          <div className="relative bg-[var(--ba-navy-deep)] px-6 pb-8 pt-4">
            <span className="inline-flex items-center rounded-full border border-[var(--ba-gold)]/50 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ba-gold)]">
              Personalised Diagnostics
            </span>

            <h1 className="mt-4 text-2xl font-bold leading-tight text-white">
              Create Your Own Test Package
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/85">
              Select individual lab tests to build a package tailored to your
              needs, with transparent pricing and no hidden costs.
            </p>

            <div className="mt-6 flex flex-col gap-3 text-white">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-[var(--ba-gold)]" />
                DHA Licensed Labs
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock3 className="h-4 w-4 text-[var(--ba-gold)]" />
                Report in 24 Hours
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-[var(--ba-gold)]" />
                Free Home Collection
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ MAIN CONTENT ============ */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        {/* Search + Category Filter */}
        <div className="mb-6 border-b border-[var(--ba-line)] pb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-light)]" />

              <input
                className="h-11 w-full rounded-lg border border-[var(--ba-line)] bg-white pl-10 pr-4 text-sm outline-none transition-all focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15"
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowCategories(!showCategories)}
              className="inline-flex h-11 w-full items-center justify-between rounded-lg border border-[var(--ba-line)] bg-white px-4 text-sm font-medium text-[var(--ba-navy)] transition hover:border-[var(--ba-gold)] hover:bg-[var(--ba-paper)] md:w-72"
            >
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-[var(--ba-gold)]" />

                <span className="truncate">
                  {selectedCategory
                    ? categories.find((c) => c.slug === selectedCategory)?.name
                    : "Filter Categories"}
                </span>
              </span>

              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  showCategories ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <div
            className={`overflow-hidden transition-all duration-300 ${
              showCategories ? "mt-4 max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedCategory("");
                  setPage(1);
                }}
                className={`rounded-md px-4 py-2 text-[13px] font-medium transition-all ${
                  selectedCategory === ""
                    ? "bg-[var(--ba-navy)] text-white"
                    : "border border-[var(--ba-line)] bg-white text-[var(--text-body)] hover:border-[var(--ba-navy)]/40"
                }`}
              >
                All Tests
              </button>

              {categories.map((category) => (
                <button
                  key={category.slug}
                  onClick={() => {
                    setSelectedCategory(category.slug);
                    setPage(1);
                  }}
                  className={`rounded-md px-4 py-2 text-[13px] font-medium transition-all ${
                    selectedCategory === category.slug
                      ? "bg-[var(--ba-navy)] text-white"
                      : "border border-[var(--ba-line)] bg-white text-[var(--text-body)] hover:border-[var(--ba-navy)]/40"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TestTube2 className="h-4 w-4 text-[var(--ba-gold)]" />

            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Available Tests
            </h2>

            <span className="rounded-full bg-[var(--ba-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ba-navy)]">
              {meta.total.toLocaleString()}
            </span>
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--ba-line)] bg-white px-2 py-1.5">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ba-navy)] transition hover:bg-[var(--ba-paper)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="min-w-[60px] text-center text-sm font-semibold text-[var(--ba-navy)]">
                {meta.page} / {meta.totalPages}
              </span>

              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ba-navy)] transition hover:bg-[var(--ba-paper)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {testsLoading ? (
          <TestTableSkeleton rows={8} />
        ) : tests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--ba-line)] bg-white px-6 py-16 text-center">
            <p className="text-sm font-medium text-[var(--text-muted)]">
              No tests match your search.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[var(--ba-line)] bg-white">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--ba-line)] bg-[var(--ba-cream)]">
                  <th className="w-12 px-5 py-3.5"></th>
                  <th className="px-2 py-3.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Test Name
                  </th>
                  <th className="hidden px-2 py-3.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] lg:table-cell">
                    Details
                  </th>
                  <th className="px-2 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Price
                  </th>
                  <th className="w-16 px-5 py-3.5"></th>
                </tr>
              </thead>

              <tbody>
                {tests.map((test) => {
                  const selected = selectedTests.some((t) => t.id === test.id);

                  return (
                    <tr
                      key={test.id}
                      onClick={() => toggleTest(test)}
                      className={`cursor-pointer border-b border-[var(--ba-line)] last:border-b-0 transition-colors ${
                        selected
                          ? "bg-[var(--ba-gold)]/[0.06]"
                          : "hover:bg-[var(--ba-paper)]"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border transition-all ${
                            selected
                              ? "border-[var(--ba-gold)] bg-[var(--ba-gold)]"
                              : "border-[var(--ba-line)] bg-white"
                          }`}
                        >
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-white" />
                          )}
                        </span>
                      </td>

                      <td className="px-2 py-4">
                        <p className="text-[15px] font-medium text-[var(--ba-navy)]">
                          {test.name}
                        </p>
                        <p className="mt-1 line-clamp-1 max-w-md text-[13px] text-[var(--text-muted)] lg:hidden">
                          {test.shortDescription}
                        </p>
                      </td>

                      <td className="hidden max-w-sm px-2 py-4 lg:table-cell">
                        <p className="line-clamp-2 text-[13px] leading-5 text-[var(--text-muted)]">
                          {test.shortDescription}
                        </p>
                      </td>

                      <td className="px-2 py-4 text-right">
                        <div className="text-[15px] font-semibold text-[var(--ba-navy)]">
                          AED {test.discountPrice}
                        </div>
                        {test.price !== test.discountPrice && (
                          <div className="text-xs text-[var(--text-light)] line-through">
                            AED {test.price}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTest(test);
                          }}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-all ${
                            selected
                              ? "border-red-200 bg-red-50 text-red-500 hover:bg-red-100"
                              : "border-[var(--ba-line)] text-[var(--ba-navy)] hover:border-[var(--ba-gold)] hover:text-[var(--ba-gold)]"
                          }`}
                          aria-label={selected ? "Remove test" : "Add test"}
                        >
                          {selected ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-[var(--ba-line)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--ba-navy)] transition hover:border-[var(--ba-gold)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <div className="rounded-md border border-[var(--ba-line)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--ba-navy)]">
              {meta.page} / {meta.totalPages}
            </div>

            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-[var(--ba-line)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--ba-navy)] transition hover:border-[var(--ba-gold)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      <TestCartDrawer
        selectedTests={selectedTests}
        totalAmount={totalAmount}
        totalSavings={totalSavings}
        open={drawerOpen}
        onOpen={() => setDrawerOpen(true)}
        onClose={() => setDrawerOpen(false)}
        onRemove={removeTest}
      />
    </main>
  );
}
