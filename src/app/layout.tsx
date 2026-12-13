import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const outfit = localFont({
  src: "./fonts/outfit-latin.woff2",
  variable: "--font-outfit",
  weight: "100 900",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CramDeck — Last-Minute Exam Survival Workspace",
  description:
    "Zero-clutter AI exam survival workspace transforming raw syllabi into time-boxed YouTube playlists, timestamped cheat sheets, and active recall quizzes.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF7F6] text-[#1F311E] font-sans selection:bg-[#D9ADCA]/45 selection:text-[#1F311E] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
