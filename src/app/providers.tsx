"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SeasonalDecorations } from "@/components/theme/SeasonalDecorations";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SeasonalDecorations />
        {children}
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: {
              borderRadius: "1rem",
              fontFamily: "var(--font-be-vietnam-pro), sans-serif",
            },
          }}
        />
      </ThemeProvider>
    </AuthProvider>
  );
}
