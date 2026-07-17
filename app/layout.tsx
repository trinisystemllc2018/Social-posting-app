import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trini System — Post Scheduler",
  description: "Internal social scheduling tool for Trini System LLC",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#0b0e13] text-[#e8ecf1] font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
