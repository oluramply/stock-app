import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "StockUp",
  description: "StockUp",
};

const Layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <>
      <html lang="en" className="dark">
        <body className="antialiased">{children}</body>
      </html>
    </>
  );
};

export default Layout;
