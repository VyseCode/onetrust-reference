import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trust Center | Privacy Operations",
  description:
    "A fictional privacy operations workspace for inventory, privacy requests, assessments, consent, and policy tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
