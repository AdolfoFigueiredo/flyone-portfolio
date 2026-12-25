import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { cleanFilename } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;

const imageMimes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const requestMimes = new Set([...imageMimes, "application/pdf"]);

function matchesMagic(bytes: Uint8Array, mime: string): boolean {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png")
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (mime === "image/webp")
    return (
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
    );
  if (mime === "image/avif") {
    const ascii = String.fromCharCode(...Array.from(bytes.slice(4, 12)));
    return ascii.includes("ftypavif") || ascii.includes("ftypavis");
  }
  if (mime === "application/pdf")
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  return false;
}

export async function uploadFile(
  file: File,
  prefix: string,
  options: { bucket?: "team" | "requests"; allowPdf?: boolean } = {},
): Promise<string> {
  const bucket = options.bucket ?? "team";
  if (file.size === 0) throw new Error("Ficheiro vazio.");
  if (file.size > MAX_BYTES) throw new Error("O ficheiro não pode ter mais de 5 MB.");

  const allowed = options.allowPdf ? requestMimes : imageMimes;
  if (!allowed.has(file.type)) {
    throw new Error(
      options.allowPdf
        ? "Formato inválido. Usa JPG, PNG, WebP, AVIF ou PDF."
        : "Formato inválido. Usa JPG, PNG, WebP ou AVIF.",
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (buffer.byteLength < 12 || !matchesMagic(buffer, file.type)) {
    throw new Error("O conteúdo do ficheiro não corresponde ao formato indicado.");
  }

  const path = `${prefix}/${cleanFilename(file.name)}`;
  const db = createAdminClient();
  const { error } = await db.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function uploadOptional(
  file: FormDataEntryValue | null,
  prefix: string,
  options?: { bucket?: "team" | "requests"; allowPdf?: boolean },
): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  return uploadFile(file, prefix, options);
}

export async function removeFile(path: string, bucket: "team" | "requests" = "team") {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith("/")) return;
  const db = createAdminClient();
  await db.storage.from(bucket).remove([path]);
}
