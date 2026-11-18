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
    default: "bg-[#EFE7DC] text-ink border-transparent",
    secondary: "bg-[#F5F0E8] text-muted border-line",
    primary: "bg-[#FDF0ED] text-primary border-[#F5C7BD]",
    success: "bg-[#EDF7F1] text-success border-[#BFE6CF]",
    warning: "bg-[#FEF7ED] text-warning border-[#F9DEB5]",
    danger: "bg-[#FDF2F2] text-danger border-[#F8C8C6]",
    outline: "border-line text-ink bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
