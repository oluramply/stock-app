import "./globals.css";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { dark } from "@clerk/themes";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "StockUp",
  description: "StockUp",
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const Layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <ClerkProvider appearance={{ theme: dark }}>
      <html lang="en" className="dark">
        <body className={cn("antialiased", inter.variable)}>{children}</body>
      </html>
    </ClerkProvider>
  );
};

export default Layout;
