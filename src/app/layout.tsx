import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { StoreSync } from "@/components/StoreSync";
import { Toaster } from "@/components/Toaster";

const dm = localFont({
  src: "../fonts/DMSans.ttf",
  variable: "--font-dm",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Satchel — Less admin. Faster critical care.",
  description:
    "Satchel reduces administrative burden in resource-constrained critical care for doctors, nurses and hospital administrators—combining patient transfers, hospital protocols and personnel onboarding in one auditable platform.",
};

export const viewport: Viewport = {
  themeColor: "#1b1626",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${dm.variable} antialiased`}>
        <StoreSync />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
