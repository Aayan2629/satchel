import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { StoreSync } from "@/components/StoreSync";
import { Toaster } from "@/components/Toaster";
import { ThemeSwitcher, themeScript } from "@/components/ThemeSwitcher";

const dm = localFont({
  src: "../fonts/DMSans.ttf",
  variable: "--font-dm",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Satchel: credentialled once, ready anywhere",
  description:
    "Satchel is LinkedIn for doctors: one verified profile that travels with the doctor to every hospital, plus fast shift matching and privacy-safe patient transfers.",
};

export const viewport: Viewport = {
  themeColor: "#1b1626",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="original" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${dm.variable} antialiased`}>
        <StoreSync />
        {children}
        <Toaster />
        <ThemeSwitcher />
      </body>
    </html>
  );
}
