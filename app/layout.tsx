import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "porsche. Premium Showcase",
  description: "A full-screen car showcase with a scroll-timed hero and garage mode.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Early TLS handshake for Google Draco WASM decoder used by model-viewer */}
        <link rel="preconnect" href="https://www.gstatic.com" crossOrigin="anonymous" />
        {/* Preload only the primary hero GLB so bandwidth isn't contended */}
        <link
          rel="preload"
          href="/cars/models/car-03/scene.glb"
          as="fetch"
          crossOrigin="anonymous"
          fetchPriority="high"
        />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
