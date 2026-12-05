import type { Metadata, Viewport } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "Little Town Life · Cloverfield",
  description:
    "Explore a miniature town, make friends and build a life in Cloverfield.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Little Town Life",
    statusBarStyle: "black-translucent",
  },
  icons: { icon: "/assets/icon-192.png", apple: "/assets/icon-192.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#23453c",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
