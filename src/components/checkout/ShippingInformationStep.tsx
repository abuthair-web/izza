"use client";

import { AlertCircle, Briefcase, CheckCircle2, Home, MapPin, ShieldCheck } from "lucide-react";
import { checkPincodeServiceability } from "@/lib/pincode";
import type { Address, StoreSettings } from "@/types/commerce";

export interface ShippingFormValues {
  email: string;
  phone: string;
  full_name: string;
  address_type: "Home" | "Work";
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  state: string;
  postal_code: string;
  save_address: boolean;
}

interface ShippingInformationStepProps {
  values: ShippingFormValues;
  errors: Partial<Record<keyof ShippingFormValues, string>>;
  savedAddresses: Address[];
  settings?: Pick<StoreSettings, "flat_shipping_paise" | "free_shipping_threshold_paise">;
  onChange: <K extends keyof ShippingFormValues>(
    field: K,
    value: ShippingFormValues[K]
  ) => void;
  onBlurField: (field: keyof ShippingFormValues) => void;
  onSelectSavedAddress: (address: Address) => void;
}

const INDIAN_STATES = [
  "Tamil Nadu",
  "Karnataka",
  "Kerala",
  "Andhra Pradesh",
  "Telangana",
  "Maharashtra",
  "Delhi",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "West Bengal",
  "Punjab",
  "Haryana",
  "Madhya Pradesh",
  "Odisha",
  "Bihar",
  "Assam",
  "Chandigarh",
  "Chhattisgarh",
  "Goa",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Uttarakhand",
  "Puducherry",
];

export function ShippingInformationStep({
  values,
  errors,
  savedAddresses,
  settings,
  onChange,
  onBlurField,
  onSelectSavedAddress,
}: ShippingInformationStepProps) {
  const pinCheck =
    values.postal_code.trim().length === 6 && !errors.postal_code
      ? checkPincodeServiceability(
          values.postal_code,
          settings ?? { flat_shipping_paise: 0, free_shipping_threshold_paise: 0 }
        )
      : null;
  return (
    <section
      aria-labelledby="shipping-step-heading"
      className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-tint-plum/70 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum text-xs font-semibold text-white">
            1
          </span>
          <div>
            <h2
              id="shipping-step-heading"
              className="font-display text-2xl font-semibold text-ink leading-none"
            >
              Delivery Address
            </h2>
            <p className="mt-1 text-xs text-muted">
              Where should we deliver your order?
            </p>
          </div>
        </div>

        <span className="text-xs font-medium text-plum">
          Step 1 of 2
        </span>
      </div>

      <div className="p-5 sm:p-7">
        {/* Saved Addresses Selector */}
        {savedAddresses.length > 0 && (
          <div className="mb-6 border-b border-border pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              Use a Saved Address
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => onSelectSavedAddress(addr)}
                  className="flex items-start gap-3 border border-border bg-canvas p-3.5 text-left text-xs transition hover:border-ink"
                >
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-ink">
                      {addr.full_name}{" "}
                      {addr.label ? (
                        <span className="ml-1 border border-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted">
                          {addr.label}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 text-muted">
                      {addr.line1}, {addr.city}, {addr.state} — {addr.postal_code}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-ink">
                      +91 {addr.phone}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Country badge */}
          <div className="sm:col-span-2 flex items-center justify-between border border-border bg-canvas px-4 py-2.5 text-xs">
            <span className="text-muted">Country / Region</span>
            <span className="font-semibold text-ink">India (INR ₹)</span>
          </div>

          {/* Full Name */}
          <div>
            <label
              htmlFor="checkout-fullname"
              className="block text-xs font-semibold text-ink"
            >
              Full name (First and Last name) <span className="text-danger">*</span>
            </label>
            <input
              id="checkout-fullname"
              type="text"
              autoComplete="name"
              required
              placeholder="e.g., Priya Lakshmi"
              value={values.full_name}
              onChange={(e) => onChange("full_name", e.target.value)}
              onBlur={() => onBlurField("full_name")}
              aria-invalid={Boolean(errors.full_name)}
              aria-describedby={
                errors.full_name ? "checkout-fullname-error" : undefined
              }
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:outline-none ${
                errors.full_name
                  ? "border-danger"
                  : "border-border focus:border-ink"
              }`}
            />
            {errors.full_name && (
              <p id="checkout-fullname-error" className="mt-1 text-xs text-danger">
                {errors.full_name}
              </p>
            )}
          </div>

          {/* Digits-only 10-digit Mobile Number */}
          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-xs font-semibold text-ink"
            >
              Mobile number (10 digits only) <span className="text-danger">*</span>
            </label>
            <div
              className={`mt-1.5 flex h-12 items-center border bg-white ${
                errors.phone
                  ? "border-danger"
                  : "border-border focus-within:border-ink"
              }`}
            >
              <span className="flex h-full items-center border-r border-border bg-stone/70 px-3 text-sm font-semibold text-ink">
                +91
              </span>
              <input
                id="checkout-phone"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel-national"
                required
                placeholder="9876543210"
                value={values.phone}
                onChange={(e) =>
                  onChange("phone", e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData
                    .getData("text")
                    .replace(/\D/g, "")
                    .replace(/^91/, "")
                    .slice(0, 10);
                  onChange("phone", pasted);
                }}
                onBlur={() => onBlurField("phone")}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "checkout-phone-error" : "checkout-phone-help"
                }
                className="h-full w-full bg-transparent px-3.5 text-base font-medium tracking-wider text-ink tabular-nums placeholder:font-normal placeholder:tracking-normal placeholder:text-muted/70 focus:outline-none"
              />
            </div>
            {errors.phone ? (
              <p id="checkout-phone-error" className="mt-1 text-xs text-danger">
                {errors.phone}
              </p>
            ) : (
              <p id="checkout-phone-help" className="mt-1 text-[11px] text-muted">
                Used for delivery courier coordination &amp; OTP updates.
              </p>
            )}
          </div>

          {/* Email */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-email"
              className="block text-xs font-semibold text-ink"
            >
              Email for Order Confirmation &amp; GST Receipt{" "}
              <span className="text-danger">*</span>
            </label>
            <input
              id="checkout-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="name@example.com"
              value={values.email}
              onChange={(e) => onChange("email", e.target.value)}
              onBlur={() => onBlurField("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "checkout-email-error" : undefined}
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:outline-none ${
                errors.email ? "border-danger" : "border-border focus:border-ink"
              }`}
            />
            {errors.email && (
              <p id="checkout-email-error" className="mt-1 text-xs text-danger">
                {errors.email}
              </p>
            )}
          </div>

          {/* PIN Code + City + State */}
          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-xs font-semibold text-ink"
            >
              Pincode (6 digits) <span className="text-danger">*</span>
            </label>
            <input
              id="checkout-pincode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="postal-code"
              maxLength={6}
              required
              placeholder="636005"
              value={values.postal_code}
              onChange={(e) =>
                onChange("postal_code", e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              onBlur={() => onBlurField("postal_code")}
              aria-invalid={Boolean(errors.postal_code)}
              aria-describedby={
                errors.postal_code ? "checkout-pincode-error" : undefined
              }
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base tracking-wider text-ink tabular-nums placeholder:tracking-normal placeholder:text-muted/70 focus:outline-none ${
                errors.postal_code
                  ? "border-danger"
                  : "border-border focus:border-ink"
              }`}
            />
            {errors.postal_code ? (
              <p id="checkout-pincode-error" className="mt-1 text-xs text-danger">
                {errors.postal_code}
              </p>
            ) : pinCheck && pinCheck.status === "available" ? (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-teal">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{pinCheck.message}</span>
              </p>
            ) : pinCheck && pinCheck.status === "unavailable" ? (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{pinCheck.message}</span>
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="checkout-city"
              className="block text-xs font-semibold text-ink"
            >
              Town / City <span className="text-danger">*</span>
            </label>
            <input
              id="checkout-city"
              type="text"
              autoComplete="address-level2"
              required
              placeholder="e.g., Salem"
              value={values.city}
              onChange={(e) => onChange("city", e.target.value)}
              onBlur={() => onBlurField("city")}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "checkout-city-error" : undefined}
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:outline-none ${
                errors.city ? "border-danger" : "border-border focus:border-ink"
              }`}
            />
            {errors.city && (
              <p id="checkout-city-error" className="mt-1 text-xs text-danger">
                {errors.city}
              </p>
            )}
          </div>

          {/* Flat / House No / Building */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-line1"
              className="block text-xs font-semibold text-ink"
            >
              Flat, House no., Building, Company, Apartment{" "}
              <span className="text-danger">*</span>
            </label>
            <input
              id="checkout-line1"
              type="text"
              autoComplete="address-line1"
              required
              placeholder="Door No, Building / Street"
              value={values.line1}
              onChange={(e) => onChange("line1", e.target.value)}
              onBlur={() => onBlurField("line1")}
              aria-invalid={Boolean(errors.line1)}
              aria-describedby={errors.line1 ? "checkout-line1-error" : undefined}
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:outline-none ${
                errors.line1 ? "border-danger" : "border-border focus:border-ink"
              }`}
            />
            {errors.line1 && (
              <p id="checkout-line1-error" className="mt-1 text-xs text-danger">
                {errors.line1}
              </p>
            )}
          </div>

          {/* Area / Street / Sector */}
          <div>
            <label
              htmlFor="checkout-line2"
              className="block text-xs font-semibold text-ink"
            >
              Area, Street, Sector, Village{" "}
              <span className="font-normal text-muted">(Optional)</span>
            </label>
            <input
              id="checkout-line2"
              type="text"
              autoComplete="address-line2"
              placeholder="Locality / Colony"
              value={values.line2}
              onChange={(e) => onChange("line2", e.target.value)}
              className="mt-1.5 h-12 w-full border border-border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
          </div>

          {/* Landmark */}
          <div>
            <label
              htmlFor="checkout-landmark"
              className="block text-xs font-semibold text-ink"
            >
              Landmark <span className="font-normal text-muted">(Optional)</span>
            </label>
            <input
              id="checkout-landmark"
              type="text"
              placeholder="e.g., Near Sona College"
              value={values.landmark}
              onChange={(e) => onChange("landmark", e.target.value)}
              className="mt-1.5 h-12 w-full border border-border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
          </div>

          {/* State */}
          <div>
            <label
              htmlFor="checkout-state"
              className="block text-xs font-semibold text-ink"
            >
              State <span className="text-danger">*</span>
            </label>
            <select
              id="checkout-state"
              autoComplete="address-level1"
              required
              value={values.state}
              onChange={(e) => onChange("state", e.target.value)}
              onBlur={() => onBlurField("state")}
              aria-invalid={Boolean(errors.state)}
              className={`mt-1.5 h-12 w-full border bg-white px-3.5 text-base text-ink focus:outline-none ${
                errors.state ? "border-danger" : "border-border focus:border-ink"
              }`}
            >
              <option value="">Choose a state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.state && (
              <p className="mt-1 text-xs text-danger">{errors.state}</p>
            )}
          </div>

          {/* Address Type (Amazon-style Home / Work delivery preference) */}
          <div>
            <span className="block text-xs font-semibold text-ink">
              Address Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              {(["Home", "Work"] as const).map((type) => {
                const active = values.address_type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onChange("address_type", type)}
                    className={`flex h-12 items-center justify-center gap-2 border text-xs font-medium transition ${
                      active
                        ? "border-ink bg-stone font-semibold text-ink"
                        : "border-border bg-white text-muted hover:border-ink/60"
                    }`}
                  >
                    {type === "Home" ? (
                      <Home className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    ) : (
                      <Briefcase className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    )}
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-[11px] text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>
            Safe &amp; private: your delivery details are encrypted and shared only with our courier partner.
          </span>
        </div>
      </div>
    </section>
  );
}
