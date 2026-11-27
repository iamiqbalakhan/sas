"use client";

import formSubmissionService from "@/services/formSubmission.service";

import { useEffect, useMemo, useState } from "react";
import TestService from "@/services/test.service";

import toast from "react-hot-toast";

const APPOINTMENT_TYPES = [
  { id: "doctor", label: "Doctor At Home" },

  { id: "nurse", label: "Nurse At Home" },

  { id: "lab", label: "Lab Test At Home" },

  { id: "physio", label: "Physiotherapy At Home" },

  { id: "newborn", label: "New Born & Baby Sitting" },

  { id: "specialized", label: "Specialized Care" },
] as const;

type AppointmentId = (typeof APPOINTMENT_TYPES)[number]["id"];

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

const BENEFITS = [
  "Verified, background-checked caregivers",

  "Same-day scheduling available",

  "Transparent, upfront pricing",
];

type Slot = {
  label: string;

  available: boolean;
};

type Day = {
  date: number;

  weekday: string;

  fullDate: Date;

  slots: Slot[];
};

const RAW_TIMES: [string, string][] = Array.from({ length: 49 }, (_, index) => {
  const startMinutes = 6 * 60 + 45 + index * 15;
  const endMinutes = startMinutes + 30;
  const format = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const hour12 = hours % 12 || 12;
    const period = hours >= 12 ? "PM" : "AM";
    return `${hour12}:${String(mins).padStart(2, "0")} ${period}`;
  };
  return [format(startMinutes), format(endMinutes)];
});

function to24(time: string) {
  const [clock, mer] = time.split(" ");

  let [h, m] = clock.split(":").map(Number);

  if (mer === "PM" && h !== 12) h += 12;

  if (mer === "AM" && h === 12) h = 0;

  return { h, m };
}

function generateSlots(day: Date): Slot[] {
  const now = new Date();

  return RAW_TIMES.map(([start, end]) => {
    const slotDate = new Date(day);

    const { h, m } = to24(start);

    slotDate.setHours(h, m, 0, 0);

    return {
      label: `${start} - ${end}`,

      available: slotDate > now,
    };
  });
}

function generateDays(): Day[] {
  const days: Day[] = [];

  const today = new Date();

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);

    d.setDate(today.getDate() + i);

    days.push({
      date: d.getDate(),

      weekday: d.toLocaleDateString("en-US", {
        weekday: "short",
      }),

      fullDate: d,

      slots: generateSlots(d),
    });
  }

  return days;
}

function Check({ light }: { light?: boolean }) {
  const color = light ? "#8FD6BE" : "#2E5F51";

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9.25" stroke={color} strokeWidth="1.5" />

      <path
        d="m8.5 12 2.4 2.4 4.6-5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Shield({ light }: { light?: boolean }) {
  const color = light ? "#D6A54C" : "#B98636";

  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      <path
        d="m9 12 2 2 4-4.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoIcon({ light }: { light?: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={light ? "text-white/40" : "text-black/35"}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />

      <path
        d="M12 11v5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      <circle cx="12" cy="8" r="1" fill="currentColor" />
    </svg>
  );
}

function Dots() {
  return (
    <span className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />

      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />

      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
    </span>
  );
}

/* -------------------------------------------------------------------------- */

/* Contact Fields                                                             */

/* -------------------------------------------------------------------------- */

interface ContactFieldsProps {
  light?: boolean;

  selectedType: AppointmentId;

  setSelectedType: React.Dispatch<React.SetStateAction<AppointmentId>>;

  name: string;

  setName: React.Dispatch<React.SetStateAction<string>>;

  phone: string;

  setPhone: React.Dispatch<React.SetStateAction<string>>;

  email: string;

  setEmail: React.Dispatch<React.SetStateAction<string>>;

  address: string;

  setAddress: React.Dispatch<React.SetStateAction<string>>;
}

function ContactFields({
  light,

  selectedType,

  setSelectedType,

  name,

  setName,

  phone,

  setPhone,

  email,

  setEmail,

  address,

  setAddress,
}: ContactFieldsProps) {
  const inputClassName = `w-full rounded-lg border bg-transparent px-3 py-2.5 text-sm outline-none transition focus:border-[var(--ba-sage)] ${
    light
      ? "border-white/25 text-white placeholder:text-white/35"
      : "border-[var(--ba-line)] text-[var(--ba-ink)] placeholder:text-[var(--ba-ink)]/35"
  }`;

  const labelClassName = `mb-1 block text-xs font-medium ${
    light ? "text-white/55" : "text-[var(--ba-ink)]/60"
  }`;

  return (
    <div className="space-y-4">
      <div>
        <label className={labelClassName}>Appointment</label>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as AppointmentId)}
          className={inputClassName}
        >
          {APPOINTMENT_TYPES.map((type) => (
            <option key={type.id} value={type.id} className="text-black">
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelClassName}>Full name</label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            autoComplete="name"
            className={inputClassName}
          />
        </div>

        <div>
          <label className={labelClassName}>Phone</label>

          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            className={inputClassName}
          />
        </div>
      </div>

      <div>
        <label className={labelClassName}>Email address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="Email address"
          className={inputClassName}
        />
      </div>

      <div>
        <label className={labelClassName}>Address</label>

        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Address"
          autoComplete="street-address"
          className={inputClassName}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/* Date Picker                                                                */

/* -------------------------------------------------------------------------- */

interface DatePickerProps {
  light?: boolean;

  week: Day[];

  activeDate: Date;

  hasOpenSlot: boolean;

  pickDate: (date: Date) => void;
}

function DatePicker({
  light,

  week,

  activeDate,

  hasOpenSlot,

  pickDate,
}: DatePickerProps) {
  return (
    <div>
      <span
        className={`text-xs font-medium ${
          light ? "text-white/55" : "text-[var(--ba-ink)]/60"
        }`}
      >
        Select date
      </span>

      <div className="mt-3 grid grid-cols-7 gap-0.5 text-center">
        {week.map((day) => {
          const isActive =
            day.fullDate.toDateString() === activeDate.toDateString();

          return (
            <button
              key={day.fullDate.toISOString()}
              type="button"
              onClick={() => pickDate(day.fullDate)}
              className={`mx-auto mt-1 flex h-9 w-9 flex-col items-center justify-center rounded-lg text-sm leading-none transition ${
                isActive
                  ? light
                    ? "bg-white font-semibold text-[var(--ba-navy-deep)]"
                    : "bg-[var(--ba-navy)] font-semibold text-white"
                  : light
                    ? "text-white/80 hover:bg-white/10"
                    : "text-[var(--ba-ink)]/80 hover:bg-black/5"
              }`}
            >
              <span className="text-[9px] opacity-50">{day.weekday}</span>

              <span className="mt-1">{day.date}</span>
            </button>
          );
        })}
      </div>

      {!hasOpenSlot && (
        <p
          className={`mt-3 text-[11px] leading-relaxed ${
            light ? "text-[#E0A4A4]" : "text-red-600/80"
          }`}
        >
          All slots for this date are fully booked. Pick another date to
          continue.
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/* Time Slots                                                                 */

/* -------------------------------------------------------------------------- */

interface TimeSlotsProps {
  light?: boolean;

  activeDay: Day;

  activeSlot: string | null;

  setActiveSlot: React.Dispatch<React.SetStateAction<string | null>>;

  showAllSlots: boolean;

  setShowAllSlots: React.Dispatch<React.SetStateAction<boolean>>;
}

function TimeSlots({
  light,

  activeDay,

  activeSlot,

  setActiveSlot,

  showAllSlots,

  setShowAllSlots,
}: TimeSlotsProps) {
  const visibleSlots = showAllSlots
    ? activeDay.slots
    : activeDay.slots.slice(0, 4);

  return (
    <div className="mt-7">
      <span
        className={`text-xs font-medium ${
          light ? "text-white/55" : "text-[var(--ba-ink)]/60"
        }`}
      >
        Available times
      </span>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {visibleSlots.map((slot) => {
          const isSelected = activeSlot === slot.label;

          if (!slot.available) {
            return (
              <span
                key={slot.label}
                aria-disabled="true"
                className={`flex h-10 cursor-not-allowed items-center justify-center rounded-lg border text-xs ${
                  light
                    ? "border-white/10 text-white/25"
                    : "border-[var(--ba-line)] text-[var(--ba-ink)]/25"
                }`}
              >
                {slot.label}
              </span>
            );
          }

          return (
            <button
              key={slot.label}
              type="button"
              onClick={() => setActiveSlot(slot.label)}
              className={`flex h-10 items-center justify-center rounded-lg border text-xs transition ${
                isSelected
                  ? light
                    ? "border-[var(--ba-gold)] bg-transparent font-medium text-[var(--ba-gold)]"
                    : "border-[var(--ba-navy)] bg-[var(--ba-navy)] font-medium text-white"
                  : light
                    ? "border-white/25 text-white/85 hover:border-white/60"
                    : "border-[var(--ba-line)] text-[var(--ba-ink)]/85 hover:border-[var(--ba-sage)]"
              }`}
            >
              {slot.label}
            </button>
          );
        })}
      </div>

      {activeDay.slots.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAllSlots((previous) => !previous)}
          className={`mt-3 flex w-full items-center justify-center ${
            light ? "text-white/50" : "text-[var(--ba-ink)]/50"
          }`}
        >
          <svg
            className={`h-5 w-5 transition-transform duration-300 ${
              showAllSlots ? "rotate-180" : ""
            }`}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

function AddOnTests({
  tests,
  selectedTests,
  setSelectedTests,
  search,
  setSearch,
  loading,
  error,
}: {
  tests: LabTest[];
  selectedTests: LabTest[];
  setSelectedTests: React.Dispatch<React.SetStateAction<LabTest[]>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  error: string;
}) {
  const filteredTests = tests.filter((test) =>
    test.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function toggleTest(test: LabTest) {
    setSelectedTests((current) =>
      current.some((item) => item.id === test.id)
        ? current.filter((item) => item.id !== test.id)
        : [...current, test],
    );
  }

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-inherit">Add-on lab tests</h3>
        <p className="mt-1 text-xs opacity-60">
          Select additional tests for your home visit.
        </p>
      </div>
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search lab tests"
        className="w-full rounded-lg border border-[var(--ba-line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--ba-sage)]"
      />
      {loading ? (
        <p className="py-4 text-sm opacity-60">Loading available tests...</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : filteredTests.length === 0 ? (
        <p className="py-4 text-sm opacity-60">No tests found.</p>
      ) : (
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {filteredTests.map((test) => {
            const selected = selectedTests.some((item) => item.id === test.id);
            const price = Number(test.discountPrice ?? test.price ?? 0);
            return (
              <label
                key={test.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--ba-line)] p-3"
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleTest(test)}
                  className="mt-1 accent-[#3E7C6B]"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{test.name}</span>
                  {test.shortDescription && (
                    <span className="mt-1 block text-xs opacity-60">
                      {test.shortDescription}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-sm font-semibold">
                  AED {price.toLocaleString("en-AE")}
                </span>
              </label>
            );
          })}
        </div>
      )}
      {selectedTests.length > 0 && (
        <div className="rounded-lg bg-[var(--ba-paper)] p-3 text-sm text-[var(--ba-ink)]">
          <p className="font-semibold">
            {selectedTests.length} additional test
            {selectedTests.length === 1 ? "" : "s"} selected
          </p>
          {selectedTests.map((test) => (
            <div
              key={test.id}
              className="mt-2 flex items-center justify-between gap-3"
            >
              <span>{test.name}</span>
              <button
                type="button"
                onClick={() =>
                  setSelectedTests((current) =>
                    current.filter((item) => item.id !== test.id),
                  )
                }
                className="text-xs font-semibold text-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          <div className="mt-3 flex justify-between border-t border-[var(--ba-line)] pt-3 font-semibold">
            <span>Add-on total</span>
            <span>
              AED{" "}
              {selectedTests
                .reduce(
                  (sum, test) =>
                    sum + Number(test.discountPrice ?? test.price ?? 0),
                  0,
                )
                .toLocaleString("en-AE")}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

function LocationAccess({
  location,
  loading,
  error,
  onRequest,
  light = false,
}: {
  location: BookingLocation | null;
  loading: boolean;
  error: string;
  onRequest: () => void;
  light?: boolean;
}) {
  const labelClass = light ? "text-white/60" : "text-[var(--ba-ink)]/60";
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold">Home visit location</h3>
        <p className={`mt-1 text-xs ${labelClass}`}>
          Share your current location so our care team can coordinate your
          visit.
        </p>
      </div>
      {location ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-sm font-semibold text-emerald-700">
            Location captured
          </p>
          <p className={`mt-1 text-xs ${labelClass}`}>
            Latitude: {location.latitude.toFixed(6)}, Longitude:{" "}
            {location.longitude.toFixed(6)}
          </p>
          {location.accuracy !== null && (
            <p className={`mt-1 text-xs ${labelClass}`}>
              Accuracy approximately {Math.round(location.accuracy)} m
            </p>
          )}
          <button
            type="button"
            onClick={onRequest}
            className="mt-3 text-xs font-semibold underline"
          >
            Update location
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onRequest}
          disabled={loading}
          className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold disabled:opacity-50 ${light ? "border-white/25 text-white" : "border-[var(--ba-line)] text-[var(--ba-ink)]"}`}
        >
          {loading ? "Detecting location..." : "Use my current location"}
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
      <p className={`text-xs ${labelClass}`}>
        Location access is used to coordinate your home visit. Your browser will
        ask for permission.
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

/* Main Component                                                             */

/* -------------------------------------------------------------------------- */

export default function BookAppointment() {
  const week = useMemo(() => generateDays(), []);

  const [selectedType, setSelectedType] = useState<AppointmentId>("doctor");

  const [name, setName] = useState("");

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState<BookingLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [tests, setTests] = useState<LabTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<LabTest[]>([]);
  const [testSearch, setTestSearch] = useState("");
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsError, setTestsError] = useState("");

  const [activeDate, setActiveDate] = useState<Date>(week[0].fullDate);

  const [activeSlot, setActiveSlot] = useState<string | null>(null);

  const [showAllSlots, setShowAllSlots] = useState(false);

  const [loading, setLoading] = useState(false);

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTests() {
      try {
        setTestsLoading(true);
        setTestsError("");
        const response = await TestService.getTests({
          page: 1,
          limit: 100,
          sortBy: "name",
          sortOrder: "asc",
        });
        if (active) setTests(response.data || []);
      } catch (error) {
        console.error("Failed to load lab tests:", error);
        if (active)
          setTestsError("Unable to load lab tests. Please try again.");
      } finally {
        if (active) setTestsLoading(false);
      }
    }
    loadTests();
    return () => {
      active = false;
    };
  }, []);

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
        setLocationError(
          geoError.code === 1
            ? "Location permission was denied. Allow location access and try again."
            : geoError.code === 2
              ? "We could not determine your location. Please try again."
              : geoError.code === 3
                ? "Location request timed out. Please try again."
                : "Unable to get your current location.",
        );
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  const activeDay = useMemo(
    () =>
      week.find(
        (day) => day.fullDate.toDateString() === activeDate.toDateString(),
      ) ?? week[0],

    [activeDate, week],
  );

  const selectedTypeObj = APPOINTMENT_TYPES.find(
    (type) => type.id === selectedType,
  )!;

  const hasOpenSlot = activeDay.slots.some((slot) => slot.available);

  const canContinue = Boolean(
    activeSlot &&
    hasOpenSlot &&
    name.trim() &&
    phone.trim() &&
    email.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    address.trim() &&
    location,
  );

  function pickDate(date: Date) {
    setActiveDate(date);

    setActiveSlot(null);

    setShowAllSlots(false);
  }

  async function handleConfirm() {
    if (!canContinue || !activeSlot || !location || loading) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const startTime = activeSlot.split(" - ")[0];
      const { h, m } = to24(startTime);
      const appointmentTime = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const appointmentDate = [
        activeDate.getFullYear(),
        String(activeDate.getMonth() + 1).padStart(2, "0"),
        String(activeDate.getDate()).padStart(2, "0"),
      ].join("-");

      const response = await formSubmissionService.createAppointmentSubmission({
        appointment: selectedTypeObj.label,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        appointmentDate,
        appointmentTime,
        timezone: "Asia/Dubai",
        addOnTests: selectedTests.map((test) => ({
          id: test.id,
          name: test.name,
          shortDescription: test.shortDescription || null,
          price: Number(test.price || 0),
          discountPrice: Number(test.discountPrice ?? test.price ?? 0),
          finalPrice: Number(test.discountPrice ?? test.price ?? 0),
        })),
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser-geolocation",
          capturedAt: location.capturedAt,
        },
      });

      if (!response.success)
        throw new Error(response.message || "Failed to submit appointment");
      toast.success(
        response.message || "Appointment request submitted successfully.",
      );
      setSubmitted(true);
    } catch (error: unknown) {
      console.error("Appointment submission failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const contactFieldsProps = {
    selectedType,

    setSelectedType,

    name,

    setName,

    phone,

    setPhone,

    email,

    setEmail,

    address,

    setAddress,
  };

  const datePickerProps = {
    week,

    activeDate,

    hasOpenSlot,

    pickDate,
  };

  const timeSlotsProps = {
    activeDay,

    activeSlot,

    setActiveSlot,

    showAllSlots,

    setShowAllSlots,
  };

  return (
    <div className="ba-scope">
      <style>{`

        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');



        .ba-scope {

          --ba-navy: #142B4C;

          --ba-navy-deep: #0D1D33;

          --ba-ink: #172233;

          --ba-paper: #EEF3F0;

          --ba-sage: #3E7C6B;

          --ba-sage-dark: #2E5F51;

          --ba-gold: #D6A54C;

          --ba-line: #DDE4E0;

          font-family: "Inter", ui-sans-serif, system-ui, sans-serif;

        }



        .ba-scope .ba-display {

          font-family: "Fraunces", ui-serif, Georgia, serif;

        }

      `}</style>

      {submitted ? (
        <div className="flex min-h-[70vh] items-center justify-center bg-[var(--ba-paper)] px-6 py-16">
          <div className="w-full max-w-lg rounded-3xl border border-[var(--ba-line)] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-10">
            {/* Success Icon */}

            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--ba-sage)]/10">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--ba-sage)]/20 bg-[var(--ba-sage)]/15">
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="4.5"
                    width="18"
                    height="17"
                    rx="3"
                    stroke="var(--ba-sage-dark)"
                    strokeWidth="1.6"
                  />

                  <path
                    d="M8 2.5V6.5M16 2.5V6.5M3 9.5H21"
                    stroke="var(--ba-sage-dark)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />

                  <path
                    d="M8 14.5L10.5 17L16 11.5"
                    stroke="var(--ba-sage-dark)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <div className="mb-3 inline-flex items-center rounded-full border border-[var(--ba-sage)]/30 bg-[var(--ba-sage)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ba-sage-dark)]">
              Request received
            </div>

            <h2 className="ba-display mt-4 text-3xl leading-tight text-[var(--ba-ink)]">
              Your visit has been requested
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[var(--ba-ink)]/65">
              Thank you for choosing our care team. We&apos;ll contact you
              shortly to confirm your appointment details.
            </p>

            <div className="my-8 rounded-2xl border border-[var(--ba-line)] bg-[var(--ba-paper)] p-5 text-left">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ba-ink)]/45">
                Appointment details
              </p>

              <div className="space-y-4">
                {/* Service */}

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M9 3H15"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />

                      <path
                        d="M10 3V6H14V3"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <rect
                        x="5"
                        y="5"
                        width="14"
                        height="16"
                        rx="2.5"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                      />

                      <path
                        d="M8.5 11H15.5M8.5 15H13"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[var(--ba-ink)]/50">
                      Care service
                    </p>

                    <p className="mt-0.5 truncate text-sm font-semibold text-[var(--ba-ink)]">
                      {selectedTypeObj.label}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[var(--ba-line)]" />

                {/* Date */}

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="16"
                        rx="2.5"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                      />

                      <path
                        d="M8 3V7M16 3V7M3 10H21"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />

                      <path
                        d="M8 14H8.01M12 14H12.01M16 14H16.01M8 17H8.01M12 17H12.01"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="flex-1">
                    <p className="text-xs text-[var(--ba-ink)]/50">Date</p>

                    <p className="mt-0.5 text-sm font-semibold text-[var(--ba-ink)]">
                      {activeDay.weekday}, {activeDay.date}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[var(--ba-line)]" />

                {/* Time */}

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="8.5"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                      />

                      <path
                        d="M12 7V12L15.5 14"
                        stroke="var(--ba-sage-dark)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="flex-1">
                    <p className="text-xs text-[var(--ba-ink)]/50">Time</p>

                    <p className="mt-0.5 text-sm font-semibold text-[var(--ba-ink)]">
                      {activeSlot}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-8 inline-flex items-center justify-center rounded-xl border border-[var(--ba-line)] px-5 py-3 text-sm font-semibold text-[var(--ba-ink)] transition hover:border-[var(--ba-sage-dark)] hover:bg-[var(--ba-paper)]"
            >
              Book another visit
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile / Tablet */}

          <main className="flex min-h-[100dvh] flex-col bg-[var(--ba-navy-deep)] px-6 pb-6 pt-10 text-white lg:hidden">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ba-gold)]">
                Care at your door
              </span>

              <h1 className="ba-display mt-2 text-3xl leading-tight">
                Book an appointment
                <br />
                with a caregiver
              </h1>

              <ul className="mt-5 space-y-2.5">
                {BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-2.5 text-sm text-white/85"
                  >
                    <Check light />

                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex-1 space-y-7">
              <ContactFields {...contactFieldsProps} light />
              <AddOnTests
                tests={tests}
                selectedTests={selectedTests}
                setSelectedTests={setSelectedTests}
                search={testSearch}
                setSearch={setTestSearch}
                loading={testsLoading}
                error={testsError}
              />
              <LocationAccess
                location={location}
                loading={locationLoading}
                error={locationError}
                onRequest={requestLocation}
                light
              />

              <DatePicker {...datePickerProps} light />

              <TimeSlots {...timeSlotsProps} light />
            </div>

            <div className="sticky bottom-0 bg-[var(--ba-navy-deep)] pb-1 pt-5">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!canContinue || loading}
                className={`flex h-12 w-full items-center justify-center rounded-lg bg-white text-sm font-medium text-[var(--ba-navy-deep)] transition hover:bg-white/90 ${
                  loading
                    ? "cursor-wait"
                    : "disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-black/40"
                }`}
              >
                {loading ? <Dots /> : "Continue"}
              </button>

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/40">
                <span className="mt-0.5 shrink-0">
                  <InfoIcon light />
                </span>
                All information shared is confidential and used only to schedule
                and confirm this visit.
              </p>
            </div>
          </main>

          {/* Desktop */}

          <main className="hidden justify-center bg-[var(--ba-paper)] px-6 py-16 lg:flex">
            <div className="grid w-[960px] overflow-hidden rounded-2xl border border-[var(--ba-line)] shadow-xl lg:grid-cols-[420px_540px]">
              {/* Left Pitch */}

              <div className="flex flex-col justify-between bg-[var(--ba-navy-deep)] p-11 text-white">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ba-gold)]">
                    Care at your door
                  </span>

                  <h1 className="ba-display mt-3 text-4xl leading-[1.15]">
                    Book an appointment
                    <br />
                    with a caregiver
                  </h1>

                  <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
                    Choose your service and a time that works. A vetted
                    caregiver comes straight to your address.
                  </p>

                  <ul className="mt-8 space-y-4">
                    {BENEFITS.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-center gap-3 text-sm text-white/85"
                      >
                        <Check light />

                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-16 flex items-center gap-2">
                  <Shield light />

                  <span className="text-xs text-white/50">
                    Privacy and confidentiality guaranteed.
                  </span>
                </div>
              </div>

              {/* Right Action */}

              <div className="flex flex-col bg-white p-11">
                <div className="min-h-0 flex-1 space-y-7 overflow-y-auto pb-3 pr-1">
                  <ContactFields {...contactFieldsProps} />
                  <AddOnTests
                    tests={tests}
                    selectedTests={selectedTests}
                    setSelectedTests={setSelectedTests}
                    search={testSearch}
                    setSearch={setTestSearch}
                    loading={testsLoading}
                    error={testsError}
                  />
                  <LocationAccess
                    location={location}
                    loading={locationLoading}
                    error={locationError}
                    onRequest={requestLocation}
                  />

                  <DatePicker {...datePickerProps} />

                  <TimeSlots {...timeSlotsProps} />
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={!canContinue || loading}
                    className={`flex h-12 w-full items-center justify-center rounded-lg bg-[var(--ba-navy)] text-sm font-medium text-white transition hover:bg-[var(--ba-navy-deep)] ${
                      loading
                        ? "cursor-wait"
                        : "disabled:cursor-not-allowed disabled:bg-black/10 disabled:text-black/40"
                    }`}
                  >
                    {loading ? <Dots /> : "Continue"}
                  </button>

                  <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-[var(--ba-ink)]/50">
                    <span className="mt-0.5 shrink-0">
                      <InfoIcon />
                    </span>

                    <span>
                      All information shared is confidential and used only to
                      schedule and confirm this visit.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </main>
        </>
      )}
    </div>
  );
}
