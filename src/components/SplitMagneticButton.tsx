"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, FileText, Mail } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "outline";
type ButtonIcon = "arrow-up-right" | "arrow-up" | "arrow-down" | "mail" | "file";

interface SplitMagneticButtonProps {
  label: string;
  variant?: ButtonVariant;
  icon?: ButtonIcon;
  href?: string;
  target?: string;
  rel?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  download?: boolean | string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  className?: string;
  type?: "button" | "submit";
  "aria-label"?: string;
  "data-testid"?: string;
}

function renderIcon(icon: ButtonIcon) {
  const cls = "h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5";
  switch (icon) {
    case "arrow-up":
      return <ArrowUp className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5" aria-hidden="true" />;
    case "arrow-down":
      return <ArrowDown className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-y-0.5" aria-hidden="true" />;
    case "mail":
      return <Mail className={cls} aria-hidden="true" />;
    case "file":
      return <FileText className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5" aria-hidden="true" />;
    case "arrow-up-right":
    default:
      return <ArrowUpRight className={cls} aria-hidden="true" />;
  }
}

export default function SplitMagneticButton({
  label,
  variant = "primary",
  icon = "arrow-up-right",
  href,
  target,
  rel,
  referrerPolicy,
  download,
  onClick,
  className = "",
  type = "button",
  "aria-label": ariaLabel,
  "data-testid": dataTestId,
}: SplitMagneticButtonProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses =
    variant === "primary"
      ? "hm-btn-sheen border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-105"
      : variant === "secondary"
        ? "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
        : "border-[var(--border-strong)] bg-transparent text-[var(--text)] hover:border-[var(--accent)] hover:bg-[var(--surface)]";

  const dividerClasses =
    variant === "primary"
      ? "border-white/25 text-[var(--on-accent)]"
      : "border-[var(--border)] text-[var(--accent)]";

  const sharedClasses = `group inline-flex items-stretch border font-mono-data text-[11px] font-bold uppercase tracking-[0.16em] transition-[border-color,background-color,color,transform] duration-200 ease-out cursor-pointer ${variantClasses} ${className}`;

  const magneticStyle: React.CSSProperties =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)` }
      : {};

  const inner = (
    <>
      <span className="flex items-center px-4 py-3 sm:px-5">{label}</span>
      <span className={`flex items-center justify-center border-l px-3.5 py-3 ${dividerClasses}`}>
        {renderIcon(icon)}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={(el) => {
          ref.current = el;
        }}
        href={href}
        target={target}
        rel={rel}
        referrerPolicy={referrerPolicy}
        download={download}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={magneticStyle}
        aria-label={ariaLabel}
        data-testid={dataTestId}
        className={sharedClasses}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={(el) => {
        ref.current = el;
      }}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={magneticStyle}
      aria-label={ariaLabel}
      data-testid={dataTestId}
      className={sharedClasses}
    >
      {inner}
    </button>
  );
}
