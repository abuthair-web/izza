"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";

export function ClearCartOnMount({ active }: { active: boolean }) {
  const { clearCartAfterOrder } = useCart();

  useEffect(() => {
    if (active) {
      clearCartAfterOrder().catch(() => {});
    }
  }, [active, clearCartAfterOrder]);

  return null;
}
