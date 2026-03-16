import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "../context/AuthProvider";
import { Be_Vietnam_Pro } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next"

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  title: "Aioka – Your Sleepless Team of Digital Agents",
  description: "@macitch.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={beVietnamPro.className}>
        <AuthProvider>{children}</AuthProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}

