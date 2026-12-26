"use client";

import { useEffect } from "react";
import { iniciarPwa } from "@/lib/pwa";

export function RegistroPwa() {
  useEffect(() => {
    iniciarPwa();
  }, []);
  return null;
}
