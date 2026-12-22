import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { SHOP } from "@/config/shopData";
import Providers from "@/components/Providers";

// Self-hosted with metric-matched fallbacks, so headings do not jump on load.
const playfair = Playfair_Display({ subsets: ["latin", "latin-ext"], variable: "--font-display" });
const poppins = Poppins({
  subsets: ["latin", "latin-ext"], weight: ["300", "400", "500", "600", "700"], variable: "--font-body",
});

// Runs before first paint so motion-only styles never flash or shift layout.
const MOTION_FLAG = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion-ok","fog-pending")`;

export const metadata: Metadata = {
  title:       `${SHOP.name} — Premium Barbershop`,
  description: `${SHOP.name} — Where style meets precision. Book your appointment online.`,
  keywords:    "barbershop, haircut, beard trim, fade, booking",
  openGraph: {
    title:       `${SHOP.name} — Premium Barbershop`,
    description: "Book your premium haircut experience.",
    type:        "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sk" className={`${playfair.variable} ${poppins.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
      </head>
      <body className="antialiased">
        <I18nProvider>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
