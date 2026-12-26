"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";

interface ClearCartOnMountProps {
  active: boolean;
  orderNumber?: string;
}

export function ClearCartOnMount({ active, orderNumber }: ClearCartOnMountProps) {
  const { clearCartAfterOrder, showToast } = useCart();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (active) {
      clearCartAfterOrder().catch(() => {});
      if (!notifiedRef.current && orderNumber) {
        notifiedRef.current = true;
        showToast(`Order placed! Order ID ${orderNumber} confirmed.`, "success");
      }
    }
  }, [active, orderNumber, clearCartAfterOrder, showToast]);

  return null;
}
