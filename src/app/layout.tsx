import type { Metadata, Viewport } from "next";
import { Inter, Oxanium } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { getLocale, getMessages } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const oxanium = Oxanium({ subsets: ["latin"], variable: "--font-oxanium", weight: ["500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: { default: site.title, template: `%s · ${site.shortTitle}` },
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#040a17", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = getMessages(locale);

  return (
    <html lang={locale} className={`${inter.variable} ${oxanium.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="snow" aria-hidden="true"><span /></div>
        <SiteHeader locale={locale} labels={t.nav} />
        <main id="main">{children}</main>
        <SiteFooter nav={t.nav} note={t.common.footerNote} />
        <MobileBottomNav labels={t.nav} />
      </body>
    </html>
  );
}
