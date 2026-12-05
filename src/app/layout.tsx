import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { StoreSync } from "@/components/StoreSync";
import { Toaster } from "@/components/Toaster";

export const metadata: Metadata = {
  title: "Satchel: everything travels with you",
  description:
    "Satchel is LinkedIn for doctors: one verified profile that travels with the doctor to every hospital, plus fast shift matching and privacy-safe patient transfers.",
};

export const viewport: Viewport = {
  themeColor: "#f4effd",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <StoreSync />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
