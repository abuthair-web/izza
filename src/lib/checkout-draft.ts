"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ShippingFormValues } from "@/components/checkout/ShippingInformationStep";

export const CHECKOUT_SHIPPING_STORAGE_KEY = "izza_checkout_shipping";
const DRAFT_EVENT = "izza_checkout_draft_change";

export function validateShippingForm(
  values: ShippingFormValues
): Partial<Record<keyof ShippingFormValues, string>> {
  const errors: Partial<Record<keyof ShippingFormValues, string>> = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!/^[6-9]\d{9}$/.test(values.phone.trim())) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }
  if (values.full_name.trim().length < 2) {
    errors.full_name = "Enter recipient's full name.";
  }
  if (values.line1.trim().length < 5) {
    errors.line1 = "Enter flat, house no., building, or street.";
  }
  if (values.city.trim().length < 2) {
    errors.city = "Enter your city or district.";
  }
  if (values.state.trim().length < 2) {
    errors.state = "Select your state.";
  }
  if (!/^[1-9]\d{5}$/.test(values.postal_code.trim())) {
    errors.postal_code = "Enter a valid 6-digit PIN code.";
  }

  return errors;
}

export function parseShippingDraft(
  raw: string | null
): ShippingFormValues | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ShippingFormValues>;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.phone !== "string" ||
      typeof parsed.full_name !== "string" ||
      typeof parsed.line1 !== "string" ||
      typeof parsed.city !== "string" ||
      typeof parsed.state !== "string" ||
      typeof parsed.postal_code !== "string"
    ) {
      return null;
    }
    return {
      email: parsed.email,
      phone: parsed.phone,
      full_name: parsed.full_name,
      address_type: parsed.address_type === "Work" ? "Work" : "Home",
      line1: parsed.line1,
      line2: typeof parsed.line2 === "string" ? parsed.line2 : "",
      landmark: typeof parsed.landmark === "string" ? parsed.landmark : "",
      city: parsed.city,
      state: parsed.state,
      postal_code: parsed.postal_code,
      save_address: Boolean(parsed.save_address),
    };
  } catch {
    return null;
  }
}

export function saveShippingDraft(values: ShippingFormValues): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CHECKOUT_SHIPPING_STORAGE_KEY,
      JSON.stringify(values)
    );
    window.dispatchEvent(new Event(DRAFT_EVENT));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearShippingDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CHECKOUT_SHIPPING_STORAGE_KEY);
    window.dispatchEvent(new Event(DRAFT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeDraft(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(DRAFT_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(DRAFT_EVENT, handler);
  };
}

function getDraftRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(CHECKOUT_SHIPPING_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getNullSnapshot(): null {
  return null;
}

const emptySubscribe = () => () => {};

export function useShippingDraft(): {
  draft: ShippingFormValues | null;
  ready: boolean;
} {
  const ready = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const raw = useSyncExternalStore(subscribeDraft, getDraftRaw, getNullSnapshot);
  const draft = useMemo(() => parseShippingDraft(raw), [raw]);

  return { draft, ready };
}
