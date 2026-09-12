import type { Metadata } from "next";
import "./globals.css";
import "./about.css";
import "./owner.css";
import {InstallApp} from '@/components/install-app';
import {siteOrigin} from '@/lib/site-origin';

export const metadata: Metadata = {
  metadataBase:new URL(siteOrigin),
  manifest:'/manifest.webmanifest',
  openGraph:{type:'website',siteName:'NG Financial Services',title:'NG Financial Services',description:'Personal guidance for loans, insurance, investments, tax and business requirements in Ahmedabad.'},
  title: {default:"NG Financial Services | Personal financial guidance in Ahmedabad",template:"%s | NG Financial Services"},
  description: "Loans, insurance, investments, tax and business support in Naranpura, Ahmedabad. Talk to NG Financial Services about your next step.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/brand/logo.png",
    shortcut: "/brand/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}<InstallApp/></body>
    </html>
  );
}
