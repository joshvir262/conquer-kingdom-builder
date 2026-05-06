import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "700", "900"], variable: "--font-cinzel" });

export const metadata: Metadata = {
  title: "Conquer: Kingdom Builder",
  description: "Isometric Strategy Game",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} ${cinzel.variable} antialiased font-sans flex flex-col items-center justify-center`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
