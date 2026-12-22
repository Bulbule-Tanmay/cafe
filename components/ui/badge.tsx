import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "outline"
    | "primary";
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "bg-wash text-ink border-[#2b9a0029]",
    secondary: "bg-[#f4f7f2] text-ink-soft border-rule",
    primary: "bg-brand/20 text-brand-deep border-[#2b9a0040]",
    success: "bg-wash text-brand-deep border-[#2b9a0040]",
    warning: "bg-[#FEF7ED] text-[#9A5B06] border-[#F9DEB5]",
    danger: "bg-[#FDF2F2] text-danger border-[#F8C8C6]",
    outline: "border-rule text-ink bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
