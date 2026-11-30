"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyEmailButtonProps {
  email: string;
  label: string;
  copiedLabel: string;
  className?: string;
}

async function writeToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return ok;
  } catch {
    return false;
  }
}

export default function CopyEmailButton({
  email,
  label,
  copiedLabel,
  className = "btn btn-secondary",
}: CopyEmailButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const handleCopy = async () => {
    const ok = await writeToClipboard(email);
    setState(ok ? "copied" : "failed");
    window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <button type="button" onClick={handleCopy} className={className}>
      {state === "copied" ? (
        <Check className="h-4 w-4 scale-110 text-[var(--success)] transition-transform duration-150" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 transition-transform duration-150" aria-hidden="true" />
      )}
      {state === "copied" ? copiedLabel : label}
      <span aria-live="polite" className="sr-only">
        {state === "copied"
          ? "Email address copied to clipboard"
          : state === "failed"
            ? "Could not copy email address"
            : ""}
      </span>
    </button>
  );
}
