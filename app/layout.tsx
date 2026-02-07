import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Second Brain Capture",
  description: "Capture notes and route them to your Supabase-powered second brain."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
