import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "brand" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer active:scale-[0.98]";

    const variantStyles = {
      primary:
        "bg-brand text-ink hover:bg-ink hover:text-white font-display font-extrabold [font-stretch:88%]",
      brand:
        "bg-brand text-ink hover:bg-ink hover:text-white font-display font-extrabold [font-stretch:88%]",
      secondary:
        "bg-wash text-ink hover:bg-[#dff0d4] border border-[#2b9a0029]",
      outline:
        "border border-[#0f1a0c29] bg-white text-ink hover:border-brand-deep hover:bg-wash",
      ghost:
        "text-ink hover:bg-wash hover:text-ink",
      danger:
        "bg-danger text-white hover:bg-[#962019]",
    };

    const sizeStyles = {
      sm: "h-9 px-3.5 text-xs rounded-full gap-1.5",
      md: "h-10 px-5 text-sm rounded-full gap-2",
      lg: "h-12 px-7 text-base rounded-full gap-2.5",
      icon: "h-10 w-10 p-0 rounded-full",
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
