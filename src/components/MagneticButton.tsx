"use client";

import React, { useCallback, useRef } from "react";
import {
  MAGNETIC_MAX_PX,
  clampMagneticOffset,
  type CursorTarget,
} from "@/src/lib/motion";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  className?: string;
  onClick?: React.MouseEventHandler;
  target?: string;
  rel?: string;
  download?: string;
  dataCursor?: CursorTarget;
}

/**
 * Magnetic pill button: translates up to +-10px toward the pointer while it
 * hovers, then eases back on leave. Transform only, disabled on coarse
 * pointers and under prefers-reduced-motion (instant final state).
 */
export default function MagneticButton({
  children,
  href,
  className,
  onClick,
  target,
  rel,
  download,
  dataCursor,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);

  const canMagnet =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!canMagnet) return;
      const element = ref.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width / 2)) /
        (rect.width / 2);
      const ny = (event.clientY - (rect.top + rect.height / 2)) /
        (rect.height / 2);

      element.style.transition = "none";
      element.style.transform = `translate3d(${clampMagneticOffset(
        nx * MAGNETIC_MAX_PX
      )}px, ${clampMagneticOffset(ny * MAGNETIC_MAX_PX)}px, 0)`;
    },
    [canMagnet]
  );

  const onPointerLeave = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    element.style.transition = "transform 0.3s var(--ease-out)";
    element.style.transform = "";
  }, []);

  const sharedProps = {
    className: ["magnetic", className ?? ""]
      .filter(Boolean)
      .join(" "),
    onPointerMove,
    onPointerLeave,
    "data-cursor": dataCursor ?? undefined,
  };

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        download={download}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
        ref={ref as React.Ref<HTMLAnchorElement>}
        {...sharedProps}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
      ref={ref as React.Ref<HTMLButtonElement>}
      {...sharedProps}
    >
      {children}
    </button>
  );
}
