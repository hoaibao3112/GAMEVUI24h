import type { Metadata } from "next";
import { Baloo_2, JetBrains_Mono, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["vietnamese", "latin"],
  weight: ["700", "800"],
  variable: "--font-baloo2",
});

const nunito = Nunito({
  subsets: ["vietnamese", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-nunito",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["vietnamese", "latin"],
  weight: ["600", "700"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Quán Cờ Vỉa Hè — Cờ vua 3D trực tuyến",
  description:
    "Bước vào quán cà phê vỉa hè Việt Nam buổi chiều tà, gặp gỡ anh em và so tài cờ vua trực tuyến.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="vi"
      className={`${baloo2.variable} ${nunito.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-dark-brown text-on-surface font-body antialiased">
        {children}
      </body>
    </html>
  );
}
