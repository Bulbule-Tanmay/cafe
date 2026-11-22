import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "light" | "outline" | "dark";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-[0_10px_30px_-10px_rgba(184,64,42,0.7)] hover:shadow-[0_14px_36px_-10px_rgba(184,64,42,0.85)] lp-shine",
  light:
    "bg-white text-ink hover:bg-cream-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]",
  outline:
    "bg-white/70 backdrop-blur text-ink border border-[#D5CABE] hover:border-primary/60 hover:bg-white",
  dark: "bg-ink text-white hover:bg-espresso",
};

/** Real anchor styled as a button (avoids invalid <a><button> nesting). */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
  className,
  external = false,
  size = "md",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  external?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-9 px-4 text-[13px]",
    md: "h-11 px-5 text-sm",
    lg: "h-14 px-7 text-[15px]",
  };
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-tight transition-all duration-200 active:translate-y-px",
        sizes[size],
        VARIANTS[variant],
        className
      )}
    >
      {children}
      {arrow && (
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
      )}
    </Link>
  );
}

export function Eyebrow({
  children,
  icon,
  dark = false,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] border",
        dark
          ? "bg-white/10 text-accent border-white/15"
          : "bg-primary/10 text-primary border-primary/20"
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function SectionHead({
  eyebrow,
  eyebrowIcon,
  title,
  id,
  children,
  align = "left",
  dark = false,
}: {
  eyebrow: string;
  eyebrowIcon?: React.ReactNode;
  title: React.ReactNode;
  id: string;
  children?: React.ReactNode;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "space-y-4 max-w-3xl",
        align === "center" && "mx-auto text-center flex flex-col items-center"
      )}
    >
      <Eyebrow icon={eyebrowIcon} dark={dark}>
        {eyebrow}
      </Eyebrow>
      <h2
        id={id}
        className={cn(
          "font-display text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight leading-[1.08] text-balance",
          dark ? "text-white" : "text-ink"
        )}
      >
        {title}
      </h2>
      {children && (
        <p
          className={cn(
            "text-base sm:text-lg leading-relaxed max-w-2xl",
            dark ? "text-white/70" : "text-[#554D47]"
          )}
        >
          {children}
        </p>
      )}
    </div>
  );
}

/** "Direct Answer" callout — answer-first block for AEO / featured snippets. */
export function DirectAnswer({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border p-5 sm:p-6 pl-6 sm:pl-8 overflow-hidden",
        dark ? "bg-white/5 border-white/10" : "bg-white border-line shadow-[0_1px_0_rgba(31,26,23,0.04)]"
      )}
    >
      <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary to-accent" />
      <p className={cn("text-sm sm:text-[15px] leading-relaxed", dark ? "text-white/85" : "text-ink")}>
        <strong className={dark ? "text-accent" : "text-primary"}>Direct answer: </strong>
        {children}
      </p>
    </div>
  );
}
