import React from "react";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Enforce consistent light/dark theme canvas across Rota Livre
  return (
    <div className="min-h-screen w-full bg-slate-950 font-sans tracking-tight text-slate-100 antialiased select-none">
      {children}
    </div>
  );
}
