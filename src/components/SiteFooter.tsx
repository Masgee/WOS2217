import Link from "next/link";
import { site } from "@/lib/site";
import type { Messages } from "@/lib/i18n/messages";

export function SiteFooter({ nav, note }: { nav: Messages["nav"]; note: string }) {
  const links = [
    { href: "/", label: nav.home },
    { href: "/alliances", label: nav.alliances },
    { href: "/rules", label: nav.rules },
    { href: "/events", label: nav.events },
    { href: "/guides", label: nav.guides },
    { href: "/hall-of-fame", label: nav.hallOfFame },
    { href: "/transfer", label: nav.transfer },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>State {site.stateNumber}</p>
          <p className="muted text-sm">{note}</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {links.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
