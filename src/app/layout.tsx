import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Team Buda Jiu-Jitsu em Petrópolis",
  description:
    "Aulas de jiu-jitsu em Petrópolis com o mestre Buda, faixa preta 6º grau. Turmas infantil, feminina e para todos os níveis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
