import Link from "next/link";


import { Mark, Wordmark } from "@/components/Brand";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/SocialIcons";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#020712]">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Mark className="h-11 w-14" />
            <Wordmark />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
            {settings.about_text}
          </p>
          <div className="mt-5 flex gap-3">
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted hover:border-cyan hover:text-cyan">
                <InstagramIcon size={16} />
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted hover:border-cyan hover:text-cyan">
                <FacebookIcon size={16} />
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted hover:border-cyan hover:text-cyan">
                <YoutubeIcon size={17} />
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-display text-xs tracking-[0.22em] text-cyan">Explorar</h3>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            <li><Link href="/noticias" className="hover:text-white">Notícias</Link></li>
            <li><Link href="/jogos" className="hover:text-white">Jogos e resultados</Link></li>
            <li><Link href="/plantel" className="hover:text-white">Plantel</Link></li>
            <li><Link href="/galeria" className="hover:text-white">Galeria</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xs tracking-[0.22em] text-cyan">Clube</h3>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            <li><Link href="/sobre" className="hover:text-white">Sobre a FLYONE</Link></li>
            <li><Link href="/patrocinadores" className="hover:text-white">Patrocinadores</Link></li>
            <li><Link href="/pedir-jogo" className="hover:text-white">Pedir jogo</Link></li>
            <li><Link href="/contacto" className="hover:text-white">Contacto</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xs tracking-[0.22em] text-cyan">Contacto</h3>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            <li>{settings.address}</li>
            {settings.contact_email && (
              <li><a href={`mailto:${settings.contact_email}`} className="hover:text-white">{settings.contact_email}</a></li>
            )}
            <li>
              <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">
                Falar no WhatsApp ↗
              </a>
            </li>
            <li><Link href="/entrar" className="text-xs uppercase tracking-widest text-muted/80 hover:text-cyan">Área reservada</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-[0.7rem] uppercase tracking-[0.16em] text-muted/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.club_name} · {settings.club_tagline}</p>
          <p>Feito para voar em cada jogo</p>
        </div>
      </div>
    </footer>
  );
}
