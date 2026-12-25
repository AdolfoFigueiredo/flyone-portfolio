import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";

import ProfileSwitcher from "@/components/ProfileSwitcher";
import { getActiveContext } from "@/lib/auth";
import { signOut } from "@/lib/actions";
import type { Role } from "@/lib/types";

const navItems: { href: string; label: string; roles: Role[] }[] = [
  { href: "/painel", label: "Resumo", roles: ["admin", "coach", "player"] },
  { href: "/painel/noticias", label: "Notícias", roles: ["admin", "coach"] },
  { href: "/painel/jogos", label: "Jogos", roles: ["admin", "coach"] },
  { href: "/painel/pedidos", label: "Pedidos", roles: ["admin", "coach"] },
  { href: "/painel/jogadores", label: "Jogadores", roles: ["admin", "coach"] },
  { href: "/painel/galeria", label: "Galeria", roles: ["admin", "coach"] },
  { href: "/painel/perfil", label: "Meu perfil", roles: ["player"] },
  { href: "/painel/definicoes", label: "Definições", roles: ["admin"] },
  { href: "/painel/membros", label: "Membros", roles: ["admin"] },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const context = await getActiveContext();
  if (!context) redirect("/entrar?next=/painel");

  const role = context.profile.role;
  const links = navItems.filter((item) => item.roles.includes(role));

  return (
    <div className="container-x py-10">
      <div className="panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/10 bg-gradient-to-r from-[#08214d]/70 to-transparent p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <p className="kicker">FLYONE · Painel</p>
            <h1 className="mt-1 font-display text-2xl font-semibold uppercase text-white">
              Olá, {context.profile.display_name}
            </h1>
            <p className="mt-1 text-xs text-muted">{context.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ProfileSwitcher profiles={context.profiles} activeId={context.profile.id} />
            <form action={signOut}>
              <button type="submit" className="flex items-center gap-1.5 rounded border border-white/15 px-3 py-1.5 text-xs text-muted hover:border-red-400/60 hover:text-red-300">
                <LogOut size={13} /> Sair
              </button>
            </form>
          </div>
        </div>

        <nav aria-label="Navegação do painel" className="scrollbar-none flex gap-1 overflow-x-auto border-b border-white/10 px-3 py-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted transition hover:bg-white/5 hover:text-cyan"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-5 md:p-7">{children}</div>
      </div>
    </div>
  );
}
