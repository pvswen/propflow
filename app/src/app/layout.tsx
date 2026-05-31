import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "PropFlow — Propostas que fecham negócios",
  description:
    "Gere propostas comerciais profissionais em segundos com IA. SaaS para freelancers, agências e prestadores de serviço.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${nunito.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html: `
try {
  var key = "propflow-theme";
  var stored = window.localStorage.getItem(key);
  var theme = stored === "light" || stored === "dark"
    ? stored
    : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
} catch (_) {
  document.documentElement.dataset.theme = "light";
  document.documentElement.style.colorScheme = "light";
}
`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
