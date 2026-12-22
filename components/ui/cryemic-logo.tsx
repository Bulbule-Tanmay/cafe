import { cn } from "@/lib/utils";

/** Cryemic C-bean tile mark (re-colored to the MobPie lime/ink system). */
export function CryemicLogo({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label="Cryemic"
      className={cn("shrink-0 block", className)}
    >
      <rect width="64" height="64" rx="16" fill="#45c800" />
      <path
        d="M44 19 A18 18 0 1 0 44 45"
        fill="none"
        stroke="#0f1a0c"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <g transform="rotate(24 41 32)">
        <ellipse cx="41" cy="32" rx="6" ry="9" fill="#0f1a0c" />
        <path
          d="M41 24 C37 29 45 35 41 40"
          fill="none"
          stroke="#45c800"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
