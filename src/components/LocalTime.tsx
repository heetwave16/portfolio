"use client";

import React, { useEffect, useState } from "react";

function formatIst(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Live India Standard Time clock. Renders a stable placeholder on the server
 * so hydration never mismatches, then ticks once a minute.
 */
export default function LocalTime({ className }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setTime(formatIst(new Date()));
    sync();
    const id = window.setInterval(sync, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={className} suppressHydrationWarning>
      {time ? `${time} IST` : "--:-- IST"}
    </span>
  );
}
