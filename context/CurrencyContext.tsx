"use client";

import { createContext, useContext, ReactNode } from "react";
import type { Currency } from "../lib/checkout";
import { useStoredState } from "../lib/useStoredState";

interface CurrencyContextType {
  currency: Currency;
  toggleCurrency: () => void;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const parseCurrency = (value: unknown): Currency => (value === "USD" ? "USD" : "BDT");

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useStoredState("hopes-craft-currency", parseCurrency);
  const toggleCurrency = () => setCurrency((prev) => (prev === "USD" ? "BDT" : "USD"));

  return <CurrencyContext.Provider value={{ currency, toggleCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
