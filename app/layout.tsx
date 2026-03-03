import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Prompt Architect",
  description: "Turn vague ideas into prompts that actually work.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} font-sans antialiased bg-white text-black dark:bg-[#0B0C10] dark:text-gray-100 transition-colors duration-300`}
      >
        {children}
      </body>
    </html>
  );
}