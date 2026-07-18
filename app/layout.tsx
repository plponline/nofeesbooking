import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoFeesBooking",
  description: "Book services without hidden fees",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
