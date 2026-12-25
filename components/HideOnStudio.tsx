"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Sanity Studio fills the whole screen, so the shop header and footer would cover it. */
export default function HideOnStudio({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/studio") ? null : children;
}
