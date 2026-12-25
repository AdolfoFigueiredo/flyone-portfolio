export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="320 270 740 540" aria-hidden="true">
      <defs>
        <linearGradient id="brand-mark-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0a3cff" />
          <stop offset=".55" stopColor="#0aa0ff" />
          <stop offset="1" stopColor="#48dcff" />
        </linearGradient>
      </defs>
      <g fill="url(#brand-mark-gradient)">
        <path d="M350 678 L380 512 C395 430 440 392 515 380 C720 360 900 330 1055 277 C1000 360 960 392 905 405 C780 435 650 455 525 468 C450 480 400 580 350 678Z" />
        <path d="M325 786 C370 700 420 600 465 550 C485 530 505 527 525 525 C580 520 640 512 695 504 C670 540 640 575 612 603 L525 613 C505 618 495 630 490 640 L433 770Z" />
        <path d="M598 656 L648 648 L643 800 L738 778 L741 586 C790 572 830 558 855 545 C900 520 930 480 955 432 C880 460 810 480 728 498 C690 560 645 620 598 656Z" />
      </g>
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex flex-col items-center leading-none">
      <span className={`font-display font-bold tracking-[0.22em] ${compact ? "text-base" : "text-xl"}`}>
        FLY<span className="text-cyan">ONE</span>
      </span>
      {!compact && (
        <span className="mt-1 text-[0.5rem] font-semibold uppercase tracking-[0.45em] text-muted">
          Futebol 7
        </span>
      )}
    </span>
  );
}
