import SettingsForm from "@/components/SettingsForm";
import { requirePageContext } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PanelSettingsPage() {
  await requirePageContext(["admin"]);
  const settings = await getSettings();

  return (
    <div>
      <p className="kicker">Configuração</p>
      <h2 className="display-title mt-1 text-3xl text-white">Definições</h2>
      <p className="mt-2 text-sm text-muted">
        Textos do site, redes sociais, contactos e número de WhatsApp que recebe os pedidos de jogo.
      </p>
      <div className="panel mt-6 p-5 md:p-7">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
