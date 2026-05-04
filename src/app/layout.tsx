import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finance Flow — Gestão Financeira Inteligente",
  description: "Gerencie suas finanças pessoais com inteligência. Controle receitas, despesas, orçamentos e metas financeiras em uma plataforma moderna e completa.",
  keywords: "finanças, gestão financeira, controle de gastos, orçamento, metas financeiras",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
