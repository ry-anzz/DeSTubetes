import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "D&S Tubetes | Indústria de Tubetes e Arruelas de Papel - São Paulo SP",
  description:
    "Fabricação e venda no atacado de tubetes e arruelas de papel de alta resistência. Despacho FOB para todo o Brasil.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${jetbrains.variable} scroll-smooth`}>
      <body className="bg-slate-50 text-slate-800 antialiased font-sans">{children}</body>
    </html>
  );
}
