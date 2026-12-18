import type { Metadata } from "next";
import { Albert_Sans, Big_Shoulders } from "next/font/google";
import "./globals.css";

const shoulders = Big_Shoulders({
  variable: "--font-shoulders",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

const albert = Albert_Sans({
  variable: "--font-albert",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Queen, Hive, or Calendar?",
  description:
    "A confound-controlled evaluation of acoustic queen-state detection on naturally occurring queenless episodes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${shoulders.variable} ${albert.variable}`}>
      <body className="font-sans antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
