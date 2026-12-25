"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Messages } from "@/lib/i18n/messages";
import { Icon, type IconName } from "./Icon";

export function MobileBottomNav({ labels }: { labels: Messages["nav"] }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const items: { href: string; label: string; icon: IconName }[] = [
    { href: "/", label: labels.home, icon: "compass" },
    { href: "/alliances", label: labels.alliances, icon: "users" },
    { href: "/events", label: labels.events, icon: "calendar" },
    { href: "/guides", label: labels.guides, icon: "book" },
    { href: "/transfer", label: labels.transfer, icon: "flame" },
  ];

  return (
    <nav className="mobile-dock" aria-label="Mobile quick navigation">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isCurrent(item.href) ? "page" : undefined}
          className="mobile-dock__item"
        >
          <Icon name={item.icon} size={19} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
