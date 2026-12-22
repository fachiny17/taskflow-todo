import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { AuthProvider } from "@/components/auth-provider";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Taskflow",
  description: "A focused workspace for managing team lists and tasks.",
  icons: { icon: "/taskflow-mark.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={geistSans.variable + " " + geistMono.variable}
    >
      <body>
        <Script id="taskflow-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
