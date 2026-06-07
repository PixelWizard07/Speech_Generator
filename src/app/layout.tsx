import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpeechCraft AI — Generate Powerful Speeches Instantly",
  description: "AI-powered speech generator. Enter your topic, describe your vision, upload reference files, and get a professional speech in seconds.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
