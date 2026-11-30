import React from "react";
import Image from "next/image";

interface KineticThumbnailProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * Project thumbnail wrapper pairing scroll-scrubbed mask scale (1.2x -> 1.0x)
 * with GPU-composited RGB chromatic aberration driven by scroll velocity.
 */
export default function KineticThumbnail({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: KineticThumbnailProps) {
  const baseImageClass = `object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02] ${className}`.trim();

  return (
    <div
      data-kinetic-curtain-media=""
      className="kinetic-curtain-media relative h-full w-full will-change-transform"
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading={priority ? undefined : "eager"}
        decoding="async"
        sizes={sizes}
        className={baseImageClass}
      />

      <div
        aria-hidden="true"
        className="kinetic-rgb-layer kinetic-rgb-red pointer-events-none absolute inset-0"
      >
        <Image
          src={src}
          alt=""
          fill
          loading="eager"
          decoding="async"
          sizes={sizes}
          className={baseImageClass}
        />
      </div>

      <div
        aria-hidden="true"
        className="kinetic-rgb-layer kinetic-rgb-cyan pointer-events-none absolute inset-0"
      >
        <Image
          src={src}
          alt=""
          fill
          loading="eager"
          decoding="async"
          sizes={sizes}
          className={baseImageClass}
        />
      </div>
    </div>
  );
}
