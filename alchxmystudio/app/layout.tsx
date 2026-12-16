import type { Metadata } from "next";
import { Noto_Serif, Courier_Prime } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation-bar";

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
});

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Alchxmy Studio",
  description: "Live by design. Build with Alchxmy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${notoSerif.variable} ${courierPrime.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col px-5">
        <Navigation />
        {children}
      </body>
    </html>
  );
}
