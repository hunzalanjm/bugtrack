import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import Script from "next/script";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Bugtrack",
    template: "Bugtrack",
  },
  description: "An AI-powered software development and bug tracking platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <head>
        <Script id="theme-initializer" src="/theme-initializer.js" strategy="beforeInteractive" />
      </head>
      <body>{children}</body>
    </html>
  );
}
