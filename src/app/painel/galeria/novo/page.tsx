import Link from "next/link";

import AlbumForm from "@/components/AlbumForm";
import { requirePageContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewAlbumPage() {
  await requirePageContext(["admin", "coach"]);

  return (
    <div>
      <Link href="/painel/galeria" className="text-xs uppercase tracking-wider text-cyan hover:underline">
        ← Galeria
      </Link>
      <h2 className="display-title mt-3 text-3xl text-white">Novo álbum</h2>
      <div className="panel mt-6 p-5 md:p-7">
        <AlbumForm />
      </div>
    </div>
  );
}
