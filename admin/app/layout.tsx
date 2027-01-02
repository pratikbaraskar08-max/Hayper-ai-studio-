import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "HAYPER AI Admin",
  description: "Private HAYPER AI administration workspace",
  applicationName: "HAYPER AI Admin"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}