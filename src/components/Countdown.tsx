"use client";

import { useEffect, useState } from "react";

export default function Countdown({ startsAt, compact = false }: { startsAt: string; compact?: boolean }) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setRemaining(new Date(startsAt).getTime() - Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startsAt]);

  if (remaining === null) return <div className={compact ? "h-9" : "h-[62px]"} aria-hidden="true" />;

  if (remaining <= 0) {
    return (
      <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-cyan" role="status">
        {remaining > -7_200_000 ? "Em campo" : "Jogo terminado"}
      </p>
    );
  }

  const values = [
    ["Dias", Math.floor(remaining / 86_400_000)],
    ["Horas", Math.floor(remaining / 3_600_000) % 24],
    ["Min", Math.floor(remaining / 60_000) % 60],
    ["Seg", Math.floor(remaining / 1000) % 60],
  ] as const;

  return (
    <div className="flex gap-2" role="timer" aria-label="Tempo até ao jogo">
      {values.map(([label, value]) => (
        <div key={label} className={`border border-white/10 bg-black/25 text-center ${compact ? "min-w-[48px] px-2 py-1" : "min-w-[62px] px-3 py-2"}`}>
          <strong className={`block font-display font-bold leading-none text-white ${compact ? "text-xl" : "text-2xl"}`}>
            {String(value).padStart(2, "0")}
          </strong>
          <small className="text-[0.55rem] uppercase tracking-[0.18em] text-white/55">{label}</small>
        </div>
      ))}
    </div>
  );
}
