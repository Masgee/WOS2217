"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/lib/site";
import type { Locale, Messages } from "@/lib/i18n/messages";
import { Icon } from "./Icon";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";

/**
 * Responsive site navigation: one <nav> tree. It renders inline when every
 * link fits, otherwise collapses into a native popover (no fixed breakpoint).
 */
export function SiteHeader({ locale, labels }: { locale: Locale; labels: Messages["nav"] }) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
      import("@oddbird/popover-polyfill");
    }

    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = 0;
    const update = () => {
      const width = header.clientWidth;
      const isWide = header.classList.contains("is-wide");
      if (!isWide && width <= lastWidth) {
        lastWidth = width;
        return;
      }
      lastWidth = width;

      const wasOpen = menu.matches(":popover-open");
      header.classList.add("is-measuring", "is-wide");
      const fits = inner.scrollWidth <= inner.clientWidth;
      header.classList.toggle("is-wide", fits);

      if (fits) {
        menu.removeAttribute("popover");
      } else if (!menu.hasAttribute("popover")) {
        menu.setAttribute("popover", "auto");
        if (wasOpen) menu.showPopover();
      }
      requestAnimationFrame(() => header.classList.remove("is-measuring"));
    };

    const ro = new ResizeObserver(update);
    ro.observe(header);
    ro.observe(menu);
    update();
    return () => ro.disconnect();
  }, [locale]);

  useEffect(() => {
    const menu = menuRef.current;
    if (menu?.hasAttribute("popover") && menu.matches(":popover-open")) menu.hidePopover();
  }, [pathname]);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const links = [
    { href: "/", label: labels.home },
    { href: "/alliances", label: labels.alliances },
    { href: "/rules", label: labels.rules },
    { href: "/events", label: labels.events },
    { href: "/guides", label: labels.guides },
    { href: "/hall-of-fame", label: labels.hallOfFame },
  ];

  return (
    <header ref={headerRef} className="site-header">
      <div ref={innerRef} className="container header-inner">
        <Link href="/" className="site-logo" aria-label={`${site.title} home`}>
          <span className="site-logo__mark"><Icon name="snowflake" size={20} /></span>
          <span>
            <small>Whiteout Survival</small>
            State {site.stateNumber}
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <button className="menu-button" type="button" popoverTarget="site-menu" popoverTargetAction="toggle" aria-controls="site-menu">
            <Icon name="menu" size={18} />
            <span>{labels.menu}</span>
          </button>
          <ul id="site-menu" ref={menuRef} className="site-menu" popover="auto">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
            <li className="nav-cta">
              <Link href="/transfer" aria-current={isCurrent("/transfer") ? "page" : undefined}>{labels.transferCta}</Link>
            </li>
          </ul>
        </nav>

        <div className="cluster" style={{ ["--cluster-gap" as string]: "0.5rem" }}>
          <ThemeSwitcher />
          <LanguageSwitcher locale={locale} label={labels.language} />
        </div>
      </div>
    </header>
  );
}
