import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Central Coalfields Limited | A Miniratna Company",
  description:
    "Official Website of Central Coalfields Limited (CCL), a subsidiary of Coal India Limited committed to energy security, sustainable development and nation building.",
  icons: {
    icon: "/ccl-assets/ccl/assets/images/ccl-logo.png",
    shortcut: "/ccl-assets/ccl/assets/images/ccl-logo.png",
    apple: "/ccl-assets/ccl/assets/images/ccl-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          type="image/png"
          href="/ccl-assets/ccl/assets/images/ccl-logo.png"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
        />
        <link
          rel="stylesheet"
          href="/ccl-assets/ccl/assets/css/home-slider.css"
        />
        <link rel="stylesheet" href="/ccl-assets/ccl/assets/css/ccl.css" />
        <link
          rel="stylesheet"
          href="/ccl-assets/ccl/assets/css/page-headers.css"
        />
        <link
          rel="stylesheet"
          href="/ccl-assets/ccl/assets/css/area-card-background.css"
        />
      </head>
      <body>
        {children}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
