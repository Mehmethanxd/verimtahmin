"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      {...props}
      // Script enjeksiyonunu kapatarak Next.js 16 hydration uyarısını önlüyoruz
      // Tema geçiş animasyonunu da kapatıyoruz (flash önleme)
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
