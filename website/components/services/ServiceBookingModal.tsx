"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Crosshair,
  Droplets,
  Home,
  LoaderCircle,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  TestTube2,
  X,
} from "lucide-react";

import TestService from "@/services/test.service";
import formSubmissionService from "@/services/formSubmission.service";

export type ServiceBookingOption = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  displayPrice?: string;
  duration?: string;
  image?: string;
};

type LabTest = {
  id: string;
  name: string;
  shortDescription?: string;
  price: number;
  discountPrice: number;
};

type BookingLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
};

type Props = {
  serviceId: string;
  serviceSlug: string;
  serviceName: string;
  options?: ServiceBookingOption[];
  buttonLabel?: string;
  buttonClassName?: string;
};

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--ba-line)] bg-white px-3.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-light)] focus:border-[var(--ba-gold)] focus:ring-2 focus:ring-[var(--ba-gold)]/15";

function formatPrice(amount: number, currency = "AED") {
  return `${currency} ${Number(amount || 0).toLocaleString("en-AE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export default function ServiceBookingModal({
  serviceId,
  serviceSlug,
  serviceName,
  options = [],
  buttonLabel = "Book this service",
  buttonClassName,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [selectedOption, setSelectedOption] =
    useState<ServiceBookingOption | null>(
      options.length === 1 ? options[0] : null,
    );

  const [tests, setTests] = useState<LabTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<LabTest[]>([]);
  const [search, setSearch] = useState("");
  const [showTests, setShowTests] = useState(false);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsError, setTestsError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [location, setLocation] = useState<BookingLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const servicePrice = Number(selectedOption?.price || 0);

  const currency = selectedOption?.currency || "AED";

  const addOnTotal = useMemo(
    () =>
      selectedTests.reduce(
        (sum, test) => sum + Number(test.discountPrice ?? test.price ?? 0),
        0,
      ),
    [selectedTests],
  );

  const totalAmount = servicePrice + addOnTotal;

  const requiresOption = options.length > 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, submitting]);

  useEffect(() => {
    const handleOpenBooking = (event: Event) => {
      const customEvent = event as CustomEvent<{
        optionSlug?: string;
      }>;

      const optionSlug = customEvent.detail?.optionSlug;

      if (optionSlug) {
        const option = options.find((item) => item.slug === optionSlug);

        if (option) {
          setSelectedOption(option);
        }
      }

      openModal();
    };

    window.addEventListener("open-service-booking", handleOpenBooking);

    return () => {
      window.removeEventListener("open-service-booking", handleOpenBooking);
    };
  }, [options]);

  function getDubaiToday() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dubai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const values = Object.fromEntries(
      parts.map(({ type, value }) => [type, value]),
    );

    return `${values.year}-${values.month}-${values.day}`;
  }

  useEffect(() => {
    if (!isOpen || !showTests) {
      return;
    }

    let active = true;

    async function loadTests() {
      try {
        setTestsLoading(true);
        setTestsError("");

        const response = await TestService.getTests({
          page: 1,
          limit: 100,
          search: search.trim() || undefined,
          sortBy: "name",
          sortOrder: "asc",
        });

        if (active) {
          setTests(response.data || []);
        }
      } catch {
        if (active) {
          setTestsError("Unable to load available tests.");
        }
      } finally {
        if (active) {
          setTestsLoading(false);
        }
      }
    }

    const timer = setTimeout(loadTests, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, showTests, search]);

  function openModal() {
    setError("");
    setSubmitted(false);

    if (!selectedOption && options.length === 1) {
      setSelectedOption(options[0]);
    }

    setIsOpen(true);
  }

  function closeModal() {
    if (submitting) return;

    setIsOpen(false);

    if (window.location.hash.startsWith("#book-service")) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }

  function selectOption(option: ServiceBookingOption) {
    setSelectedOption(option);
    setError("");
  }

  function toggleTest(test: LabTest) {
    setSelectedTests((current) =>
      current.some((item) => item.id === test.id)
        ? current.filter((item) => item.id !== test.id)
        : [...current, test],
    );
  }

  function removeTest(testId: string) {
    setSelectedTests((current) => current.filter((test) => test.id !== testId));
  }

  function requestLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location services.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Number.isFinite(position.coords.accuracy)
            ? position.coords.accuracy
            : null,
          capturedAt: new Date().toISOString(),
        });

        setLocationLoading(false);
      },
      (geoError) => {
        if (geoError.code === 1) {
          setLocationError(
            "Location permission was denied. Please allow location access and try again.",
          );
        } else if (geoError.code === 2) {
          setLocationError(
            "We could not determine your location. Please try again.",
          );
        } else if (geoError.code === 3) {
          setLocationError("Location request timed out. Please try again.");
        } else {
          setLocationError("Unable to get your current location.");
        }

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (requiresOption && !selectedOption) {
      setError("Please select a treatment option.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!appointmentDate) {
      setError("Please select your preferred collection date.");
      return;
    }

    if (!appointmentTime) {
      setError("Please select your preferred collection time.");
      return;
    }

    if (!location) {
      setError("Please share your current location for the home visit.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        appointment: selectedOption
          ? `${serviceName} - ${selectedOption.title}`
          : serviceName,

        name: name.trim(),

        phone: phone.trim(),

        email: email.trim(),

        appointmentDate: appointmentDate,

        appointmentTime: appointmentTime,
        package: {
          id: selectedOption?.id || serviceId,
          slug: selectedOption?.slug || serviceSlug,
          title: selectedOption?.title || serviceName,
          amount: servicePrice,
          currency: currency,
        },

        addOnTests: selectedTests.map((test) => ({
          id: test.id,
          name: test.name,
          shortDescription: test.shortDescription || null,
          price: Number(test.price || 0),
          discountPrice: Number(test.discountPrice || 0),
          finalPrice: Number(test.discountPrice ?? test.price ?? 0),
        })),

        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser-geolocation",
          capturedAt: location.capturedAt,
        },
      };

      const result =
        await formSubmissionService.createAppointmentSubmission(payload);

      if (!result.success) {
        throw new Error(result.message || "Unable to submit booking.");
      }

      setSubmitted(true);
    } catch (submitError) {
      console.error("Service booking submission error:", submitError);

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit booking. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetBooking() {
    setSelectedOption(options.length === 1 ? options[0] : null);
    setSelectedTests([]);
    setShowTests(false);
    setSearch("");
    setName("");
    setPhone("");
    setLocation(null);
    setLocationError("");
    setError("");
    setSubmitted(false);
  }

  const modal = (
    <div
      className="fixed inset-0 z-[99999] flex bg-[var(--ba-navy-deep)]/75 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          closeModal();
        }
      }}
    >
      <div className="flex h-[100dvh] w-full items-end justify-center sm:items-center sm:p-4 lg:p-6">
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-booking-title"
          className="flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-32px)] sm:rounded-[28px]"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-[var(--ba-line)] bg-[var(--ba-cream)] px-5 py-4 sm:px-7">
            <div className="min-w-0 pr-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Home healthcare booking
              </p>

              <h2
                id="service-booking-title"
                className="mt-1 truncate font-display text-xl text-[var(--text-primary)] sm:text-2xl"
              >
                {submitted ? "Request received" : "Book your care"}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeModal}
              disabled={submitting}
              aria-label="Close booking"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--ba-line)] bg-white text-[var(--text-primary)] transition hover:bg-[var(--ba-paper)] disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {submitted ? (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="p-6 sm:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>

                <h3 className="mt-5 font-display text-2xl text-[var(--text-primary)] sm:text-3xl">
                  Your booking request is with us
                </h3>

                <p className="mt-3 text-sm leading-6 text-[var(--text-body)]">
                  Thanks, {name}. Our care team will contact you on{" "}
                  <span className="font-semibold">{phone}</span> to confirm the
                  home visit.
                </p>

                <div className="mt-6 rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-cream)] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Service
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {serviceName}
                  </p>

                  {selectedOption && (
                    <>
                      <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Treatment
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                        {selectedOption.title}
                      </p>
                    </>
                  )}

                  {selectedTests.length > 0 && (
                    <div className="mt-4 border-t border-[var(--ba-line)] pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Add-on tests
                      </p>

                      <div className="mt-3 space-y-2">
                        {selectedTests.map((test) => (
                          <div
                            key={test.id}
                            className="flex items-center justify-between gap-4 text-xs"
                          >
                            <span className="text-[var(--text-body)]">
                              {test.name}
                            </span>

                            <span className="font-semibold text-[var(--text-primary)]">
                              {formatPrice(
                                Number(test.discountPrice ?? test.price ?? 0),
                                currency,
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {servicePrice > 0 && (
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--ba-line)] pt-4">
                      <span className="text-sm font-semibold">
                        Estimated total
                      </span>

                      <span className="font-display text-xl">
                        {formatPrice(totalAmount, currency)}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2 border-t border-[var(--ba-line)] pt-4 text-xs text-emerald-800">
                    <MapPin className="h-4 w-4" />
                    Home visit location captured
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetBooking();
                    closeModal();
                  }}
                  className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ba-navy-deep)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--ba-navy)]"
                >
                  Done
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <form
                  id="service-booking-form"
                  onSubmit={submitBooking}
                  className="p-5 sm:p-7"
                >
                  <section>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {options.length > 1
                          ? "Choose your treatment"
                          : "Your selected service"}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                        {options.length > 1
                          ? "Select the service option you would like to request."
                          : "You are requesting this home healthcare service."}
                      </p>
                    </div>

                    {options.length > 1 && (
                      <div className="mt-4 space-y-3">
                        {options.map((option) => {
                          const selected = selectedOption?.id === option.id;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => selectOption(option)}
                              className={`w-full rounded-2xl border p-4 text-left transition ${
                                selected
                                  ? "border-[var(--ba-gold)] bg-[var(--ba-gold)]/[0.06] ring-1 ring-[var(--ba-gold)]"
                                  : "border-[var(--ba-line)] bg-white hover:border-[var(--ba-gold)]/60"
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
                                  <Droplets className="h-5 w-5" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-3">
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                                      {option.title}
                                    </h3>

                                    {option.price !== undefined &&
                                      option.price > 0 && (
                                        <span className="shrink-0 text-sm font-semibold">
                                          {formatPrice(
                                            option.price,
                                            option.currency || "AED",
                                          )}
                                        </span>
                                      )}
                                  </div>

                                  {option.description && (
                                    <p className="mt-1 text-xs leading-5 text-[var(--text-body)]">
                                      {option.description}
                                    </p>
                                  )}

                                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[var(--text-muted)]">
                                    {option.duration && (
                                      <span className="inline-flex items-center gap-1.5">
                                        <Clock3 className="h-3.5 w-3.5" />
                                        {option.duration}
                                      </span>
                                    )}

                                    <span className="inline-flex items-center gap-1.5">
                                      <Home className="h-3.5 w-3.5" />
                                      Home visit
                                    </span>
                                  </div>
                                </div>

                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                    selected
                                      ? "border-[var(--ba-gold)] bg-[var(--ba-gold)] text-white"
                                      : "border-[var(--ba-line)] bg-white"
                                  }`}
                                >
                                  {selected && <Check className="h-3 w-3" />}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {options.length === 0 && (
                      <div className="mt-4 rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)] p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
                            <Home className="h-5 w-5" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold">
                              {serviceName}
                            </p>

                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                              Home healthcare visit
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>

                  <section className="mt-7 border-t border-[var(--ba-line)] pt-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">Add-on tests</p>

                        <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                          Add additional laboratory tests if required.
                        </p>
                      </div>

                      <span className="rounded-full bg-[var(--ba-cream)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-muted)]">
                        {selectedTests.length} selected
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowTests((current) => !current)}
                      className="mt-4 flex w-full items-center justify-between gap-4 rounded-xl border border-[var(--ba-line)] bg-white p-4 text-left transition hover:border-[var(--ba-gold)]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ba-gold)]/10 text-[var(--ba-gold)]">
                          <Plus className="h-4 w-4" />
                        </span>

                        <span>
                          <span className="block text-sm font-semibold">
                            Browse lab tests
                          </span>

                          <span className="mt-1 block text-xs text-[var(--text-muted)]">
                            Optional add-ons
                          </span>
                        </span>
                      </span>

                      <ArrowRight
                        className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
                          showTests ? "rotate-90" : ""
                        }`}
                      />
                    </button>

                    {showTests && (
                      <div className="mt-3 rounded-xl border border-[var(--ba-line)] bg-white p-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-light)]" />

                          <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search tests"
                            className={`${inputClass} pl-9`}
                          />
                        </div>

                        {testsLoading ? (
                          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-muted)]">
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Loading tests...
                          </div>
                        ) : testsError ? (
                          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {testsError}
                          </div>
                        ) : tests.length === 0 ? (
                          <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                            No tests found.
                          </div>
                        ) : (
                          <div className="mt-3 max-h-64 divide-y divide-[var(--ba-line)] overflow-y-auto">
                            {tests.map((test) => {
                              const selected = selectedTests.some(
                                (item) => item.id === test.id,
                              );

                              const price = Number(
                                test.discountPrice ?? test.price ?? 0,
                              );

                              return (
                                <div
                                  key={test.id}
                                  className="flex items-center gap-3 py-3"
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                      selected
                                        ? "border-[var(--ba-gold)] bg-[var(--ba-gold)] text-white"
                                        : "border-[var(--ba-line)] bg-white"
                                    }`}
                                  >
                                    {selected && <Check className="h-3 w-3" />}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <span className="block text-sm font-medium">
                                      {test.name}
                                    </span>

                                    {test.shortDescription && (
                                      <span className="mt-1 block line-clamp-2 text-xs leading-5 text-[var(--text-muted)]">
                                        {test.shortDescription}
                                      </span>
                                    )}
                                  </button>

                                  <span className="shrink-0 text-sm font-semibold">
                                    {formatPrice(price, currency)}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => toggleTest(test)}
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                      selected
                                        ? "border-red-200 bg-red-50 text-red-600"
                                        : "border-[var(--ba-line)]"
                                    }`}
                                  >
                                    {selected ? (
                                      <X className="h-4 w-4" />
                                    ) : (
                                      <Plus className="h-4 w-4" />
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </section>

                  <section className="mt-7 border-t border-[var(--ba-line)] pt-7">
                    <p className="text-sm font-semibold">Your details</p>

                    <div className="mt-4 space-y-4">
                      <Field label="Full name">
                        <input
                          required
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          autoComplete="name"
                          placeholder="Enter your full name"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Phone number">
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          autoComplete="tel"
                          placeholder="Enter your phone number"
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Email address">
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          autoComplete="email"
                          placeholder="Enter your email address"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Preferred home visit date">
                        <input
                          required
                          type="date"
                          min={getDubaiToday()}
                          value={appointmentDate}
                          onChange={(event) =>
                            setAppointmentDate(event.target.value)
                          }
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Preferred home visit time (Dubai)">
                        <select
                          required
                          value={appointmentTime}
                          onChange={(event) =>
                            setAppointmentTime(event.target.value)
                          }
                          className={inputClass}
                        >
                          <option value="">Select preferred time</option>
                          {Array.from({ length: 50 }, (_, index) => {
                            const totalMinutes = 6 * 60 + 45 + index * 15;
                            const hours = Math.floor(totalMinutes / 60);
                            const minutes = totalMinutes % 60;
                            const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
                            const period = hours >= 12 ? "PM" : "AM";
                            const displayHour = hours % 12 || 12;
                            const label = `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;

                            return (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            );
                          })}
                          <option value="19:00">7:00 PM</option>
                        </select>
                      </Field>
                    </div>
                  </section>

                  <section className="mt-7 border-t border-[var(--ba-line)] pt-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">
                          Home visit location
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                          Share your current location for the home visit.
                        </p>
                      </div>

                      <MapPin className="h-5 w-5 shrink-0 text-[var(--ba-gold)]" />
                    </div>

                    {!location ? (
                      <button
                        type="button"
                        onClick={requestLocation}
                        disabled={locationLoading}
                        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--ba-gold)] bg-[var(--ba-gold)]/5 px-5 py-3 text-sm font-semibold text-[var(--ba-navy-deep)] transition hover:bg-[var(--ba-gold)]/10 disabled:opacity-60"
                      >
                        {locationLoading ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Detecting location...
                          </>
                        ) : (
                          <>
                            <Crosshair className="h-4 w-4" />
                            Use my current location
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700">
                            <Check className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-emerald-900">
                              Location captured
                            </p>

                            <p className="mt-1 text-xs leading-5 text-emerald-800/75">
                              Your exact coordinates will be attached to this
                              booking request.
                            </p>

                            {location.accuracy !== null && (
                              <p className="mt-2 text-[11px] font-medium text-emerald-800">
                                Accuracy approximately{" "}
                                {Math.round(location.accuracy)}m
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={requestLocation}
                              className="mt-3 text-xs font-semibold text-emerald-900 underline underline-offset-2"
                            >
                              Update location
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {locationError && (
                      <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                        {locationError}
                      </div>
                    )}

                    <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-[var(--text-muted)]">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      Location is used to coordinate your home healthcare visit.
                    </p>
                  </section>

                  {error && (
                    <div
                      role="alert"
                      className="mt-6 rounded-xl bg-red-50 p-3 text-sm leading-5 text-red-700"
                    >
                      {error}
                    </div>
                  )}
                </form>
              </div>

              <footer className="shrink-0 border-t border-[var(--ba-line)] bg-white px-5 py-4 sm:px-7">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      Estimated total
                    </p>

                    <p className="mt-0.5 font-display text-2xl text-[var(--text-primary)]">
                      {servicePrice > 0
                        ? formatPrice(totalAmount, currency)
                        : "Price on request"}
                    </p>
                  </div>

                  {selectedTests.length > 0 && (
                    <div className="text-right">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Add-ons
                      </p>

                      <p className="mt-0.5 text-sm font-semibold">
                        +{formatPrice(addOnTotal, currency)}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  form="service-booking-form"
                  disabled={
                    submitting ||
                    locationLoading ||
                    (requiresOption && !selectedOption) ||
                    !location
                  }
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ba-navy-deep)] px-5 py-4 text-sm font-bold text-white transition hover:bg-[var(--ba-navy)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Sending request...
                    </>
                  ) : (
                    <>
                      Request booking
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="mt-2 text-center text-[10px] leading-4 text-[var(--text-muted)]">
                  Our care team will contact you to confirm the home visit.
                </p>
              </footer>
            </>
          )}
        </section>
      </div>
    </div>
  );

  return <>{mounted && isOpen && createPortal(modal, document.body)}</>;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--text-primary)]">
        {label}
      </span>

      {children}
    </label>
  );
}
