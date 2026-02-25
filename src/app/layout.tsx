import type { Metadata } from "next";
import { Inter, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: '--font-inter' });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: '--font-manrope' });
const ibm = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: '--font-ibm-plex-mono' });

export const metadata: Metadata = {
  title: "Echo Inmo - Control de Comisiones",
  description: "Gestión eficiente de repartos y liquidaciones",
};

export const viewport: import("next").Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="light">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block" rel="stylesheet" />
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet" />
      </head>
      <body className={`${inter.variable} ${manrope.variable} ${ibm.variable} font-display min-h-screen bg-background-light text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
