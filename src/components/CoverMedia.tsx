import Image from "next/image";

import { Mark } from "@/components/Brand";
import { mediaUrl } from "@/lib/public";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  bucket?: "team" | "requests";
  markClassName?: string;
};

export default function CoverMedia({
  src,
  alt,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  bucket = "team",
  markClassName = "w-24 opacity-30",
}: Props) {
  const url = mediaUrl(src, bucket);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#0d2b5c] via-card to-[#050d1c] ${className}`}>
      {url ? (
        <Image
          src={url}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Mark className={markClassName} />
        </div>
      )}
    </div>
  );
}
