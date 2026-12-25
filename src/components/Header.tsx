"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Send, X } from "lucide-react";

import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/SocialIcons";
import { useState } from "react";

import { Mark, Wordmark } from "@/components/Brand";
import type { SiteSettings } from "@/lib/types";

const leftLinks = [
  { href: "/noticias", label: "Notícias" },
  { href: "/jogos", label: "Jogos" },
  { href: "/plantel", label: "Plantel" },
];

const rightLinks = [
  { href: "/galeria", label: "Galeria" },
  { href: "/sobre", label: "Sobre" },
];

const mobileLinks = [
  { href: "/", label: "Início" },
  ...leftLinks,
  ...rightLinks,
  { href: "/patrocinadores", label: "Patrocinadores" },
  { href: "/contacto", label: "Contacto" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navClass = (href: string) =>
    `text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-cyan ${
      isActive(pathname, href) ? "text-cyan" : "text-white/75"
    }`;

  return (
    <header className="relative z-40">
      <div className="hidden border-b border-white/5 bg-[#020711] lg:block">
        <div className="container-x flex h-9 items-center justify-between text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          <p>{settings.address}</p>
          <div className="flex items-center gap-5">
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-cyan">
                <InstagramIcon size={14} />
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-cyan">
                <FacebookIcon size={14} />
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-cyan">
                <YoutubeIcon size={15} />
              </a>
            )}
            <Link href="/contacto" className="hover:text-cyan">Contacto</Link>
            <Link href="/entrar" className="text-cyan/80 hover:text-cyan">Área reservada</Link>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-50 border-b border-white/10 bg-bg/92 backdrop-blur-xl">
        <div className="container-x flex h-[4.6rem] items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <nav aria-label="Navegação esquerda" className="hidden items-center gap-7 lg:flex">
            {leftLinks.map((link) => (
              <Link key={link.href} href={link.href} className={navClass(link.href)} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>

          <Link href="/" className="flex items-center gap-3" aria-label="FLYONE — início">
            <Mark className="h-10 w-12 shrink-0" />
            <Wordmark />
          </Link>

          <div className="hidden items-center justify-end gap-7 lg:flex">
            {rightLinks.map((link) => (
              <Link key={link.href} href={link.href} className={navClass(link.href)} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
            <Link href="/pedir-jogo" className="btn-primary !px-4 !py-2.5 !text-[0.68rem]">
              <Send size={13} /> Pedir jogo
            </Link>
          </div>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded border border-white/10 text-cyan lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Navegação móvel" className="border-t border-white/10 bg-bg2 lg:hidden">
            <div className="container-x grid gap-1 py-4">
              {mobileLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`border-b border-white/5 px-1 py-3 font-display text-sm uppercase tracking-[0.14em] ${
                    isActive(pathname, link.href) ? "text-cyan" : "text-white/80"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 flex gap-3">
                <Link href="/pedir-jogo" onClick={() => setOpen(false)} className="btn-primary flex-1">
                  Pedir jogo
                </Link>
                <Link href="/entrar" onClick={() => setOpen(false)} className="btn-outline">
                  Entrar
                </Link>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
