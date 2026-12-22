import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "light" | "outline" | "dark";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-ink hover:bg-ink hover:text-white font-display font-extrabold [font-stretch:88%] tracking-[-0.005em]",
  light:
    "bg-white text-ink hover:bg-wash border border-rule font-display font-extrabold [font-stretch:88%]",
  outline:
    "bg-white text-ink border border-[#0f1a0c29] hover:border-brand-deep hover:bg-wash font-semibold",
  dark:
    "bg-ink text-white hover:bg-brand hover:text-ink font-display font-extrabold [font-stretch:88%]",
};

/** Real anchor styled as a pill button (avoids invalid <a><button> nesting). */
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
    lg: "h-13 px-7 text-base",
  };
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full transition-all duration-200 active:scale-[0.97]",
        sizes[size],
        VARIANTS[variant],
        className
      )}
    >
      {children}
      {arrow && (
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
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
        "inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em]",
        dark ? "text-brand" : "text-brand-text"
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
          "mp-display text-[clamp(2.1rem,5vw,4rem)] text-balance",
          dark ? "text-white" : "text-ink"
        )}
      >
        {title}
      </h2>
      {children && (
        <p
          className={cn(
            "text-[15px] sm:text-[17px] leading-[1.55] max-w-2xl",
            dark ? "text-white/75" : "text-ink-soft"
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
        "relative rounded-r-[14px] border-l-2 border-brand p-5 sm:p-6 overflow-hidden",
        dark ? "bg-white/5 text-white/90" : "bg-wash text-ink"
      )}
    >
      <p className="text-sm sm:text-[15px] leading-relaxed">
        <strong className={dark ? "text-brand" : "text-brand-deep"}>Direct answer: </strong>
        {children}
      </p>
    </div>
  );
}
