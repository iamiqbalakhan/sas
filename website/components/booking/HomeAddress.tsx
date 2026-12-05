"use client";

import { useCallback, useState } from "react";
import { Check, Crosshair, LoaderCircle, MapPin } from "lucide-react";

/**
 * Home visit address for every booking form: the visitor can type the address
 * (area, building / street, flat / villa) and/or share their current location.
 * Either one is enough to book.
 */

export type GeoLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
};

export const DUBAI_AREAS = [
  "Al Barsha",
  "Al Furjan",
  "Al Nahda",
  "Al Qusais",
  "Al Warqa",
  "Arabian Ranches",
  "Business Bay",
  "Deira",
  "Discovery Gardens",
  "Downtown Dubai",
  "Dubai Hills Estate",
  "Dubai Marina",
  "Dubai Silicon Oasis",
  "Dubai Sports City",
  "International City",
  "Jumeirah",
  "Jumeirah Beach Residence (JBR)",
  "Jumeirah Lake Towers (JLT)",
  "Jumeirah Village Circle (JVC)",
  "Jumeirah Village Triangle (JVT)",
  "Karama",
  "Mirdif",
  "Motor City",
  "Palm Jumeirah",
  "Bur Dubai",
  "Al Satwa",
  "The Greens",
  "Umm Suqeim",
  "Sharjah",
  "Ajman",
];

export function useHomeAddress() {
  const [area, setArea] = useState("");
  const [building, setBuilding] = useState("");
  const [unit, setUnit] = useState("");
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const requestLocation = useCallback(() => {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Your browser can't share location. Please type your address instead.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
          capturedAt: new Date().toISOString(),
        });
        setLocationLoading(false);
      },
      (geoError) => {
        setLocationError(
          geoError.code === 1
            ? "Location permission was denied. You can type your address instead."
            : geoError.code === 3
              ? "Location request timed out. Try again, or type your address."
              : "We could not find your location. Please type your address.",
        );
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);

  const clearLocation = useCallback(() => setLocation(null), []);

  const reset = useCallback(() => {
    setArea("");
    setBuilding("");
    setUnit("");
    setLocation(null);
    setLocationError("");
  }, []);

  const unitLabel = /^\d[\w-]*$/.test(unit.trim()) ? `Flat/Villa ${unit.trim()}` : unit.trim();
  const fullAddress = [unitLabel, building, area].map((part) => part.trim()).filter(Boolean).join(", ");
  const hasTypedAddress = area.trim().length >= 2 && building.trim().length >= 2;
  const isComplete = hasTypedAddress || Boolean(location);

  /** Fields to spread into the booking API payload. */
  const payload = {
    address: fullAddress || undefined,
    location: location
      ? {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser-geolocation",
          capturedAt: location.capturedAt,
        }
      : undefined,
  };

  const missingMessage = isComplete
    ? ""
    : area.trim() || building.trim()
      ? "Please add both the area and the building or villa name."
      : "Please type your address or tap \"Use my current location\".";

  return {
    area,
    setArea,
    building,
    setBuilding,
    unit,
    setUnit,
    location,
    locationLoading,
    locationError,
    requestLocation,
    clearLocation,
    reset,
    fullAddress,
    hasTypedAddress,
    isComplete,
    missingMessage,
    payload,
  };
}

export type HomeAddressState = ReturnType<typeof useHomeAddress>;

export default function HomeAddressFields({
  state,
  inputClassName,
  labelClassName = "mb-1.5 block text-xs font-semibold text-[var(--ba-ink)]/70",
  dark = false,
  idPrefix = "addr",
  title = "Home visit address",
}: {
  state: HomeAddressState;
  inputClassName: string;
  labelClassName?: string;
  dark?: boolean;
  idPrefix?: string;
  title?: string;
}) {
  const muted = dark ? "text-white/60" : "text-[var(--ba-ink)]/60";
  const { location } = state;

  return (
    <section className="space-y-3" aria-labelledby={`${idPrefix}-title`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`${idPrefix}-title`} className="text-sm font-semibold">
            {title}
          </h3>
          <p className={`mt-1 text-xs leading-5 ${muted}`}>
            Type your address, share your current location, or both.
          </p>
        </div>
        <MapPin className="h-5 w-5 shrink-0 text-[var(--ba-gold)]" aria-hidden="true" />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-area`} className={labelClassName}>
          Area / community
        </label>
        <input
          id={`${idPrefix}-area`}
          type="text"
          list={`${idPrefix}-areas`}
          value={state.area}
          onChange={(e) => state.setArea(e.target.value)}
          placeholder="e.g. Dubai Marina, Al Barsha"
          autoComplete="address-level2"
          maxLength={120}
          className={inputClassName}
        />
        <datalist id={`${idPrefix}-areas`}>
          {DUBAI_AREAS.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor={`${idPrefix}-building`} className={labelClassName}>
            Building / villa / street
          </label>
          <input
            id={`${idPrefix}-building`}
            type="text"
            value={state.building}
            onChange={(e) => state.setBuilding(e.target.value)}
            placeholder="e.g. Marina Heights Tower"
            autoComplete="address-line1"
            maxLength={160}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-unit`} className={labelClassName}>
            Flat / villa no.
          </label>
          <input
            id={`${idPrefix}-unit`}
            type="text"
            value={state.unit}
            onChange={(e) => state.setUnit(e.target.value)}
            placeholder="e.g. 1203"
            autoComplete="address-line2"
            maxLength={40}
            className={inputClassName}
          />
        </div>
      </div>

      {location ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-300/60 bg-emerald-50/70 p-3 text-emerald-900">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 text-xs leading-5">
            <p className="text-sm font-semibold">Current location added</p>
            {location.accuracy !== null && <p>Accuracy about {Math.round(location.accuracy)} m</p>}
            <div className="mt-1 flex gap-4">
              <button type="button" onClick={state.requestLocation} className="font-semibold underline underline-offset-2">
                Update
              </button>
              <button type="button" onClick={state.clearLocation} className="font-semibold underline underline-offset-2">
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={state.requestLocation}
          disabled={state.locationLoading}
          className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
            dark
              ? "border-white/25 text-white hover:bg-white/10"
              : "border-[var(--ba-gold)] bg-[var(--ba-gold)]/5 text-[var(--ba-navy-deep)] hover:bg-[var(--ba-gold)]/10"
          }`}
        >
          {state.locationLoading ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Detecting location...
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4" aria-hidden="true" />
              {state.hasTypedAddress ? "Also share my current location (optional)" : "Use my current location"}
            </>
          )}
        </button>
      )}

      {state.locationError && (
        <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-700">
          {state.locationError}
        </p>
      )}
    </section>
  );
}
