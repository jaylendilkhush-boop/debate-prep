import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Debate Prep — LD case & card generator",
  description:
    "Generate Lincoln-Douglas cases and cut evidence cards from topics, questions, links, and documents.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-serif antialiased">{children}</body>
    </html>
  );
}
