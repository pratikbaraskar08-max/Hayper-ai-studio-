import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HAYPER AI",
  description: "Your intelligent workspace",
  applicationName: "HAYPER AI"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}