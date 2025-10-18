import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata = {
  title: "P2P Chat",
  description: "Peer-to-peer communication using WebRTC",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={GeistMono.className}>{children}</body>
    </html>
  );
}
