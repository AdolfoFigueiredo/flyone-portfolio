"use client";

import { usePathname } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";

import { switchProfile } from "@/lib/actions";
import type { AccountProfile } from "@/lib/types";

const roleLabel: Record<string, string> = {
  admin: "Administrador",
  coach: "Treinador / Manager",
  player: "Jogador",
};

export default function ProfileSwitcher({
  profiles,
  activeId,
}: {
  profiles: AccountProfile[];
  activeId: string;
}) {
  const pathname = usePathname();
  if (profiles.length < 2) {
    const current = profiles.find((profile) => profile.id === activeId);
    return (
      <span className="text-xs text-muted">
        {current ? roleLabel[current.role] : ""}
      </span>
    );
  }

  return (
    <form action={switchProfile} className="flex items-center gap-2">
      <input type="hidden" name="redirect_to" value={pathname} />
      <label className="sr-only" htmlFor="profile-switcher">Perfil ativo</label>
      <select
        id="profile-switcher"
        name="profile_id"
        defaultValue={activeId}
        className="rounded border border-white/15 bg-bg px-2.5 py-1.5 text-xs text-white"
      >
        {profiles.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {roleLabel[profile.role] ?? profile.role} · {profile.display_name}
          </option>
        ))}
      </select>
      <button type="submit" className="flex items-center gap-1 rounded border border-cyan/40 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan hover:bg-cyan/10">
        <ArrowLeftRight size={12} /> Trocar
      </button>
    </form>
  );
}
