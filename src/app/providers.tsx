"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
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
    </AuthProvider>
  );
}
