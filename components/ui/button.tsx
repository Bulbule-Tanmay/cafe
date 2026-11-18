import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer";

    const variantStyles = {
      primary:
        "bg-primary text-white hover:bg-primary-hover shadow-xs active:translate-y-px",
      secondary:
        "bg-[#F2ECE1] text-ink hover:bg-[#E7DFD3] border border-line",
      outline:
        "border border-line bg-surface text-ink hover:bg-bg hover:border-[#D5CABE]",
      ghost:
        "text-ink hover:bg-[#F2ECE1] hover:text-ink",
      danger:
        "bg-danger text-white hover:bg-[#962019] shadow-xs",
    };

    const sizeStyles = {
      sm: "h-8 px-3 text-xs rounded-[6px] gap-1.5",
      md: "h-10 px-4 text-sm rounded-[8px] gap-2",
      lg: "h-12 px-6 text-base rounded-[8px] gap-2.5",
      icon: "h-10 w-10 p-0 rounded-[8px]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
