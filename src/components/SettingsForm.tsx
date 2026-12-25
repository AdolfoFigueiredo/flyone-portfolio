"use client";

import { useActionState } from "react";

import { saveSettings, type ActionState } from "@/lib/content-actions";
import type { SiteSettings } from "@/lib/types";

const field = "field mt-2";

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettings, {} as ActionState);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <label>
        <span className="field-label">Nome do clube</span>
        <input name="club_name" defaultValue={settings.club_name} className={field} />
      </label>
      <label>
        <span className="field-label">Modalidade / slogan curto</span>
        <input name="club_tagline" defaultValue={settings.club_tagline} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Texto principal (hero)</span>
        <textarea name="hero_text" rows={2} defaultValue={settings.hero_text} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Sobre a equipa</span>
        <textarea name="about_text" rows={3} defaultValue={settings.about_text} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">História</span>
        <textarea name="history_text" rows={4} defaultValue={settings.history_text} className={field} />
      </label>
      <label>
        <span className="field-label">Link do WhatsApp público</span>
        <input name="whatsapp" type="url" defaultValue={settings.whatsapp} className={field} />
      </label>
      <label>
        <span className="field-label">Email de contacto</span>
        <input name="contact_email" type="email" defaultValue={settings.contact_email} className={field} />
      </label>
      <label>
        <span className="field-label">WhatsApp do admin (notificações)</span>
        <input name="admin_whatsapp" defaultValue={settings.admin_whatsapp} className={field} placeholder="2449xxxxxxxx" />
        <span className="mt-1 block text-xs text-muted">Número completo com indicativo, só dígitos. Usado em background para avisar de novos pedidos de jogo.</span>
      </label>
      <label>
        <span className="field-label">Localização</span>
        <input name="address" defaultValue={settings.address} className={field} />
      </label>
      <label>
        <span className="field-label">Instagram</span>
        <input name="instagram" type="url" defaultValue={settings.instagram} className={field} placeholder="https://instagram.com/…" />
      </label>
      <label>
        <span className="field-label">Facebook</span>
        <input name="facebook" type="url" defaultValue={settings.facebook} className={field} />
      </label>
      <label>
        <span className="field-label">YouTube</span>
        <input name="youtube" type="url" defaultValue={settings.youtube} className={field} />
      </label>
      <label>
        <span className="field-label">TikTok</span>
        <input name="tiktok" type="url" defaultValue={settings.tiktok} className={field} />
      </label>
      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm text-emerald-400 md:col-span-2" role="status">{state.message}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "A guardar…" : "Guardar definições"}
        </button>
      </div>
    </form>
  );
}
